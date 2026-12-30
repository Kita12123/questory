# Questory

欲しいものと予算を一緒に管理するアプリです。API は Hono、Better Auth、ZenStack、PostgreSQL、Web は SvelteKit を使います。

## ローカル起動

Node.js 26.15.1 と PostgreSQL を用意し、リポジトリのルートで実行します。

```sh
npm install
cp apps/api/.env.example apps/api/.env
openssl rand -hex 32
```

生成した値を `apps/api/.env` の `BETTER_AUTH_SECRET` に設定し、`DATABASE_URL` を開発用 DB に合わせます。既存の .env は上書きせず、不足する項目を追加してください。

```sh
npm run generate -w api
npm run db:push -w api
npm run dev -w api
```

別のターミナルで Web を起動します。

```sh
npm run generate -w web
npm run dev -w web
```

| 用途 | ローカル URL |
| --- | --- |
| 欲しいものリスト | [ダッシュボード](http://localhost:5173/dashboard) |
| 登録・ログイン | [登録](http://localhost:5173/register) · [ログイン](http://localhost:5173/login) |
| DB 疎通確認 | [health](http://localhost:3000/health) |
| ヘルスチェック・登録・ログイン・本人情報 | [Swagger UI](http://localhost:3000/docs) · [OpenAPI](http://localhost:3000/openapi.json) |
| ZenStack CRUD・業務プロシージャ | [Swagger UI](http://localhost:3000/docs/crud) · [OpenAPI](http://localhost:3000/crud.json) |
| Better Auth | [リファレンス](http://localhost:3000/api/auth/reference) · [OpenAPI](http://localhost:3000/api/auth/open-api/generate-schema) |

[開発手順とテスト](SETUP.md) · [要件・ユースケース](apps/api/USE_CASES.md)

## データモデルの設計書

[業務プロシージャ一覧](docs/schema/index.md#procedures) · [全モデルと ER 図](docs/schema/index.md) · [リレーション一覧](docs/schema/relationships.md)

[スキーマ](apps/api/schema.zmodel) の `///` コメントに説明を書くと、`zenstack-docs-plugin` がフィールド、認可ルール、制約とともに Markdown に出力します。
`npm run generate:zenstack -w api` で更新し、`docs/schema/` の差分をスキーマの変更と一緒にコミットします。通常の `npm run generate -w api` でも更新されます。
