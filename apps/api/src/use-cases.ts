import { ORMError, ORMErrorReason, type ClientOptions, type ClientContract } from "@zenstackhq/orm";
import { Ajv } from "ajv";
import formats from "ajv-formats";
import type { SchemaType } from "@questory/ssot/schema";
import type { ExchangeRates, Item, ItemData, ItemPlan, Purchase, PurchaseData } from "@questory/ssot/models";

type Database = ClientContract<SchemaType>;
type Rates = Pick<ExchangeRates, "base" | "updatedAt"> & { rates: Record<string, number> };

function invalid(message: string): never {
    throw new ORMError(ORMErrorReason.INVALID_INPUT, message);
}

const ajv = formats.default(new Ajv());
const isUuid = ajv.compile({ type: "string", format: "uuid" });
const isTimestamp = ajv.compile({ type: "string", format: "date-time" });

function uuid(value: string) {
    if (!isUuid(value)) invalid("Invalid UUID");
    return value;
}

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

async function dashboard(db: Database) {
    const groups = await db.group.findMany({
        select: { id: true, name: true, items: { select: { purchase: { select: { id: true } } } } },
    });
    return {
        progress: progress(groups.flatMap(g => g.items)),
        groups: groups.map(({ id, name, items }) => ({ id, name, ...progress(items) })),
    };
}

let fetchedAt = 0;
let cached: Rates | undefined;
async function exchangeRates(): Promise<Rates> {
    if (cached && Date.now() - fetchedAt < 3600000) return cached;
    try {
        const res = await fetch("https://api.frankfurter.dev/v1/latest?base=JPY", {
            signal: AbortSignal.timeout(5000),
        });
        if (!res.ok) throw new Error();
        const { base, rates, date } = await res.json() as Rates & { date: string };
        if (base !== "JPY" || !Object.keys(rates).length ||
            !Object.values(rates).every(rate => Number.isFinite(rate) && rate > 0)) throw new Error();
        cached = { base, rates: { ...rates, JPY: 1 }, updatedAt: new Date(date).toISOString() };
        fetchedAt = Date.now();
        return cached;
    } catch {
        throw new Error("Exchange rates unavailable");
    }
}

async function groupDetail(db: Database, id: string) {
    const { name, items }: { name: string; items: FullItem[] } = await db.group.findUniqueOrThrow({
        where: { id }, include: { items: { include: details } },
    });
    const pending = items.filter(i => !i.purchase).flatMap(i => i.plans);
    const rates = pending.some(p => p.currency !== "JPY") ? (await exchangeRates()).rates : { JPY: 1 };
    const priorities = [1, 2, 3].map(priority => {
        let total = 0;
        for (const plan of pending.filter(p => p.priority === priority)) {
            const rate = rates[plan.currency];
            if (!rate) invalid("Unsupported currency");
            total += Number(plan.amount) / rate;
        }
        return { priority, remainingBudget: Math.round(total), currency: "JPY" };
    });
    return { id, name, progress: progress(items), priorities, items: items.map(itemView) };
}

async function getItem(db: Database, id: string) {
    return itemView(await db.item.findUniqueOrThrow({ where: { id }, include: details }));
}

async function saveItem(db: Database, target: { groupId: string } | { itemId: string },
    { name, description, url, plans }: ItemData) {
    if (plans.length !== 3 || ![1, 2, 3].every(priority => plans.some(p => p.priority === priority))) {
        invalid("Provide one plan for each priority 1, 2 and 3");
    }
    if (plans.some(plan => plan.currency !== "JPY")) {
        const { rates } = await exchangeRates();
        if (plans.some(plan => !rates[plan.currency])) invalid("Unsupported currency");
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

async function purchaseItem(db: Database, itemId: string,
    { amount, currency, purchasedAt, memo }: PurchaseData) {
    if (!isTimestamp(purchasedAt)) {
        invalid("Invalid purchase timestamp");
    }
    await db.item.findUniqueOrThrow({ where: { id: itemId } });
    return purchaseView(await db.purchase.create({
        data: { itemId, amount, currency, purchasedAt: new Date(purchasedAt), memo },
    }));
}

export const procedures = {
    dashboard: ({ client }) => dashboard(client),
    groupDetail: ({ client, args }) => groupDetail(client, uuid(args.groupId)),
    getItem: ({ client, args }) => getItem(client, uuid(args.itemId)),
    exchangeRates,
    createItem: ({ client, args }) => saveItem(client, { groupId: uuid(args.groupId) }, args.data),
    updateItem: ({ client, args }) => saveItem(client, { itemId: uuid(args.itemId) }, args.data),
    purchaseItem: ({ client, args }) => purchaseItem(client, uuid(args.itemId), args.data),
    cancelPurchase: async ({ client, args }) => {
        await client.purchase.delete({ where: { itemId: uuid(args.itemId) } });
        return true;
    },
} satisfies ClientOptions<SchemaType>["procedures"];
