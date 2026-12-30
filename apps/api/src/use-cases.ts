import { HTTPException } from "hono/http-exception";
import type { Database } from "./lib/db.js";
import type { Models } from "./lib/contract.js";
import type { Item, ItemPlan, Purchase } from "./generated/zenstack/models.js";

const details = { plans: { orderBy: { priority: "asc" } }, purchase: true } as const;
type FullItem = Item & { plans: ItemPlan[]; purchase: Purchase | null };

function purchaseView({ id, amount, currency, purchasedAt, memo }: Purchase) {
    return { id, amount: Number(amount), currency, purchasedAt: purchasedAt.toISOString(), memo };
}

function itemView({ id, name, description, url, plans, purchase }: FullItem) {
    return {
        id, name, description, url,
        plans: plans.map(({ priority, amount, currency }) => ({ priority, amount: Number(amount), currency })),
        purchase: purchase && purchaseView(purchase),
    };
}

function progress(items: { purchase: unknown }[]) {
    const purchasedItems = items.filter(item => item.purchase).length;
    const totalItems = items.length;
    return { purchasedItems, totalItems, percentage: totalItems ? 100 * purchasedItems / totalItems : 0 };
}

export async function dashboard(db: Database) {
    const groups = await db.group.findMany({
        select: { id: true, name: true, items: { select: { purchase: { select: { id: true } } } } },
    });
    return {
        progress: progress(groups.flatMap(g => g.items)),
        groups: groups.map(({ id, name, items }) => ({ id, name, ...progress(items) })),
    };
}

let fetchedAt = 0;
let cached: Models["ExchangeRates"] | undefined;
export async function exchangeRates(): Promise<Models["ExchangeRates"]> {
    if (cached && Date.now() - fetchedAt < 3600000) return cached;
    try {
        const res = await fetch("https://api.frankfurter.dev/v1/latest?base=JPY", {
            signal: AbortSignal.timeout(5000),
        });
        if (!res.ok) throw new Error();
        const { base, rates, date } = await res.json() as Models["ExchangeRates"] & { date: string };
        if (base !== "JPY" || !Object.keys(rates).length ||
            !Object.values(rates).every(rate => Number.isFinite(rate) && rate > 0)) throw new Error();
        cached = { base, rates: { ...rates, JPY: 1 }, updatedAt: new Date(date).toISOString() };
        fetchedAt = Date.now();
        return cached;
    } catch {
        throw new HTTPException(503, { message: "Exchange rates unavailable" });
    }
}

export async function groupDetail(db: Database, id: string) {
    const { name, items }: { name: string; items: FullItem[] } = await db.group.findUniqueOrThrow({
        where: { id }, include: { items: { include: details } },
    });
    const pending = items.filter(i => !i.purchase).flatMap(i => i.plans);
    const rates = pending.some(p => p.currency !== "JPY") ? (await exchangeRates()).rates : { JPY: 1 };
    const priorities = [1, 2, 3].map(priority => {
        let total = 0;
        for (const plan of pending.filter(p => p.priority === priority)) {
            const rate = rates[plan.currency];
            if (!rate) throw new HTTPException(422, { message: "Unsupported currency" });
            total += Number(plan.amount) / rate;
        }
        return { priority, remainingBudget: Math.round(total), currency: "JPY" };
    });
    return { id, name, progress: progress(items), priorities, items: items.map(itemView) };
}

export async function getItem(db: Database, id: string) {
    return itemView(await db.item.findUniqueOrThrow({ where: { id }, include: details }));
}

export async function saveItem(db: Database, target: { groupId: string } | { itemId: string },
    { name, description, url, plans }: Models["CreateItemRequest"]) {
    if (new Set(plans.map(p => p.priority)).size !== 3) throw new HTTPException(422);
    if (plans.some(plan => plan.currency !== "JPY")) {
        const { rates } = await exchangeRates();
        if (plans.some(plan => !rates[plan.currency])) throw new HTTPException(422, { message: "Unsupported currency" });
    }
    const data = { name, description: description ?? null, url: url ?? null };
    return db.$transaction(async tx => {
        let id: string;
        if ("groupId" in target) {
            await tx.group.findUniqueOrThrow({ where: { id: target.groupId } });
            ({ id } = await tx.item.create({ data: { ...data, groupId: target.groupId } }));
        } else {
            id = target.itemId;
            await tx.item.update({ where: { id }, data });
            await tx.itemPlan.deleteMany({ where: { itemId: id } });
        }
        for (const { priority, amount, currency } of plans) {
            await tx.itemPlan.create({ data: { itemId: id, priority, amount, currency } });
        }
        return itemView(await tx.item.findUniqueOrThrow({ where: { id }, include: details }));
    });
}

export async function purchaseItem(db: Database, itemId: string,
    { amount, currency, purchasedAt, memo }: Models["CreatePurchaseRequest"]) {
    await db.item.findUniqueOrThrow({ where: { id: itemId } });
    return purchaseView(await db.purchase.create({
        data: { itemId, amount, currency, purchasedAt: new Date(purchasedAt), memo },
    }));
}
