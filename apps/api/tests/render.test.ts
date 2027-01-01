import { test } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { Client } from "pg";

test("Render probes, TLS and trusted ingress", async t => {
    process.env.RENDER = "true";
    process.env.NODE_ENV = "production";
    process.env.RENDER_GIT_COMMIT = randomBytes(20).toString("hex");
    process.env.BETTER_AUTH_SECRET = randomBytes(32).toString("hex");
    const local = new URL("postgresql://localhost");
    local.searchParams.set("sslmode", "require");
    local.searchParams.set("schema", "public");
    process.env.DATABASE_URL = local.href;
    const { getIP } = await import("@better-auth/core/utils/ip");
    const { app } = await import("../src/app.js");
    const { pool } = await import("../src/lib/db.js");
    const { auth } = await import("../src/lib/auth.js");
    t.after(() => pool.end());

    const url = new URL(pool.options.connectionString!);
    assert.equal(url.searchParams.get("sslmode"), "verify-full");
    assert.equal(url.searchParams.get("schema"), "public");
    assert.equal(new URL(process.env.DATABASE_URL).searchParams.get("sslmode"), "require");
    assert.deepEqual(new Client(pool.options).ssl, {});

    const headers = new Headers({ "x-forwarded-for": "192.0.2.1, 192.0.2.2", "x-real-ip": "192.0.2.3" });
    assert.equal(getIP(headers, auth.options), null);
    headers.set("cf-connecting-ip", "203.0.113.7");
    assert.equal(getIP(headers, auth.options), "203.0.113.7");
    headers.append("cf-connecting-ip", "192.0.2.4");
    assert.equal(getIP(headers, auth.options), null);
    assert.equal((await auth.$context).rateLimit.enabled, true);

    const { betterAuth } = await import("better-auth");
    const limiter = betterAuth({ ...auth.options, database: undefined });
    // Invalid payloads exercise the sign-in limiter without reading credentials.
    async function signIn(ip: string, forwarded: string) {
        const result = await limiter.handler(new Request("http://localhost:3000/api/auth/sign-in/email", {
            method: "POST",
            headers: { "content-type": "application/json", "cf-connecting-ip": ip, "x-forwarded-for": forwarded },
            body: "{}",
        }));
        return result.status;
    }
    for (let n = 1; n <= 3; n++) assert.equal(await signIn("203.0.113.7", `192.0.2.${n}`), 400);
    assert.equal(await signIn("203.0.113.7", "192.0.2.4"), 429);
    assert.equal(await signIn("203.0.113.8", "192.0.2.4"), 400);

    const query = t.mock.method(pool, "query", async () => { throw Error("sensitive detail"); });
    const live = await app.request("/live");
    assert.equal(live.status, 200);
    assert.equal(live.headers.get("x-deploy-commit"), process.env.RENDER_GIT_COMMIT);
    assert.equal(live.headers.get("cache-control"), "no-store");
    assert.equal(query.mock.callCount(), 0);
    const health = await app.request("/health");
    assert.equal(health.status, 503);
    assert.equal(health.headers.get("x-deploy-commit"), process.env.RENDER_GIT_COMMIT);
    assert.deepEqual(await health.json(), { status: "error", database: "error" });
    assert.equal(query.mock.callCount(), 1);
    delete process.env.RENDER_GIT_COMMIT;
    assert.equal((await app.request("/live")).headers.has("x-deploy-commit"), false);
});
