# Questory の要件とユースケース

## 個人ごとの欲しいもの管理

本人だけがグループ、商品、予算案、購入履歴を利用できます。Hono は Better Auth のセッションから本人の ID を取得し、リクエスト単位で PolicyPlugin に渡します。認証がない場合は 401、業務 API で他人のリソースを指定すると 404 を返します。

- 登録はメールアドレスとパスワードを使います。Web の登録画面ではメールの @ より前を初期表示名にします。登録後にログインし、以降はセッション Cookie を送信します。ログアウトは POST /api/auth/sign-out です。
- グループを作成して商品を登録します。商品の予算案は優先度 1、2、3 を各 1 件指定します。商品と予算案は同じトランザクションで保存します。グループの削除時は配下の商品、予算案、購入記録も削除されます。
- 購入は商品ごとに 1 件です。重複は 409 を返します。購入を取り消すと再び未購入として集計します。
- 進捗率は購入済み商品数を全商品数で割った百分率です。商品がないときは 0% です。残予算は未購入商品の金額を優先度ごとに合算し、円単位で四捨五入します。外貨の場合は Frankfurter の JPY 基準レートを 1 時間キャッシュします。未対応通貨は 422、取得不能時は 503 を返します。

## API の使い分け

[参考記事](https://qiita.com/kitahide12123/items/adc06647520e9c26081f) に沿って、単純なデータ操作と業務処理を分離します。

- `/api/crud` は ZenStack RPC の入口です。グループ作成には Better Auth のセッションから取得した本人の `user.id` を指定します。標準 CRUD では関連フィールドの検索やネストした書き込みはできません。
- `/api/crud/$procs/` 以下で業務処理を実行します。[プロシージャ一覧](../docs/schema/index.md#procedures)から引数と戻り値を確認できます。
- `/api/auth` は Better Auth の標準エンドポイントです。Web からは `signUp.email`、`signIn.email`、`getSession`、`signOut` を使います。

## 旧 REST API からの変更

旧 `/api/v1/register`、`/api/v1/login`、`/api/v1/me` はそれぞれ `/api/auth/sign-up/email`、`/api/auth/sign-in/email`、`/api/auth/get-session` に移行しました。登録には `name` も必要です。本人情報はセッションの `user` に含まれます。

下表の移行先はすべて `/api/crud/` からの相対パスです。成功時の値はレスポンスの `data` に入ります。プロシージャの成功時は HTTP 200 です。

| 旧 /api/v1 以下の操作 | 移行先 |
| --- | --- |
| GET dashboard | GET `$procs/dashboard` |
| GET exchange-rates | GET `$procs/exchangeRates` |
| GET groups、POST groups | GET `group/findMany`、POST `group/create` |
| PUT groups/{id}、DELETE groups/{id} | PUT `group/update`、DELETE `group/delete` |
| GET groups/{id} | GET `$procs/groupDetail` |
| POST groups/{id}/items | POST `$procs/createItem` |
| GET items/{id}、PUT items/{id} | GET `$procs/getItem`、POST `$procs/updateItem` |
| DELETE items/{id} | DELETE `item/delete` |
| POST items/{id}/purchase | POST `$procs/purchaseItem` |
| DELETE items/{id}/purchase | POST `$procs/cancelPurchase` |

GET の引数は `{"args":{"groupId":"…"}}` のような JSON を URL エンコードしてクエリ `q` に渡します。POST の引数は JSON 本文に入れます。例えば購入取消は次のように呼び出します。

```js
await fetch('http://localhost:3000/api/crud/$procs/cancelPurchase', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ args: { itemId } }),
});
```
