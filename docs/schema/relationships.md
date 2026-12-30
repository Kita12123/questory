<!-- Generated from apps/api/schema.zmodel. Do not edit. -->

[Index](./index.md) / Relationships

# Relationships

## Cross-Reference

| Model | Field | Related Model | Type |
| --- | --- | --- | --- |
| [User](./models/User.md) | accounts | [Account](./models/Account.md) | One→Many |
| [User](./models/User.md) | sessions | [Session](./models/Session.md) | One→Many |
| [User](./models/User.md) | groups | [Group](./models/Group.md) | One→Many |
| [Group](./models/Group.md) | user | [User](./models/User.md) | Many→One |
| [Group](./models/Group.md) | items | [Item](./models/Item.md) | One→Many |
| [Item](./models/Item.md) | group | [Group](./models/Group.md) | Many→One |
| [Item](./models/Item.md) | plans | [ItemPlan](./models/ItemPlan.md) | One→Many |
| [Item](./models/Item.md) | purchase | [Purchase](./models/Purchase.md) | One→One? |
| [ItemPlan](./models/ItemPlan.md) | item | [Item](./models/Item.md) | Many→One |
| [Purchase](./models/Purchase.md) | item | [Item](./models/Item.md) | One→One |
| [Session](./models/Session.md) | user | [User](./models/User.md) | Many→One |
| [Account](./models/Account.md) | user | [User](./models/User.md) | Many→One |

## Entity Relationship Diagram

```mermaid
erDiagram
    User ||--o{ Account : "accounts"
    User ||--o{ Session : "sessions"
    User ||--o{ Group : "groups"
    Group ||--o{ Item : "items"
    Item ||--o{ ItemPlan : "plans"
    Item ||--o| Purchase : "purchase"
```
