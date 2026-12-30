<!-- Generated from apps/api/schema.zmodel. Do not edit. -->

[Index](../index.md) / [Procedures](../index.md#procedures) / `groupDetail`

# groupDetail <kbd>Query</kbd>

> 未購入の予算を優先度別に円換算し、商品一覧と進捗を返します。

**Defined in:** `schema.zmodel`

<details>
<summary>Declaration · <code>schema.zmodel</code></summary>

```prisma
procedure groupDetail(groupId: String): GroupDetail @@@api('all')
```

</details>

<a id="parameters"></a>

## 📥 Parameters

> Input parameters accepted by this procedure.

| Parameter | Type | Required |
| --- | --- | --- |
| `groupId` | `String` | Yes |

<a id="returns"></a>

## 📤 Returns

> The return type of this procedure.

[GroupDetail](../types/GroupDetail.md)

```mermaid
flowchart LR
    groupId["groupId: String"] --> proc["groupDetail"]
    proc["groupDetail"] --> ret["GroupDetail"]
```

---

<a id="references"></a>

## 📚 References

- [ZModel procedures — ZenStack documentation](https://zenstack.dev/docs/category/reference)

---

Previous: [getItem](./getItem.md) · Next: [purchaseItem](./purchaseItem.md)
