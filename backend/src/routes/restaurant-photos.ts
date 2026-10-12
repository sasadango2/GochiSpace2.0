import { Hono } from 'hono'
import { sql } from '../db.js'

// <img> タグは Authorization ヘッダーを送れないため、このルートだけ認証なしで公開する。
// 第三者に API キーの枠を使い回されないよう、DB に登録済みの店舗の写真しか返さない
const restaurantPhotos = new Hono()

const PHOTO_MAX_WIDTH_PX = 400
const PHOTO_CACHE_TTL_MS = 60 * 60 * 1000
const PHOTO_CACHE_MAX_ENTRIES = 1000

// Google の写真取得は1回ごとに課金されるため、取得済みの写真URLをしばらく使い回す
const photoUriCache = new Map<string, { uri: string; expiresAt: number }>()

restaurantPhotos.get('/:placeId', async (c) => {
  const { placeId } = c.req.param()
  const photoUri = await resolvePhotoUri(placeId)
  if (!photoUri) return c.json({ error: { code: 'NOT_FOUND', message: '写真が見つかりません' } }, 404)

  c.header('Cache-Control', 'public, max-age=3600')
  return c.redirect(photoUri, 302)
})

async function resolvePhotoUri(placeId: string): Promise<string | null> {
  const cached = photoUriCache.get(placeId)
  if (cached && cached.expiresAt > Date.now()) return cached.uri

  const [row] = await sql<{ photo_name: string | null }[]>`
    SELECT photo_name FROM restaurants WHERE place_id = ${placeId}
  `
  if (!row?.photo_name) return null

  const uri = await fetchPhotoUri(row.photo_name)
  if (uri) cachePhotoUri(placeId, uri)
  return uri
}

// skipHttpRedirect=true を付けると、画像本体ではなく「キーを含まない画像URL」が JSON で返る
async function fetchPhotoUri(photoName: string): Promise<string | null> {
  const apiKey = process.env.GOCHI_SPACE_API_KEY
  if (!apiKey) return null

  const url = `https://places.googleapis.com/v1/${photoName}/media?maxWidthPx=${PHOTO_MAX_WIDTH_PX}&skipHttpRedirect=true`
  const res = await fetch(url, { headers: { 'X-Goog-Api-Key': apiKey } })
  if (!res.ok) return null

  const data = await res.json() as { photoUri?: string }
  return data.photoUri ?? null
}

function cachePhotoUri(placeId: string, uri: string): void {
  if (photoUriCache.size >= PHOTO_CACHE_MAX_ENTRIES) photoUriCache.clear()
  photoUriCache.set(placeId, { uri, expiresAt: Date.now() + PHOTO_CACHE_TTL_MS })
}

export { restaurantPhotos }
