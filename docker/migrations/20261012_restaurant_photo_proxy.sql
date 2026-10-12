-- 店舗写真をバックエンド経由で返すように変更（Google API キーの露出対策）
-- 適用先：本番 Supabase（SQL Editor で実行）
-- 注意：この SQL を適用してからバックエンドをデプロイすること
--       （旧バックエンドが動いている間に検索された店舗はキー入りURLで保存されるため、デプロイ後にもう一度実行する。何度実行しても安全）

-- Google Places の写真リソース名（places/{placeId}/photos/{photoRef}）。バックエンドだけが使う
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS photo_name TEXT;

-- キー入りの Google 直リンクを、リソース名＋バックエンドの写真エンドポイントへ置き換える
UPDATE restaurants
SET photo_name = substring(photo_url from '/v1/(places/[^?]+)/media'),
    photo_url  = '/api/v1/restaurant-photos/' || place_id
WHERE photo_url LIKE 'https://places.googleapis.com/%';
