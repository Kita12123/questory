import type { ClientContract, ClientOptions } from "@zenstackhq/orm";
import type { SchemaType } from "./generated/schema.js";
import type { apiSlicing } from "./generated/api-slicing.generated.js";

export const rpcPath = "/api/crud";

type PublicApi = typeof apiSlicing;
export type PublicClient = ClientContract<SchemaType, ClientOptions<SchemaType> & { slicing: PublicApi }>;
export type Procedures = Pick<PublicClient["$procs"], PublicApi["includedProcedures"][number]>;
export type Mutation = {
    [K in keyof Procedures]: SchemaType["procedures"][K] extends { mutation: true } ? K : never
}[keyof Procedures];
export type Query = Exclude<keyof Procedures, Mutation>;
