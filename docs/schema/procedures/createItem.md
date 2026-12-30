<!-- Generated from apps/api/schema.zmodel. Do not edit. -->

[Index](../index.md) / [Procedures](../index.md#procedures) / `createItem`

# createItem <kbd>Mutation</kbd>

> 商品と優先度 1〜3 の予算案をまとめて登録します。

**Defined in:** `schema.zmodel`

<details>
<summary>Declaration · <code>schema.zmodel</code></summary>

```prisma
mutation procedure createItem(groupId: String, data: ItemData): ItemDetail @@@api('all')
```

</details>

<a id="parameters"></a>

## 📥 Parameters

> Input parameters accepted by this procedure.

| Parameter | Type | Required |
| --- | --- | --- |
| `groupId` | `String` | Yes |
| `data` | [ItemData](../types/ItemData.md) | Yes |

<a id="returns"></a>

## 📤 Returns

> The return type of this procedure.

[ItemDetail](../types/ItemDetail.md)

```mermaid
flowchart LR
    groupId["groupId: String"] --> proc["createItem"]
    data["data: ItemData"] --> proc["createItem"]
    proc["createItem"] --> ret["ItemDetail"]
```

---

<a id="references"></a>

## 📚 References

- [ZModel procedures — ZenStack documentation](https://zenstack.dev/docs/category/reference)

---

Previous: [cancelPurchase](./cancelPurchase.md) · Next: [dashboard](./dashboard.md)
