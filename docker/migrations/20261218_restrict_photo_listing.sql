-- レビュー写真の一覧取得を禁止する（相互フォロー外のユーザーや未ログインの第三者に全写真を辿られないため）
-- 適用先：本番 Supabase（SQL Editor で実行）
-- review-photos は公開バケットなので、このポリシーが無くても公開URL（getPublicUrl）からの画像表示は従来どおり動く。
-- SELECT ポリシーが必要なのは一覧取得・認証付きダウンロード・upsert だけで、アプリはいずれも使っていない
DROP POLICY IF EXISTS "anyone can view photos" ON storage.objects;
