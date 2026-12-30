<!-- Generated from apps/api/schema.zmodel. Do not edit. -->

[Index](../index.md) / [Models](../index.md#models) / `Session`

# 🗃️ Session <kbd>Model</kbd>

> Better Auth が管理するログインセッション。公開 CRUD の対象外です。

**Defined in:** `schema.zmodel`

---

<details>
<summary>Declaration · <code>schema.zmodel</code></summary>

```prisma
model Session {
  id String @id @default(uuid()) @db.Uuid
  token String @unique
  userId String @db.Uuid
  expiresAt DateTime
  ipAddress String?
  userAgent String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  @@index([userId])
  @@api('none')
}
```

</details>

> **On this page:** [Fields](#fields) · [Relationships](#relationships) · [Indexes](#indexes)

<a id="fields"></a>

## 📋 Fields

> All fields defined on this entity, including inherited fields from mixins and parent models.

| Field | Type | Required | Default | Attributes | Source | Description |
| --- | --- | --- | --- | --- | --- | --- |
| <a id="field-id"></a>`id` | `String` | Yes | `uuid()` | `@id`, `@db.Uuid` | — | — |
| <a id="field-token"></a>`token` | `String` | Yes | — | `@unique` | — | — |
| <a id="field-userId"></a>`userId` | `String` | Yes | — | `@db.Uuid` | — | — |
| <a id="field-expiresAt"></a>`expiresAt` | `DateTime` | Yes | — | — | — | — |
| <a id="field-ipAddress"></a>`ipAddress` | `String?` | No | — | — | — | — |
| <a id="field-userAgent"></a>`userAgent` | `String?` | No | — | — | — | — |
| <a id="field-createdAt"></a>`createdAt` | `DateTime` | Yes | `now()` | — | — | — |
| <a id="field-updatedAt"></a>`updatedAt` | `DateTime` | Yes | — | `@updatedAt` | — | — |
| <a id="field-user"></a>`user` | [User](./User.md) | Yes | — | `@relation(fields: [userId], references: [id], onDelete: Cascade)` | — | — |

<a id="relationships"></a>

## 🔗 Relationships

> Foreign key relationships to other models in the schema.

| Field | Related Model | Type |
| --- | --- | --- |
| `user` | [User](./User.md) | Many→One |

```mermaid
erDiagram
    Session {
        String id PK
        String token UK
        String userId FK
        DateTime expiresAt
        String ipAddress
        String userAgent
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
    Session }o--|| User : "user"
```

<a id="indexes"></a>

## 📇 Indexes

> Database indexes defined on this model for query performance.

| Fields | Type |
| --- | --- |
| `[userId]` | Index |

---

<a id="references"></a>

## 📚 References

- [ZModel models — ZenStack documentation](https://zenstack.dev/docs/reference/zmodel/model)

---

Previous: [Purchase](./Purchase.md) · Next: [User](./User.md)
