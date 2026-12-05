export type Game = { id: string; name: string; category: string; description: string; icon: string; color: string; players: string; duration: string }
export type Score = { player_name: string; game_id: string; score: number; created_at: string }
export type PlaySession = { session_id: string; game_id: string; guest_id: string; started_at: string }
export type GameStat = { game_id: string; plays: number; total_score: number; best_score: number; last_played: string }
export type PlayerProfile = { guest_id: string; player_name: string; xp: number; level: number; xp_into_level: number; xp_to_next_level: number; coins: number; coins_earned: number; equipped_cosmetic_id: string|null; total_plays: number; unique_games: number; games_played: GameStat[]; favorite_ids: string[]; inventory_ids: string[]; achievements: { achievement_id: string; unlocked_at: string }[]; recent_games: { game_id: string; score: number; created_at: string }[]; activity_days: { day: string; plays: number }[]; category_performance: { category: string; value: number; games: number }[] }
export type Achievement = { id: string; name: string; description: string; metric: string; threshold: number; icon: string }
export type Challenge = { id: string; name: string; description: string; target: number; progress: number; reward_xp: number; reward_coins: number; period_ends: string; completed: boolean }
export type Cosmetic = { id: string; name: string; type: string; price: number; color: string }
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
export const getBonusTools = () => request<Game[]>('/api/bonus-tools')
export const getScores = (gameId?: string, season: 'current'|'all-time'='all-time') => request<Score[]>(`/api/leaderboard?limit=25&season=${season}${gameId ? `&game_id=${encodeURIComponent(gameId)}` : ''}`)
export const startSession = (session: { player_name: string; game_id: string; guest_id?: string }) => request<PlaySession>('/api/sessions', { method: 'POST', body: JSON.stringify(session) })
export const postScore = (score: Omit<Score, 'created_at'> & { session_id: string }) => request<Score>('/api/scores', { method: 'POST', body: JSON.stringify(score) })
export const getProfile = (guestId: string) => request<PlayerProfile>(`/api/profiles/${encodeURIComponent(guestId)}`)
export const updateProfile = (guestId: string, playerName: string) => request<PlayerProfile>(`/api/profiles/${encodeURIComponent(guestId)}`, { method: 'PATCH', body: JSON.stringify({ player_name: playerName }) })
export const getAchievements = () => request<Achievement[]>('/api/achievements')
export const getChallenges = (guestId: string) => request<Record<'daily' | 'weekly', Challenge>>(`/api/profiles/${encodeURIComponent(guestId)}/challenges`)
export const getShop = () => request<Cosmetic[]>('/api/shop')
export const addFavorite = (guestId: string, gameId: string) => request<{ favorite: boolean }>(`/api/profiles/${encodeURIComponent(guestId)}/favorites/${encodeURIComponent(gameId)}`, { method: 'POST' })
export const removeFavorite = (guestId: string, gameId: string) => request<{ favorite: boolean }>(`/api/profiles/${encodeURIComponent(guestId)}/favorites/${encodeURIComponent(gameId)}`, { method: 'DELETE' })
export const purchaseCosmetic = (guestId: string, cosmeticId: string) => request<{ item: Cosmetic; profile: PlayerProfile; unlocked: Achievement[] }>(`/api/shop/${encodeURIComponent(cosmeticId)}/purchase`, { method: 'POST', body: JSON.stringify({ guest_id: guestId }) })
export const equipCosmetic = (guestId: string, cosmeticId: string) => request<PlayerProfile>(`/api/profiles/${encodeURIComponent(guestId)}/cosmetics/${encodeURIComponent(cosmeticId)}`, { method: 'PATCH' })
