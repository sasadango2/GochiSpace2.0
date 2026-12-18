const API_BASE = import.meta.env.VITE_API_BASE_URL as string

// ログイン画面などバックエンドを使わない画面にいる間に、スリープ中のサーバーを先に起こしておく
export function wakeBackend() {
  fetch(`${API_BASE}/health`).catch(() => {})
}
