# 学習記録アプリ

Vite + React で作成した、Supabase の `study-record` テーブルから学習記録を読み込んで表示するアプリです。

## セットアップ

1. Supabase でプロジェクトを作成します。
2. Table Editor で `study-record` テーブルを作成し、次の列を追加します。

   | Column | Type | Option |
   | --- | --- | --- |
   | `id` | `uuid` | Primary key、デフォルト値 `gen_random_uuid()` |
   | `title` | `varchar` | Not null |
   | `time` | `int4` | Not null |

3. テストデータを追加します（例: `記録1 / 10`、`記録2 / 2`、`記録3 / 4`）。
4. Supabase の **Project Settings → API** から Project URL と anon/publishable key を取得します。
5. `.env.example` を `.env` にコピーし、値を設定します。

   ```sh
   cp .env.example .env
   ```

   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

6. Table Editor の `study-record` で RLS を無効にするか、匿名ユーザーに SELECT を許可するポリシーを設定します。この課題の手順では RLS を無効にします。公開状態のテーブルは誰でも読み取れるため、実運用では RLS と適切なポリシーを設定してください。
7. 開発サーバーを起動します。

   ```sh
   npm install
   npm run dev
   ```

`.env` は Git の対象外です。`VITE_` で始まる値はブラウザーに公開されるため、Supabase の secret/service-role key は設定しないでください。

## 確認

```sh
npm run lint
npm run build
```
