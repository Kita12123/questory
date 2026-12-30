<!-- Generated from apps/api/schema.zmodel. Do not edit. -->

[Index](../index.md) / [Types](../index.md#types) / `ItemDetail`

# ItemDetail <kbd>Type</kbd>

**Defined in:** `schema.zmodel`

<details>
<summary>Declaration · <code>schema.zmodel</code></summary>

```prisma
type ItemDetail {
  id String
  name String
  description String?
  url String?
  plans PlanData[]
  purchase PurchaseDetail?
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
| <a id="field-description"></a>`description` | `String?` | No | — | — | — |
| <a id="field-url"></a>`url` | `String?` | No | — | — | — |
| <a id="field-plans"></a>`plans` | PlanData[] | No | — | — | — |
| <a id="field-purchase"></a>`purchase` | PurchaseDetail? | No | — | — | — |

---

<a id="references"></a>

## 📚 References

- [ZModel types — ZenStack documentation](https://zenstack.dev/docs/reference/zmodel/type)

---

Previous: [ItemData](./ItemData.md) · Next: [PlanData](./PlanData.md)
