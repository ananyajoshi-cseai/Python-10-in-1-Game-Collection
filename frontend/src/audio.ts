export type GameOutcome = 'win' | 'loss' | 'complete'

export type SoundSettings = {
  master: number
  music: number
  effects: number
  musicEnabled: boolean
  effectsEnabled: boolean
}

export const DEFAULT_SOUND_SETTINGS: SoundSettings = {
  master: 0.8,
  music: 0.45,
  effects: 0.7,
  musicEnabled: true,
  effectsEnabled: true,
}

const SETTINGS_KEY = 'pixel-pop-audio-settings'
const GAME_ORDER = [
  'tic-tac-toe', 'memory-match', 'quick-math', 'reaction-tap', 'blackjack',
  'dice-rolling', 'mad-libs', 'magic-8-ball', 'pet-simulator', 'quiz',
  'random-number', 'rock-paper-scissors', 'word-scramble', 'connect-four',
  'snake', '2048', 'falling-blocks', 'flappy-pixel', 'minesweeper', 'sudoku',
  'wordle', 'hangman', 'brick-breaker', 'pong', 'maze-runner', 'simon-says',
  'whack-a-mole', 'typing-speed', 'sliding-puzzle', 'asteroid-dash', 'chess',
  'checkers', 'space-invaders', 'pixel-maze-chase', 'bubble-shooter', 'fruit-slice',
  'ludo', 'solitaire', 'nonogram', 'beat-rush', 'password-generator',
]
const MOTIFS = [
  [0, 4, 7, 12, 7, 4, 2, 4], [0, 3, 7, 10, 7, 3, 2, 3], [0, 5, 9, 12, 9, 5, 4, 5],
  [0, 2, 7, 9, 7, 2, 0, 2], [0, 4, 9, 7, 4, 7, 9, 12], [0, 7, 5, 12, 10, 7, 5, 3],
  [0, 3, 5, 10, 8, 5, 3, 2], [0, 5, 7, 14, 12, 7, 5, 2], [0, 2, 5, 9, 7, 5, 2, 0],
  [0, 4, 7, 9, 12, 9, 7, 4], [0, 3, 8, 12, 10, 8, 5, 3], [0, 5, 7, 10, 12, 10, 7, 5],
]

let settings = readSoundSettings()
let context: AudioContext | null = null
let masterBus: GainNode | null = null
let musicBus: GainNode | null = null
let effectsBus: GainNode | null = null
let musicTimer: number | null = null
let activeGameId: string | null = null
let musicStep = 0

function readSoundSettings(): SoundSettings {
  if (typeof window === 'undefined') return { ...DEFAULT_SOUND_SETTINGS }
  try {
    const saved = localStorage.getItem(SETTINGS_KEY)
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<SoundSettings>
      return {
        master: clamp(parsed.master ?? DEFAULT_SOUND_SETTINGS.master),
        music: clamp(parsed.music ?? DEFAULT_SOUND_SETTINGS.music),
        effects: clamp(parsed.effects ?? DEFAULT_SOUND_SETTINGS.effects),
        musicEnabled: parsed.musicEnabled ?? DEFAULT_SOUND_SETTINGS.musicEnabled,
        effectsEnabled: parsed.effectsEnabled ?? (localStorage.getItem('pixel-pop-sound') !== 'off'),
      }
    }
    const legacyOn = localStorage.getItem('pixel-pop-sound') !== 'off'
    return { ...DEFAULT_SOUND_SETTINGS, musicEnabled: legacyOn, effectsEnabled: legacyOn }
  } catch {
    return { ...DEFAULT_SOUND_SETTINGS }
  }
}

function clamp(value: number) {
  return Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0))
}

function ensureAudio() {
  if (typeof window === 'undefined' || !window.AudioContext) return null
  if (!context) {
    context = new window.AudioContext()
    masterBus = context.createGain()
    musicBus = context.createGain()
    effectsBus = context.createGain()
    musicBus.connect(masterBus)
    effectsBus.connect(masterBus)
    masterBus.connect(context.destination)
  }
  if (context.state === 'suspended') void context.resume()
  updateBusVolumes()
  return context
}

function updateBusVolumes() {
  if (!context || !masterBus || !musicBus || !effectsBus) return
  const now = context.currentTime
  masterBus.gain.setTargetAtTime(settings.master, now, 0.04)
  musicBus.gain.setTargetAtTime(settings.musicEnabled ? settings.music : 0, now, 0.06)
  effectsBus.gain.setTargetAtTime(settings.effectsEnabled ? settings.effects : 0, now, 0.04)
}

export function getSoundSettings() {
  return { ...settings }
}

export function unlockAudio() {
  ensureAudio()
}

export function setSoundSettings(next: SoundSettings) {
  settings = {
    master: clamp(next.master), music: clamp(next.music), effects: clamp(next.effects),
    musicEnabled: next.musicEnabled, effectsEnabled: next.effectsEnabled,
  }
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
    localStorage.setItem('pixel-pop-sound', settings.effectsEnabled ? 'on' : 'off')
  } catch { /* storage can be unavailable in private browsing */ }
  updateBusVolumes()
  if (settings.musicEnabled || settings.effectsEnabled) ensureAudio()
  if (settings.musicEnabled && activeGameId && context?.state === 'running') startGameMusic(activeGameId)
  else if (!settings.musicEnabled) stopMusicLoop()
}

function hz(midi: number) {
  return 440 * 2 ** ((midi - 69) / 12)
}

function playTone(frequency: number, bus: GainNode | null, options: { duration?: number; volume?: number; wave?: OscillatorType; attack?: number } = {}) {
  const audio = ensureAudio()
  if (!audio || !bus) return
  const duration = options.duration ?? 0.2
  const start = audio.currentTime + 0.012
  const oscillator = audio.createOscillator()
  const gain = audio.createGain()
  oscillator.type = options.wave ?? 'triangle'
  oscillator.frequency.setValueAtTime(frequency, start)
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(options.volume ?? 0.14, start + (options.attack ?? 0.018))
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  oscillator.connect(gain)
  gain.connect(bus)
  oscillator.start(start)
  oscillator.stop(start + duration + 0.02)
}

function playNotes(notes: number[], options: { interval?: number; duration?: number; volume?: number; wave?: OscillatorType } = {}) {
  const audio = ensureAudio()
  const output = effectsBus
  if (!audio || !output || !settings.effectsEnabled) return
  const interval = options.interval ?? 0.14
  notes.forEach((frequency, index) => {
    const start = audio.currentTime + 0.02 + index * interval
    const oscillator = audio.createOscillator()
    const gain = audio.createGain()
    oscillator.type = options.wave ?? 'triangle'
    oscillator.frequency.setValueAtTime(frequency, start)
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(options.volume ?? 0.12, start + 0.018)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + (options.duration ?? 0.18))
    oscillator.connect(gain)
    gain.connect(output)
    oscillator.start(start)
    oscillator.stop(start + (options.duration ?? 0.18) + 0.02)
  })
}

export function playButtonTone() {
  if (!settings.effectsEnabled) return
  playTone(880, effectsBus, { duration: 0.045, volume: 0.055, wave: 'sine' })
}

export function playGameActionTone(gameId: string) {
  if (!settings.effectsEnabled) return
  const index = Math.max(0, GAME_ORDER.indexOf(gameId))
  const root = 68 + (index % 10)
  playNotes([hz(root), hz(root + 4 + (index % 3)), hz(root + 7)], { interval: 0.035, duration: 0.075, volume: 0.07, wave: index % 2 ? 'triangle' : 'sine' })
}

export function playGameTune(gameId: string) {
  if (!settings.effectsEnabled) return
  const index = Math.max(0, GAME_ORDER.indexOf(gameId))
  const motif = MOTIFS[index % MOTIFS.length]
  const root = 55 + (index % 12) + Math.floor(index / 12) * 2
  playNotes(motif.map(offset => hz(root + offset)), { interval: 0.095, duration: 0.15, volume: 0.12 })
}

function scheduleMusicNote(gameId: string) {
  if (!settings.musicEnabled || !activeGameId || activeGameId !== gameId || !musicBus) return
  const index = Math.max(0, GAME_ORDER.indexOf(gameId))
  const motif = MOTIFS[index % MOTIFS.length]
  const bassNotes = [0, 5, 3, 7]
  const step = musicStep++
  const offset = motif[step % motif.length]
  const root = 45 + (index % 12) + Math.floor(index / 12) * 2
  const wave: OscillatorType = index % 5 === 0 ? 'sine' : index % 4 === 0 ? 'triangle' : 'square'
  playTone(hz(root + offset), musicBus, { duration: 0.28, volume: 0.1, wave, attack: 0.025 })
  if (step % 4 === 0) playTone(hz(root - 12 + bassNotes[Math.floor(step / 4) % bassNotes.length]), musicBus, { duration: 0.48, volume: 0.055, wave: 'sine', attack: 0.06 })
}

function stopMusicLoop() {
  if (musicTimer !== null) window.clearInterval(musicTimer)
  musicTimer = null
}

export function startGameMusic(gameId: string) {
  activeGameId = gameId
  stopMusicLoop()
  if (!settings.musicEnabled || !ensureAudio()) return
  musicStep = 0
  scheduleMusicNote(gameId)
  const index = Math.max(0, GAME_ORDER.indexOf(gameId))
  musicTimer = window.setInterval(() => scheduleMusicNote(gameId), 260 + ((index * 37) % 170))
}

export function pauseGameMusic() {
  stopMusicLoop()
}

export function resumeGameMusic() {
  if (activeGameId && settings.musicEnabled) startGameMusic(activeGameId)
}

export function stopGameMusic() {
  stopMusicLoop()
  activeGameId = null
}

export function playOutcomeTune(outcome: GameOutcome) {
  if (outcome === 'win') {
    playNotes([hz(72), hz(76), hz(79), hz(84)], { interval: 0.13, duration: 0.24, volume: 0.18 })
  } else if (outcome === 'loss') {
    playNotes([hz(67), hz(64), hz(60), hz(55)], { interval: 0.17, duration: 0.25, volume: 0.14, wave: 'sine' })
  } else {
    playNotes([hz(67), hz(72), hz(76)], { interval: 0.14, duration: 0.19, volume: 0.12, wave: 'sine' })
  }
}
