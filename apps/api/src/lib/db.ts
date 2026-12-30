import "dotenv/config";
import { ZenStackClient } from "@zenstackhq/orm";
import { PostgresDialect } from "@zenstackhq/orm/dialects/postgres";
import { PolicyPlugin } from "@zenstackhq/plugin-policy";
import { Pool } from "pg";
import { procedures } from "../use-cases.js";
import { schema } from "../generated/zenstack/schema.js";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
export const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = new ZenStackClient(schema, {
    dialect: new PostgresDialect({ pool }),
    procedures,
}).$use(new PolicyPlugin());

export const forUser = (id: string) => db.$setAuth({ id });
export type Database = ReturnType<typeof forUser>;
