<!-- Generated from apps/api/schema.zmodel. Do not edit. -->

# Questory データモデル

This documentation describes a [ZModel](https://zenstack.dev/docs/reference/zmodel/overview) schema — the data modeling language used by [ZenStack](https://zenstack.dev/).

> 8 models · 1 type

[Models](#models) · [Types](#types) · [Relationships](./relationships.md) · [ERD](#erd)

<a id="models"></a>

## 🗃️ Models

- [Account](./models/Account.md) — 利用者と認証プロバイダーの紐付け。認証情報は Better Auth が管理します。
- [Group](./models/Group.md) — 利用者ごとに欲しいものをまとめるグループ。所有者と ID は変更できません。
- [Item](./models/Item.md) — グループに属する商品。予算案と一緒に業務 API から登録・更新します。
- [ItemPlan](./models/ItemPlan.md) — 商品の優先度別の予算案。業務 API では優先度 1・2・3 を各 1 件登録します。
- [Purchase](./models/Purchase.md) — 商品の購入記録。商品ごとに最大 1 件で、取り消すと未購入に戻ります。
- [Session](./models/Session.md) — Better Auth が管理するログインセッション。公開 CRUD の対象外です。
- [User](./models/User.md) — 利用者のプロフィール。本人のみ参照でき、登録と変更は Better Auth が担当します。
- [Verification](./models/Verification.md) — Better Auth が管理する有効期限付きの検証データ。公開 CRUD の対象外です。

<a id="types"></a>

## 🧩 Types

- [Auth](./types/Auth.md) — Better Auth のセッションから取得し、所有者の判定に使うユーザー ID。

<a id="erd"></a>

## 🗺️ Entity Relationship Diagram

```mermaid
erDiagram
    Account {
        String id PK
        String userId FK
        String accountId
        String providerId
        String accessToken
        String refreshToken
        String idToken
        DateTime accessTokenExpiresAt
        DateTime refreshTokenExpiresAt
        String scope
        String password
        DateTime createdAt
        DateTime updatedAt
    }
    Group {
        String id PK
        String userId FK
        String name
        String description
        DateTime createdAt
        DateTime updatedAt
    }
    Item {
        String id PK
        String groupId FK
        String name
        String description
        String url
        DateTime createdAt
        DateTime updatedAt
    }
    ItemPlan {
        String id PK
        String itemId FK
        Int priority
        Decimal amount
        String currency
        DateTime createdAt
        DateTime updatedAt
    }
    Purchase {
        String id PK
        String itemId UK
        Decimal amount
        String currency
        DateTime purchasedAt
        String memo
        DateTime createdAt
    }
    Session {
        String id PK
        String token UK
        String userId FK
        DateTime expiresAt
        String ipAddress
        String userAgent
        DateTime createdAt
        DateTime updatedAt
    }
    User {
        Boolean emailVerified
        String image
        String id PK
        String name
        String email UK
        DateTime createdAt
        DateTime updatedAt
    }
    Verification {
        String id PK
        String identifier
        String value
        DateTime expiresAt
        DateTime createdAt
        DateTime updatedAt
    }
    User ||--o{ Account : "accounts"
    User ||--o{ Session : "sessions"
    User ||--o{ Group : "groups"
    Group ||--o{ Item : "items"
    Item ||--o{ ItemPlan : "plans"
    Item ||--o| Purchase : "purchase"
```

> [Mermaid source](./schema-erd.mmd)

<a id="see-also"></a>

## 📎 See Also

- [Relationships](./relationships.md)
