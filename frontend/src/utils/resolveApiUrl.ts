const API_BASE = import.meta.env.VITE_API_BASE_URL as string

// バックエンドが返す相対パス（例：店舗写真 /api/v1/restaurant-photos/...）を API サーバーの絶対URLにする。
// 移行前の絶対URLが残っていてもそのまま使えるよう、"/" 始まりのときだけ変換する
export function resolveApiUrl(url: string | null | undefined): string | null {
  if (!url) return null
  return url.startsWith('/') ? `${API_BASE}${url}` : url
}
