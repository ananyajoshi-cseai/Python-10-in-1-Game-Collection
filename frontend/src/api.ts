export type Game = { id: string; name: string; category: string; description: string; icon: string; color: string; players: string; duration: string }
export type Score = { player_name: string; game_id: string; score: number; created_at: string }
export const API_URL = (import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? 'http://127.0.0.1:8000' : '')).replace(/\/$/, '')

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, { ...options, headers: { 'Content-Type': 'application/json', ...options?.headers } })
  if (!response.ok) {
    const detail = await response.json().catch(() => null)
    throw new Error(detail?.detail || `Request failed (${response.status})`)
  }
  return response.json() as Promise<T>
}
export const getGames = () => request<Game[]>('/api/games')
export const getScores = (gameId?: string) => request<Score[]>(`/api/leaderboard?limit=25${gameId ? `&game_id=${encodeURIComponent(gameId)}` : ''}`)
export const postScore = (score: Omit<Score, 'created_at'>) => request<Score>('/api/scores', { method: 'POST', body: JSON.stringify(score) })
