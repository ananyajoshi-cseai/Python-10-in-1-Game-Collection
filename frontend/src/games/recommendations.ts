import type { Game, PlayerProfile } from '../api'

export type GameRecommendation = { game: Game; reason: string; relevanceScore: number }

/** Transparent content-based suggestions. These are game discovery hints, not an ML or skill diagnosis. */
export function recommendGames(games: Game[], profile: PlayerProfile | null, limit = 3): GameRecommendation[] {
  const stats = new Map((profile?.games_played || []).map(stat => [stat.game_id, stat]))
  const categoryScores = new Map((profile?.category_performance || []).map(row => [row.category, row.value]))
  const favoriteIds = new Set(profile?.favorite_ids || [])
  const latestGameId = profile?.recent_games?.[0]?.game_id

  return games.map(game => {
    const stat = stats.get(game.id)
    const categoryScore = categoryScores.get(game.category)
    const reason = favoriteIds.has(game.id) ? 'Saved in your favorites'
      : !stat ? 'Fresh pick · not played yet'
        : categoryScore !== undefined && categoryScore < 50 ? `Practice ${game.category.toLowerCase()}`
          : `Try another ${game.category.toLowerCase()} round`
    const relevanceScore = (stat ? Math.max(-10, 4 - stat.plays) : 12)
      + (favoriteIds.has(game.id) ? 8 : 0)
      + (categoryScore !== undefined && categoryScore < 50 ? (50 - categoryScore) / 10 : 0)
      - (latestGameId === game.id ? 5 : 0)
    return { game, reason, relevanceScore }
  }).sort((a, b) => b.relevanceScore - a.relevanceScore || a.game.name.localeCompare(b.game.name)).slice(0, Math.max(0, limit))
}
