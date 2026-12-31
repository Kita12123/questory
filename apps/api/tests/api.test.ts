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
        await request("/api/auth/sign-up/email", 200, "", "POST", { ...credentials, name: "Test" });
        await request("/api/auth/sign-in/email", 401, "", "POST", { email, password: randomUUID() });
        const { cookie } = await request("/api/auth/sign-in/email", 200, "", "POST", credentials);
        assert.ok(cookie);
        return cookie;
    }

    assert.equal((await request("/health", 200)).data.database, "ok");
    await request("/docs", 200);
    await request("/docs/crud", 200);
    const openapi = (await request("/openapi.json", 200)).data;
    await request("/api/auth/reference", 200);
    await request("/api/auth/open-api/generate-schema", 200);
    const spec = (await request("/crud.json", 200)).data;
    assert.deepEqual(openapi, spec);
    assert.ok(spec.paths["/group/findMany"]);
    assert.ok(!spec.paths["/account/findMany"]);
    assert.ok(!spec.components.schemas.AccountWhereInput);
    assert.ok(!spec.components.schemas.Group.properties.items);
    const prefix = "/api/crud/$procs/";
    const queries = ["dashboard", "groupDetail", "getItem", "exchangeRates"];
    const mutations = ["createItem", "updateItem", "purchaseItem", "cancelPurchase"];
    for (const name of queries) assert.ok(spec.paths["/$procs/" + name].get);
    for (const name of mutations) assert.ok(spec.paths["/$procs/" + name].post);
    assert.ok(spec.components.schemas.ItemData);
    async function query(name: string, cookie: string, args?: object, status = 200) {
        const q = args ? "?q=" + encodeURIComponent(JSON.stringify({ args })) : "";
        return (await request(prefix + name + q, status, cookie)).data.data;
    }
    async function mutate(name: string, cookie: string, args: object, status = 200) {
        return (await request(prefix + name, status, cookie, "POST", { args })).data.data;
    }
    const groups = "/api/crud/group/findMany?q=%7B%7D";
    await request(groups, 401);
    await request(prefix + "dashboard", 401);
    const a = await account(), b = await account();
    const user = (await request("/api/auth/get-session", 200, a)).data.user;
    const other = (await request("/api/auth/get-session", 200, b)).data.user;
    assert.equal(user.email, emails[0]);
    await request(prefix + "unknown", 403, a);
    await request(prefix + "purchaseItem", 400, a);
    await request("/api/crud/account/findMany", 403, a);
    await request("/api/crud/purchase/create", 403, a, "POST", {});
    await request("/api/crud/item/create", 403, a, "POST", {});
    await request("/api/crud/group/create", 403, a, "POST", { data: { name: "Wrong", userId: other.id } });
    const groupId = (await request("/api/crud/group/create", 201, a, "POST", {
        data: { name: "Books", userId: user.id },
    })).data.data.id;
    const where = { id: groupId };
    await request("/api/crud/group/update", 403, a, "PUT", { where, data: { userId: other.id } });
    await request("/api/crud/group/update", 200, a, "PUT", { where, data: { name: "Updated" } });
    assert.deepEqual((await request(groups, 200, b)).data.data, []);
    assert.equal((await request(groups, 200, a)).data.data[0].id, groupId);
    await query("groupDetail", b, { groupId }, 404);
    await query("groupDetail", a, { groupId: "invalid" }, 422);
    const plans = [1, 2, 3].map(priority => ({ priority, currency: "JPY", amount: priority * 100 }));
    const data = { name: "Novel", plans };
    await mutate("createItem", a, { groupId, data: { ...data, plans: plans.map(() => plans[0]) } }, 422);
    await mutate("createItem", a, { groupId, data: { ...data, name: "" } }, 422);
    await mutate("createItem", b, { groupId, data }, 404);
    const { id: itemId } = await mutate("createItem", a, { groupId, data });
    await query("getItem", b, { itemId }, 404);
    assert.equal((await query("getItem", a, { itemId })).plans.length, 3);
    await mutate("updateItem", a, { itemId, data });
    assert.equal((await query("groupDetail", a, { groupId })).priorities[1].remainingBudget, 200);
    const purchase = { itemId, data: { amount: 120, currency: "JPY", purchasedAt: new Date().toISOString() } };
    await mutate("purchaseItem", b, purchase, 404);
    await mutate("purchaseItem", a, { itemId, data: { ...purchase.data, amount: -1 } }, 422);
    await mutate("purchaseItem", a, { itemId, data: { ...purchase.data, purchasedAt: "2026-02-30T00:00:00Z" } }, 422);
    await mutate("purchaseItem", a, purchase);
    await mutate("purchaseItem", a, purchase, 409);
    assert.equal((await query("dashboard", a)).progress.percentage, 100);
    assert.deepEqual((await query("dashboard", b)).groups, []);
    await mutate("cancelPurchase", b, { itemId }, 404);
    assert.equal(await mutate("cancelPurchase", a, { itemId }), true);
    const outage = t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 503 }));
    await query("exchangeRates", a, undefined, 503);
    outage.mock.restore();
    t.mock.method(globalThis, "fetch", async () => Response.json({
        base: "JPY", date: "2026-01-02", rates: { USD: 0.01 },
    }));
    assert.equal((await query("exchangeRates", a)).rates.USD, 0.01);
    const usd = plans.map(plan => ({ ...plan, currency: "USD" }));
    await mutate("updateItem", a, { itemId, data: { ...data, plans: usd } });
    assert.equal((await query("groupDetail", a, { groupId })).priorities[0].remainingBudget, 10000);
    await request("/api/crud/item/delete?q=" + encodeURIComponent(JSON.stringify({ where: { id: itemId } })), 200, a, "DELETE");
    await request("/api/crud/group/delete?q=" + encodeURIComponent(JSON.stringify({ where })), 200, a, "DELETE");
    await request("/api/auth/sign-out", 200, a, "POST", {});
    await request(groups, 401, a);
});
