# Questory

欲しいものと予算を一緒に管理するアプリです。API は Hono、Better Auth、ZenStack、PostgreSQL、Web は SvelteKit を使います。

## API と Web の共通仕様

[ssot/schema.zmodel](ssot/schema.zmodel) にモデル、認可、公開操作、業務プロシージャの型を定義します。[業務仕様](ssot/USE_CASES.md) も同じフォルダーで管理します。両アプリが npm ワークスペース `@questory/ssot` を参照するので、スキーマ変更後の生成はルートで一度だけ実行します。認証には Better Auth 標準の API とクライアントを使います。

## ローカル起動

Node.js 26.15.1 と PostgreSQL を用意し、リポジトリのルートで実行します。

```sh
npm install
cp apps/api/.env.example apps/api/.env
openssl rand -hex 32
```

生成した値を `apps/api/.env` の `BETTER_AUTH_SECRET` に設定し、`DATABASE_URL` を開発用 DB に合わせます。既存の .env は上書きせず、不足する項目を追加してください。

```sh
npm run generate
npm run db:push
npm run dev -w api
```

別のターミナルで Web を起動します。

```sh
npm run dev -w web
```

| 用途 | ローカル URL |
| --- | --- |
| 欲しいものリスト | [ダッシュボード](http://localhost:5173/dashboard) |
| 登録・ログイン | [登録](http://localhost:5173/register) · [ログイン](http://localhost:5173/login) |
| DB 疎通確認 | [health](http://localhost:3000/health) |
| ZenStack CRUD・業務プロシージャ | [Swagger UI](http://localhost:3000/docs) · [OpenAPI](http://localhost:3000/openapi.json) |
| Better Auth | [リファレンス](http://localhost:3000/api/auth/reference) · [OpenAPI](http://localhost:3000/api/auth/open-api/generate-schema) |

[開発手順とテスト](SETUP.md) · [要件・ユースケース](ssot/USE_CASES.md)

## データモデルの設計書

[業務プロシージャ一覧](docs/schema/index.md#procedures) · [全モデルと ER 図](docs/schema/index.md) · [リレーション一覧](docs/schema/relationships.md)

[スキーマ](ssot/schema.zmodel) の `///` コメントに説明を書くと、`zenstack-docs-plugin` がフィールド、認可ルール、制約とともに Markdown に出力します。
`npm run generate` で更新し、`docs/schema/` の差分をスキーマの変更と一緒にコミットします。
