import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { schema } from "../src/generated/zenstack/schema.ts";

const dir = fileURLToPath(new URL("../../../docs/schema/", import.meta.url));
const erd = readFileSync(join(dir, "schema-erd.mmd"), "utf8").trim();

// The plugin infers both ends of a 1:1 relationship from one field.
// Consult the inverse field for the left-hand side of each Mermaid edge.
function fixEdge(edge, source, target, name) {
    const field = schema.models[source]?.fields[name];
    const inverse = schema.models[target]?.fields[field?.relation?.opposite];
    if (!inverse || field.array || inverse.array) return edge;
    return `${source} ${inverse.optional ? "|o" : "||"}--${field.optional ? "o|" : "||"} ${target} : "${name}"`;
}

for (const file of readdirSync(dir, { recursive: true })) {
    if (!/\.(md|mmd)$/.test(file)) continue;
    const path = join(dir, file);
    let doc = readFileSync(path, "utf8");
    if (file === "index.md") {
        doc = doc.replace("> [Mermaid source]", "```mermaid\n" + erd + "\n```\n\n> [Mermaid source]");
    }
    // Drop volatile generation dates and timings so identical inputs produce no Git diff.
    doc = doc.replace(/^```\n\/\/[^]*?DO NOT MODIFY[^]*?\n```/, "<!-- Generated from apps/api/schema.zmodel. Do not edit. -->")
        .replace(/\n---\n\n<details>\n<summary>Generation Stats<\/summary>[^]*$/, "")
        .replace(/(\w+) [|o]+--[|o]+ (\w+) : "(\w+)"/g, fixEdge);
    writeFileSync(path, doc.trimEnd() + "\n");
}
