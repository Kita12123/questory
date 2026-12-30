<!-- Generated from apps/api/schema.zmodel. Do not edit. -->

[Index](../index.md) / [Types](../index.md#types) / `GroupDetail`

# GroupDetail <kbd>Type</kbd>

**Defined in:** `schema.zmodel`

<details>
<summary>Declaration · <code>schema.zmodel</code></summary>

```prisma
type GroupDetail {
  id String
  name String
  progress Progress
  priorities PriorityBudget[]
  items ItemDetail[]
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
| <a id="field-progress"></a>`progress` | Progress | Yes | — | — | — |
| <a id="field-priorities"></a>`priorities` | PriorityBudget[] | No | — | — | — |
| <a id="field-items"></a>`items` | ItemDetail[] | No | — | — | — |

---

<a id="references"></a>

## 📚 References

- [ZModel types — ZenStack documentation](https://zenstack.dev/docs/reference/zmodel/type)

---

Previous: [ExchangeRates](./ExchangeRates.md) · Next: [GroupProgress](./GroupProgress.md)
