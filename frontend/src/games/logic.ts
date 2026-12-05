export type SudokuDifficulty = 'easy' | 'medium' | 'hard'

export function solveSudoku(input: number[]): number[] | null {
  if (input.length !== 81) return null
  const board = [...input]
  const candidates = (index: number) => {
    const row = Math.floor(index / 9), col = index % 9
    const used = new Set<number>()
    for (let i = 0; i < 9; i++) { used.add(board[row * 9 + i]); used.add(board[i * 9 + col]) }
    const rowStart = Math.floor(row / 3) * 3, colStart = Math.floor(col / 3) * 3
    for (let y = rowStart; y < rowStart + 3; y++) for (let x = colStart; x < colStart + 3; x++) used.add(board[y * 9 + x])
    return Array.from({ length: 9 }, (_, i) => i + 1).filter(value => !used.has(value))
  }
  const search = (): boolean => {
    let bestIndex = -1, best: number[] | null = null
    for (let i = 0; i < 81; i++) if (board[i] === 0) {
      const options = candidates(i)
      if (options.length === 0) return false
      if (!best || options.length < best.length) { bestIndex = i; best = options; if (options.length === 1) break }
    }
    if (bestIndex < 0 || !best) return true
    for (const value of best) { board[bestIndex] = value; if (search()) return true }
    board[bestIndex] = 0
    return false
  }
  return search() ? board : null
}

export function generateSudoku(difficulty: SudokuDifficulty = 'easy', random: () => number = Math.random): { puzzle: number[]; solution: number[] } {
  const permutation = <T,>(items: T[]) => [...items].sort(() => random() - 0.5)
  const bands = permutation([0, 1, 2]).flatMap(band => permutation([0, 1, 2]).map(row => band * 3 + row))
  const stacks = permutation([0, 1, 2]).flatMap(stack => permutation([0, 1, 2]).map(col => stack * 3 + col))
  const digits = permutation([1, 2, 3, 4, 5, 6, 7, 8, 9])
  const solution = Array.from({ length: 81 }, (_, i) => {
    const row = bands[Math.floor(i / 9)], col = stacks[i % 9]
    const value = (row * 3 + Math.floor(row / 3) + col) % 9
    return digits[value]
  })
  const blanks = { easy: 34, medium: 43, hard: 50 }[difficulty]
  const indices = permutation(Array.from({ length: 81 }, (_, i) => i)).slice(0, blanks)
  const puzzle = [...solution]; indices.forEach(i => { puzzle[i] = 0 })
  return { puzzle, solution }
}

export function slidingManhattan(board: number[]): number {
  return board.reduce((sum, tile, index) => {
    if (!tile) return sum
    const goal = tile - 1
    return sum + Math.abs(Math.floor(index / 3) - Math.floor(goal / 3)) + Math.abs(index % 3 - goal % 3)
  }, 0)
}

type SearchNode = { board: number[]; blank: number; moves: number; estimate: number; key: string }
function heapPush(heap: SearchNode[], node: SearchNode) {
  heap.push(node); let i = heap.length - 1
  while (i > 0) { const parent = Math.floor((i - 1) / 2); if (heap[parent].estimate <= node.estimate) break; heap[i] = heap[parent]; i = parent }
  heap[i] = node
}
function heapPop(heap: SearchNode[]): SearchNode | undefined {
  const top = heap[0], last = heap.pop()
  if (!top || !last || heap.length === 0) return top
  let i = 0
  while (true) { let child = i * 2 + 1; if (child >= heap.length) break; if (child + 1 < heap.length && heap[child + 1].estimate < heap[child].estimate) child++; if (heap[child].estimate >= last.estimate) break; heap[i] = heap[child]; i = child }
  heap[i] = last
  return top
}

export function slidingAStarHint(start: number[], maxExpanded = 30_000): { moveIndex: number; moves: number; expanded: number } | null {
  if (start.length !== 9 || new Set(start).size !== 9 || !start.includes(0)) return null
  const flat = start.filter(Boolean)
  let inversions = 0
  for (let i = 0; i < flat.length; i++) for (let j = i + 1; j < flat.length; j++) if (flat[i] > flat[j]) inversions++
  if (inversions % 2) return null
  const goal = '1,2,3,4,5,6,7,8,0', initialKey = start.join(',')
  const heap: SearchNode[] = [], best = new Map<string, number>([[initialKey, 0]])
  const parents = new Map<string, { previous: string; moved: number }>()
  heapPush(heap, { board: [...start], blank: start.indexOf(0), moves: 0, estimate: slidingManhattan(start), key: initialKey })
  let expanded = 0
  while (heap.length && expanded < maxExpanded) {
    const current = heapPop(heap)!
    if (current.moves !== best.get(current.key)) continue
    if (current.key === goal) {
      let key = goal, firstMove = -1, steps = 0
      while (key !== initialKey) { const parent = parents.get(key); if (!parent) return null; firstMove = parent.moved; key = parent.previous; steps++ }
      return { moveIndex: firstMove, moves: steps, expanded }
    }
    expanded++
    const x = current.blank % 3, y = Math.floor(current.blank / 3)
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx = x + dx, ny = y + dy
      if (nx < 0 || nx > 2 || ny < 0 || ny > 2) continue
      const moved = ny * 3 + nx, board = [...current.board]
      ;[board[current.blank], board[moved]] = [board[moved], board[current.blank]]
      const key = board.join(','), moves = current.moves + 1
      if (moves >= (best.get(key) ?? Infinity)) continue
      best.set(key, moves); parents.set(key, { previous: current.key, moved })
      heapPush(heap, { board, blank: current.blank === moved ? current.blank : moved, moves, estimate: moves + slidingManhattan(board), key })
    }
  }
  return null
}
