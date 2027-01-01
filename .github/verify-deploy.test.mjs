import { test } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { verify } from "./verify-deploy.mjs";

const sha = randomBytes(20).toString("hex");
const old = randomBytes(20).toString("hex");
const probe = (status, commit = sha, body = '{"database":"ok"}') =>
    new Response(body, { status, headers: { "x-deploy-commit": commit } });

test("wait for target, survive transient failures and recheck after rollback", async t => {
    const replies = [new TypeError("reset"), new DOMException("", "TimeoutError"),
        probe(502), probe(503), probe(504), probe(200, old), probe(200),
        probe(503), probe(200, old), probe(200), probe(200, sha, "invalid"),
        probe(200, sha, '{"database":"error"}'), probe(200)];
    const paths = [];
    t.mock.method(globalThis, "fetch", async path => {
        paths.push(path);
        const next = replies.shift();
        if (next instanceof Error) throw next;
        assert.ok(next);
        return next;
    });
    assert.match(await verify("", sha, { interval: 1, budget: 2000 }), /health .*OK/);
    assert.deepEqual(paths, [...Array(7).fill("/live"), "/health", "/health", "/live",
        "/health", "/health", "/health"]);
});

test("reject permanent failures and enforce a total deadline", async t => {
    const request = t.mock.method(globalThis, "fetch", async () => probe(403));
    await assert.rejects(verify("", sha), /HTTP=403/);
    request.mock.mockImplementation(async () => probe(200, old));
    await assert.rejects(verify("", sha, { budget: 50 }), /Timeout.*Waiting for target SHA/);
});
