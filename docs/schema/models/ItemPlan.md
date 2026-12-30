<!-- Generated from apps/api/schema.zmodel. Do not edit. -->

[Index](../index.md) / [Models](../index.md#models) / `ItemPlan`

# 🗃️ ItemPlan <kbd>Model</kbd>

> 商品の優先度別の予算案。業務 API では優先度 1・2・3 を各 1 件登録します。

**Defined in:** `schema.zmodel`

---

<details>
<summary>Declaration · <code>schema.zmodel</code></summary>

```prisma
model ItemPlan {
  @@api('read')
  @@allow('all', auth() != null && item.group.userId == auth().id)

  id        String   @id @default(uuid()) @db.Uuid
  itemId    String   @db.Uuid
  priority  Int
  amount    Decimal
  currency  String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  item      Item     @relation(fields: [itemId], references: [id], onDelete: Cascade)

  @@unique([itemId, priority])
  @@index([itemId])
}
```

</details>

> **On this page:** [Fields](#fields) · [Relationships](#relationships) · [Access Policies](#access-policies) · [Indexes](#indexes)

<a id="fields"></a>

## 📋 Fields

> All fields defined on this entity, including inherited fields from mixins and parent models.

| Field | Type | Required | Default | Attributes | Source | Description |
| --- | --- | --- | --- | --- | --- | --- |
| <a id="field-id"></a>`id` | `String` | Yes | `uuid()` | `@id`, `@db.Uuid` | — | — |
| <a id="field-itemId"></a>`itemId` | `String` | Yes | — | `@db.Uuid` | — | — |
| <a id="field-priority"></a>`priority` | `Int` | Yes | — | — | — | — |
| <a id="field-amount"></a>`amount` | `Decimal` | Yes | — | — | — | — |
| <a id="field-currency"></a>`currency` | `String` | Yes | — | — | — | — |
| <a id="field-createdAt"></a>`createdAt` | `DateTime` | Yes | `now()` | — | — | — |
| <a id="field-updatedAt"></a>`updatedAt` | `DateTime` | Yes | — | `@updatedAt` | — | — |
| <a id="field-item"></a>`item` | [Item](./Item.md) | Yes | — | `@relation(fields: [itemId], references: [id], onDelete: Cascade)` | — | — |

<a id="relationships"></a>

## 🔗 Relationships

> Foreign key relationships to other models in the schema.

| Field | Related Model | Type |
| --- | --- | --- |
| `item` | [Item](./Item.md) | Many→One |

```mermaid
erDiagram
    ItemPlan {
        String id PK
        String itemId FK
        Int priority
        Decimal amount
        String currency
        DateTime createdAt
        DateTime updatedAt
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
    ItemPlan }o--|| Item : "item"
```

<a id="access-policies"></a>

## 🔐 Access Policies

> ZenStack access control rules that determine who can read, create, update, or delete records.

> [!IMPORTANT]
> Operations are **denied by default**. `@@allow` rules grant access; `@@deny` rules override any allow.

| Operation | Rule | Effect |
| --- | --- | --- |
| all | `auth() != null && item.group.userId == auth().id` | Allow |

<a id="indexes"></a>

## 📇 Indexes

> Database indexes defined on this model for query performance.

| Fields | Type |
| --- | --- |
| `[itemId, priority]` | Unique |
| `[itemId]` | Index |

---

<a id="references"></a>

## 📚 References

- [ZModel models — ZenStack documentation](https://zenstack.dev/docs/reference/zmodel/model)

---

Previous: [Item](./Item.md) · Next: [Purchase](./Purchase.md)
