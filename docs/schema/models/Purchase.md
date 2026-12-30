<!-- Generated from apps/api/schema.zmodel. Do not edit. -->

[Index](../index.md) / [Models](../index.md#models) / `Purchase`

# 🗃️ Purchase <kbd>Model</kbd>

> 商品の購入記録。商品ごとに最大 1 件で、取り消すと未購入に戻ります。

**Defined in:** `schema.zmodel`

---

<details>
<summary>Declaration · <code>schema.zmodel</code></summary>

```prisma
model Purchase {
  @@api('read')
  @@allow('all', auth() != null && item.group.userId == auth().id)

  id          String   @id @default(uuid()) @db.Uuid
  itemId      String   @unique @db.Uuid
  amount      Decimal
  currency    String
  purchasedAt DateTime @default(now())
  memo        String?
  createdAt   DateTime @default(now())

  item        Item     @relation(fields: [itemId], references: [id], onDelete: Cascade)
}
```

</details>

> **On this page:** [Fields](#fields) · [Relationships](#relationships) · [Access Policies](#access-policies)

<a id="fields"></a>

## 📋 Fields

> All fields defined on this entity, including inherited fields from mixins and parent models.

| Field | Type | Required | Default | Attributes | Source | Description |
| --- | --- | --- | --- | --- | --- | --- |
| <a id="field-id"></a>`id` | `String` | Yes | `uuid()` | `@id`, `@db.Uuid` | — | — |
| <a id="field-itemId"></a>`itemId` | `String` | Yes | — | `@unique`, `@db.Uuid` | — | — |
| <a id="field-amount"></a>`amount` | `Decimal` | Yes | — | — | — | — |
| <a id="field-currency"></a>`currency` | `String` | Yes | — | — | — | — |
| <a id="field-purchasedAt"></a>`purchasedAt` | `DateTime` | Yes | `now()` | — | — | — |
| <a id="field-memo"></a>`memo` | `String?` | No | — | — | — | — |
| <a id="field-createdAt"></a>`createdAt` | `DateTime` | Yes | `now()` | — | — | — |
| <a id="field-item"></a>`item` | [Item](./Item.md) | Yes | — | `@relation(fields: [itemId], references: [id], onDelete: Cascade)` | — | — |

<a id="relationships"></a>

## 🔗 Relationships

> Foreign key relationships to other models in the schema.

| Field | Related Model | Type |
| --- | --- | --- |
| `item` | [Item](./Item.md) | One→One |

```mermaid
erDiagram
    Purchase {
        String id PK
        String itemId UK
        Decimal amount
        String currency
        DateTime purchasedAt
        String memo
        DateTime createdAt
    }
    Item {
        String id
        String groupId
        String name
        String description
        String url
        DateTime createdAt
        DateTime updatedAt
    }
    Purchase |o--|| Item : "item"
```

<a id="access-policies"></a>

## 🔐 Access Policies

> ZenStack access control rules that determine who can read, create, update, or delete records.

> [!IMPORTANT]
> Operations are **denied by default**. `@@allow` rules grant access; `@@deny` rules override any allow.

| Operation | Rule | Effect |
| --- | --- | --- |
| all | `auth() != null && item.group.userId == auth().id` | Allow |

---

<a id="references"></a>

## 📚 References

- [ZModel models — ZenStack documentation](https://zenstack.dev/docs/reference/zmodel/model)

---

Previous: [ItemPlan](./ItemPlan.md) · Next: [Session](./Session.md)
