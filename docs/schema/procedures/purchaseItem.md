<!-- Generated from apps/api/schema.zmodel. Do not edit. -->

[Index](../index.md) / [Procedures](../index.md#procedures) / `purchaseItem`

# purchaseItem <kbd>Mutation</kbd>

> 未購入の商品に購入記録を作成します。

**Defined in:** `schema.zmodel`

<details>
<summary>Declaration · <code>schema.zmodel</code></summary>

```prisma
mutation procedure purchaseItem(itemId: String, data: PurchaseData): PurchaseDetail @@@api('all')
```

</details>

<a id="parameters"></a>

## 📥 Parameters

> Input parameters accepted by this procedure.

| Parameter | Type | Required |
| --- | --- | --- |
| `itemId` | `String` | Yes |
| `data` | [PurchaseData](../types/PurchaseData.md) | Yes |

<a id="returns"></a>

## 📤 Returns

> The return type of this procedure.

[PurchaseDetail](../types/PurchaseDetail.md)

```mermaid
flowchart LR
    itemId["itemId: String"] --> proc["purchaseItem"]
    data["data: PurchaseData"] --> proc["purchaseItem"]
    proc["purchaseItem"] --> ret["PurchaseDetail"]
```

---

<a id="references"></a>

## 📚 References

- [ZModel procedures — ZenStack documentation](https://zenstack.dev/docs/category/reference)

---

Previous: [groupDetail](./groupDetail.md) · Next: [updateItem](./updateItem.md)
