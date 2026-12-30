<!-- Generated from apps/api/schema.zmodel. Do not edit. -->

[Index](../index.md) / [Models](../index.md#models) / `Account`

# 🗃️ Account <kbd>Model</kbd>

> 利用者と認証プロバイダーの紐付け。認証情報は Better Auth が管理します。

**Defined in:** `schema.zmodel`

---

<details>
<summary>Declaration · <code>schema.zmodel</code></summary>

```prisma
model Account {
  id String @id @default(uuid()) @db.Uuid
  userId String @db.Uuid
  accountId String
  providerId String
  accessToken String?
  refreshToken String?
  idToken String?
  accessTokenExpiresAt DateTime?
  refreshTokenExpiresAt DateTime?
  scope String?
  password String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  @@index([userId])
  @@unique([providerId, accountId])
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
| <a id="field-userId"></a>`userId` | `String` | Yes | — | `@db.Uuid` | — | — |
| <a id="field-accountId"></a>`accountId` | `String` | Yes | — | — | — | — |
| <a id="field-providerId"></a>`providerId` | `String` | Yes | — | — | — | — |
| <a id="field-accessToken"></a>`accessToken` | `String?` | No | — | — | — | — |
| <a id="field-refreshToken"></a>`refreshToken` | `String?` | No | — | — | — | — |
| <a id="field-idToken"></a>`idToken` | `String?` | No | — | — | — | — |
| <a id="field-accessTokenExpiresAt"></a>`accessTokenExpiresAt` | `DateTime?` | No | — | — | — | — |
| <a id="field-refreshTokenExpiresAt"></a>`refreshTokenExpiresAt` | `DateTime?` | No | — | — | — | — |
| <a id="field-scope"></a>`scope` | `String?` | No | — | — | — | — |
| <a id="field-password"></a>`password` | `String?` | No | — | — | — | — |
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
    Account {
        String id PK
        String userId FK
        String accountId
        String providerId
        String accessToken
        String refreshToken
        String idToken
        DateTime accessTokenExpiresAt
        DateTime refreshTokenExpiresAt
        String scope
        String password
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
    Account }o--|| User : "user"
```

<a id="indexes"></a>

## 📇 Indexes

> Database indexes defined on this model for query performance.

| Fields | Type |
| --- | --- |
| `[userId]` | Index |
| `[providerId, accountId]` | Unique |

---

<a id="references"></a>

## 📚 References

- [ZModel models — ZenStack documentation](https://zenstack.dev/docs/reference/zmodel/model)

---

Next: [Group](./Group.md)
