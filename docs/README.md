# ドキュメント一覧

GochiSpace の方針・設計ドキュメントはこのディレクトリにまとめています。
プロジェクト全体の概要と規約は、リポジトリルートの [CLAUDE.md](../CLAUDE.md) を参照してください。

## 方針・課題（引き継ぎ）

| ファイル | 内容 |
|---|---|
| [ROADMAP.md](./ROADMAP.md) | **現在の課題 / 次にやること / 既知の技術的負債 / 未決定事項**。まずここを読む |
| [MONETIZATION.md](./MONETIZATION.md) | 収益化の基本原則・構造分析・段階的ロードマップ・実装計画 |

## 設計

| ファイル | 内容 |
|---|---|
| [DB.md](./DB.md) | DBスキーマ設計（テーブル定義・設計方針・インデックス）※`CLAUDE.md` から自動読み込み |
| [API.md](./API.md) | API設計（エンドポイント一覧・リクエスト/レスポンス例）※`CLAUDE.md` から自動読み込み |
| [DOCKER.md](./DOCKER.md) | Docker構成 |
| [TRANSPARENCY.md](./TRANSPARENCY.md) | ユーザー情報の透明化（要素分析・実装優先順位） |

## 運用

| ファイル | 内容 |
|---|---|
| [USER_GUIDE.md](./USER_GUIDE.md) | ユーザー向け利用ガイド |
| [setup-log.md](./setup-log.md) | 環境構築の作業ログ |
| [weekly-report-template.md](./weekly-report-template.md) | 週報テンプレート |
| [weekly-reports/](./weekly-reports/) | 週報の保存先 |

## 補足

- マイグレーションSQLはドキュメントではなくソースとして扱うため、`docker/migrations/` に置いています（ファイル名は `YYYYMMDD_内容.sql`）
