export type Game = { id: string; name: string; category: string; description: string; icon: string; color: string; players: string; duration: string }
export type BonusTool = { id: string; name: string; category: string; description: string; icon: string; color: string }
export type Score = { player_name: string; game_id: string; score: number; created_at: string }
export type PlaySession = { session_id: string; game_id: string; guest_id: string; started_at: string }
export type GameStat = { game_id: string; plays: number; total_score: number; best_score: number; last_played: string }
export type PlayerProfile = { guest_id: string; player_name: string; xp: number; level: number; xp_into_level: number; xp_to_next_level: number; coins: number; coins_earned: number; equipped_cosmetic_id: string|null; total_plays: number; unique_games: number; games_played: GameStat[]; favorite_ids: string[]; inventory_ids: string[]; achievements: { achievement_id: string; unlocked_at: string }[]; recent_games: { game_id: string; score: number; created_at: string }[]; activity_days: { day: string; plays: number }[]; category_performance: { category: string; value: number; games: number }[]; skill_ratings: { category: string; rating: number; games: number }[] }
export type Achievement = { id: string; name: string; description: string; metric: string; threshold: number; icon: string }
export type Challenge = { id: string; name: string; description: string; target: number; progress: number; reward_xp: number; reward_coins: number; period_ends: string; completed: boolean }
export type Cosmetic = { id: string; name: string; type: string; price: number; color: string }
export type MultiplayerRoom = { id: string; game_id: 'chess'|'tic-tac-toe'|'connect-four'; host_uid: string; guest_uid: string|null; current_turn: string; state: { board?: (string|null)[] | (string|null)[][]; fen?: string }; version: number; status: 'waiting'|'active'|'complete'|'cancelled'; winner_uid?: string|null }
export type SocialProfile = { username: string; is_private: boolean }
export type FriendList = { friends: { id: string; user_id: string; username: string; is_private: boolean }[]; incoming: { id: string; user_id: string; username: string; is_private: boolean }[]; outgoing: { id: string; user_id: string; username: string; is_private: boolean }[] }
import { supabase } from './supabase'
export const API_URL = (import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? 'http://127.0.0.1:8000' : '')).replace(/\/$/, '')

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const session = supabase ? (await supabase.auth.getSession()).data.session : null
  const response = await fetch(`${API_URL}${path}`, { ...options, headers: { 'Content-Type': 'application/json', ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}), ...options?.headers } })
  if (!response.ok) {
    const detail = await response.json().catch(() => null)
    throw new Error(detail?.detail || `Request failed (${response.status})`)
  }
  return response.json() as Promise<T>
}
export const getGames = () => request<Game[]>('/api/games')
export const getBonusTools = () => request<BonusTool[]>('/api/bonus-tools')
export const getScores = (gameId?: string, season: 'current'|'all-time'='all-time') => request<Score[]>(`/api/leaderboard?limit=25&season=${season}${gameId ? `&game_id=${encodeURIComponent(gameId)}` : ''}`)
export const startSession = (session: { player_name: string; game_id: string; guest_id?: string }) => request<PlaySession>('/api/sessions', { method: 'POST', body: JSON.stringify(session) })
export const postScore = (score: Omit<Score, 'created_at'> & { session_id: string }) => request<Score>('/api/scores', { method: 'POST', body: JSON.stringify(score) })
export const getProfile = (guestId: string) => request<PlayerProfile>(`/api/profiles/${encodeURIComponent(guestId)}`)
export const getAccountProfile = () => request<PlayerProfile>('/api/account/me')
export const accountLink = (guestId: string) => request<PlayerProfile>('/api/account/link', { method: 'POST', body: JSON.stringify({ guest_id: guestId }) })
export const deleteArcadeAccount = () => request<void>('/api/account/me', { method: 'DELETE' })
export const createRoom = (game_id: MultiplayerRoom['game_id']) => request<MultiplayerRoom>('/api/rooms', { method: 'POST', body: JSON.stringify({ game_id }) })
export const joinRoom = (roomId: string) => request<MultiplayerRoom>(`/api/rooms/${encodeURIComponent(roomId)}/join`, { method: 'POST' })
export const getRoom = (roomId: string) => request<MultiplayerRoom>(`/api/rooms/${encodeURIComponent(roomId)}`)
export const submitRoomMove = (roomId: string, version: number, move: Record<string, string|number>) => request<MultiplayerRoom>(`/api/rooms/${encodeURIComponent(roomId)}/moves`, { method: 'POST', body: JSON.stringify({ version, move }) })
export const getSocialProfile = () => request<SocialProfile>('/api/social/profile')
export const saveSocialProfile = (profile: SocialProfile) => request<SocialProfile>('/api/social/profile', { method: 'PUT', body: JSON.stringify(profile) })
export const getFriends = () => request<FriendList>('/api/social/friends')
export const sendFriendRequest = (username: string) => request<{ status: string }>('/api/social/friend-requests', { method: 'POST', body: JSON.stringify({ username }) })
export const acceptFriendRequest = (requestId: string) => request<{ status: string }>(`/api/social/friend-requests/${encodeURIComponent(requestId)}/accept`, { method: 'POST' })
export const removeFriend = (friendId: string) => request<void>(`/api/social/friends/${encodeURIComponent(friendId)}`, { method: 'DELETE' })
export const viewPlayer = (username: string) => request<{ username: string; is_private: boolean; profile: PlayerProfile|null }>(`/api/social/players/${encodeURIComponent(username)}`)
export const updateProfile = (guestId: string, playerName: string) => request<PlayerProfile>(`/api/profiles/${encodeURIComponent(guestId)}`, { method: 'PATCH', body: JSON.stringify({ player_name: playerName }) })
export const getAchievements = () => request<Achievement[]>('/api/achievements')
export const getChallenges = (guestId: string) => request<Record<'daily' | 'weekly', Challenge>>(`/api/profiles/${encodeURIComponent(guestId)}/challenges`)
export const getShop = () => request<Cosmetic[]>('/api/shop')
export const addFavorite = (guestId: string, gameId: string) => request<{ favorite: boolean }>(`/api/profiles/${encodeURIComponent(guestId)}/favorites/${encodeURIComponent(gameId)}`, { method: 'POST' })
export const removeFavorite = (guestId: string, gameId: string) => request<{ favorite: boolean }>(`/api/profiles/${encodeURIComponent(guestId)}/favorites/${encodeURIComponent(gameId)}`, { method: 'DELETE' })
export const purchaseCosmetic = (guestId: string, cosmeticId: string) => request<{ item: Cosmetic; profile: PlayerProfile; unlocked: Achievement[] }>(`/api/shop/${encodeURIComponent(cosmeticId)}/purchase`, { method: 'POST', body: JSON.stringify({ guest_id: guestId }) })
export const equipCosmetic = (guestId: string, cosmeticId: string) => request<PlayerProfile>(`/api/profiles/${encodeURIComponent(guestId)}/cosmetics/${encodeURIComponent(cosmeticId)}`, { method: 'PATCH' })
