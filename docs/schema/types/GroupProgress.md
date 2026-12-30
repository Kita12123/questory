<!-- Generated from apps/api/schema.zmodel. Do not edit. -->

[Index](../index.md) / [Types](../index.md#types) / `GroupProgress`

# GroupProgress <kbd>Type</kbd>

**Defined in:** `schema.zmodel`

<details>
<summary>Declaration · <code>schema.zmodel</code></summary>

```prisma
type GroupProgress {
  id String
  name String
  purchasedItems Int
  totalItems Int
  percentage Float
}
```

</details>

<a id="fields"></a>

## 📋 Fields

> All fields defined on this entity, including inherited fields from mixins and parent models.

| Field | Type | Required | Default | Attributes | Description |
| --- | --- | --- | --- | --- | --- |
| <a id="field-id"></a>`id` | `String` | Yes | — | — | — |
| <a id="field-name"></a>`name` | `String` | Yes | — | — | — |
| <a id="field-purchasedItems"></a>`purchasedItems` | `Int` | Yes | — | — | — |
| <a id="field-totalItems"></a>`totalItems` | `Int` | Yes | — | — | — |
| <a id="field-percentage"></a>`percentage` | `Float` | Yes | — | — | — |

---

<a id="references"></a>

## 📚 References

- [ZModel types — ZenStack documentation](https://zenstack.dev/docs/reference/zmodel/type)

---

Previous: [GroupDetail](./GroupDetail.md) · Next: [ItemData](./ItemData.md)
