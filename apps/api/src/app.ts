import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { cors } from "hono/cors";
import { bodyLimit } from "hono/body-limit";
import { swaggerUI } from "@hono/swagger-ui";
import { ORMError, ORMErrorReason } from "@zenstackhq/orm";
import { RPCApiHandler } from "@zenstackhq/server/api";
import { createHonoHandler } from "@zenstackhq/server/hono";
import { publicRpc } from "zenstack-api-slicing/rpc";
import { schema } from "./generated/zenstack/schema.js";
import { apiSlicing } from "./generated/zenstack/api-slicing.generated.js";
import { auth, webOrigin, baseURL } from "./lib/auth.js";
import { pool, forUser, type Database } from "./lib/db.js";
import { body, contract, validateId } from "./lib/contract.js";
import * as useCase from "./use-cases.js";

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
    if (error instanceof ORMError) {
        if (error.reason === ORMErrorReason.NOT_FOUND || error.reason === ORMErrorReason.REJECTED_BY_POLICY)
            return c.json({ error: "Not found" }, 404);
        if (error.dbErrorCode === "23505") return c.json({ error: "Already exists" }, 409);
        if (error.reason === ORMErrorReason.INVALID_INPUT) return c.json({ error: "Invalid input" }, 422);
    }
    console.error(error.name, error instanceof ORMError ? error.reason : error.message);
    return c.json({ error: "Internal error" }, 500);
});

const rpc = new RPCApiHandler({ schema, queryOptions: { slicing: apiSlicing } });
app.get("/openapi.json", c => c.json(contract));
app.get("/docs", swaggerUI({ url: "/openapi.json" }));
app.get("/docs/crud", swaggerUI({ url: "/crud.json" }));
async function crudSpec() {
    // publicRpc rejects relations, including nested filters and writes.
    const models = Object.fromEntries(apiSlicing.includedModels.map(name => {
        const model = schema.models[name];
        const fields = Object.fromEntries(Object.entries(model.fields).filter(([, field]) => !("relation" in field)));
        return [name, { ...model, fields }];
    }));
    const docs = new RPCApiHandler({ schema: { ...schema, models }, queryOptions: { slicing: apiSlicing } });
    const spec = await docs.generateSpec({ title: "Questory CRUD", respectAccessPolicies: true });
    spec.components = { ...spec.components, securitySchemes: contract.components.securitySchemes };
    spec.security = contract.security;
    const allowed = new Set(Object.entries(apiSlicing.models).flatMap(([model, rule]) =>
        rule.includedOperations.map(op => "/" + model + "/" + op)));
    spec.paths = Object.fromEntries(Object.entries(spec.paths ?? {}).filter(([key]) => allowed.has(key)));
    spec.servers = [{ url: "/api/crud" }];
    return spec;
}
let spec: ReturnType<typeof crudSpec> | undefined;
app.get("/crud.json", async c => c.json(await (spec ??= crudSpec())));
app.get("/health", async c => {
    const database = await pool.query("SELECT 1").then(() => "ok", () => "error");
    return c.json({ status: "ok", database });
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
app.all("/api/crud/*", createHonoHandler({
    apiHandler: publicRpc(rpc, apiSlicing),
    getClient: c => c.get("db"),
}));

const v1 = app.basePath("/api/v1");
v1.get("/me", c => {
    const { id, name, email } = c.var.user;
    return c.json({ id, name, email });
});
v1.get("/dashboard", async c => c.json(await useCase.dashboard(c.var.db)));
v1.get("/exchange-rates", async c => c.json(await useCase.exchangeRates()));
const summary = { id: true, name: true } as const;
v1.get("/groups", async c => c.json(await c.var.db.group.findMany({ select: summary })));
v1.post("/groups", async c => {
    const { name } = await body(c, "CreateGroupRequest");
    return c.json(await c.var.db.group.create({ data: { name, userId: c.var.user.id }, select: summary }), 201);
});
v1.get("/groups/:id", async c => c.json(await useCase.groupDetail(c.var.db, validateId(c.req.param("id")))));
v1.put("/groups/:id", async c => {
    const { name } = await body(c, "UpdateGroupRequest");
    return c.json(await c.var.db.group.update({
        where: { id: validateId(c.req.param("id")) }, data: { name }, select: summary,
    }));
});
v1.delete("/groups/:id", async c => {
    await c.var.db.group.delete({ where: { id: validateId(c.req.param("id")) } });
    return c.body(null, 204);
});
v1.post("/groups/:id/items", async c => c.json(await useCase.saveItem(c.var.db,
    { groupId: validateId(c.req.param("id")) }, await body(c, "CreateItemRequest")), 201));
v1.get("/items/:id", async c => c.json(await useCase.getItem(c.var.db, validateId(c.req.param("id")))));
v1.put("/items/:id", async c => c.json(await useCase.saveItem(c.var.db,
    { itemId: validateId(c.req.param("id")) }, await body(c, "UpdateItemRequest"))));
v1.delete("/items/:id", async c => {
    await c.var.db.item.delete({ where: { id: validateId(c.req.param("id")) } });
    return c.body(null, 204);
});
v1.post("/items/:id/purchase", async c => c.json(await useCase.purchaseItem(c.var.db,
    validateId(c.req.param("id")), await body(c, "CreatePurchaseRequest")), 201));
v1.delete("/items/:id/purchase", async c => {
    await c.var.db.purchase.delete({ where: { itemId: validateId(c.req.param("id")) } });
    return c.body(null, 204);
});
