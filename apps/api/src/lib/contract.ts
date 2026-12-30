import { readFileSync } from "node:fs";
import { Ajv } from "ajv";
import formats from "ajv-formats";
import { parse } from "yaml";
import { HTTPException } from "hono/http-exception";
import type { Context } from "hono";
import type { components } from "../generated/contract.js";

export type Models = components["schemas"];
export const contract = parse(readFileSync(
    new URL("../../../../packages/openapi/openapi.yaml", import.meta.url), "utf8",
));
const ajv = new Ajv({ strict: false });
formats.default(ajv);
ajv.addSchema(contract, "contract");

export async function body<K extends keyof Models>(c: Context, name: K): Promise<Models[K]> {
    if (c.req.header("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
        throw new HTTPException(415);
    }
    const data = await c.req.json().catch(() => null);
    if (!ajv.validate("contract#/components/schemas/" + name, data)) {
        throw new HTTPException(422, { message: "Invalid request body" });
    }
    return data;
}

const isUuid = ajv.compile({ type: "string", format: "uuid" });
export function validateId(id: string) {
    if (!isUuid(id)) throw new HTTPException(422);
    return id;
}
