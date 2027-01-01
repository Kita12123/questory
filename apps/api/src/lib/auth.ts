import { betterAuth } from "better-auth";
import { openAPI } from "better-auth/plugins";
import { schema } from "@questory/ssot/schema";
import { pool } from "./db.js";

export const webOrigin = process.env.WEB_ORIGIN ?? "http://localhost:5173";
export const baseURL = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
if ((process.env.BETTER_AUTH_SECRET?.length ?? 0) < 32) {
    throw new Error("Set BETTER_AUTH_SECRET to at least 32 random characters");
}

export const auth = betterAuth({
    baseURL,
    trustedOrigins: [webOrigin],
    database: pool,
    advanced: {
        database: { generateId: () => crypto.randomUUID() },
        // Render Free accepts public ingress through Cloudflare only. Never fall
        // back to a client-supplied X-Forwarded-For chain or guessed proxy CIDRs.
        ipAddress: process.env.RENDER === "true" ? { ipAddressHeaders: ["cf-connecting-ip"] } : undefined,
    },
    user: { modelName: schema.models.User.name },
    session: { modelName: schema.models.Session.name },
    account: { modelName: schema.models.Account.name },
    verification: { modelName: schema.models.Verification.name },
    emailAndPassword: { enabled: true, autoSignIn: false },
    plugins: [openAPI()],
});
