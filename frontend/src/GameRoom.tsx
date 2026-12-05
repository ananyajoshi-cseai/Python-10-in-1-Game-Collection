import { useEffect, useRef, useState } from 'react'
import { Expand, HelpCircle, Pause, Play, RefreshCw, Shrink } from 'lucide-react'
import type { Game } from './api'
import type { GameResult } from './games/newGames'
import { GameRenderer } from './games/legacyGames'
import { GamePauseContext } from './games/GamePauseContext'
import { pauseGameMusic, resumeGameMusic } from './audio'

const instructions: Record<string, string[]> = {
  'tic-tac-toe': ['You are X. Choose a square to make three in a row.', 'The arcade bot moves after you; change its difficulty inside the game.'],
  'memory-match': ['Flip two cards at a time and find all eight matching pairs.', 'Fewer moves means a higher score.'],
  'quick-math': ['Answer ten quick arithmetic questions before the timer runs out.', 'The round starts with your first answer.'],
  'reaction-tap': ['Tap once to begin, then wait for the panel to turn green.', 'Tap as soon as it changes. Tapping early restarts the reaction round.'],
  blackjack: ['Draw cards to get closer to 21 than the dealer.', 'Going over 21 is a bust. Stand when you want the dealer to play.'],
  'dice-rolling': ['Choose how many dice to roll and how many sides each die has.', 'The total of your roll is your score.'],
  'mad-libs': ['Fill the blanks with words of the requested type.', 'Submit the form to reveal your silly story.'],
  'magic-8-ball': ['Ask a yes-or-no question and submit it.', 'The arcade 8-ball will reveal a playful answer.'],
  'pet-simulator': ['Choose feed, play, or nap for each of six turns.', 'Balance your pet’s happiness and energy.'],
  quiz: ['Choose one answer for each of five questions.', 'Your score depends on the number of correct answers.'],
  'random-number': ['Guess the hidden number between 1 and 100.', 'Use the higher/lower hints before your seven guesses run out.'],
  'rock-paper-scissors': ['Choose rock, paper, or scissors for each round.', 'First to three wins takes the match.'],
  'word-scramble': ['Unscramble the letters to find the hidden arcade word.', 'You have three guesses.'],
  'connect-four': ['Drop a token into a column to connect four in a row.', 'The arcade bot takes its turn after you.'],
  snake: ['Use arrow keys, WASD, or the on-screen arrows to steer.', 'Collect the glowing fruit and avoid walls and your tail.'],
  '2048': ['Slide the tiles with arrows or the on-screen controls.', 'Matching values merge. Reach 2048 before the board locks.'],
  'falling-blocks': ['Move pieces left or right and rotate them to fit.', 'Complete full rows to clear them and keep the board open.'],
  'flappy-pixel': ['Tap or press Space to flap above the pipes.', 'Fly through the gaps for as long as you can.'],
  minesweeper: ['Open safe squares and use the numbers to locate hidden mines.', 'Flag suspected mines; clear all safe squares to win.'],
  sudoku: ['Fill each row, column, and 3×3 box with digits 1–9.', 'Use the built-in difficulty selector to choose a fresh puzzle.'],
  wordle: ['Guess the five-letter word in six tries.', 'Tile colors show which letters and positions match.'],
  hangman: ['Guess letters to reveal the hidden arcade word.', 'The round ends when you solve it or use six misses.'],
  'brick-breaker': ['Move your pointer or finger to steer the paddle.', 'Bounce the ball into every brick without letting it fall.'],
  pong: ['Move the left paddle with W/S; the right paddle follows the arcade bot.', 'Choose local two-player mode for a shared keyboard match.'],
  'maze-runner': ['Move through the maze with arrow keys or WASD.', 'Reach the exit. Use BFS or DFS to preview a route.'],
  'simon-says': ['Watch the lights, then repeat their sequence.', 'Each successful round adds one more light.'],
  'whack-a-mole': ['Tap or click the hole with the mole.', 'Pop as many as you can before the 20-second timer ends.'],
  'typing-speed': ['Type the displayed passage as accurately as possible.', 'Your speed and accuracy are recorded at the end.'],
  'sliding-puzzle': ['Slide a tile next to the empty square to move it.', 'Arrange 1–8 in order and leave the empty square last.'],
  'asteroid-dash': ['Use left/right arrows or the on-screen controls to dodge.', 'Avoid the falling asteroid lanes for as many waves as possible.'],
  'password-generator': ['Choose a length, then generate a password locally.', 'The generated password stays in your browser and is never submitted as a score.'],
}

type GameRoomProps = {
  game: Game
  onFinish: (result: GameResult) => void
  onRestart: () => Promise<boolean>
}

export default function GameRoom({ game, onFinish, onRestart }: GameRoomProps) {
  const [paused, setPaused] = useState(false)
  const [round, setRound] = useState(0)
  const [showInstructions, setShowInstructions] = useState(false)
  const [fullScreen, setFullScreen] = useState(false)
  const [restarting, setRestarting] = useState(false)
  const roomRef = useRef<HTMLElement | null>(null)
  const roundRef = useRef<HTMLDivElement | null>(null)
  const resumeRef = useRef<HTMLButtonElement | null>(null)
  const previousGameFocus = useRef<HTMLElement | null>(null)
  const help = instructions[game.id] ?? [`Play ${game.name} using the controls shown in its game panel.`, 'Restart the round whenever you want a fresh attempt.']

  useEffect(() => {
    if (paused) pauseGameMusic()
    else resumeGameMusic()
  }, [paused])
  useEffect(() => {
    if (roundRef.current) roundRef.current.inert = paused
    if (paused) {
      const active = document.activeElement
      if (active instanceof HTMLElement && roomRef.current?.contains(active) && !resumeRef.current?.contains(active)) previousGameFocus.current = active
      resumeRef.current?.focus()
    } else if (previousGameFocus.current?.isConnected) {
      previousGameFocus.current.focus()
      previousGameFocus.current = null
    }
  }, [paused])
  useEffect(() => {
    const updateFullscreen = () => setFullScreen(document.fullscreenElement === roomRef.current)
    document.addEventListener('fullscreenchange', updateFullscreen)
    return () => document.removeEventListener('fullscreenchange', updateFullscreen)
  }, [])

  const restart = async () => {
    if (restarting) return
    setRestarting(true)
    setPaused(false)
    try {
      if (await onRestart()) setRound(value => value + 1)
    } finally { setRestarting(false) }
  }

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen()
        setFullScreen(false)
      } else if (roomRef.current?.requestFullscreen) {
        await roomRef.current.requestFullscreen()
        setFullScreen(true)
      }
    } catch { /* Fullscreen can be unavailable in embedded browsers. */ }
  }

  return <section ref={roomRef} className={`game-room ${fullScreen ? 'game-room-fullscreen' : ''}`} aria-label={`${game.name} game room`}>
    <div className="game-room-toolbar" aria-label="Game controls">
      <button className="soft-button" aria-expanded={showInstructions} onClick={() => setShowInstructions(value => !value)}><HelpCircle size={15}/>{showInstructions ? 'Hide guide' : 'How to play'}</button>
      <div className="game-room-actions">
        <button className="soft-button" aria-pressed={paused} onClick={() => setPaused(value => !value)}>{paused ? <Play size={15}/> : <Pause size={15}/>} {paused ? 'Resume' : 'Pause'}</button>
        <button className="soft-button" onClick={() => void restart()} disabled={restarting}><RefreshCw size={15}/>{restarting ? 'Restarting…' : 'Restart'}</button>
        <button className="soft-button room-fullscreen" onClick={() => void toggleFullscreen()} aria-label={fullScreen ? 'Exit fullscreen' : 'Enter fullscreen'}>{fullScreen ? <Shrink size={15}/> : <Expand size={15}/>}<span>{fullScreen ? 'Exit fullscreen' : 'Fullscreen'}</span></button>
      </div>
    </div>
    {showInstructions && <div className="game-help-card" role="region" aria-label={`How to play ${game.name}`}><b>How to play {game.name}</b><ul>{help.map(rule => <li key={rule}>{rule}</li>)}</ul></div>}
    <div className={`game-stage ${paused ? 'game-stage-paused' : ''}`} onKeyDownCapture={event => { if (paused && !(event.target instanceof Element && event.target.closest('.game-pause-screen'))) { event.preventDefault(); event.stopPropagation() } }} onPointerDownCapture={event => { if (paused && !(event.target instanceof Element && event.target.closest('.game-pause-screen'))) { event.preventDefault(); event.stopPropagation() } }}>
      <GamePauseContext.Provider value={paused}>
        <div ref={roundRef} key={round} className="game-round" aria-hidden={paused}><GameRenderer game={game} onFinish={onFinish}/></div>
      </GamePauseContext.Provider>
      {paused && <div className="game-pause-screen" role="status"><div><span>⏸</span><h2>Paused</h2><p>Take a breather. Your round will be right here.</p><button ref={resumeRef} className="primary-button" onClick={() => setPaused(false)}><Play size={15}/> Resume game</button></div></div>}
    </div>
  </section>
}
