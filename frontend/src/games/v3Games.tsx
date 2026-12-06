import { useEffect, useMemo, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import type { GameResult } from './newGames'

type Props = { onFinish: (result: GameResult) => void }
const Panel = ({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) => <section className="game-panel"><div className="panel-heading"><div><span className="panel-kicker">V3 · ARCADE WORLD</span><h2>{title}</h2><p>{hint}</p></div></div>{children}</section>
const finish = (onFinish: Props['onFinish'], score: number, message: string, outcome: 'win'|'loss'|'complete' = 'win') => onFinish({ score, message, outcome })
const rand = (max: number) => Math.floor(Math.random() * max)
const button = 'soft-button'

export function SpaceInvaders({ onFinish }: Props) {
  const [ship, setShip] = useState(4); const [wave, setWave] = useState(1); const [aliens, setAliens] = useState(() => Array.from({ length: 10 }, (_, i) => i)); const [shots, setShots] = useState(0)
  const fire = () => { if (!aliens.length) return; const target = aliens.reduce((best, n) => Math.abs(n % 10 - ship) < Math.abs(best % 10 - ship) ? n : best, aliens[0]); const next = aliens.filter(n => n !== target); setAliens(next); setShots(shots + 1); if (!next.length) { if (wave === 3) finish(onFinish, 1000 - shots * 10, 'Three alien waves cleared!'); else { setWave(wave + 1); setAliens(Array.from({ length: 10 + wave * 2 }, (_, i) => i)) } } }
  return <Panel title="Space Invaders" hint={`Wave ${wave} · ${aliens.length} invaders left · move, then fire`}><div className="v3-invaders" role="grid" aria-label="Alien formation">{Array.from({ length: 30 }, (_, i) => <span key={i}>{aliens.includes(i) ? '👾' : ''}</span>)}</div><div className="control-row"><button className={button} onClick={() => setShip(Math.max(0, ship - 1))}>← Move</button><span>🚀 {ship + 1}/10</span><button className={button} onClick={() => setShip(Math.min(9, ship + 1))}>Move →</button><button className="primary-button" onClick={fire}>Fire ✦</button></div></Panel>
}

export function BubbleShooter({ onFinish }: Props) {
  const colors = ['🟣', '🔵', '🟢', '🟡']; const [bubbles, setBubbles] = useState(() => Array.from({ length: 24 }, (_, i) => colors[(i * 7 + 1) % colors.length])); const [shots, setShots] = useState(0); const [next, setNext] = useState(colors[0])
  const pop = (index: number) => { const color = bubbles[index]; if (!color) return; const group = bubbles.map((v, i) => v === color ? i : -1).filter(i => i >= 0); const remaining = [...bubbles]; group.slice(0, 3).forEach(i => { remaining[i] = '' }); const n = shots + 1; setShots(n); setBubbles(remaining); setNext(colors[n % colors.length]); if (remaining.every(v => !v)) finish(onFinish, Math.max(100, 1000 - n * 15), 'All bubbles popped!') }
  return <Panel title="Bubble Shooter" hint={`Tap a matching bubble group · ${bubbles.filter(Boolean).length} remain`}><div className="v3-bubble-board">{bubbles.map((v, i) => <button key={i} className="v3-bubble" disabled={!v} onClick={() => pop(i)} aria-label={`Bubble ${i + 1}: ${v || 'popped'}`}>{v}</button>)}</div><p>Next bubble: {next}</p></Panel>
}

export function FruitSlice({ onFinish }: Props) {
  const [fruit, setFruit] = useState<string[]>([]); const [sliced, setSliced] = useState(0); const [missed, setMissed] = useState(0); const [playing, setPlaying] = useState(false)
  const fruitRef = useRef<string[]>([]); const slicedRef = useRef(0); const missedRef = useRef(0); const finishedRef = useRef(false)
  useEffect(() => { if (!playing) return; const id = window.setInterval(() => { const item = ['🍉', '🍊', '🍓', '🍍', '🥝'][Math.floor(Math.random() * 5)]; if (fruitRef.current.length >= 6) { const misses = missedRef.current + 1; missedRef.current = misses; setMissed(misses); fruitRef.current = [...fruitRef.current.slice(1), item]; setFruit(fruitRef.current); if (misses >= 3 && !finishedRef.current) { finishedRef.current = true; setPlaying(false); finish(onFinish, slicedRef.current * 40, `${slicedRef.current} fruit sliced.`, 'loss') }; return }; fruitRef.current = [...fruitRef.current, item]; setFruit(fruitRef.current) }, 950); return () => window.clearInterval(id) }, [playing, onFinish])
  const start = () => { fruitRef.current = []; slicedRef.current = 0; missedRef.current = 0; finishedRef.current = false; setFruit([]); setSliced(0); setMissed(0); setPlaying(true) }
  const slice = (index: number) => { fruitRef.current = fruitRef.current.filter((_, n) => n !== index); setFruit(fruitRef.current); const score = slicedRef.current + 1; slicedRef.current = score; setSliced(score); if (score >= 15 && !finishedRef.current) { finishedRef.current = true; setPlaying(false); finish(onFinish, score * 40, 'Fruit master!') } }
  return <Panel title="Fruit Slice" hint={`Slice before three fruits escape · sliced ${sliced} · missed ${missed}/3`}><div className="v3-fruit-row">{fruit.map((v, i) => <button key={`${i}-${v}`} disabled={!playing} onClick={() => slice(i)} aria-label={`Slice ${v}`}>{v}</button>)}</div><button className="primary-button" onClick={start}>{playing ? 'Restart round' : 'Start slicing'}</button></Panel>
}

export function BeatRush({ onFinish }: Props) {
  const [step, setStep] = useState(0); const [points, setPoints] = useState(0); const [running, setRunning] = useState(false); const [message, setMessage] = useState('Start the beat, then tap the glowing lane.')
  useEffect(() => { if (!running) return; const id = window.setInterval(() => setStep(v => (v + 1) % 4), 1200); return () => window.clearInterval(id) }, [running])
  const tap = (lane: number) => { if (!running) return; if (lane === step) { const n = points + 1; setPoints(n); setMessage('Perfect hit!'); if (n >= 12) { setRunning(false); finish(onFinish, 900 + n * 8, 'Beat Rush cleared!') } } else setMessage('Miss. Follow the glowing lane.') }
  return <Panel title="Beat Rush" hint={`${points}/12 beats · tap the lane that glows`}><div className="v3-beat-lanes">{['✦', '♫', '♥', '⚡'].map((icon, i) => <button key={icon} className={`${button} ${step === i && running ? 'v3-beat-active' : ''}`} onClick={() => tap(i)}>{icon}<small>Lane {i + 1}</small></button>)}</div><p>{message}</p><button className="primary-button" onClick={() => { setPoints(0); setStep(0); setRunning(true) }}>{running ? 'Restart beat' : 'Start beat'}</button></Panel>
}

export function Nonogram({ onFinish }: Props) {
  const patterns = [[1,3,4,5,7,8,9,11,13,14,15,17,19,20,21,23],[2,7,10,11,12,13,14,17,22],[1,3,5,6,8,10,12,14,16,18,20,22,24]]
  const [answer, setAnswer] = useState(() => patterns[rand(patterns.length)]); const [cells, setCells] = useState<number[]>([]); const [hintIndex, setHintIndex] = useState(-1)
  const rowClues = Array.from({ length: 5 }, (_, row) => answer.filter(i => Math.floor(i / 5) === row).length)
  const columnClues = Array.from({ length: 5 }, (_, col) => answer.filter(i => i % 5 === col).length)
  const toggle = (i: number) => { const next = cells.includes(i) ? cells.filter(n => n !== i) : [...cells, i]; setCells(next); if (next.length === answer.length && next.every(n => answer.includes(n))) finish(onFinish, 1000, 'Nonogram solved!') }
  return <Panel title="Nonogram" hint="Each round generates a new 5×5 pixel puzzle. Use the row and column counts to solve it."><div className="v3-nono-clue-row">Columns: {columnClues.join(' · ')}</div><div className="v3-nonogram">{Array.from({ length: 25 }, (_, i) => <button key={i} className={`${cells.includes(i) ? 'v3-nono-filled' : ''} ${hintIndex === i ? 'v3-nono-hint' : ''}`} aria-label={`Puzzle cell ${i + 1}`} onClick={() => toggle(i)} />)}</div><p>Rows: {rowClues.join(' · ')}</p><div className="control-row"><button className={button} onClick={() => { const next = patterns[rand(patterns.length)]; setAnswer(next); setCells([]); setHintIndex(-1) }}>New puzzle</button><button className={button} onClick={() => setHintIndex(answer.find(i => !cells.includes(i)) ?? -1)}>Show a hint</button><button className={button} onClick={() => { setCells([]); setHintIndex(-1) }}>Clear marks</button></div></Panel>
}

export function PixelMazeChase({ onFinish }: Props) {
  const layout = ['#########', '#...#...#', '#.#...#.#', '#...#...#', '##.....##', '#...#...#', '#.#...#.#', '#...#...#', '#########']; const [pos, setPos] = useState(10); const [dots, setDots] = useState(() => new Set(layout.join('').split('').flatMap((v, i) => v === '.' ? [i] : []))); const [steps, setSteps] = useState(0)
  const move = (dir: number) => { const next = pos + dir; if (layout[Math.floor(next / 9)]?.[next % 9] === '#') return; const remaining = new Set(dots); remaining.delete(next); setDots(remaining); setPos(next); setSteps(steps + 1); if (!remaining.size) finish(onFinish, Math.max(100, 1200 - steps * 8), 'Maze cleared!') }
  useEffect(() => { const key = (e: KeyboardEvent) => { const directions: Record<string, number> = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }; if (directions[e.key]) { e.preventDefault(); move(directions[e.key]) } }; window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key) })
  return <Panel title="Pixel Maze Chase" hint="Collect every dot with the arrow keys or the buttons."><div className="v3-maze" role="grid">{layout.join('').split('').map((v, i) => <span key={i} className={v === '#' ? 'v3-maze-wall' : ''}>{pos === i ? '🟡' : dots.has(i) ? '·' : ''}</span>)}</div><div className="control-row"><button className={button} onClick={() => move(-9)}>↑</button><button className={button} onClick={() => move(-1)}>←</button><button className={button} onClick={() => move(9)}>↓</button><button className={button} onClick={() => move(1)}>→</button></div></Panel>
}

export function ChessGame({ onFinish }: Props) {
  const [game, setGame] = useState(() => new Chess()); const [selected, setSelected] = useState(''); const [legal, setLegal] = useState<string[]>([]); const [moves, setMoves] = useState(0)
  const board = game.board(); const symbols: Record<string, string> = { wk: '♔', wq: '♕', wr: '♖', wb: '♗', wn: '♘', wp: '♙', bk: '♚', bq: '♛', br: '♜', bb: '♝', bn: '♞', bp: '♟' }
  const click = (square: string) => {
    if (selected && legal.includes(square)) {
      try { game.move({ from: selected, to: square, promotion: 'q' }); const count = moves + 1; setMoves(count); setSelected(''); setLegal([]); setGame(new Chess(game.fen())); if (game.isGameOver()) finish(onFinish, game.isCheckmate() ? 1000 : 500, game.isCheckmate() ? `${game.turn() === 'w' ? 'Black' : 'White'} wins by checkmate.` : 'Chess game drawn.', game.isCheckmate() ? 'win' : 'complete') }
      catch { setSelected(''); setLegal([]) }; return
    }
    const piece = game.get(square as never)
    if (piece && piece.color === game.turn()) { setSelected(square); setLegal(game.moves({ square: square as never, verbose: true }).map(move => move.to)) }
    else { setSelected(''); setLegal([]) }
  }
  return <Panel title="Chess" hint={`Legal moves · local pass-and-play · ${game.turn() === 'w' ? 'White' : 'Black'} to move${game.isCheck() ? ' · Check!' : ''} · ${moves} moves`}>
    <div className="v3-chess-board">{board.flatMap((rank, row) => rank.map((piece, col) => {
      const square = `${String.fromCharCode(97 + col)}${8 - row}`
      return <button key={square} className={`${(row + col) % 2 ? 'v3-square-dark' : ''} ${selected === square ? 'v3-square-selected' : ''} ${legal.includes(square) ? 'v3-square-legal' : ''}`} onClick={() => click(square)} aria-label={`${square}${piece ? ` ${piece.color} ${piece.type}` : ''}`}>{piece ? symbols[`${piece.color}${piece.type}`] : ''}</button>
    }))}</div>
    <button className={button} onClick={() => { setGame(new Chess()); setSelected(''); setLegal([]); setMoves(0) }}>New match</button>
  </Panel>
}

export function Checkers({ onFinish }: Props) {
  type CheckerPiece = 'r'|'R'|'b'|'B'|''
  const initial = (): CheckerPiece[] => Array.from({ length: 64 }, (_, i): CheckerPiece => Math.floor(i / 8) < 3 && (Math.floor(i / 8) + i % 8) % 2 === 1 ? 'r' : Math.floor(i / 8) > 4 && (Math.floor(i / 8) + i % 8) % 2 === 1 ? 'b' : '')
  const [board, setBoard] = useState(initial); const [turn, setTurn] = useState('r'); const [selected, setSelected] = useState(-1); const [moves, setMoves] = useState(0)
  const click = (index: number) => {
    if (selected < 0) { if (board[index]?.toLowerCase() === turn) setSelected(index); return }
    const dr = Math.floor(index / 8) - Math.floor(selected / 8); const dc = index % 8 - selected % 8; const piece = board[selected]; const forward = piece === 'r' ? 1 : -1; const king = piece.toUpperCase() === piece
    if (board[index] || Math.abs(dc) !== Math.abs(dr) || ![1, 2].includes(Math.abs(dr)) || (Math.abs(dr) === 1 && !king && dr !== forward)) { if (board[index]?.toLowerCase() === turn) setSelected(index); return }
    const next = [...board]; if (Math.abs(dr) === 2) { const mid = selected + dr / 2 * 8 + dc / 2; if (!next[mid] || next[mid].toLowerCase() === turn) return; next[mid] = '' }
    next[index] = ((turn === 'r' && Math.floor(index / 8) === 7) || (turn === 'b' && Math.floor(index / 8) === 0) ? piece.toUpperCase() : piece) as CheckerPiece; next[selected] = ''; setBoard(next); setSelected(-1); const count = moves + 1; setMoves(count)
    const other = turn === 'r' ? 'b' : 'r'; if (!next.some(v => v && v.toLowerCase() === other)) { finish(onFinish, 1000 + count, `${turn === 'r' ? 'Red' : 'Black'} wins Checkers!`); return }; setTurn(other)
  }
  return <Panel title="Checkers" hint={`Local pass-and-play · ${turn === 'r' ? 'Red' : 'Black'} to move · diagonal moves and captures`}><div className="v3-chess-board">{board.map((piece, i) => <button key={i} className={`${(Math.floor(i / 8) + i % 8) % 2 ? 'v3-square-dark' : ''} ${selected === i ? 'v3-square-selected' : ''}`} onClick={() => click(i)} aria-label={`Square ${i + 1}`}>{piece ? piece.toLowerCase() === 'r' ? piece === 'R' ? '🔴👑' : '🔴' : piece === 'B' ? '⚫👑' : '⚫' : ''}</button>)}</div><button className={button} onClick={() => { setBoard(initial()); setTurn('r'); setSelected(-1); setMoves(0) }}>New match</button></Panel>
}

export function Ludo({ onFinish }: Props) {
  const [position, setPosition] = useState([0, 0]); const [turn, setTurn] = useState(0); const [roll, setRoll] = useState<number | null>(null)
  const toss = () => { const value = 1 + Math.floor(Math.random() * 6); setRoll(value); const next = [...position]; if (value === 6 || next[turn] > 0) next[turn] = Math.min(30, next[turn] + value); setPosition(next); if (next[turn] >= 30) { finish(onFinish, 1000, `Player ${turn + 1} reached home!`); return } setTurn(value === 6 ? turn : 1 - turn) }
  return <Panel title="Ludo" hint={`Local two-player race · Player ${turn + 1} ${roll ? `rolled ${roll}` : 'to move'}`}><div className="v3-ludo-track">{Array.from({ length: 31 }, (_, i) => <span key={i}>{position[0] === i && i ? '🔴' : position[1] === i && i ? '🔵' : i === 0 ? '🏠' : i === 30 ? '🏁' : '·'}</span>)}</div><button className="primary-button" onClick={toss}>🎲 Roll die</button></Panel>
}

export function Solitaire({ onFinish }: Props) {
  const cards = useMemo(() => Array.from({ length: 52 }, (_, i) => ({ rank: i % 13 + 1, suit: ['♠', '♥', '♦', '♣'][Math.floor(i / 13)] })), [])
  const [stacks, setStacks] = useState<number[]>([]); const [foundation, setFoundation] = useState(0); const [foundationSuit, setFoundationSuit] = useState<string | null>(null)
  const play = (index: number) => { if (stacks.includes(index)) return; const card = cards[index]; if (card.rank !== foundation + 1 || (foundationSuit && card.suit !== foundationSuit)) return; setStacks(current => [...current, index]); setFoundationSuit(card.suit); const total = foundation + 1; setFoundation(total); if (total === 13) finish(onFinish, 1200, 'A full suit reached the foundation!') }
  return <Panel title="Solitaire" hint="Build a full suit in order, from ace through king."><div className="v3-solitaire"><span>Foundation: {foundation}/13</span><span>{foundationSuit ? `Suit: ${foundationSuit}` : 'Choose any ace to begin'}</span></div><div className="v3-card-grid">{cards.map((card, i) => <button key={i} disabled={stacks.includes(i)} aria-label={`Card ${card.rank} ${card.suit}`} onClick={() => play(i)}>{stacks.includes(i) ? '✓' : `${card.rank} ${card.suit}`}</button>)}</div></Panel>
}

export function V3Game({ gameId, onFinish }: Props & { gameId: string }) {
  if (gameId === 'space-invaders') return <SpaceInvaders onFinish={onFinish} />
  if (gameId === 'pixel-maze-chase') return <PixelMazeChase onFinish={onFinish} />
  if (gameId === 'bubble-shooter') return <BubbleShooter onFinish={onFinish} />
  if (gameId === 'fruit-slice') return <FruitSlice onFinish={onFinish} />
  if (gameId === 'ludo') return <Ludo onFinish={onFinish} />
  if (gameId === 'solitaire') return <Solitaire onFinish={onFinish} />
  if (gameId === 'nonogram') return <Nonogram onFinish={onFinish} />
  if (gameId === 'beat-rush') return <BeatRush onFinish={onFinish} />
  if (gameId === 'chess') return <ChessGame onFinish={onFinish} />
  if (gameId === 'checkers') return <Checkers onFinish={onFinish} />
  return <SpaceInvaders onFinish={onFinish} />
}
