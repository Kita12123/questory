<!-- Generated from apps/api/schema.zmodel. Do not edit. -->

[Index](../index.md) / [Procedures](../index.md#procedures) / `dashboard`

# dashboard <kbd>Query</kbd>

> 本人の全体とグループ別の購入進捗を取得します。

**Defined in:** `schema.zmodel`

<details>
<summary>Declaration · <code>schema.zmodel</code></summary>

```prisma
procedure dashboard(): Dashboard @@@api('all')
```

</details>

<a id="returns"></a>

## 📤 Returns

> The return type of this procedure.

[Dashboard](../types/Dashboard.md)

```mermaid
flowchart LR
    input((" ")) --> proc["dashboard"]
    proc["dashboard"] --> ret["Dashboard"]
```

---

<a id="references"></a>

## 📚 References

- [ZModel procedures — ZenStack documentation](https://zenstack.dev/docs/category/reference)

---

Previous: [createItem](./createItem.md) · Next: [exchangeRates](./exchangeRates.md)
