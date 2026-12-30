# API の開発

[初回セットアップ](README.md)の後、リポジトリのルートで実行します。

- [schema.zmodel](apps/api/schema.zmodel) でモデル、所有者の認可、公開する CRUD 操作を編集します。
- [業務 API 契約](packages/openapi/openapi.yaml) でリクエストとレスポンスを定義します。Hono はこのファイルを実行時にも読み込むため、デプロイ時はリポジトリのディレクトリ構成を維持してください。
- `npm run generate -w api` で ZenStack のスキーマ、公開操作リスト、OpenAPI の型を生成します。Web クライアントは `npm run generate -w web` で更新します。
- `npm run build -w api` でビルドし、`npm start -w api` で起動します。Web の検査は `npm run check -w web` です。

## DB 構造の変更

`schema.zmodel` を編集し、`DATABASE_URL` が対象の DB を指すことを確認してから実行します。

```sh
npm run generate:zenstack -w api
npm run db:push -w api
```

`db:push` は現在のスキーマと DB の差分を直接反映します。変更履歴は `schema.zmodel` と `docs/schema/` の Git 差分で管理します。データ消失の警告が出た場合は、反映前にバックアップと既存データの移し替え方法を確認してください。

以前の仮ログインで使った既存ユーザーにはパスワードがないため、別途本人確認を伴うアカウント移行が必要です。

## 結合テスト

使い捨ての PostgreSQL を用意し、専用の接続先を指定してください。テストはランダムなメールアドレスでユーザーを作成し、終了時に削除します。

```sh
export TEST_DATABASE_URL=postgresql://localhost/questory_test
DATABASE_URL="$TEST_DATABASE_URL" npm run db:push -w api
npm test -w api
```

## 設定

- `BETTER_AUTH_URL` は API のオリジン、`WEB_ORIGIN` は Cookie 付きアクセスを許可する Web のオリジンです。開発時は両方とも localhost に揃えます。公開環境では HTTPS を使い、同一サイト内に配置します。
- `BETTER_AUTH_SECRET` は環境ごとにランダムな値を設定します。リポジトリには含めません。
- Web の API 接続先は OpenAPI の servers を使います。変更後は Web クライアントを再生成します。
