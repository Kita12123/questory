<!-- Generated from apps/api/schema.zmodel. Do not edit. -->

[Index](../index.md) / [Types](../index.md#types) / `PurchaseData`

# PurchaseData <kbd>Type</kbd>

**Defined in:** `schema.zmodel`

<details>
<summary>Declaration · <code>schema.zmodel</code></summary>

```prisma
type PurchaseData {
  amount Float @gte(0)
  currency String @regex('^[A-Z]{3}$')
  purchasedAt String
  memo String?
}
```

</details>

<a id="fields"></a>

## 📋 Fields

> All fields defined on this entity, including inherited fields from mixins and parent models.

| Field | Type | Required | Default | Attributes | Description |
| --- | --- | --- | --- | --- | --- |
| <a id="field-amount"></a>`amount` | `Float` | Yes | — | `@gte(0)` | — |
| <a id="field-currency"></a>`currency` | `String` | Yes | — | `@regex('^[A-Z]{3}$')` | — |
| <a id="field-purchasedAt"></a>`purchasedAt` | `String` | Yes | — | — | — |
| <a id="field-memo"></a>`memo` | `String?` | No | — | — | — |

---

<a id="references"></a>

## 📚 References

- [ZModel types — ZenStack documentation](https://zenstack.dev/docs/reference/zmodel/type)

---

Previous: [Progress](./Progress.md) · Next: [PurchaseDetail](./PurchaseDetail.md)
