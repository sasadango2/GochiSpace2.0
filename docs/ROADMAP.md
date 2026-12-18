# 実装ロードマップ / 引き継ぎ資料

最終更新: 2026-10-12

## このドキュメントの位置づけ

| ドキュメント | 役割 | 更新頻度 |
|---|---|---|
| `CLAUDE.md`（ルート） | 変わらない前提・規約（技術スタック / コーディング規約 / 設計方針） | 低 |
| **`docs/ROADMAP.md`（本書）** | **変わり続ける情報（現在の課題 / 次にやること / 未決定事項）** | **高** |
| `docs/MONETIZATION.md` | 収益化の方針と実装計画 | 中 |
| `docs/DB.md` / `docs/API.md` | 設計の現状（実装と同期させる） | 実装のたび |

新しく参加する人・次のセッションは、まず本書を読めば「今どこにいて、次に何をするか」が分かる状態を保つ。

---

## 現在の状況

MVP は稼働中。Vercel（フロント）/ Render（バックエンド）/ Supabase（DB・認証）で公開済み。
Phase 1（ユーザー基盤の拡大）にあたり、収益化はまだ行っていない。

直近のテーマは **「ユーザー情報の透明化」**。「信頼できる人のレビュー」という価値を強めるため、
「誰が・どんな好みで・どう評価する人か」を可視化する方向で機能を追加している。

---

## 実装済み

- ユーザー認証（Supabase Auth）／相互フォロー（申請→承認）
- レビュー投稿（店舗検索・評価3段階・写真最大3枚・シチュエーション）
- マップ表示（Leaflet + MapLibre GL + OpenFreeMap）／フィード
- 行きたいリスト（`wanna_go`）と「誘う」機能（`wanna_go_requests`）
- フォロワーのプロフィール透明化（`GET /users/:userId`）
- 評価分布メーター・ジャンル別レビュー実績・シチュエーション分布・最終レビュー日
- プロフィール画像アップロード
- 「行きたい→実際に行った」の履歴保全（レビュー投稿で `visited_at` を埋める方式）
- 通知の既読処理（`profiles.notifications_read_at` + `POST /notifications/read`）
- オンボーディング（ウォークスルー型：紹介スライド4枚→プロフィール→嗜好ジャンル→友達検索）

---

## 次にやること（優先度順）

### 1. 誘い承諾フローの完成【バグに近い / 小】
`backend/src/routes/notifications.ts` の通知取得が `WHERE wr.to_user_id = :userId` のみのため、
**誘った側は「承諾された」ことを知る手段がない**。誘い機能が片道になっている。

- `from_user_id = :userId AND status IN ('accepted','declined')` を UNION で追加
- 返却行に `direction`（`received` / `sent_result`）を持たせ、フロントで表示を分岐
- `/unread-count` は変更しない（バッジは「要対応」のみを数える現状の設計が正しい）

### 2. 計測基盤の整備【小 / 収益化の前提】
「月に何回、実際に行く意思決定が起きるか」が分からないと収益化の可否を判断できない。
既存テーブルだけで測れるので、実装ゼロで先に測る。詳細は `docs/MONETIZATION.md` を参照。

### 3. 予約導線の設置【中】
`wanna_go_requests` が accepted になった瞬間＝予約直前が最も意図の強い場所。
UX改善としても必要（現状「どうやって予約するのか」が抜けている）。詳細は `docs/MONETIZATION.md`。

### 4. 評価傾向の可視化（辛口・甘口メーター）【小】
ユーザーごとの評価分布（また行きたい / 普通 / 好みじゃなかった の割合）を表示する。
既存レビューデータの集計のみで実現可能。

### 5. フィード・マップの「人」フィルタ【小】
特定のフォロワーのレビューだけに絞って表示できるようにする。

### 6. PWA対応【中】
manifest + service worker でホーム画面追加に対応（無料）。プッシュ通知の前提条件でもある。

---

## 保留（検討済み・着手前）

### プッシュ通知
Web Push でロック画面表示まで無料で実現可能と確認済み。**PWA対応が前提**。

- Android は通知許可のみで動作。iOS は 16.4+ かつ「ホーム画面に追加」した PWA からのみ可
- 必要なもの：`push_subscriptions` テーブル、購読登録API、バックエンドに `web-push` + VAPID鍵（環境変数）
- 通知はすべてAPI操作（フォロー申請・行きたいリクエスト）起点なので、リクエスト処理中に送信できる。
  定期実行が不要なため Render の無料枠（スリープあり）と相性が良い
- 進める場合は「PWA対応 → プッシュ通知」の2段階で

---

## 既知の課題・技術的負債

- **ユーザーIDに日本語が入力できる** — 英数字のみに制限したい（未対応）
- **レビューのない飲食店を検索したときの仕様が未定** — 検索はできるが、その後の体験が設計されていない
- **`wanna_go` / `wanna_go_requests` のスキーマ定義が不確実** — 本番はダッシュボード経由で先行作成されたため、
  `docs/DB.md` の定義はコードの使用箇所から復元したもの。差異が疑われる場合は `pg_dump --schema-only` で要確認
- **`docker/init.sql` と本番DBのズレ** — 過去に `situation` / `photo_urls` / `wanna_go` 系の欠落が発生した。
  スキーマを変更したら `init.sql` と `docs/DB.md` の両方を必ず同期させる

---

## ダッシュボード側の残タスク（コードでは解決できない）

コードは対応済みで、外部サービスの管理画面での操作だけが残っているもの。

### Google API キーの露出対応（2026-10-12）
店舗写真のURLに API キーが入ったままクライアントへ返していた（DBにも保存されていた）。
コード側は写真をバックエンド経由で返す方式に修正済み。残りは以下：

- Supabase SQL Editor で `docker/migrations/20261012_restaurant_photo_proxy.sql` を実行 → バックエンドをデプロイ → もう一度同じ SQL を実行
- Google Cloud Console でキーを再発行し、Render の `GOCHI_SPACE_API_KEY` を差し替えたうえで旧キーを削除（露出済みのため必須）
- 新しいキーに API 制限（Places API (New) のみ）・1日あたりのクォータ上限・予算アラートを設定

### バックエンドのスリープ対策（2026-12-18）
Render 無料枠は15分無アクセスでスリープし、復帰に30〜60秒かかる。コード側は `/health` が DB にも触れるよう変更し、
フロントは起動時に `/health` を叩いて先に起こす＋待機中は「サーバーを起動しています」を表示するよう対応済み。残りは以下：

- cron-job.org で `https://<Render の URL>/health` を10分間隔で叩くジョブを作成（Supabase の7日無操作 pause も同時に防げる）
- 根本対応は Cloudflare Workers への移行（Hono はそのまま動く・スリープなし）。必要になったら検討

### メール認証URLのlocalhost問題
コード側は対応済み（`signUp` に `emailRedirectTo: window.location.origin` を指定）。残りは Supabase 側：

- Authentication → URL Configuration → Site URL を `https://gochi-space20.vercel.app` に変更
- Redirect URLs に `https://gochi-space20.vercel.app/**` と `http://localhost:5173/**`（ローカル開発用）を追加

---

## 未決定事項（要議論）

- [ ] デプロイ戦略（Render vs Railway）
- [ ] 収益化 Phase 2 のアフィリエイトプログラム選定（ホットペッパー / 食べログ / 一休）
- [ ] 収益化 Phase 3 のプレミアム機能の確定と価格設定

### 決定済み（記録）

- [x] DBスキーマ設計 → `docs/DB.md`
- [x] API設計 → `docs/API.md`
- [x] Docker構成 → `docs/DOCKER.md`
- [x] `restaurants` に `photo_url` カラムを追加するか → 追加済み（Google Places の photo を使用）
- [x] 店舗検索API → Google Places API（New）の Text Search を使用（無料枠内）
