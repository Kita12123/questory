<!-- Generated from apps/api/schema.zmodel. Do not edit. -->

[Index](../index.md) / [Procedures](../index.md#procedures) / `cancelPurchase`

# cancelPurchase <kbd>Mutation</kbd>

> 購入記録を取り消し、商品を未購入に戻します。

**Defined in:** `schema.zmodel`

<details>
<summary>Declaration · <code>schema.zmodel</code></summary>

```prisma
mutation procedure cancelPurchase(itemId: String): Boolean @@@api('all')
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

`Boolean`

```mermaid
flowchart LR
    itemId["itemId: String"] --> proc["cancelPurchase"]
    proc["cancelPurchase"] --> ret["Boolean"]
```

---

<a id="references"></a>

## 📚 References

- [ZModel procedures — ZenStack documentation](https://zenstack.dev/docs/category/reference)

---

Next: [createItem](./createItem.md)
