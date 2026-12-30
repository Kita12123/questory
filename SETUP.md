# API の開発

[初回セットアップ](README.md)の後、リポジトリのルートで実行します。

- [schema.zmodel](apps/api/schema.zmodel) でモデル、認可、公開する CRUD 操作、業務プロシージャの入出力を編集します。処理本体は [use-cases.ts](apps/api/src/use-cases.ts) に実装します。
- [認証・疎通確認用の API 契約](packages/openapi/openapi.yaml) でリクエストとレスポンスを定義します。Hono はこのファイルを実行時にも読み込むため、デプロイ時はリポジトリのディレクトリ構成を維持してください。
- `npm run generate -w api` で ZenStack のスキーマ、公開操作リスト、OpenAPI の型を生成します。登録・ログインなどの Web クライアントは `npm run generate -w web` で更新します。
- `npm run build -w api` でビルドし、`npm start -w api` で起動します。Web の検査は `npm run check -w web` です。

## プロシージャの追加

`zenstack-api-slicing` 0.2.0 は指定のないモデルとプロシージャを既定で公開します。内部専用モデルには `@@api('none')`、内部専用プロシージャには `@@@api('none')` を指定します。公開プロシージャには `@@@api('all')` を明記しています。

プロシージャ本体には公開 CRUD の操作制限が適用されません。リクエストごとの認可を維持するため、引数の `client` で DB を操作します。再生成後は `apps/api/src/generated/zenstack/api-slicing.generated.ts` の公開リスト、[プロシージャ一覧](docs/schema/index.md#procedures)、`/crud.json` を確認できます。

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
- Web の API 接続先は既定で `http://localhost:3000` です。変更する場合は `apps/web/.env` の `PUBLIC_API_URL` に API のオリジンを設定し、Web を再起動します。

## Web のデータ取得

`npm run generate -w web` で ZenStack の型と公開リスト、Orval の認証用クライアントを生成します。[RPC クライアント](apps/web/src/lib/rpc.ts) は公開リストにあるプロシージャの引数と戻り値を型検査します。DB 接続コードはブラウザには読み込みません。

`/dashboard` では登録済みのグループを選び、商品ごとに優先度 1〜3 の予算案を入力します。購入・取消後には購入進捗と残予算が更新されます。為替レートを開くと、取得した通貨が入力欄の候補にも反映されます。
