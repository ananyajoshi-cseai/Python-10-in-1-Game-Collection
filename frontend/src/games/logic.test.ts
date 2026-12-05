import { describe, expect, it } from 'vitest'
import { generateSudoku, slidingAStarHint, slidingManhattan, solveSudoku } from './logic'

describe('puzzle algorithms', () => {
  it('generates valid Sudoku boards and solves the puzzle with backtracking', () => {
    const { puzzle, solution } = generateSudoku('easy')
    expect(solution).toHaveLength(81)
    expect(puzzle.filter(value => value === 0).length).toBe(34)
    expect(solveSudoku(puzzle)).not.toBeNull()
    for (let row = 0; row < 9; row++) expect(new Set(solution.slice(row * 9, row * 9 + 9)).size).toBe(9)
    for (let col = 0; col < 9; col++) expect(new Set(Array.from({ length: 9 }, (_, row) => solution[row * 9 + col])).size).toBe(9)
  })

  it('uses A* and Manhattan distance to find the next sliding-puzzle move', () => {
    const start = [1, 2, 3, 4, 5, 6, 7, 0, 8]
    expect(slidingManhattan(start)).toBe(1)
    expect(slidingAStarHint(start)).toMatchObject({ moveIndex: 8, moves: 1 })
    expect(slidingAStarHint([1, 2, 3, 4, 5, 6, 8, 7, 0])).toBeNull()
  })
})
