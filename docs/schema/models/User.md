<!-- Generated from apps/api/schema.zmodel. Do not edit. -->

[Index](../index.md) / [Models](../index.md#models) / `User`

# 🗃️ User <kbd>Model</kbd>

> 利用者のプロフィール。本人のみ参照でき、登録と変更は Better Auth が担当します。

**Defined in:** `schema.zmodel`

---

<details>
<summary>Declaration · <code>schema.zmodel</code></summary>

```prisma
model User {
  emailVerified Boolean @default(false)
  image String?
  accounts Account[]
  sessions Session[]
  @@allow('read', id == auth().id)
  @@api('none')
  id        String   @id @default(uuid()) @db.Uuid
  name      String
  email     String   @unique
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  groups    Group[]
}
```

</details>

> **On this page:** [Fields](#fields) · [Relationships](#relationships) · [Access Policies](#access-policies)

<a id="fields"></a>

## 📋 Fields

> All fields defined on this entity, including inherited fields from mixins and parent models.

| Field | Type | Required | Default | Attributes | Source | Description |
| --- | --- | --- | --- | --- | --- | --- |
| <a id="field-emailVerified"></a>`emailVerified` | `Boolean` | Yes | `false` | — | — | — |
| <a id="field-image"></a>`image` | `String?` | No | — | — | — | — |
| <a id="field-accounts"></a>`accounts` | [Account](./Account.md)[] | No | — | — | — | — |
| <a id="field-sessions"></a>`sessions` | [Session](./Session.md)[] | No | — | — | — | — |
| <a id="field-id"></a>`id` | `String` | Yes | `uuid()` | `@id`, `@db.Uuid` | — | — |
| <a id="field-name"></a>`name` | `String` | Yes | — | — | — | — |
| <a id="field-email"></a>`email` | `String` | Yes | — | `@unique` | — | — |
| <a id="field-createdAt"></a>`createdAt` | `DateTime` | Yes | `now()` | — | — | — |
| <a id="field-updatedAt"></a>`updatedAt` | `DateTime` | Yes | — | `@updatedAt` | — | — |
| <a id="field-groups"></a>`groups` | [Group](./Group.md)[] | No | — | — | — | — |

<a id="relationships"></a>

## 🔗 Relationships

> Foreign key relationships to other models in the schema.

| Field | Related Model | Type |
| --- | --- | --- |
| `accounts` | [Account](./Account.md) | One→Many |
| `groups` | [Group](./Group.md) | One→Many |
| `sessions` | [Session](./Session.md) | One→Many |

```mermaid
erDiagram
    User {
        Boolean emailVerified
        String image
        String id PK
        String name
        String email UK
        DateTime createdAt
        DateTime updatedAt
    }
    Account {
        String id
        String userId
        String accountId
        String providerId
        String accessToken
        String refreshToken
        String idToken
        DateTime accessTokenExpiresAt
        DateTime refreshTokenExpiresAt
        String scope
    }
    %% … and 3 more fields
    Group {
        String id
        String userId
        String name
        String description
        DateTime createdAt
        DateTime updatedAt
    }
    Session {
        String id
        String token
        String userId
        DateTime expiresAt
        String ipAddress
        String userAgent
        DateTime createdAt
        DateTime updatedAt
    }
    User ||--o{ Account : "accounts"
    User ||--o{ Group : "groups"
    User ||--o{ Session : "sessions"
```

<a id="access-policies"></a>

## 🔐 Access Policies

> ZenStack access control rules that determine who can read, create, update, or delete records.

> [!IMPORTANT]
> Operations are **denied by default**. `@@allow` rules grant access; `@@deny` rules override any allow.

| Operation | Rule | Effect |
| --- | --- | --- |
| read | `id == auth().id` | Allow |

---

<a id="references"></a>

## 📚 References

- [ZModel models — ZenStack documentation](https://zenstack.dev/docs/reference/zmodel/model)

---

Previous: [Session](./Session.md) · Next: [Verification](./Verification.md)
