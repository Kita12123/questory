<!-- Generated from apps/api/schema.zmodel. Do not edit. -->

[Index](../index.md) / [Models](../index.md#models) / `Item`

# 🗃️ Item <kbd>Model</kbd>

> グループに属する商品。予算案と一緒に業務 API から登録・更新します。

**Defined in:** `schema.zmodel`

---

<details>
<summary>Declaration · <code>schema.zmodel</code></summary>

```prisma
model Item {
  @@api('read,delete')
  @@allow('all', auth() != null && group.userId == auth().id)

  id          String   @id @default(uuid()) @db.Uuid
  groupId     String   @db.Uuid
  name        String
  description String?
  url         String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  group       Group      @relation(fields: [groupId], references: [id], onDelete: Cascade)
  plans       ItemPlan[]
  purchase    Purchase?

  @@index([groupId])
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
| <a id="field-groupId"></a>`groupId` | `String` | Yes | — | `@db.Uuid` | — | — |
| <a id="field-name"></a>`name` | `String` | Yes | — | — | — | — |
| <a id="field-description"></a>`description` | `String?` | No | — | — | — | — |
| <a id="field-url"></a>`url` | `String?` | No | — | — | — | — |
| <a id="field-createdAt"></a>`createdAt` | `DateTime` | Yes | `now()` | — | — | — |
| <a id="field-updatedAt"></a>`updatedAt` | `DateTime` | Yes | — | `@updatedAt` | — | — |
| <a id="field-group"></a>`group` | [Group](./Group.md) | Yes | — | `@relation(fields: [groupId], references: [id], onDelete: Cascade)` | — | — |
| <a id="field-plans"></a>`plans` | [ItemPlan](./ItemPlan.md)[] | No | — | — | — | — |
| <a id="field-purchase"></a>`purchase` | [Purchase](./Purchase.md)? | No | — | — | — | — |

<a id="relationships"></a>

## 🔗 Relationships

> Foreign key relationships to other models in the schema.

| Field | Related Model | Type |
| --- | --- | --- |
| `group` | [Group](./Group.md) | Many→One |
| `plans` | [ItemPlan](./ItemPlan.md) | One→Many |
| `purchase` | [Purchase](./Purchase.md) | One→One? |

```mermaid
erDiagram
    Item {
        String id PK
        String groupId FK
        String name
        String description
        String url
        DateTime createdAt
        DateTime updatedAt
    }
    Group {
        String id
        String userId
        String name
        String description
        DateTime createdAt
        DateTime updatedAt
    }
    ItemPlan {
        String id
        String itemId
        Int priority
        Decimal amount
        String currency
        DateTime createdAt
        DateTime updatedAt
    }
    Purchase {
        String id
        String itemId
        Decimal amount
        String currency
        DateTime purchasedAt
        String memo
        DateTime createdAt
    }
    Item }o--|| Group : "group"
    Item ||--o{ ItemPlan : "plans"
    Item ||--o| Purchase : "purchase"
```

<a id="access-policies"></a>

## 🔐 Access Policies

> ZenStack access control rules that determine who can read, create, update, or delete records.

> [!IMPORTANT]
> Operations are **denied by default**. `@@allow` rules grant access; `@@deny` rules override any allow.

| Operation | Rule | Effect |
| --- | --- | --- |
| all | `auth() != null && group.userId == auth().id` | Allow |

<a id="indexes"></a>

## 📇 Indexes

> Database indexes defined on this model for query performance.

| Fields | Type |
| --- | --- |
| `[groupId]` | Index |

---

<a id="references"></a>

## 📚 References

- [ZModel models — ZenStack documentation](https://zenstack.dev/docs/reference/zmodel/model)

---

Previous: [Group](./Group.md) · Next: [ItemPlan](./ItemPlan.md)
