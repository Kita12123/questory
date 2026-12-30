<!-- Generated from apps/api/schema.zmodel. Do not edit. -->

[Index](../index.md) / [Types](../index.md#types) / `ItemData`

# ItemData <kbd>Type</kbd>

**Defined in:** `schema.zmodel`

<details>
<summary>Declaration · <code>schema.zmodel</code></summary>

```prisma
type ItemData {
  name String @length(1, 200)
  description String?
  url String? @url
  plans PlanData[] @length(3, 3)
}
```

</details>

<a id="fields"></a>

## 📋 Fields

> All fields defined on this entity, including inherited fields from mixins and parent models.

| Field | Type | Required | Default | Attributes | Description |
| --- | --- | --- | --- | --- | --- |
| <a id="field-name"></a>`name` | `String` | Yes | — | `@length(1, 200)` | — |
| <a id="field-description"></a>`description` | `String?` | No | — | — | — |
| <a id="field-url"></a>`url` | `String?` | No | — | `@url` | — |
| <a id="field-plans"></a>`plans` | PlanData[] | No | — | `@length(3, 3)` | — |

---

<a id="references"></a>

## 📚 References

- [ZModel types — ZenStack documentation](https://zenstack.dev/docs/reference/zmodel/type)

---

Previous: [GroupProgress](./GroupProgress.md) · Next: [ItemDetail](./ItemDetail.md)
