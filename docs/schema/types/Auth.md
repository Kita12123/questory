<!-- Generated from apps/api/schema.zmodel. Do not edit. -->

[Index](../index.md) / [Types](../index.md#types) / `Auth`

# Auth <kbd>Type</kbd>

> Better Auth のセッションから取得し、所有者の判定に使うユーザー ID。

**Defined in:** `schema.zmodel`

<details>
<summary>Declaration · <code>schema.zmodel</code></summary>

```prisma
type Auth {
  id String
  @@auth
}
```

</details>

<a id="fields"></a>

## 📋 Fields

> All fields defined on this entity, including inherited fields from mixins and parent models.

| Field | Type | Required | Default | Attributes | Description |
| --- | --- | --- | --- | --- | --- |
| <a id="field-id"></a>`id` | `String` | Yes | — | — | — |

---

<a id="references"></a>

## 📚 References

- [ZModel types — ZenStack documentation](https://zenstack.dev/docs/reference/zmodel/type)

---

Next: [Dashboard](./Dashboard.md)
