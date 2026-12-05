export type ArcadeWorld = {
  id: string
  name: string
  icon: string
  tagline: string
  description: string
  accent: string
  gameIds: string[]
}

export const WORLDS: ArcadeWorld[] = [
  { id: 'arcade-city', name: 'Arcade City', icon: '🕹️', tagline: 'Fast fingers, bright lights', description: 'Classic arcade action and quick reflex runs.', accent: 'mint', gameIds: ['snake', 'pong', 'falling-blocks', 'brick-breaker', 'flappy-pixel', 'whack-a-mole', 'reaction-tap', 'bubble-shooter', 'fruit-slice'] },
  { id: 'puzzle-planet', name: 'Puzzle Planet', icon: '🧩', tagline: 'A little logic goes a long way', description: 'Slide, solve, and find your way through clever puzzles.', accent: 'blue', gameIds: ['2048', 'minesweeper', 'sudoku', 'sliding-puzzle', 'maze-runner', 'random-number', 'word-scramble', 'wordle', 'hangman', 'pixel-maze-chase', 'nonogram'] },
  { id: 'brain-lab', name: 'Brain Lab', icon: '🧠', tagline: 'Warm up your thinking', description: 'Memory, trivia, numbers, and typing challenges.', accent: 'yellow', gameIds: ['memory-match', 'quick-math', 'quiz', 'typing-speed', 'simon-says', 'beat-rush', 'solitaire'] },
  { id: 'cozy-corner', name: 'Cozy Corner', icon: '🌷', tagline: 'Low stakes, soft vibes', description: 'Make something silly, care for a pet, or leave it to chance.', accent: 'pink', gameIds: ['pet-simulator', 'mad-libs', 'magic-8-ball', 'dice-rolling'] },
  { id: 'battle-arena', name: 'Battle Arena', icon: '⚔️', tagline: 'Think ahead and make your move', description: 'Head-to-head classics against the arcade bot or a friend beside you.', accent: 'coral', gameIds: ['tic-tac-toe', 'connect-four', 'blackjack', 'rock-paper-scissors', 'chess', 'checkers', 'ludo'] },
  { id: 'space-zone', name: 'Space Zone', icon: '🚀', tagline: 'Your next run is out there', description: 'Launch into a neon asteroid field and chase a new high score.', accent: 'purple', gameIds: ['asteroid-dash', 'space-invaders'] },
]

export function worldForGame(gameId: string) {
  return WORLDS.find(world => world.gameIds.includes(gameId))
}
