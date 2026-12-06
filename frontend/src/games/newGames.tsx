import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { generateSudoku, slidingAStarHint, type SudokuDifficulty } from './logic'
import type { GameOutcome } from '../audio'
import { useGamePaused } from './GamePauseContext'

export type GameResult = { score: number; message: string; outcome?: GameOutcome }
type Props = { onFinish: (result: GameResult) => void }

function Panel({ title, children, hint }: { title: string; children: React.ReactNode; hint?: string }) {
  return <div className="game-panel"><div className="panel-heading"><div><span className="panel-kicker">PIXEL POP · V2 GAME</span><h2>{title}</h2>{hint && <p>{hint}</p>}</div></div><div className="v2-game-body">{children}</div></div>
}

function useFinish(onFinish: Props['onFinish']) {
  const sent = useRef(false)
  return useCallback((result: GameResult) => { if (!sent.current) { sent.current = true; onFinish(result) } }, [onFinish])
}

const rand = (max: number) => Math.floor(Math.random() * max)
const keyDirections: Record<string, [number, number]> = { ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0] }

export function Snake({ onFinish }: Props) {
  const finish = useFinish(onFinish)
  const paused = useGamePaused()
  const [snake, setSnake] = useState([[5, 7], [4, 7], [3, 7]])
  const [food, setFood] = useState<[number, number]>([10, 7])
  const [direction, setDirection] = useState<[number, number]>([1, 0])
  const [running, setRunning] = useState(false)
  const [score, setScore] = useState(0)
  useEffect(() => {
    if (!running || paused) return
    const timer = window.setInterval(() => {
      setSnake(current => {
        const [dx, dy] = direction; const head = [current[0][0] + dx, current[0][1] + dy]
        if (head[0] < 0 || head[0] >= 15 || head[1] < 0 || head[1] >= 15 || current.some(([x, y], i) => i < current.length - 1 && x === head[0] && y === head[1])) {
          setRunning(false); finish({ score, message: `Snake run ended with ${score} fruit.`, outcome: 'loss' }); return current
        }
        const ate = head[0] === food[0] && head[1] === food[1]
        if (ate) { setScore(value => value + 1); setFood([rand(15), rand(15)]) }
        return [head, ...current.slice(0, ate ? undefined : -1)]
      })
    }, Math.max(90, 210 - score * 8))
    return () => window.clearInterval(timer)
  }, [running, paused, direction, food, score, finish])
  useEffect(() => { const handle = (event: globalThis.KeyboardEvent) => { if (paused) return; const next = keyDirections[event.key]; if (!next) return; event.preventDefault(); setDirection(current => next[0] === -current[0] && next[1] === -current[1] ? current : next) }; window.addEventListener('keydown', handle); return () => window.removeEventListener('keydown', handle) }, [paused])
  const restart = () => { setSnake([[5, 7], [4, 7], [3, 7]]); setFood([10, 7]); setDirection([1, 0]); setScore(0); setRunning(true) }
  const steer=(key:string)=>{const next=keyDirections[key];if(next)setDirection(current=>next[0]===-current[0]&&next[1]===-current[1]?current:next)}
  return <Panel title="Snake" hint={`Fruit collected: ${score} · Arrow keys or WASD`}><div className="snake-board">{Array.from({ length: 225 }, (_, i) => { const x = i % 15, y = Math.floor(i / 15), isSnake = snake.some(([sx, sy]) => sx === x && sy === y); return <span key={i} className={isSnake ? (snake[0][0] === x && snake[0][1] === y ? 'snake-head' : 'snake-body') : food[0] === x && food[1] === y ? 'snake-food' : ''}>{food[0] === x && food[1] === y ? '✦' : ''}</span> })}</div><div className="snake-controls"><button className="soft-button" onClick={()=>steer('ArrowUp')}>↑</button><button className="soft-button" onClick={()=>steer('ArrowLeft')}>←</button><button className="soft-button" onClick={()=>steer('ArrowDown')}>↓</button><button className="soft-button" onClick={()=>steer('ArrowRight')}>→</button></div><button className="soft-button" onClick={restart}>{running ? 'Restart run' : 'Start / restart'}</button></Panel>
}

export function merge2048(row: number[]) {
  const compact = row.filter(Boolean); const out: number[] = []
  for (let i = 0; i < compact.length; i++) { if (compact[i] === compact[i + 1]) { out.push(compact[i] * 2); i++ } else out.push(compact[i]) }
  return [...out, ...Array(4 - out.length).fill(0)]
}
const spawnTile = (board: number[]) => { const empty = board.map((v, i) => v ? -1 : i).filter(i => i >= 0); if (!empty.length) return board; const out = [...board]; out[empty[rand(empty.length)]] = Math.random() < .9 ? 2 : 4; return out }
export function Game2048({ onFinish }: Props) {
  const paused = useGamePaused()
  const finish = useFinish(onFinish); const [board, setBoard] = useState(() => spawnTile(spawnTile(Array(16).fill(0)))); const [undo, setUndo] = useState<number[] | null>(null); const [moves, setMoves] = useState(0)
  const move = useCallback((dir: string) => { if(paused)return; setBoard(current => {
    let next = Array(16).fill(0)
    for (let i = 0; i < 4; i++) {
      const indices = dir === 'left' ? [0,1,2,3].map(n => i*4+n) : dir === 'right' ? [3,2,1,0].map(n => i*4+n) : dir === 'up' ? [0,1,2,3].map(n => n*4+i) : [3,2,1,0].map(n => n*4+i)
      const merged = merge2048(indices.map(index => current[index]))
      indices.forEach((index, n) => { next[index] = merged[n] })
    }
    if (next.every((value, i) => value === current[i])) return current
    setUndo(current); next = spawnTile(next); setMoves(value => value + 1)
    const highest = Math.max(...next)
    if (highest >= 2048) finish({ score: highest * 10, message: 'Tile 2048 reached!', outcome: 'win' })
    else if (!next.includes(0) && !next.some((v, i) => (i % 4 < 3 && v === next[i+1]) || (i < 12 && v === next[i+4]))) finish({ score: highest * 4, message: 'Board locked — nice run!', outcome: 'loss' })
    return next
  }) }, [finish,paused])
  useEffect(() => { const handle = (event: globalThis.KeyboardEvent) => { if(paused)return; const direction = keyDirections[event.key]; if (!direction) return; event.preventDefault(); const label = event.key.replace('Arrow', '').toLowerCase(); move(label) }; window.addEventListener('keydown', handle); return () => window.removeEventListener('keydown', handle) }, [move,paused])
  const restart = () => { setBoard(spawnTile(spawnTile(Array(16).fill(0)))); setUndo(null); setMoves(0) }
  return <Panel title="2048" hint={`Moves ${moves} · Use arrow keys or the buttons · merge score ${board.reduce((a,b)=>a+b,0)}`}><div className="tile-board">{board.map((value, i) => <div key={i} className={`tile tile-${Math.min(value, 2048)}`}>{value || ''}</div>)}</div><div className="control-row"><button className="soft-button" onClick={() => move('up')}>↑</button><button className="soft-button" onClick={() => move('left')}>←</button><button className="soft-button" onClick={() => move('down')}>↓</button><button className="soft-button" onClick={() => move('right')}>→</button><button className="soft-button" disabled={!undo} onClick={() => { if (undo) { setBoard(undo); setUndo(null) } }}>Undo</button><button className="soft-button" onClick={restart}>New board</button></div></Panel>
}

export function FallingBlocks({ onFinish }: Props) {
  const finish = useFinish(onFinish)
  const paused = useGamePaused()
  const [board,setBoard]=useState<number[]>(Array(200).fill(0));const [piece,setPiece]=useState({x:3,y:0,shape:[[1,1,1],[0,1,0]]});const [lines,setLines]=useState(0);const [active,setActive]=useState(false)
  const boardRef=useRef(board);const pieceRef=useRef(piece);const linesRef=useRef(lines)
  useEffect(()=>{boardRef.current=board},[board]);useEffect(()=>{pieceRef.current=piece},[piece]);useEffect(()=>{linesRef.current=lines},[lines])
  const fits=(candidate:typeof piece,grid:number[])=>candidate.shape.every((row,dy)=>row.every((v,dx)=>!v||(candidate.x+dx>=0&&candidate.x+dx<10&&candidate.y+dy<20&&!grid[(candidate.y+dy)*10+candidate.x+dx])))
  const cells=useMemo(()=>piece.shape.flatMap((row,y)=>row.map((v,x)=>v?[piece.x+x,piece.y+y] as [number,number]:null).filter((v):v is [number,number]=>v!==null)),[piece])
  const settle=useCallback(()=>{const current=pieceRef.current;const next=[...boardRef.current];current.shape.forEach((row,dy)=>row.forEach((v,dx)=>{if(v&&current.y+dy>=0)next[(current.y+dy)*10+current.x+dx]=1}));const full=Array.from({length:20},(_,y)=>y).filter(y=>next.slice(y*10,y*10+10).every(Boolean));const remaining=next.filter((_,i)=>!full.includes(Math.floor(i/10)));const compact=Array(full.length*10).fill(0).concat(remaining);boardRef.current=compact;setBoard(compact);const total=linesRef.current+full.length;linesRef.current=total;setLines(total);const shape=Math.random()<.5?[[1,1,1],[0,1,0]]:[[1,1],[1,1]];const nextPiece={x:3,y:0,shape};if(!fits(nextPiece,compact)){setActive(false);finish({score:total*120,message:`${total} lines cleared!`,outcome:'loss'})}else{pieceRef.current=nextPiece;setPiece(nextPiece)}},[finish])
  useEffect(()=>{if(!active||paused)return;const timer=window.setInterval(()=>{const next={...pieceRef.current,y:pieceRef.current.y+1};if(fits(next,boardRef.current)){pieceRef.current=next;setPiece(next)}else settle()},520);return()=>window.clearInterval(timer)},[active,paused,settle])
  useEffect(()=>{const key=(e:globalThis.KeyboardEvent)=>{if(!active||paused)return;const p=pieceRef.current;if(e.key==='ArrowLeft'||e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();const candidate={...p,x:p.x+(e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0),y:p.y+(e.key==='ArrowDown'?1:0)};if(fits(candidate,boardRef.current)){pieceRef.current=candidate;setPiece(candidate)}}if(e.key==='ArrowUp'){e.preventDefault();const candidate={...p,shape:p.shape[0].map((_,x)=>p.shape.map(row=>row[x]).reverse())};if(fits(candidate,boardRef.current)){pieceRef.current=candidate;setPiece(candidate)}}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[active,paused])
  const dropPiece=()=>{const p=pieceRef.current;const candidate={...p,y:p.y+1};if(fits(candidate,boardRef.current)){pieceRef.current=candidate;setPiece(candidate)}else settle()};const slidePiece=(dx:number)=>{const candidate={...pieceRef.current,x:pieceRef.current.x+dx};if(fits(candidate,boardRef.current)){pieceRef.current=candidate;setPiece(candidate)}};const rotatePiece=()=>{const p=pieceRef.current;const candidate={...p,shape:p.shape[0].map((_,x)=>p.shape.map(row=>row[x]).reverse())};if(fits(candidate,boardRef.current)){pieceRef.current=candidate;setPiece(candidate)}}
  return <Panel title="Falling Blocks" hint={`Lines ${lines} · ← → move · ↑ rotate · ↓ drop`}><div className="fall-board">{board.map((v,i)=><span key={i} className={v?'block-filled':''}/>) }{cells.map(([x,y])=>y>=0&&<i key={`${x},${y}`} className="fall-piece" style={{left:`${x*10}%`,top:`${y*5}%`}}/>)}</div><div className="control-row"><button className="soft-button" onClick={()=>slidePiece(-1)}>←</button><button className="soft-button" onClick={rotatePiece}>Rotate</button><button className="soft-button" onClick={()=>slidePiece(1)}>→</button><button className="soft-button" onClick={dropPiece}>↓ Drop</button></div><button className="soft-button" onClick={()=>{const fresh=Array(200).fill(0);const start={x:3,y:0,shape:[[1,1,1],[0,1,0]]};boardRef.current=fresh;pieceRef.current=start;linesRef.current=0;setBoard(fresh);setPiece(start);setLines(0);setActive(true)}}>{active?'Restart':'Start blocks'}</button></Panel>
}

export function FlappyPixel({ onFinish }: Props) {
  const paused = useGamePaused()
  const finish = useFinish(onFinish); const [y,setY]=useState(120); const [pipe,setPipe]=useState(360); const [gap,setGap]=useState(140); const [score,setScore]=useState(0); const [running,setRunning]=useState(false)
  useEffect(()=>{if(!running||paused)return;const id=window.setInterval(()=>{setY(v=>v+5);setPipe(x=>{if(x< -30){setGap(60+rand(170));setScore(s=>s+1);return 380}return x-5})},45);return()=>window.clearInterval(id)},[running,paused])
  useEffect(()=>{if(running&&(y<0||y>280||(pipe<95&&pipe>38&&(y<gap-44||y>gap+44)))){setRunning(false);finish({score:score*100,message:`You passed ${score} pipes!`,outcome:'loss'})}},[running,y,pipe,gap,score,finish])
  return <Panel title="Flappy Pixel" hint={`Pipes cleared ${score} · tap the field or press Space to flap`}><button className="flappy-field" onClick={()=>running?setY(v=>Math.max(12,v-44)):(setY(120),setScore(0),setPipe(360),setRunning(true))} onKeyDown={e=>{if(e.key===' '){e.preventDefault();setY(v=>Math.max(12,v-44))}}}><span className="flappy-bird" style={{top:y}} role="img" aria-label="pixel bird">🐤</span><span className="flappy-pipe top" style={{left:pipe,height:gap}}/><span className="flappy-pipe bottom" style={{left:pipe,top:gap+88}}/></button><button className="soft-button" onClick={()=>{setY(120);setScore(0);setPipe(360);setRunning(true)}}>{running?'Restart flight':'Start flight'}</button></Panel>
}

type MineCell = { mine: boolean; count: number; open: boolean }
function makeMineBoard(): MineCell[] { const mineAt = new Set<number>(); while (mineAt.size < 10) mineAt.add(rand(64)); return Array.from({length:64},(_,i)=>{const x=i%8,y=Math.floor(i/8),mine=mineAt.has(i);let count=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(dx||dy){const nx=x+dx,ny=y+dy;if(nx>=0&&nx<8&&ny>=0&&ny<8&&mineAt.has(ny*8+nx))count++}return{mine,count,open:false}}) }
export function Minesweeper({ onFinish }: Props) {
  const finish=useFinish(onFinish);const [cells,setCells]=useState(makeMineBoard);const [over,setOver]=useState(false);const [flags,setFlags]=useState<number[]>([]);const [flagMode,setFlagMode]=useState(false);const [openCount,setOpenCount]=useState(0)
  const mark=(i:number)=>setFlags(v=>v.includes(i)?v.filter(x=>x!==i):v.length<10?[...v,i]:v)
  const open=(i:number)=>{if(over||cells[i].open||flags.includes(i))return;if(cells[i].mine){setOver(true);finish({score:Math.max(0,2000-openCount*20),message:'A mine went off — try another field!',outcome:'loss' });return}const next=[...cells];const seen=new Set<number>();const queue=[i];while(queue.length){const at=queue.pop()!;if(seen.has(at)||next[at].mine)continue;seen.add(at);next[at]={...next[at],open:true};if(next[at].count===0){const x=at%8,y=Math.floor(at/8);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy;if(nx>=0&&nx<8&&ny>=0&&ny<8)queue.push(ny*8+nx)}}}setCells(next);setOpenCount(seen.size);if(next.filter(c=>!c.mine&&c.open).length===54){setOver(true);finish({score:2000,message:'Minefield cleared!',outcome:'win'})}}
  return <Panel title="Minesweeper" hint="Numbers show nearby mines · tap a hidden square to open it"><div className="mine-board">{cells.map((cell,i)=><button key={i} onContextMenu={e=>{e.preventDefault();mark(i)}} onClick={()=>flagMode?mark(i):open(i)} className={`mine-cell ${cell.open?'open':''}`}>{flags.includes(i)?'⚑':cell.open?(cell.mine?'✹':cell.count||''):over&&cell.mine?'✹':''}</button>)}</div><div className="control-row"><span>Flags {flags.length}/10</span><button className={`soft-button ${flagMode?'selected-mode':''}`} onClick={()=>setFlagMode(v=>!v)}>{flagMode?'Flag mode on':'Flag mode'}</button><button className="soft-button" onClick={()=>{setCells(makeMineBoard());setFlags([]);setFlagMode(false);setOpenCount(0);setOver(false)}}>New field</button></div></Panel>
}

export function Sudoku({ onFinish }: Props) {
  const finish=useFinish(onFinish);const [difficulty,setDifficulty]=useState<SudokuDifficulty>('easy');const [puzzle,setPuzzle]=useState(()=>generateSudoku('easy'));const [grid,setGrid]=useState(puzzle.puzzle);const [selected,setSelected]=useState(puzzle.puzzle.findIndex(v=>v===0));const [done,setDone]=useState(false);const setValue=(n:number)=>{if(puzzle.puzzle[selected]||done)return;const next=[...grid];next[selected]=n;setGrid(next);if(next.every((v,i)=>v===puzzle.solution[i])){setDone(true);finish({score:2000,message:'Sudoku solved!',outcome:'win'})}}
  const newPuzzle=(level:SudokuDifficulty)=>{const next=generateSudoku(level);setDifficulty(level);setPuzzle(next);setGrid(next.puzzle);setSelected(next.puzzle.findIndex(v=>v===0));setDone(false)}
  return <Panel title="Sudoku" hint="Backtracking-ready boards · select a blank square, then enter a digit."><label className="difficulty-select">Difficulty <select value={difficulty} onChange={e=>newPuzzle(e.target.value as SudokuDifficulty)}><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></label><div className="sudoku-board">{grid.map((value,i)=><button key={i} className={`${puzzle.puzzle[i]?'given':''} ${selected===i?'selected':''}`} onClick={()=>setSelected(i)}>{value||''}</button>)}</div><div className="number-pad">{[1,2,3,4,5,6,7,8,9].map(n=><button key={n} className="soft-button" onClick={()=>setValue(n)}>{n}</button>)}<button className="soft-button" onClick={()=>setValue(0)}>⌫</button></div>{done&&<p className="success-note">Solved — lovely logic!</p>}</Panel>
}

const wordBank=['PIXEL','ARCADE','GAMES','LIGHT','QUEST','LEVEL','SCORE','WORLD','HEART','CANDY']
export function Wordle({ onFinish }: Props) {
  const finish=useFinish(onFinish);const [target]=useState(()=>wordBank[rand(wordBank.length)]);const [guess,setGuess]=useState('');const [guesses,setGuesses]=useState<string[]>([]);const [message,setMessage]=useState('');const [done,setDone]=useState(false)
  const submit=(event:React.FormEvent)=>{event.preventDefault();const word=guess.trim().toUpperCase();if(word.length!==5||!wordBank.includes(word)){setMessage('Enter one of the five-letter arcade words.');return}const next=[...guesses,word];setGuesses(next);setGuess('');if(word===target){setDone(true);setMessage('You found the word!');finish({score:1000-(next.length-1)*100,message:`Wordle solved in ${next.length} guesses!`,outcome:'win'})}else if(next.length>=6){setDone(true);setMessage(`The word was ${target}.`);finish({score:100,message:'Wordle round complete.',outcome:'loss'})}else setMessage('Keep going — colors show your clues.')}
  return <Panel title="Wordle" hint="Green = right spot · gold = in the word · muted = not in the word"><div className="wordle-grid">{Array.from({length:6},(_,r)=><div key={r} className="wordle-row">{Array.from({length:5},(_,c)=>{const letter=guesses[r]?.[c]||'';const state=letter?(letter===target[c]?'right':target.includes(letter)?'present':'miss') :'';return <span key={c} className={state}>{letter}</span>})}</div>)}</div>{!done&&<form className="question-form" onSubmit={submit}><input aria-label="Five-letter guess" maxLength={5} minLength={5} value={guess} onChange={e=>setGuess(e.target.value.replace(/[^a-z]/gi,'').toUpperCase())}/><button className="primary-button">Guess</button></form>}<p className="success-note">{message}</p></Panel>
}

const hangmanWord='ARCADE'
export function Hangman({ onFinish }: Props) {
  const finish=useFinish(onFinish);const [letters,setLetters]=useState<string[]>([]);const [done,setDone]=useState(false);const misses=letters.filter(l=>!hangmanWord.includes(l)).length
  const pick=(letter:string)=>{if(done||letters.includes(letter))return;const next=[...letters,letter];setLetters(next);const won=hangmanWord.split('').every(l=>next.includes(l));if(won||next.filter(l=>!hangmanWord.includes(l)).length>=6){setDone(true);finish({score:won?1000-misses*100:100,message:won?'Word revealed!':'The word was ARCADE.',outcome:won?'win':'loss'})}}
  return <Panel title="Hangman" hint={`Misses ${misses}/6`}><div className="hangman-word">{hangmanWord.split('').map((l,i)=><span key={i}>{letters.includes(l)?l:'_'}</span>)}</div><div className="letter-grid">{'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l=><button key={l} disabled={letters.includes(l)||done} onClick={()=>pick(l)}>{l}</button>)}</div>{done&&<p className="success-note">{hangmanWord.split('').map(l=>letters.includes(l)?l:'_').join(' ')}</p>}</Panel>
}

function makeMaze(){const grid=Array.from({length:11},()=>Array(11).fill('#'));grid[1][1]='.';const stack:[[number,number]]=[[1,1]];while(stack.length){const [x,y]=stack[stack.length-1];const options=[[2,0],[-2,0],[0,2],[0,-2]].map(([dx,dy])=>[x+dx,y+dy] as [number,number]).filter(([nx,ny])=>nx>0&&nx<10&&ny>0&&ny<10&&grid[ny][nx]==='#');if(!options.length){stack.pop();continue}const [nx,ny]=options[rand(options.length)];grid[(y+ny)/2][(x+nx)/2]='.';grid[ny][nx]='.';stack.push([nx,ny])}return grid.map(row=>row.join(''))}
function findMazePath(grid:string[],mode:'BFS'|'DFS') { const queue:[number,number,number[]][]=[[1,1,[12]]],seen=new Set([12]);while(queue.length){const [x,y,path]=mode==='BFS'?queue.shift()!:queue.pop()!;if(x===9&&y===9)return path;for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,index=ny*11+nx;if(grid[ny]?.[nx]==='.'&&!seen.has(index)){seen.add(index);queue.push([nx,ny,[...path,index]])}}}return[] }
export function MazeRunner({ onFinish }: Props) {
  const finish=useFinish(onFinish);const [maze,setMaze]=useState(makeMaze);const [position,setPosition]=useState<[number,number]>([1,1]);const [steps,setSteps]=useState(0);const [hint,setHint]=useState<'BFS'|'DFS'|''>('');const paths=useMemo(()=>({BFS:findMazePath(maze,'BFS'),DFS:findMazePath(maze,'DFS')}),[maze]);const move=(dx:number,dy:number)=>setPosition(([x,y])=>{const nx=x+dx,ny=y+dy;if(maze[ny]?.[nx]!=='.')return[x,y];setSteps(s=>s+1);if(nx===9&&ny===9)finish({score:Math.max(100,2000-steps*10),message:`Maze solved in ${steps+1} steps!`,outcome:'win'});return[nx,ny]})
  useEffect(()=>{const key=(event:globalThis.KeyboardEvent)=>{const d=keyDirections[event.key];if(d){event.preventDefault();move(...d)}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)})
  return <Panel title="Maze Runner" hint={`Steps ${steps} · generated maze · BFS: ${paths.BFS.length} cells, DFS: ${paths.DFS.length} cells`}><div className="maze-grid">{maze.flatMap((row,y)=>row.split('').map((cell,x)=><span key={`${x}-${y}`} className={`${cell==='#'?'wall':''} ${position[0]===x&&position[1]===y?'maze-player':''} ${x===9&&y===9?'maze-exit':''} ${hint&&paths[hint].includes(y*11+x)?'maze-route':''}`}>{position[0]===x&&position[1]===y?'●':x===9&&y===9?'★':''}</span>))}</div><div className="control-row"><button className="soft-button" onClick={()=>move(0,-1)}>↑</button><button className="soft-button" onClick={()=>move(-1,0)}>←</button><button className="soft-button" onClick={()=>move(0,1)}>↓</button><button className="soft-button" onClick={()=>move(1,0)}>→</button><button className="soft-button" onClick={()=>setHint(v=>v==='BFS'?'DFS':v==='DFS'?'':'BFS')}>{hint?`${hint} route · switch`:'Show BFS route'}</button><button className="soft-button" onClick={()=>{setMaze(makeMaze());setPosition([1,1]);setSteps(0);setHint('')}}>New maze</button></div></Panel>
}

export function SimonSays({ onFinish }: Props) {
  const finish=useFinish(onFinish);const [sequence,setSequence]=useState<number[]>([]);const [input,setInput]=useState<number[]>([]);const [playing,setPlaying]=useState(false);const [active,setActive]=useState(-1);const [message,setMessage]=useState('Start a sequence and repeat it.')
  const addRound=()=>{const next=[...sequence,rand(4)];setSequence(next);setInput([]);setPlaying(true);setMessage(`Repeat ${next.length} lights.`);next.forEach((color,i)=>window.setTimeout(()=>{setActive(color);window.setTimeout(()=>setActive(-1),320)},500+i*650))}
  const tap=(color:number)=>{if(!playing)return;const next=[...input,color];setInput(next);setActive(color);window.setTimeout(()=>setActive(-1),180);if(next[next.length-1]!==sequence[next.length-1]){setPlaying(false);setMessage(`Sequence ended at ${sequence.length - 1}.`);finish({score:Math.max(100,(sequence.length-1)*200),message:`Simon sequence ${sequence.length-1} reached!`,outcome:'loss'});return}if(next.length===sequence.length){setPlaying(false);window.setTimeout(addRound,400)}}
  return <Panel title="Simon Says" hint={message}><div className="simon-grid">{['coral','blue','yellow','mint'].map((name,i)=><button key={name} className={`${name} ${active===i?'lit':''}`} disabled={playing&&active!==-1} onClick={()=>tap(i)} aria-label={`${name} light`}/>)}</div>{!playing&&<button className="soft-button" onClick={addRound}>{sequence.length?'Continue sequence':'Start Simon'}</button>}</Panel>
}

export function WhackAMole({ onFinish }: Props) {
  const finish=useFinish(onFinish);const paused=useGamePaused();const [time,setTime]=useState(20);const [mole,setMole]=useState(rand(9));const [score,setScore]=useState(0);const [running,setRunning]=useState(false)
  useEffect(()=>{if(!running||paused)return;const id=window.setTimeout(()=>{if(time<=1){setTime(0);setRunning(false);finish({score:score*100,message:`You popped ${score} moles!`,outcome:score>=3?'win':'loss'});return}setTime(time-1);setMole(rand(9))},1000);return()=>window.clearTimeout(id)},[running,paused,time,score,finish])
  return <Panel title="Whack-a-Mole" hint={`${time}s · pops ${score}`}><div className="mole-grid">{Array.from({length:9},(_,i)=><button key={i} onClick={()=>{if(i===mole&&running){setScore(v=>v+1);setMole(-1)}}} aria-label={i===mole&&running?'Pop mole':'Empty mole hole'}>{i===mole&&running?'🐹':'·'}</button>)}</div><button className="soft-button" onClick={()=>{setTime(20);setScore(0);setMole(rand(9));setRunning(true)}}>{running?'Restart':'Start 20-second round'}</button></Panel>
}

const passage='Bright pixels glow as curious players explore a tiny arcade full of clever games and happy surprises.'
export function TypingSpeed({ onFinish }: Props) {
  const finish=useFinish(onFinish);const [typed,setTyped]=useState('');const [started,setStarted]=useState<number|null>(null);const [done,setDone]=useState(false);const correct=typed.split('').filter((char,i)=>char===passage[i]).length;const completed=typed.length>=passage.length
  useEffect(()=>{if(completed&&!done){setDone(true);const minutes=Math.max(1,(Date.now()-(started||Date.now()))/60000);const wpm=Math.round(typed.length/5/minutes);const accuracy=Math.round(correct/passage.length*100);finish({score:Math.min(3000,wpm*20+accuracy*10),message:`${wpm} WPM at ${accuracy}% accuracy!`,outcome:accuracy>=80?'win':'loss'})}},[completed,done,started,typed,correct,finish])
  return <Panel title="Typing Speed Test" hint="Type the line below. The timer begins with your first keystroke."><p className="typing-passage">{passage}</p><textarea aria-label="Type the passage" value={typed} disabled={done} onChange={e=>{if(!started)setStarted(Date.now());setTyped(e.target.value.slice(0,passage.length))}}/><div className="typing-progress"><span>{typed.length}/{passage.length} characters</span><span>{started?Math.floor((Date.now()-started)/1000):0}s</span><span>{Math.round(correct/Math.max(typed.length,1)*100)}% accuracy</span></div>{done&&<p className="success-note">Nice typing! Results were saved with your session.</p>}</Panel>
}

export function SlidingPuzzle({ onFinish }: Props) {
  const finish=useFinish(onFinish);const [board,setBoard]=useState(()=>{const arr=[1,2,3,4,5,6,7,8,0];for(let n=0;n<120;n++){const empty=arr.indexOf(0);const options=[empty-3,empty+3,empty%3?empty-1:-1,empty%3<2?empty+1:-1].filter(i=>i>=0&&i<9);const pick=options[rand(options.length)];[arr[empty],arr[pick]]=[arr[pick],arr[empty]]}return arr});const [moves,setMoves]=useState(0);const [hint,setHint]=useState('');const [hintTile,setHintTile]=useState(-1)
  const swap=(i:number)=>{const empty=board.indexOf(0);if(Math.abs(Math.floor(i/3)-Math.floor(empty/3))+Math.abs(i%3-empty%3)!==1)return;const next=[...board];[next[empty],next[i]]=[next[i],next[empty]];setBoard(next);setMoves(v=>v+1);setHintTile(-1);if(next.slice(0,8).every((v,n)=>v===n+1)&&next[8]===0)finish({score:Math.max(100,2000-moves*10),message:`Puzzle solved in ${moves+1} moves!`,outcome:'win'})}
  const showHint=()=>{const suggestion=slidingAStarHint(board,50000);if(!suggestion){setHint('A* reached its search limit. Keep sliding or shuffle for a new solvable board.');setHintTile(-1);return}setHint(`A* found a ${suggestion.moves}-move route after ${suggestion.expanded.toLocaleString()} states. Highlighted tile is the next move.`);setHintTile(suggestion.moveIndex)}
  return <Panel title="Sliding Tile Puzzle" hint={`Moves ${moves} · tap a tile next to the empty square`}><div className="slide-grid">{board.map((v,i)=><button key={i} className={`${v?'':'empty-tile'} ${i===hintTile?'hint-tile':''}`} disabled={!v} onClick={()=>swap(i)}>{v||''}</button>)}</div><div className="control-row"><button className="soft-button" onClick={showHint}>A* hint</button><button className="soft-button" onClick={()=>{const arr=[1,2,3,4,5,6,7,8,0];for(let n=0;n<120;n++){const empty=arr.indexOf(0);const options=[empty-3,empty+3,empty%3?empty-1:-1,empty%3<2?empty+1:-1].filter(x=>x>=0&&x<9);const p=options[rand(options.length)];[arr[empty],arr[p]]=[arr[p],arr[empty]]}setBoard(arr);setMoves(0);setHint('');setHintTile(-1)}}>Shuffle solvably</button></div>{hint&&<p className="success-note">{hint}</p>}</Panel>
}

export function BonusTool() {
  const [length,setLength]=useState(20);const [password,setPassword]=useState('');const generate=()=>{const chars='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*';const bytes=crypto.getRandomValues(new Uint8Array(length));setPassword(Array.from(bytes,n=>chars[n%chars.length]).join(''))}
  return <Panel title="Password Generator" hint="Bonus tool · generated locally in your browser; passwords are never sent to the API"><label className="length-control">Length <b>{length}</b><input type="range" min={12} max={48} value={length} onChange={e=>setLength(+e.target.value)}/></label><button className="primary-button" onClick={generate}>Generate secure password</button>{password&&<div className="password-output"><code>{password}</code><button className="soft-button" onClick={()=>void navigator.clipboard?.writeText(password)}>Copy</button></div>}<p className="privacy-note">Use a password manager to store your new password.</p></Panel>
}

export function NewGame({ gameId, onFinish }: Props & { gameId: string }) {
  switch (gameId) {
    case 'snake': return <Snake onFinish={onFinish}/>
    case '2048': return <Game2048 onFinish={onFinish}/>
    case 'falling-blocks': return <FallingBlocks onFinish={onFinish}/>
    case 'flappy-pixel': return <FlappyPixel onFinish={onFinish}/>
    case 'minesweeper': return <Minesweeper onFinish={onFinish}/>
    case 'sudoku': return <Sudoku onFinish={onFinish}/>
    case 'wordle': return <Wordle onFinish={onFinish}/>
    case 'hangman': return <Hangman onFinish={onFinish}/>
    case 'maze-runner': return <MazeRunner onFinish={onFinish}/>
    case 'simon-says': return <SimonSays onFinish={onFinish}/>
    case 'whack-a-mole': return <WhackAMole onFinish={onFinish}/>
    case 'typing-speed': return <TypingSpeed onFinish={onFinish}/>
    case 'sliding-puzzle': return <SlidingPuzzle onFinish={onFinish}/>
    case 'asteroid-dash': return <AsteroidDash onFinish={onFinish}/>
    case 'brick-breaker': return <BrickBreaker onFinish={onFinish}/>
    case 'pong': return <Pong onFinish={onFinish}/>
    default: return <FallingBlocks onFinish={onFinish}/>
  }
}

export function AsteroidDash({onFinish}:Props){
  const finish=useFinish(onFinish);const paused=useGamePaused();const [lane,setLane]=useState(3);const [rocks,setRocks]=useState<number[]>([]);const [score,setScore]=useState(0);const [running,setRunning]=useState(false)
  useEffect(()=>{if(!running||paused)return;const timer=window.setInterval(()=>{setRocks(current=>{const next=current.map(row=>row+7).filter(row=>row<70);const spawn=rand(7);next.push(spawn);if(next.includes(63+lane)){setRunning(false);finish({score:score*50,message:`You dodged ${score} asteroid waves!`,outcome:'loss'});return next}setScore(value=>value+1);return next})},500);return()=>window.clearInterval(timer)},[running,paused,lane,score,finish])
  useEffect(()=>{const key=(event:globalThis.KeyboardEvent)=>{if(paused)return;if(event.key==='ArrowLeft'||event.key==='a')setLane(v=>Math.max(0,v-1));if(event.key==='ArrowRight'||event.key==='d')setLane(v=>Math.min(6,v+1))};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[paused])
  return <Panel title="Asteroid Dash" hint={`Wave ${score} · dodge with ← → or the buttons`}><div className="asteroid-board">{Array.from({length:70},(_,i)=><span key={i} className={`${rocks.includes(i)?'asteroid':''} ${i===63+lane?'spaceship':''}`}>{rocks.includes(i)?'✦':i===63+lane?'▲':''}</span>)}</div><div className="control-row"><button className="soft-button" onClick={()=>setLane(v=>Math.max(0,v-1))}>← Dodge left</button><button className="soft-button" onClick={()=>{setRocks([]);setScore(0);setLane(3);setRunning(true)}}>{running?'Restart flight':'Start flight'}</button><button className="soft-button" onClick={()=>setLane(v=>Math.min(6,v+1))}>Dodge right →</button></div></Panel>
}

export function BrickBreaker({ onFinish }: Props) {
  const finish=useFinish(onFinish);const paused=useGamePaused();const canvas=useRef<HTMLCanvasElement>(null);const [playing,setPlaying]=useState(false);const [score,setScore]=useState(0);const [round,setRound]=useState(0)
  useEffect(()=>{const el=canvas.current;if(!el)return;const ctx=el.getContext('2d');if(!ctx)return;let raf=0;let x=240,y=210,dx=3,dy=-3,paddle=195,bricks=Array.from({length:30},(_,i)=>({x:22+(i%10)*43,y:24+Math.floor(i/10)*22,on:true})),points=0;const move=(e:PointerEvent)=>{const rect=el.getBoundingClientRect();paddle=Math.min(385,Math.max(5,(e.clientX-rect.left)/rect.width*480-45))};el.addEventListener('pointermove',move);const frame=()=>{ctx.fillStyle='#171329';ctx.fillRect(0,0,480,300);bricks.forEach(b=>{if(b.on){ctx.fillStyle=['#ff7fbe','#8d7bff','#73dfbd'][Math.floor((b.y-24)/22)%3];ctx.fillRect(b.x,b.y,36,14)}});ctx.fillStyle='#ffe080';ctx.fillRect(paddle,274,90,10);ctx.beginPath();ctx.arc(x,y,7,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();if(!playing||paused){raf=requestAnimationFrame(frame);return}x+=dx;y+=dy;if(x<7||x>473)dx*=-1;if(y<7)dy*=-1;if(y>265&&x>paddle&&x<paddle+90)dy=-Math.abs(dy);for(const b of bricks)if(b.on&&x>b.x&&x<b.x+36&&y>b.y&&y<b.y+14){b.on=false;dy*=-1;points+=100;setScore(points)}if(y>304){setPlaying(false);if(points||round>0)finish({score:points,message:`Brick Breaker score: ${points}.`,outcome:'loss'});setRound(n=>n+1)}if(bricks.every(b=>!b.on)){setPlaying(false);finish({score:points+500,message:'All bricks cleared!',outcome:'win'})}raf=requestAnimationFrame(frame)};raf=requestAnimationFrame(frame);return()=>{cancelAnimationFrame(raf);el.removeEventListener('pointermove',move)}},[playing,paused,finish,round])
  return <Panel title="Brick Breaker" hint={`Bricks score ${score} · move your pointer to steer the paddle`}><canvas ref={canvas} width={480} height={300} className="arcade-canvas" aria-label="Brick Breaker game area"/><button className="soft-button" onClick={()=>{setScore(0);setRound(n=>n+1);setPlaying(true)}}>{playing?'Restart':'Start Breaker'}</button></Panel>
}

export function Pong({ onFinish }: Props) {
  const finish=useFinish(onFinish);const paused=useGamePaused();const canvas=useRef<HTMLCanvasElement>(null);const [playing,setPlaying]=useState(false);const [mode,setMode]=useState<'bot'|'local'>('bot');const [score,setScore]=useState<[number,number]>([0,0])
  useEffect(()=>{const el=canvas.current;if(!el)return;const ctx=el.getContext('2d');if(!ctx)return;let raf=0,y1=120,y2=120,x=240,y=150,dx=3,dy=2;const keys=new Set<string>();const down=(e:globalThis.KeyboardEvent)=>{if(!paused)keys.add(e.key)},up=(e:globalThis.KeyboardEvent)=>keys.delete(e.key);const pointer=(e:PointerEvent)=>{if(mode==='bot'&&!paused){const rect=el.getBoundingClientRect();y1=Math.max(0,Math.min(240,(e.clientY-rect.top)/rect.height*300-30))}};el.addEventListener('pointermove',pointer);window.addEventListener('keydown',down);window.addEventListener('keyup',up);const frame=()=>{ctx.fillStyle='#171329';ctx.fillRect(0,0,480,300);ctx.fillStyle='#f8f2ff';ctx.fillRect(12,y1,9,60);ctx.fillRect(459,y2,9,60);ctx.beginPath();ctx.arc(x,y,7,0,Math.PI*2);ctx.fill();ctx.setLineDash([6,8]);ctx.beginPath();ctx.moveTo(240,0);ctx.lineTo(240,300);ctx.strokeStyle='#49435f';ctx.stroke();ctx.setLineDash([]);if(playing&&!paused){if(keys.has('w'))y1=Math.max(0,y1-5);if(keys.has('s'))y1=Math.min(240,y1+5);if(mode==='local'){if(keys.has('ArrowUp'))y2=Math.max(0,y2-5);if(keys.has('ArrowDown'))y2=Math.min(240,y2+5)}else y2+=(y-30-y2)*.08;x+=dx;y+=dy;if(y<8||y>292)dy*=-1;if(x<28&&y>y1&&y<y1+60)dx=Math.abs(dx);if(x>452&&y>y2&&y<y2+60)dx=-Math.abs(dx);if(x<0||x>480){const winner=x<0?1:0;const next:[number,number]=[score[0]+(winner===0?1:0),score[1]+(winner===1?1:0)];setScore(next);if(next[winner]>=5){setPlaying(false);finish({score:winner===0?1000:250,message:winner===0?'Pong match won!':'Pong match complete.',outcome:winner===0?'win':'loss'})}x=240;y=150;dx=winner===0?3:-3}}raf=requestAnimationFrame(frame)};raf=requestAnimationFrame(frame);return()=>{cancelAnimationFrame(raf);el.removeEventListener('pointermove',pointer);window.removeEventListener('keydown',down);window.removeEventListener('keyup',up)}},[playing,paused,mode,score,finish])
  return <Panel title="Pong" hint={`First to five · ${score[0]} : ${score[1]} · W/S for left paddle, arrows for right paddle`}><div className="control-row"><button className={`soft-button ${mode==='bot'?'selected-mode':''}`} onClick={()=>setMode('bot')}>vs Arcade bot</button><button className={`soft-button ${mode==='local'?'selected-mode':''}`} onClick={()=>setMode('local')}>Local two-player</button></div><canvas ref={canvas} width={480} height={300} className="arcade-canvas" aria-label="Pong court"/><button className="soft-button" onClick={()=>{setScore([0,0]);setPlaying(true)}}>{playing?'Restart match':'Serve'}</button></Panel>
}

