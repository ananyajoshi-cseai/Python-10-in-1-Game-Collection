import { describe, expect, it } from 'vitest'
import type { Game, PlayerProfile } from '../api'
import { recommendGames } from './recommendations'

const games: Game[] = [
  { id: 'snake', name: 'Snake', category: 'Arcade', description: '', icon: '', color: 'mint', players: '1', duration: '2 min' },
  { id: 'pong', name: 'Pong', category: 'Arcade', description: '', icon: '', color: 'blue', players: '1', duration: '2 min' },
  { id: 'sudoku', name: 'Sudoku', category: 'Logic', description: '', icon: '', color: 'pink', players: '1', duration: '5 min' },
]

const profile = {
  games_played: [{ game_id: 'snake', plays: 8, total_score: 800, best_score: 200, last_played: '2026-12-01' }],
  category_performance: [{ category: 'Arcade', value: 20, games: 2 }],
  favorite_ids: ['pong'],
  recent_games: [{ game_id: 'snake', score: 100, created_at: '2026-12-01' }],
} as PlayerProfile

describe('game recommendations', () => {
  it('prioritizes a fresh game and explains why it was suggested', () => {
    expect(recommendGames(games, null, 1)).toMatchObject([{ game: { id: 'pong' }, reason: 'Fresh pick · not played yet' }])
  })

  it('uses favorites and recent play history as visible, deterministic signals', () => {
    const picks = recommendGames(games, profile)
    expect(picks[0]).toMatchObject({ game: { id: 'pong' }, reason: 'Saved in your favorites' })
    expect(picks.find(pick => pick.game.id === 'snake')?.relevanceScore ?? Infinity).toBeLessThan(picks.find(pick => pick.game.id === 'sudoku')?.relevanceScore ?? -Infinity)
  })

  it('returns no more results than requested', () => {
    expect(recommendGames(games, null, 0)).toEqual([])
    expect(recommendGames(games, null, 2)).toHaveLength(2)
  })
})
