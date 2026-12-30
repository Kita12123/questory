import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

test("Questory authenticated API and tenant isolation", async t => {
    if (!process.env.TEST_DATABASE_URL) throw Error("Set TEST_DATABASE_URL to a test database initialized with db:push");
    process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
    process.env.BETTER_AUTH_SECRET = randomUUID() + randomUUID();
    process.env.WEB_ORIGIN = "http://localhost:5173";
    process.env.BETTER_AUTH_URL = "http://localhost:3000";
    const { app } = await import("../src/app.js");
    const { pool } = await import("../src/lib/db.js");
    const emails: string[] = [];
    t.after(async () => {
        try { await pool.query('DELETE FROM "User" WHERE email = ANY($1)', [emails]); }
        finally { await pool.end(); }
    });
    async function request(path: string, status: number, cookie = "", method = "GET", body?: unknown) {
        const response = await app.request("http://localhost:3000" + path, {
            method, headers: { origin: "http://localhost:5173", "content-type": "application/json", cookie },
            body: JSON.stringify(body),
        });
        const text = await response.text();
        assert.equal(response.status, status, method + " " + path + " " + response.status + " " +
            (response.ok ? "" : text.slice(0, 180)));
        return { data: text && response.headers.get("content-type")?.includes("json") ? JSON.parse(text) : null,
            cookie: response.headers.get("set-cookie")?.split(";")[0] ?? "" };
    }
    async function account() {
        const email = randomUUID() + "@example.com";
        emails.push(email);
        const credentials = { email, password: randomUUID() };
        await request("/api/v1/register", 201, "", "POST", credentials);
        await request("/api/v1/login", 401, "", "POST", { email, password: randomUUID() });
        const { cookie } = await request("/api/v1/login", 200, "", "POST", credentials);
        assert.ok(cookie);
        return cookie;
    }

    assert.equal((await request("/health", 200)).data.database, "ok");
    await request("/docs", 200);
    await request("/docs/crud", 200);
    await request("/openapi.json", 200);
    await request("/api/auth/reference", 200);
    await request("/api/auth/open-api/generate-schema", 200);
    const spec = (await request("/crud.json", 200)).data;
    assert.ok(spec.paths["/group/findMany"]);
    assert.ok(!spec.paths["/account/findMany"]);
    assert.ok(!spec.components.schemas.AccountWhereInput);
    assert.ok(!spec.components.schemas.Group.properties.items);
    await request("/api/v1/groups", 401);
    await request("/api/crud/group/findMany", 401);
    const a = await account(), b = await account();
    const groups = "/api/v1/groups";
    const { data: user } = await request("/api/v1/me", 200, a);
    const { data: group } = await request(groups, 201, a, "POST", { name: "Books" });
    const path = groups + "/" + group.id;
    await request(path, 404, b);
    await request(path, 404, b, "PUT", { name: "Other" });
    await request(path, 404, b, "DELETE");
    assert.deepEqual((await request(groups, 200, b)).data, []);
    await request("/api/crud/account/findMany", 403, a);
    await request("/api/crud/purchase/create", 403, a, "POST", {});
    const rpc = "/api/crud/group/findMany?q=%7B%7D";
    assert.deepEqual((await request(rpc, 200, b)).data.data, []);
    assert.equal((await request(rpc, 200, a)).data.data[0].id, group.id);
    const other = (await request("/api/v1/me", 200, b)).data;
    await request("/api/crud/group/create", 403, a, "POST", { data: { name: "Wrong", userId: other.id } });
    await request("/api/crud/group/update", 403, a, "PUT", {
        where: { id: group.id }, data: { userId: other.id },
    });
    await request("/api/crud/group/update", 200, a, "PUT", {
        where: { id: group.id }, data: { name: "Updated" },
    });
    assert.deepEqual((await request(rpc, 200, b)).data.data, []);
    const plans = [1, 2, 3].map(priority => ({ priority, currency: "JPY", amount: priority * 100 }));
    const item = { name: "Novel", plans };
    await request(path + "/items", 422, a, "POST", { ...item, plans: plans.map(() => plans[0]) });
    await request(path + "/items", 404, b, "POST", item);
    const { data: created } = await request(path + "/items", 201, a, "POST", item);
    const itemPath = "/api/v1/items/" + created.id;
    await request(itemPath, 404, b);
    await request(itemPath, 200, a, "PUT", item);
    assert.equal((await request(path, 200, a)).data.priorities[1].remainingBudget, 200);
    const purchase = { amount: 120, currency: "JPY", purchasedAt: new Date().toISOString() };
    await request(itemPath + "/purchase", 404, b, "POST", purchase);
    await request(itemPath + "/purchase", 201, a, "POST", purchase);
    await request(itemPath + "/purchase", 409, a, "POST", purchase);
    assert.equal((await request("/api/v1/dashboard", 200, a)).data.progress.percentage, 100);
    await request(itemPath + "/purchase", 404, b, "DELETE");
    await request(itemPath + "/purchase", 204, a, "DELETE");
    t.mock.method(globalThis, "fetch", async () => Response.json({
        base: "JPY", date: "2026-01-02", rates: { USD: 0.01 },
    }));
    const usd = plans.map(plan => ({ ...plan, currency: "USD" }));
    await request(itemPath, 200, a, "PUT", { ...item, plans: usd });
    assert.equal((await request(path, 200, a)).data.priorities[0].remainingBudget, 10000);
    await request(itemPath, 204, a, "DELETE");
    await request(path, 204, a, "DELETE");
    assert.equal(user.email, emails[0]);
    await request("/api/auth/sign-out", 200, a, "POST", {});
    await request(groups, 401, a);
});
