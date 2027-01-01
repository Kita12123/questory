import "dotenv/config";
import { ZenStackClient } from "@zenstackhq/orm";
import { PostgresDialect } from "@zenstackhq/orm/dialects/postgres";
import { PolicyPlugin } from "@zenstackhq/plugin-policy";
import { Pool } from "pg";
import { procedures } from "../use-cases.js";
import { schema } from "@questory/ssot/schema";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
// ZenStack's Prisma 6 schema engine needs sslmode=require. Only pg gets verify-full.
const url = new URL(process.env.DATABASE_URL);
if (process.env.RENDER === "true" || url.hostname.endsWith(".neon.tech")) {
    url.searchParams.set("sslmode", "verify-full");
}
export const pool = new Pool({ connectionString: url.href, connectionTimeoutMillis: 15000 });
pool.on("error", error => console.error("Idle PostgreSQL connection failed", error.name));
const db = new ZenStackClient(schema, {
    dialect: new PostgresDialect({ pool }),
    procedures,
}).$use(new PolicyPlugin());

export const forUser = (id: string) => db.$setAuth({ id });
export type Database = ReturnType<typeof forUser>;
