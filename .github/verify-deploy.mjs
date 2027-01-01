import { appendFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import { pathToFileURL } from "node:url";

const retryable = new Set([408, 429, 500, 502, 503, 504]);

export async function verify(site, expected, { budget = 1_200_000, interval = 15_000 } = {}) {
    if (!/^[a-f0-9]{40}$/.test(expected)) throw Error("Missing or invalid GITHUB_SHA");
    const deadline = performance.now() + budget;
    let path = "/live";
    let last = "No response";
    for (let attempt = 1; performance.now() < deadline; attempt++) {
        const start = performance.now();
        const timeout = Math.ceil(Math.min(90_000, deadline - start));
        let status = 0, sha = "missing", reason;
        try {
            const res = await fetch(site + path, {
                signal: AbortSignal.timeout(timeout), redirect: "manual", cache: "no-store",
            });
            status = res.status;
            const header = res.headers.get("x-deploy-commit");
            if (header) sha = /^[a-f0-9]{40}$/.test(header) ? header : "invalid";
            const body = await res.text();
            if (status !== 200) reason = "HTTP error";
            else if (sha !== expected) reason = "Waiting for target SHA";
            else if (path === "/health" && JSON.parse(body)?.database !== "ok") reason = "Database not ready";
        } catch (error) {
            if (error instanceof SyntaxError) reason = "Invalid health JSON";
            else if (error instanceof TypeError || error.name === "TimeoutError") {
                reason = error.cause?.code ?? error.name;
            } else throw error;
        }
        last = `#${attempt} ${path} HTTP=${status || "none"} ${Math.round(performance.now() - start)}ms SHA=${sha} ${reason ?? "OK"}`;
        console.log(last);
        if (performance.now() >= deadline) break;
        if (!reason) {
            if (path === "/health") return last;
            path = "/health";
            continue;
        }
        if (status && status !== 200 && !retryable.has(status)) throw Error(last);
        if (status === 200 && sha !== expected) path = "/live";
        await sleep(Math.min(interval, deadline - performance.now()));
    }
    throw Error(`Timeout after ${budget / 1000}s. Last probe: ${last}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const { SITE, GITHUB_SHA, GITHUB_STEP_SUMMARY } = process.env;
    console.log(`Checking ${SITE} for ${GITHUB_SHA} (20 minute limit)`);
    let result;
    try {
        result = "Passed — " + await verify(SITE, GITHUB_SHA);
    } catch (error) {
        result = "Failed — " + error.message;
        console.error("::error::" + result);
        process.exitCode = 1;
    }
    if (GITHUB_STEP_SUMMARY) appendFileSync(GITHUB_STEP_SUMMARY,
        `## Render verification\n\nTarget ${GITHUB_SHA}\n\n${result}\n`);
}
