<!-- Generated from apps/api/schema.zmodel. Do not edit. -->

[Index](../index.md) / [Types](../index.md#types) / `PlanData`

# PlanData <kbd>Type</kbd>

**Defined in:** `schema.zmodel`

<details>
<summary>Declaration · <code>schema.zmodel</code></summary>

```prisma
type PlanData {
  priority Int @gte(1) @lte(3)
  amount Float @gte(0)
  currency String @regex('^[A-Z]{3}$')
}
```

</details>

<a id="fields"></a>

## 📋 Fields

> All fields defined on this entity, including inherited fields from mixins and parent models.

| Field | Type | Required | Default | Attributes | Description |
| --- | --- | --- | --- | --- | --- |
| <a id="field-priority"></a>`priority` | `Int` | Yes | — | `@gte(1)`, `@lte(3)` | — |
| <a id="field-amount"></a>`amount` | `Float` | Yes | — | `@gte(0)` | — |
| <a id="field-currency"></a>`currency` | `String` | Yes | — | `@regex('^[A-Z]{3}$')` | — |

---

<a id="references"></a>

## 📚 References

- [ZModel types — ZenStack documentation](https://zenstack.dev/docs/reference/zmodel/type)

---

Previous: [ItemDetail](./ItemDetail.md) · Next: [PriorityBudget](./PriorityBudget.md)
