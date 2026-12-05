export type GameOutcome = 'win' | 'loss' | 'complete'

const GAME_ORDER = [
  'tic-tac-toe', 'memory-match', 'quick-math', 'reaction-tap', 'blackjack',
  'dice-rolling', 'mad-libs', 'magic-8-ball', 'pet-simulator', 'quiz',
  'random-number', 'rock-paper-scissors', 'word-scramble', 'connect-four',
  'snake', '2048', 'falling-blocks', 'flappy-pixel', 'minesweeper', 'sudoku',
  'wordle', 'hangman', 'brick-breaker', 'pong', 'maze-runner', 'simon-says',
  'whack-a-mole', 'typing-speed', 'sliding-puzzle', 'asteroid-dash',
  'password-generator',
]

const MOTIFS = [
  [0, 4, 7, 12], [0, 3, 7, 10], [0, 5, 9, 12], [0, 2, 7, 9],
  [0, 4, 9, 7], [0, 7, 5, 12], [0, 3, 5, 10], [0, 5, 7, 14],
  [0, 2, 5, 9], [0, 4, 7, 9], [0, 3, 8, 12], [0, 5, 7, 10],
]

let context: AudioContext | null = null

function getContext() {
  if (typeof window === 'undefined' || !window.AudioContext) return null
  context ??= new window.AudioContext()
  if (context.state === 'suspended') void context.resume()
  return context
}

function hz(midi: number) {
  return 440 * 2 ** ((midi - 69) / 12)
}

function playNotes(notes: number[], options: { interval?: number; duration?: number; volume?: number; wave?: OscillatorType } = {}) {
  const audio = getContext()
  if (!audio) return
  const interval = options.interval ?? 0.14
  const duration = options.duration ?? 0.18
  const volume = options.volume ?? 0.055
  const wave = options.wave ?? 'triangle'
  const startAt = audio.currentTime + 0.025

  notes.forEach((frequency, index) => {
    const start = startAt + index * interval
    const oscillator = audio.createOscillator()
    const gain = audio.createGain()
    oscillator.type = wave
    oscillator.frequency.setValueAtTime(frequency, start)
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.018)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
    oscillator.connect(gain)
    gain.connect(audio.destination)
    oscillator.start(start)
    oscillator.stop(start + duration + 0.015)
  })
}

export function playButtonTone() {
  playNotes([880], { duration: 0.055, volume: 0.018, wave: 'sine' })
}

export function playGameTune(gameId: string) {
  const index = Math.max(0, GAME_ORDER.indexOf(gameId))
  const motif = MOTIFS[index % MOTIFS.length]
  const root = 48 + index
  playNotes(motif.map(interval => hz(root + interval)), { interval: 0.12, duration: 0.17, volume: 0.045 })
}

export function playOutcomeTune(outcome: GameOutcome) {
  if (outcome === 'win') {
    playNotes([hz(72), hz(76), hz(79), hz(84)], { interval: 0.13, duration: 0.24, volume: 0.07 })
  } else if (outcome === 'loss') {
    playNotes([hz(67), hz(64), hz(60), hz(55)], { interval: 0.17, duration: 0.25, volume: 0.055, wave: 'sine' })
  } else {
    playNotes([hz(67), hz(72), hz(76)], { interval: 0.14, duration: 0.19, volume: 0.045, wave: 'sine' })
  }
}
