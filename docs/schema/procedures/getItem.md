<!-- Generated from apps/api/schema.zmodel. Do not edit. -->

[Index](../index.md) / [Procedures](../index.md#procedures) / `getItem`

# getItem <kbd>Query</kbd>

> 商品と予算案、購入記録を取得します。

**Defined in:** `schema.zmodel`

<details>
<summary>Declaration · <code>schema.zmodel</code></summary>

```prisma
procedure getItem(itemId: String): ItemDetail @@@api('all')
```

</details>

<a id="parameters"></a>

## 📥 Parameters

> Input parameters accepted by this procedure.

| Parameter | Type | Required |
| --- | --- | --- |
| `itemId` | `String` | Yes |

<a id="returns"></a>

## 📤 Returns

> The return type of this procedure.

[ItemDetail](../types/ItemDetail.md)

```mermaid
flowchart LR
    itemId["itemId: String"] --> proc["getItem"]
    proc["getItem"] --> ret["ItemDetail"]
```

---

<a id="references"></a>

## 📚 References

- [ZModel procedures — ZenStack documentation](https://zenstack.dev/docs/category/reference)

---

Previous: [exchangeRates](./exchangeRates.md) · Next: [groupDetail](./groupDetail.md)
