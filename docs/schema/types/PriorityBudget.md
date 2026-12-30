<!-- Generated from apps/api/schema.zmodel. Do not edit. -->

[Index](../index.md) / [Types](../index.md#types) / `PriorityBudget`

# PriorityBudget <kbd>Type</kbd>

**Defined in:** `schema.zmodel`

<details>
<summary>Declaration · <code>schema.zmodel</code></summary>

```prisma
type PriorityBudget {
  priority Int
  remainingBudget Float
  currency String
}
```

</details>

<a id="fields"></a>

## 📋 Fields

> All fields defined on this entity, including inherited fields from mixins and parent models.

| Field | Type | Required | Default | Attributes | Description |
| --- | --- | --- | --- | --- | --- |
| <a id="field-priority"></a>`priority` | `Int` | Yes | — | — | — |
| <a id="field-remainingBudget"></a>`remainingBudget` | `Float` | Yes | — | — | — |
| <a id="field-currency"></a>`currency` | `String` | Yes | — | — | — |

---

<a id="references"></a>

## 📚 References

- [ZModel types — ZenStack documentation](https://zenstack.dev/docs/reference/zmodel/type)

---

Previous: [PlanData](./PlanData.md) · Next: [Progress](./Progress.md)
