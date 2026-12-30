<!-- Generated from apps/api/schema.zmodel. Do not edit. -->

[Index](../index.md) / [Procedures](../index.md#procedures) / `updateItem`

# updateItem <kbd>Mutation</kbd>

> 商品を更新し、予算案を同じトランザクションで置き換えます。

**Defined in:** `schema.zmodel`

<details>
<summary>Declaration · <code>schema.zmodel</code></summary>

```prisma
mutation procedure updateItem(itemId: String, data: ItemData): ItemDetail @@@api('all')
```

</details>

<a id="parameters"></a>

## 📥 Parameters

> Input parameters accepted by this procedure.

| Parameter | Type | Required |
| --- | --- | --- |
| `itemId` | `String` | Yes |
| `data` | [ItemData](../types/ItemData.md) | Yes |

<a id="returns"></a>

## 📤 Returns

> The return type of this procedure.

[ItemDetail](../types/ItemDetail.md)

```mermaid
flowchart LR
    itemId["itemId: String"] --> proc["updateItem"]
    data["data: ItemData"] --> proc["updateItem"]
    proc["updateItem"] --> ret["ItemDetail"]
```

---

<a id="references"></a>

## 📚 References

- [ZModel procedures — ZenStack documentation](https://zenstack.dev/docs/category/reference)

---

Previous: [purchaseItem](./purchaseItem.md)
