import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { cors } from "hono/cors";
import { bodyLimit } from "hono/body-limit";
import { swaggerUI } from "@hono/swagger-ui";
import { RPCApiHandler } from "@zenstackhq/server/api";
import { createHonoHandler } from "@zenstackhq/server/hono";
import { publicRpc } from "zenstack-api-slicing/rpc";
import { schema } from "./generated/zenstack/schema.js";
import { apiSlicing } from "./generated/zenstack/api-slicing.generated.js";
import { auth, webOrigin, baseURL } from "./lib/auth.js";
import { pool, forUser, type Database } from "./lib/db.js";
import { body, contract } from "./lib/contract.js";

export const app = new Hono<{ Variables: { db: Database; user: typeof auth.$Infer.Session.user } }>();
app.use(cors({ origin: webOrigin, credentials: true }));
app.use(bodyLimit({ maxSize: 1024 * 1024 }));
app.use(async (c, next) => {
    const origin = c.req.header("origin");
    if (origin && ![webOrigin, new URL(baseURL).origin].includes(origin) && c.req.method !== "GET") {
        throw new HTTPException(403);
    }
    await next();
});
app.onError((error, c) => {
    if (error instanceof HTTPException) return c.json({ error: error.message || "Invalid request" }, error.status);
    console.error(error.name, error.message);
    return c.json({ error: "Internal error" }, 500);
});

const rpc = new RPCApiHandler({ schema, queryOptions: { slicing: apiSlicing } });
app.get("/openapi.json", c => c.json(contract));
app.get("/docs", swaggerUI({ url: "/openapi.json" }));
app.get("/docs/crud", swaggerUI({ url: "/crud.json" }));
async function rpcSpec() {
    // publicRpc rejects relations, including nested filters and writes.
    const models = Object.fromEntries(apiSlicing.includedModels.map(name => {
        const model = schema.models[name];
        const fields = Object.fromEntries(Object.entries(model.fields).filter(([, field]) => !("relation" in field)));
        return [name, { ...model, fields }];
    }));
    const docs = new RPCApiHandler({ schema: { ...schema, models }, queryOptions: { slicing: apiSlicing } });
    const spec = await docs.generateSpec({ title: "Questory RPC", respectAccessPolicies: true });
    spec.components = { ...spec.components, securitySchemes: contract.components.securitySchemes };
    spec.security = contract.security;
    const allowed = new Set(Object.entries(apiSlicing.models).flatMap(([model, rule]) =>
        rule.includedOperations.map(op => "/" + model + "/" + op)));
    for (const name of apiSlicing.includedProcedures) allowed.add("/$procs/" + name);
    spec.paths = Object.fromEntries(Object.entries(spec.paths ?? {}).filter(([key]) => allowed.has(key)));
    const purchase = spec.paths["/$procs/purchaseItem"]?.post;
    if (purchase?.responses) purchase.responses["409"] = { description: "Item already purchased" };
    for (const name of ["exchangeRates", "groupDetail", "createItem", "updateItem"]) {
        const path = spec.paths["/$procs/" + name];
        const operation = path?.get ?? path?.post;
        if (operation?.responses) operation.responses["503"] = { description: "Exchange rates unavailable" };
    }
    spec.servers = [{ url: "/api/crud" }];
    return spec;
}
let spec: ReturnType<typeof rpcSpec> | undefined;
app.get("/crud.json", async c => c.json(await (spec ??= rpcSpec())));
app.get("/health", async c => {
    const database = await pool.query("SELECT 1").then(() => "ok", () => "error");
    return c.json({ status: database, database }, database === "ok" ? 200 : 503);
});
app.on(["GET", "POST"], "/api/auth/*", c => auth.handler(c.req.raw));

// Keep the existing web client's paths while Better Auth owns credentials and cookies.
app.post("/api/v1/:action{login|register}", async c => {
    const register = c.req.param("action") === "register";
    const { email, password } = await body(c, register ? "RegisterRequest" : "LoginRequest");
    const headers = new Headers(c.req.raw.headers);
    headers.delete("content-length");
    const path = register ? "sign-up" : "sign-in";
    const result = await auth.handler(new Request(baseURL + "/api/auth/" + path + "/email", {
        method: "POST", headers,
        body: JSON.stringify({ email, password, ...(register && { name: email.split("@")[0] }) }),
    }));
    if (!result.ok) return result;
    if (register) return c.body(null, 201);
    return result;
});

app.use("/api/*", async (c, next) => {
    c.header("Cache-Control", "private, no-store");
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    if (!session) return c.json({ error: "Unauthorized" }, 401);
    c.set("user", session.user);
    c.set("db", forUser(session.user.id));
    await next();
});
const exposed = publicRpc(rpc, apiSlicing);
app.all("/api/crud/*", createHonoHandler({
    apiHandler: {
        ...exposed,
        async handleRequest(request) {
            const result = await exposed.handleRequest(request);
            const error = (result.body as { error?: { dbErrorCode?: string; message?: string } })?.error;
            if (error?.dbErrorCode === "23505") {
                return { status: 409, body: { error: { message: "Already exists" } } };
            }
            if (error?.dbErrorCode || result.status >= 500) {
                if (error?.message === "Exchange rates unavailable") {
                    return { status: 503, body: { error: { message: error.message } } };
                }
                return { status: 500, body: { error: { message: "Internal error" } } };
            }
            return result;
        },
    },
    getClient: c => c.get("db"),
}));

app.get("/api/v1/me", c => {
    const { id, name, email } = c.var.user;
    return c.json({ id, name, email });
});
