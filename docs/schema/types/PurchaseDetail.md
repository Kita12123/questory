<!-- Generated from apps/api/schema.zmodel. Do not edit. -->

[Index](../index.md) / [Types](../index.md#types) / `PurchaseDetail`

# PurchaseDetail <kbd>Type</kbd>

**Defined in:** `schema.zmodel`

<details>
<summary>Declaration · <code>schema.zmodel</code></summary>

```prisma
type PurchaseDetail {
  id String
  amount Float
  currency String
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
| <a id="field-id"></a>`id` | `String` | Yes | — | — | — |
| <a id="field-amount"></a>`amount` | `Float` | Yes | — | — | — |
| <a id="field-currency"></a>`currency` | `String` | Yes | — | — | — |
| <a id="field-purchasedAt"></a>`purchasedAt` | `String` | Yes | — | — | — |
| <a id="field-memo"></a>`memo` | `String?` | No | — | — | — |

---

<a id="references"></a>

## 📚 References

- [ZModel types — ZenStack documentation](https://zenstack.dev/docs/reference/zmodel/type)

---

Previous: [PurchaseData](./PurchaseData.md)
