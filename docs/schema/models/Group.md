<!-- Generated from apps/api/schema.zmodel. Do not edit. -->

[Index](../index.md) / [Models](../index.md#models) / `Group`

# 🗃️ Group <kbd>Model</kbd>

> 利用者ごとに欲しいものをまとめるグループ。所有者と ID は変更できません。

**Defined in:** `schema.zmodel`

---

<details>
<summary>Declaration · <code>schema.zmodel</code></summary>

```prisma
model Group {
  @@api('all')
  @@allow('all', auth() != null && userId == auth().id)

  id          String   @id @default(uuid()) @db.Uuid @deny('update', true)
  userId      String   @db.Uuid @deny('update', true)
  name        String @length(1, 100)
  description String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  items       Item[]

  @@index([userId])
}
```

</details>

> **On this page:** [Fields](#fields) · [Relationships](#relationships) · [Access Policies](#access-policies) · [Indexes](#indexes) · [Validation Rules](#validation-rules)

<a id="fields"></a>

## 📋 Fields

> All fields defined on this entity, including inherited fields from mixins and parent models.

| Field | Type | Required | Default | Attributes | Source | Description |
| --- | --- | --- | --- | --- | --- | --- |
| <a id="field-id"></a>`id` | `String` | Yes | `uuid()` | `@id`, `@db.Uuid`, `@deny('update', true)` | — | — |
| <a id="field-userId"></a>`userId` | `String` | Yes | — | `@db.Uuid`, `@deny('update', true)` | — | — |
| <a id="field-name"></a>`name` | `String` | Yes | — | `@length(1, 100)` | — | — |
| <a id="field-description"></a>`description` | `String?` | No | — | — | — | — |
| <a id="field-createdAt"></a>`createdAt` | `DateTime` | Yes | `now()` | — | — | — |
| <a id="field-updatedAt"></a>`updatedAt` | `DateTime` | Yes | — | `@updatedAt` | — | — |
| <a id="field-user"></a>`user` | [User](./User.md) | Yes | — | `@relation(fields: [userId], references: [id], onDelete: Cascade)` | — | — |
| <a id="field-items"></a>`items` | [Item](./Item.md)[] | No | — | — | — | — |

<a id="relationships"></a>

## 🔗 Relationships

> Foreign key relationships to other models in the schema.

| Field | Related Model | Type |
| --- | --- | --- |
| `items` | [Item](./Item.md) | One→Many |
| `user` | [User](./User.md) | Many→One |

```mermaid
erDiagram
    Group {
        String id PK
        String userId FK
        String name
        String description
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
    User {
        Boolean emailVerified
        String image
        String id
        String name
        String email
        DateTime createdAt
        DateTime updatedAt
    }
    Group ||--o{ Item : "items"
    Group }o--|| User : "user"
```

<a id="access-policies"></a>

## 🔐 Access Policies

> ZenStack access control rules that determine who can read, create, update, or delete records.

> [!IMPORTANT]
> Operations are **denied by default**. `@@allow` rules grant access; `@@deny` rules override any allow.

| Operation | Rule | Effect |
| --- | --- | --- |
| all | `auth() != null && userId == auth().id` | Allow |

<a id="indexes"></a>

## 📇 Indexes

> Database indexes defined on this model for query performance.

| Fields | Type |
| --- | --- |
| `[userId]` | Index |

<a id="validation-rules"></a>

## ✅ Validation Rules

> Field-level and model-level validation constraints enforced at the ORM layer.

| Field | Rule |
| --- | --- |
| `name` | `@length` |

---

<a id="references"></a>

## 📚 References

- [ZModel models — ZenStack documentation](https://zenstack.dev/docs/reference/zmodel/model)

---

Previous: [Account](./Account.md) · Next: [Item](./Item.md)
