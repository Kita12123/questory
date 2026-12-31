import { createServer } from "node:http";
import { getRequestListener } from "@hono/node-server";

// Both frameworks read their public origin during module initialization.
const origin = process.env.ORIGIN || process.env.RENDER_EXTERNAL_URL;
if (!origin) throw new Error("Set ORIGIN or RENDER_EXTERNAL_URL");
process.env.ORIGIN = process.env.WEB_ORIGIN = process.env.BETTER_AUTH_URL = new URL(origin).origin;

const { app } = await import("./dist/app.js");
const { pool } = await import("./dist/lib/db.js");
const { handler } = await import("../web/build/handler.js");
const api = getRequestListener(app.fetch);
const server = createServer((req, res) => {
    const path = req.url.split("?")[0];
    if (path === "/live") {
        if (process.env.RENDER_GIT_COMMIT) res.setHeader("X-Deploy-Commit", process.env.RENDER_GIT_COMMIT);
        res.writeHead(200, { "Content-Type": "text/plain" });
        return res.end("ok");
    }
    if (/^\/(api|health|docs|openapi\.json|crud\.json)(\/|$)/.test(path)) {
        return api(req, res);
    }
    handler(req, res);
});
server.listen(Number(process.env.PORT || 10000), "0.0.0.0");
for (const signal of ["SIGTERM", "SIGINT"]) {
    process.once(signal, () => server.close(() => void pool.end()));
}
