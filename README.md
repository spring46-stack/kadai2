# 課題2：学習記録アプリ

学習した内容と時間を記録するWebアプリです。Supabaseに記録を保存するため、ページを再読み込みしてもデータが残ります。

公開アプリ:https://study-record-kadai2.web.app/

## 主な機能

- 学習記録の一覧と合計時間を表示
- 学習内容と時間を登録
- 登録済みの学習記録を削除
- 読み込み中やエラーの状態を画面に表示

## 使用技術

- React / Vite：画面の作成と開発・ビルド
- Supabase：学習記録を保存するデータベース
- Firebase Hosting：アプリの公開
- GitHub Actions：Lint、テスト、ビルド、デプロイの自動実行
- Jest / React Testing Library：画面の自動テスト

## 必要なもの

- Node.js 22
- npm
- Supabaseプロジェクト（ローカル実行・ビルド用）

## セットアップ

### 1. リポジトリを取得して依存関係をインストール

```bash
git clone https://github.com/spring46-stack/kadai2.git
cd kadai2
npm ci
```

`npm ci`は、`package-lock.json`に記録されたバージョンに合わせてパッケージをインストールします。

### 2. Supabaseを設定

Supabaseでプロジェクトを作成し、次の列を持つ`study-record`テーブルを`public`スキーマに作成します。

| 列名    | 型        | 設定                     |
| ------- | --------- | ------------------------ |
| `id`    | `uuid`    | 新しい行でUUIDを自動生成 |
| `title` | `varchar` | 必須                     |
| `time`  | `int4`    | 必須                     |

アプリから読み込み・登録・削除できるように、テーブルのRLSを有効にしたうえで、`anon`ロールに対するSELECT、INSERT、DELETEのポリシーを設定してください。INSERTの結果をアプリで受け取るため、INSERTポリシーに加えてSELECTポリシーも必要です。

> 注意: この課題用のポリシーは、ログインしていない利用者にも記録の読み込み・追加・削除を許可します。本番サービスではそのまま使わず、認証や利用者ごとのアクセス制御を設定してください。

### 3. 環境変数を設定

プロジェクトのルートにある`.env.example`をコピーし、`.env`を作ります。

```bash
cp .env.example .env
```

Supabaseのプロジェクト設定にあるAPI情報からProject URLと公開用キーを確認し、`.env`に設定します。

```env
VITE_SUPABASE_URL=https://自分のプロジェクト.supabase.co
VITE_SUPABASE_ANON_KEY=自分の公開用キー
```

`.env`はGit管理対象外です。実際のURLやキーをGitHubへpushしないでください。

## 起動方法

```bash
npm run dev
```

ターミナルに表示されたURL（通常は http://localhost:5173 ）をブラウザーで開きます。

## テストとビルド

```bash
npm test       # 自動テスト
npm run lint   # コードチェック
npm run build  # 本番用ファイルをdistに作成
```

自動テストでは、タイトル表示、記録の登録・削除による件数の変化、未入力時のエラー表示を確認します。Supabaseとの通信はテスト中にモックへ置き換え、実データを変更しないようにしています。

## Firebaseへのデプロイ

手動でデプロイする場合は、Firebase CLIでログインした後に実行します。

```bash
npx --yes firebase-tools login
make deploy
```

`make deploy`は本番ビルドを作成してからFirebase Hostingへデプロイします。Firebaseプロジェクトへのアクセス権が必要です。

## GitHub Actions（CI/CD）

GitHub Actionsは、変更をpushしたときやPull Requestを作成したときに、自動でチェックを実行します。Lintとテストを行い、`main`ブランチへのpushではビルド後にFirebase Hostingへデプロイします。

自動ビルド・デプロイのため、GitHubリポジトリの Settings → Secrets and variables → Actions に次を登録してください。

Repository variables

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Repository secrets

- `FIREBASE_SERVICE_ACCOUNT`：Firebase Hostingへデプロイするサービスアカウントの認証情報（JSON）

サービスアカウントは、GitHub ActionsがFirebaseへデプロイするための自動作業用アカウントです。JSONの内容は公開せず、GitHub Secretにだけ登録してください。
