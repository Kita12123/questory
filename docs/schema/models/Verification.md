<!-- Generated from apps/api/schema.zmodel. Do not edit. -->

[Index](../index.md) / [Models](../index.md#models) / `Verification`

# 🗃️ Verification <kbd>Model</kbd>

> Better Auth が管理する有効期限付きの検証データ。公開 CRUD の対象外です。

**Defined in:** `schema.zmodel`

---

<details>
<summary>Declaration · <code>schema.zmodel</code></summary>

```prisma
model Verification {
  id String @id @default(uuid()) @db.Uuid
  identifier String
  value String
  expiresAt DateTime
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  @@index([identifier])
  @@api('none')
}
```

</details>

> **On this page:** [Fields](#fields) · [Indexes](#indexes)

<a id="fields"></a>

## 📋 Fields

> All fields defined on this entity, including inherited fields from mixins and parent models.

| Field | Type | Required | Default | Attributes | Source | Description |
| --- | --- | --- | --- | --- | --- | --- |
| <a id="field-id"></a>`id` | `String` | Yes | `uuid()` | `@id`, `@db.Uuid` | — | — |
| <a id="field-identifier"></a>`identifier` | `String` | Yes | — | — | — | — |
| <a id="field-value"></a>`value` | `String` | Yes | — | — | — | — |
| <a id="field-expiresAt"></a>`expiresAt` | `DateTime` | Yes | — | — | — | — |
| <a id="field-createdAt"></a>`createdAt` | `DateTime` | Yes | `now()` | — | — | — |
| <a id="field-updatedAt"></a>`updatedAt` | `DateTime` | Yes | — | `@updatedAt` | — | — |

<a id="indexes"></a>

## 📇 Indexes

> Database indexes defined on this model for query performance.

| Fields | Type |
| --- | --- |
| `[identifier]` | Index |

---

<a id="references"></a>

## 📚 References

- [ZModel models — ZenStack documentation](https://zenstack.dev/docs/reference/zmodel/model)

---

Previous: [User](./User.md)
