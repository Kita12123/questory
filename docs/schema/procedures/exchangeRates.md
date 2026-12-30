<!-- Generated from apps/api/schema.zmodel. Do not edit. -->

[Index](../index.md) / [Procedures](../index.md#procedures) / `exchangeRates`

# exchangeRates <kbd>Query</kbd>

> 円を基準とした為替レートを取得します。

**Defined in:** `schema.zmodel`

<details>
<summary>Declaration · <code>schema.zmodel</code></summary>

```prisma
procedure exchangeRates(): ExchangeRates @@@api('all')
```

</details>

<a id="returns"></a>

## 📤 Returns

> The return type of this procedure.

[ExchangeRates](../types/ExchangeRates.md)

```mermaid
flowchart LR
    input((" ")) --> proc["exchangeRates"]
    proc["exchangeRates"] --> ret["ExchangeRates"]
```

---

<a id="references"></a>

## 📚 References

- [ZModel procedures — ZenStack documentation](https://zenstack.dev/docs/category/reference)

---

Previous: [dashboard](./dashboard.md) · Next: [getItem](./getItem.md)
