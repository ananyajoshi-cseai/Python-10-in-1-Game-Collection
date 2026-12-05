import { describe, expect, it } from 'vitest'
import { GAMES } from './catalog'
import { WORLDS, worldForGame } from './worlds'

describe('arcade worlds', () => {
  it('organizes all current games into the six themed worlds exactly once', () => {
    expect(WORLDS).toHaveLength(6)
    const assignedIds = WORLDS.flatMap(world => world.gameIds)
    expect(new Set(assignedIds).size).toBe(assignedIds.length)
    expect([...assignedIds].sort()).toEqual(GAMES.map(game => game.id).sort())
  })

  it('returns the world a game belongs to and leaves unknown games unassigned', () => {
    expect(worldForGame('snake')?.name).toBe('Arcade City')
    expect(worldForGame('asteroid-dash')?.name).toBe('Space Zone')
    expect(worldForGame('not-a-game')).toBeUndefined()
  })
})
