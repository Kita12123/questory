# API の開発

[初回セットアップ](README.md)の後、リポジトリのルートで実行します。

## 共通仕様の更新

1. [ssot/schema.zmodel](ssot/schema.zmodel) でデータモデル、認可、公開操作、プロシージャの入出力を変更し、業務上の振る舞いは [ssot/USE_CASES.md](ssot/USE_CASES.md) に記載します。
2. `npm run generate` で `ssot/generated/` に ZenStack のスキーマと公開リスト、`ssot/dist/` に共有パッケージ、`docs/schema/` に設計書を生成します。API と Web は同じパッケージを参照します。生成物のうち Git で管理するのは設計書です。
3. [API の処理本体](apps/api/src/use-cases.ts) と [Web の呼び出し](apps/web/src/lib/rpc.ts) を更新します。実行中の API は再起動します。
4. `npm run build` で再生成と両アプリのビルドを実行します。Web の型検査には `npm run check -w web` を使います。

`/docs` と `/openapi.json` は ZenStack の公開操作から生成されます。認証仕様は Better Auth の `/api/auth/reference` を参照します。

## プロシージャの追加

`zenstack-api-slicing` 0.2.0 は指定のないモデルとプロシージャを既定で公開します。内部専用モデルには `@@api('none')`、内部専用プロシージャには `@@@api('none')` を指定します。公開プロシージャには `@@@api('all')` を明記しています。

プロシージャ本体には公開 CRUD の操作制限が適用されません。リクエストごとの認可を維持するため、引数の `client` で DB を操作します。再生成後は `ssot/generated/api-slicing.generated.ts` の公開リスト、[プロシージャ一覧](docs/schema/index.md#procedures)、`/crud.json` を確認できます。

## DB 構造の変更

`schema.zmodel` を編集し、`DATABASE_URL` が対象の DB を指すことを確認してから実行します。

```sh
npm run generate
npm run db:push
```

`db:push` は現在のスキーマと DB の差分を直接反映します。変更履歴は `schema.zmodel` と `docs/schema/` の Git 差分で管理します。データ消失の警告が出た場合は、反映前にバックアップと既存データの移し替え方法を確認してください。

以前の仮ログインで使った既存ユーザーにはパスワードがないため、別途本人確認を伴うアカウント移行が必要です。

## 結合テスト

使い捨ての PostgreSQL を用意し、専用の接続先を指定してください。テストはランダムなメールアドレスでユーザーを作成し、終了時に削除します。

```sh
export TEST_DATABASE_URL=postgresql://localhost/questory_test
DATABASE_URL="$TEST_DATABASE_URL" npm run db:push
npm test -w api
```

## 設定

- `BETTER_AUTH_URL` は API のオリジン、`WEB_ORIGIN` は Cookie 付きアクセスを許可する Web のオリジンです。開発時は両方とも localhost に揃えます。公開環境では HTTPS を使い、同一サイト内に配置します。
- `BETTER_AUTH_SECRET` は環境ごとにランダムな値を設定します。リポジトリには含めません。
- Web の API 接続先は既定で `http://localhost:3000` です。変更する場合は `apps/web/.env` の `PUBLIC_API_URL` に API のオリジンを設定し、Web を再起動します。

## Web のデータ取得

[認証クライアント](apps/web/src/lib/auth.ts) は Better Auth のセッションを取得します。[RPC クライアント](apps/web/src/lib/rpc.ts) は公開リストにあるプロシージャの引数と戻り値を型検査します。DB 接続コードはブラウザには読み込みません。

`/dashboard` では登録済みのグループを選び、商品ごとに優先度 1〜3 の予算案を入力します。購入・取消後には購入進捗と残予算が更新されます。為替レートを開くと、取得した通貨が入力欄の候補にも反映されます。
