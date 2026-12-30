import { serve } from "@hono/node-server";
import { app } from "./app.js";
import { pool } from "./lib/db.js";

const server = serve({ fetch: app.fetch, port: Number(process.env.PORT ?? 3000) });
for (const signal of ["SIGTERM", "SIGINT"]) {
    process.once(signal, () => server.close(() => void pool.end()));
}
