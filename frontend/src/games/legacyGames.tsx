import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { ArrowRight, Brain, Clock3, Gamepad2, Grid3X3, Heart, MousePointer2, RefreshCw, UserRound, Zap } from 'lucide-react'
import type { Game } from '../api'
import { BonusTool, NewGame, type GameResult } from './newGames'
import { V3Game } from './v3Games'
import { useGamePaused } from './GamePauseContext'

const iconMap = { 'grid-3x3': Grid3X3, brain: Brain, zap: Zap, 'mouse-pointer-2': MousePointer2, 'gamepad-2': Gamepad2 }
const gameArt: Record<string, string> = {
  'tic-tac-toe': '⭕', 'memory-match': '🧠', 'quick-math': '➗', 'reaction-tap': '⚡', blackjack: '🃏',
  'dice-rolling': '🎲', 'mad-libs': '✍️', 'magic-8-ball': '🎱', 'pet-simulator': '🐾', quiz: '🧩',
  'random-number': '🔢', 'rock-paper-scissors': '✊', 'word-scramble': '🔤', 'connect-four': '🔴',
  snake: '🐍', '2048': '🔢', 'falling-blocks': '🧱', 'flappy-pixel': '🐦', minesweeper: '💣',
  sudoku: '🔢', wordle: '🟩', hangman: '🪢', 'brick-breaker': '🧱', pong: '🏓', 'maze-runner': '🧭',
  'simon-says': '🎨', 'whack-a-mole': '🔨', 'typing-speed': '⌨️', 'sliding-puzzle': '🧩',
  'asteroid-dash': '☄️', 'password-generator': '🔐', chess: '♟️', checkers: '🔴', 'space-invaders': '👾', 'pixel-maze-chase': '🟡', 'bubble-shooter': '🫧', 'fruit-slice': '🍉', ludo: '🎲', solitaire: '🃏', nonogram: '🧩', 'beat-rush': '🎵',
}
const V2_GAME_IDS = new Set(['snake','2048','falling-blocks','flappy-pixel','minesweeper','sudoku','wordle','hangman','brick-breaker','pong','maze-runner','simon-says','whack-a-mole','typing-speed','sliding-puzzle','asteroid-dash'])
const V3_GAME_IDS = new Set(['chess','checkers','space-invaders','pixel-maze-chase','bubble-shooter','fruit-slice','ludo','solitaire','nonogram','beat-rush'])

export function GameCard({ game, index, favorite, onFavorite, onPlay }: { game: Game; index: number; favorite: boolean; onFavorite: () => void; onPlay: () => void }) {
  const Icon = iconMap[game.icon as keyof typeof iconMap] || Gamepad2
  return <article className={`game-card card-${game.color}`}><div className="card-top"><span className="game-icon" aria-hidden="true">{gameArt[game.id] || <Icon size={22}/>}</span><span className="game-number">{String(index+1).padStart(2,'0')}</span><button className={`favorite-button ${favorite?'is-favorite':''}`} onClick={onFavorite} aria-label={`${favorite?'Remove':'Add'} ${game.name} ${favorite?'from':'to'} favorites`}><Heart size={16} fill={favorite?'currentColor':'none'}/></button></div><div className="card-content"><span className={`category-tag ${game.color}`}>{game.category}</span><h3>{game.name}</h3><p>{game.description}</p></div><div className="card-bottom"><span><UserRound size={13}/>{game.players}</span><span><Clock3 size={13}/>{game.duration}</span><button className="play-button" onClick={onPlay} aria-label={`Play ${game.name}`}><ArrowRight size={18}/></button></div></article>
}

function GamePanel({ title, subtitle, children, onRestart }: { title: string; subtitle: string; children: ReactNode; onRestart: () => void }) {
  return <div className="game-panel"><div className="panel-heading"><div><span className="panel-kicker">READY WHEN YOU ARE</span><h2>{title}</h2><p>{subtitle}</p></div><button className="icon-button" onClick={onRestart} title="Restart game" aria-label="Restart game"><RefreshCw size={17}/></button></div>{children}</div>
}

function TicTacToe({ onFinish }: { onFinish: (result: GameResult) => void }) {
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null)); const [done, setDone] = useState(false); const [message, setMessage] = useState('Your turn — you are X.'); const [difficulty,setDifficulty]=useState<'easy'|'medium'|'hard'>(()=>{const saved=localStorage.getItem('pixel-pop-ttt-difficulty');return saved==='easy'||saved==='hard'?saved:'medium'})
  const winnerOf = (cells: (string | null)[]) => { for (const [a,b,c] of [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]) if (cells[a] && cells[a] === cells[b] && cells[b] === cells[c]) return cells[a]; return null }
  const finish = (cells: (string|null)[], winner: string | null) => { const final = winner || (!cells.includes(null) ? 'draw' : null); if (final) { setDone(true); const levels=['easy','medium','hard'] as const;const index=levels.indexOf(difficulty);const next=final==='X'?levels[Math.min(2,index+1)]:final==='O'?levels[Math.max(0,index-1)]:difficulty;setDifficulty(next);localStorage.setItem('pixel-pop-ttt-difficulty',next);const result: GameResult = final === 'X' ? {score:1000,message:`You won! Next round adapts to ${next}.`,outcome:'win'} : final === 'draw' ? {score:300,message:'A perfect draw! Difficulty stays balanced.',outcome:'complete'} : {score:100,message:`Good round — next round adapts to ${next}.`,outcome:'loss'}; setMessage(final === 'X' ? 'You win!' : final === 'draw' ? 'It’s a draw!' : 'Computer wins this round.'); onFinish(result); return true } return false }
  const minimax=(cells:(string|null)[],turn:'X'|'O',depth:number):{score:number;move:number}=>{const winner=winnerOf(cells);if(winner==='O')return{score:10-depth,move:-1};if(winner==='X')return{score:depth-10,move:-1};const available=cells.map((v,i)=>v? -1:i).filter(i=>i>=0);if(!available.length)return{score:0,move:-1};let best={score:turn==='O'?-Infinity:Infinity,move:available[0]};for(const move of available){const next=[...cells];next[move]=turn;const result=minimax(next,turn==='O'?'X':'O',depth+1);if((turn==='O'&&result.score>best.score)||(turn==='X'&&result.score<best.score))best={score:result.score,move}}return best}
  const move = (index: number) => { if (board[index] || done) return; const next = [...board]; next[index] = 'X'; setBoard(next); if (finish(next, winnerOf(next))) return; const available = next.map((value,i) => value ? -1 : i).filter(i => i >= 0); let cpu = available[Math.floor(Math.random()*available.length)]; if(difficulty==='medium'){for(const candidate of available){const trial=[...next];trial[candidate]='O';if(winnerOf(trial)==='O'){cpu=candidate;break}trial[candidate]='X';if(winnerOf(trial)==='X')cpu=candidate}} if(difficulty==='hard')cpu=minimax(next,'O',0).move; next[cpu] = 'O'; setBoard(next); if (!finish(next,winnerOf(next))) setMessage('Your turn — find your line.') }
  const restart = () => { setBoard(Array(9).fill(null)); setDone(false); setMessage('Your turn — you are X.') }
  return <GamePanel title="Three in a row." subtitle={message} onRestart={restart}><label className="difficulty-select">Adaptive opponent <select value={difficulty} onChange={event=>{const level=event.target.value as typeof difficulty;setDifficulty(level);localStorage.setItem('pixel-pop-ttt-difficulty',level);restart()}}><option value="easy">Easy · Rookie</option><option value="medium">Medium · Smart</option><option value="hard">Hard · Minimax</option></select></label><p className="game-instruction">Difficulty learns from recent rounds and shifts one step after each win or loss.</p><div className="ttt-board">{board.map((value,i)=><button key={i} className={`ttt-cell ${value === 'X' ? 'x-cell' : 'o-cell'}`} onClick={()=>move(i)} aria-label={`Cell ${i+1}${value ? `: ${value}` : ''}`} disabled={!!value||done}>{value}</button>)}</div><div className="game-instruction"><span className="symbol-chip x-cell">X</span> You <span className="instruction-separator">·</span><span className="symbol-chip o-cell">O</span> Arcade bot</div></GamePanel>
}

const EMOJIS = ['🍓','🍋','🍇','🍉','🍒','🍊','🥝','🫐']
function MemoryMatch({ onFinish }: { onFinish: (result: GameResult) => void }) {
  const shuffled = () => [...EMOJIS, ...EMOJIS].sort(()=>Math.random()-.5).map((emoji,id)=>({id,emoji}))
  const [cards,setCards]=useState(shuffled); const [open,setOpen]=useState<number[]>([]); const [matched,setMatched]=useState<number[]>([]); const [moves,setMoves]=useState(0); const [locked,setLocked]=useState(false); const [saved,setSaved]=useState(false)
  useEffect(()=>{ if(open.length!==2)return; setLocked(true); const [a,b]=open; const timer=window.setTimeout(()=>{ if(cards[a].emoji===cards[b].emoji){const next=[...matched,a,b];setMatched(next);if(next.length===cards.length&&!saved){setSaved(true);onFinish({score:Math.max(100,2000-moves*80),message:`All pairs found in ${moves} moves!`,outcome:'win'})}} setOpen([]);setLocked(false)},650);return()=>window.clearTimeout(timer) },[open,cards,matched,moves,saved,onFinish])
  const flip=(id:number)=>{if(locked||open.includes(id)||matched.includes(id))return;const next=[...open,id];setOpen(next);if(next.length===2)setMoves(moves+1)}
  const restart=()=>{setCards(shuffled());setOpen([]);setMatched([]);setMoves(0);setLocked(false);setSaved(false)}
  return <GamePanel title="Find your pairs." subtitle={`Moves: ${moves} · Find all 8 pairs to finish.`} onRestart={restart}><div className="memory-board">{cards.map(card=><button key={card.id} className={`memory-card ${open.includes(card.id)||matched.includes(card.id)?'revealed':''} ${matched.includes(card.id)?'matched':''}`} onClick={()=>flip(card.id)} aria-label={open.includes(card.id)||matched.includes(card.id)?card.emoji:'Flip card'}>{open.includes(card.id)||matched.includes(card.id)?card.emoji:'✦'}</button>)}</div></GamePanel>
}

type Problem={text:string;answer:number}
function nextProblem():Problem{const a=2+Math.floor(Math.random()*18),b=2+Math.floor(Math.random()*18);const op=Math.random()<.5?'+':'×';return {text:`${a} ${op} ${b}`,answer:op==='+'?a+b:a*b}}
function QuickMath({onFinish}:{onFinish:(result:GameResult)=>void}){
 const paused=useGamePaused()
 const [problem,setProblem]=useState(nextProblem);const [answer,setAnswer]=useState('');const [round,setRound]=useState(1);const [correct,setCorrect]=useState(0);const [started,setStarted]=useState(false);const [done,setDone]=useState(false);const [seconds,setSeconds]=useState(30)
 useEffect(()=>{if(!started||done||paused)return;const timer=window.setInterval(()=>setSeconds(s=>{if(s<=1){setDone(true);return 0}return s-1}),1000);return()=>window.clearInterval(timer)},[started,done,paused])
 const scoreSent=useRef(false)
 useEffect(()=>{if(done&&!scoreSent.current){scoreSent.current=true;onFinish({score:correct*100+seconds*10,message:`Round complete — ${correct}/10 correct!`,outcome:correct>=6?'win':'loss'})}},[done])
 const submit=(event:FormEvent)=>{event.preventDefault();if(!started)setStarted(true);const right=Number(answer)===problem.answer;const updated=correct+(right?1:0);setCorrect(updated);setAnswer('');if(round>=10){setDone(true)}else{setRound(round+1);setProblem(nextProblem())}}
 const restart=()=>{setProblem(nextProblem());setAnswer('');setRound(1);setCorrect(0);setStarted(false);setDone(false);setSeconds(30);scoreSent.current=false}
 return <GamePanel title={done?'Nice thinking!':'Ready, set, solve.'} subtitle={done?`You scored ${correct} out of 10.`:`Question ${round} of 10 · ${seconds}s on the clock`} onRestart={restart}><div className="math-area"><div className="math-timer"><span>TIME LEFT</span><b className={seconds<=8?'urgent':''}>{seconds}<small>s</small></b></div><div className="math-question">{done?'✨':problem.text}</div>{!done&&<form className="math-form" onSubmit={submit}><input autoFocus type="number" value={answer} onChange={e=>setAnswer(e.target.value)} aria-label="Your answer" placeholder="?" required/><button className="primary-button" type="submit">{round===10?'Finish':'Answer'} <ArrowRight size={16}/></button></form>}</div></GamePanel>
}

function ReactionTap({onFinish}:{onFinish:(result:GameResult)=>void}){
 const paused=useGamePaused()
 const [state,setState]=useState<'ready'|'wait'|'go'|'done'|'early'>('ready');const [start,setStart]=useState(0);const [elapsed,setElapsed]=useState(0);const timer=useMemo(()=>({id:0}),[])
 useEffect(()=>()=>window.clearTimeout(timer.id),[timer])
 useEffect(()=>{if(paused&&state==='wait'){window.clearTimeout(timer.id);setState('ready')}},[paused,state,timer])
 const begin=()=>{window.clearTimeout(timer.id);setState('wait');timer.id=window.setTimeout(()=>{setStart(performance.now());setState('go')},900+Math.random()*2500)}
 const tap=()=>{if(state==='ready'){begin();return}if(state==='wait'){window.clearTimeout(timer.id);setState('early');return}if(state==='go'){const ms=Math.round(performance.now()-start);setElapsed(ms);setState('done');onFinish({score:Math.max(1,5000-ms),message:`Your reaction time: ${ms} ms.`,outcome:'win'})}if(state==='done'||state==='early')setState('ready')}
 const copy={ready:'Tap to start',wait:'Wait for green…',go:'TAP NOW!',done:`${elapsed} ms`,early:'Too soon!'}[state]
 return <GamePanel title="How quick are you?" subtitle={state==='early'?'Jumped the gun — give it another try.':state==='done'?'Your score has been added. Tap below for another go.':'Tap when the screen turns green.'} onRestart={()=>{window.clearTimeout(timer.id);setState('ready')}}><div className={`reaction-zone ${state}`}><button onClick={tap} aria-live="polite">{copy}</button>{state==='ready'&&<small>Ready? It can happen any time.</small>}{state==='wait'&&<small>Don’t tap yet…</small>}{state==='go'&&<small>NOW, NOW, NOW!</small>}</div></GamePanel>
}


export function GameRenderer({ game, onFinish }: { game: Game; onFinish: (result: GameResult) => void }) {
  if (game.id === 'password-generator') return <BonusTool />
  if (V2_GAME_IDS.has(game.id)) return <NewGame gameId={game.id} onFinish={onFinish} />
  if (V3_GAME_IDS.has(game.id)) return <V3Game gameId={game.id} onFinish={onFinish} />
  switch (game.id) {
    case 'tic-tac-toe': return <TicTacToe onFinish={onFinish} />
    case 'memory-match': return <MemoryMatch onFinish={onFinish} />
    case 'quick-math': return <QuickMath onFinish={onFinish} />
    case 'reaction-tap': return <ReactionTap onFinish={onFinish} />
    case 'blackjack': return <Blackjack onFinish={onFinish} />
    case 'dice-rolling': return <DiceRoller onFinish={onFinish} />
    case 'mad-libs': return <MadLibs onFinish={onFinish} />
    case 'magic-8-ball': return <MagicEightBall onFinish={onFinish} />
    case 'password-generator': return <PasswordGenerator onFinish={onFinish} />
    case 'pet-simulator': return <PetSimulator onFinish={onFinish} />
    case 'quiz': return <TriviaQuiz onFinish={onFinish} />
    case 'random-number': return <NumberGuesser onFinish={onFinish} />
    case 'rock-paper-scissors': return <RockPaperScissors onFinish={onFinish} />
    case 'word-scramble': return <WordScramble onFinish={onFinish} />
    case 'connect-four': return <ConnectFour onFinish={onFinish} />
    default: return <GamePanel title="Coming soon" subtitle="This game is being prepared." onRestart={() => undefined}><p>Choose another game from the arcade.</p></GamePanel>
  }
}

type Card = { label: string; value: number }
const makeDeck = (): Card[] => {
  const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']
  return ['♠', '♥', '♦', '♣'].flatMap(suit => ranks.map((rank, index) => ({ label: `${rank}${suit}`, value: index === 0 ? 11 : Math.min(index + 1, 10) }))).sort(() => Math.random() - .5)
}
const handTotal = (cards: Card[]) => {
  let total = cards.reduce((sum, card) => sum + card.value, 0)
  let aces = cards.filter(card => card.value === 11).length
  while (total > 21 && aces > 0) { total -= 10; aces -= 1 }
  return total
}
function Blackjack({ onFinish }: { onFinish: (result: GameResult) => void }) {
  const [deck, setDeck] = useState<Card[]>([]); const [player, setPlayer] = useState<Card[]>([]); const [dealer, setDealer] = useState<Card[]>([]); const [status, setStatus] = useState<'ready'|'playing'|'done'>('ready'); const [message, setMessage] = useState('Deal a hand and try to beat the dealer without going over 21.')
  const deal = () => { const cards = makeDeck(); setPlayer([cards[0], cards[2]]); setDealer([cards[1], cards[3]]); setDeck(cards.slice(4)); setStatus('playing'); setMessage('Hit for another card or stand to see the dealer’s hand.') }
  const hit = () => { const card = deck[0]; const hand = [...player, card]; setPlayer(hand); setDeck(deck.slice(1)); if (handTotal(hand) > 21) { setStatus('done'); setMessage('Bust — the dealer wins this hand.'); onFinish({ score: 100, message: 'Blackjack: you went bust.', outcome: 'loss' }) } }
 const stand = () => { let dealerHand = [...dealer]; let cards = [...deck]; while (handTotal(dealerHand) < 17) { dealerHand.push(cards[0]); cards = cards.slice(1) } setDealer(dealerHand); setDeck(cards); setStatus('done'); const p = handTotal(player); const d = handTotal(dealerHand); const result: GameResult = p > d || d > 21 ? { score: 1200, message: 'Blackjack: you beat the dealer!', outcome: 'win' } : p === d ? { score: 500, message: 'Blackjack: push — it’s a tie.', outcome: 'complete' } : { score: 100, message: 'Blackjack: the dealer takes this hand.', outcome: 'loss' }; setMessage(`${result.message} (${p} vs ${d})`); onFinish(result) }
  return <GamePanel title="Blackjack." subtitle={message} onRestart={deal}><div className="blackjack-table"><div className="card-hand"><small>DEALER {status !== 'playing' && dealer.length ? `· ${handTotal(dealer)}` : ''}</small><div>{dealer.length ? dealer.map((card,i)=><span className="playing-card" key={i}>{status === 'playing' && i === 1 ? '★' : card.label}</span>) : <span className="empty-card">—</span>}</div></div><div className="table-divider">✦</div><div className="card-hand"><small>YOU {player.length ? `· ${handTotal(player)}` : ''}</small><div>{player.length ? player.map((card,i)=><span className="playing-card" key={i}>{card.label}</span>) : <span className="empty-card">—</span>}</div></div></div><div className="control-row">{status === 'ready' || status === 'done' ? <button className="primary-button" onClick={deal}>{status === 'ready' ? 'Deal cards' : 'Play again'}</button> : <><button className="soft-button" onClick={hit}>Hit</button><button className="primary-button" onClick={stand}>Stand</button></>}</div></GamePanel>
}

function DiceRoller({ onFinish }: { onFinish: (result: GameResult) => void }) {
  const [count,setCount]=useState(2);const [sides,setSides]=useState(6);const [rolls,setRolls]=useState<number[]>([])
  const roll=()=>{const values=Array.from({length:count},()=>1+Math.floor(Math.random()*sides));setRolls(values);onFinish({score:values.reduce((a,b)=>a+b,0)*100,message:`You rolled ${values.join(' + ')}!`,outcome:'complete'})}
  return <GamePanel title="Roll the dice." subtitle="Choose your dice, then roll for your score." onRestart={()=>setRolls([])}><div className="choice-row"><label>Dice<select value={count} onChange={e=>setCount(Number(e.target.value))}>{[1,2,3,4,5].map(n=><option key={n} value={n}>{n}</option>)}</select></label><label>Sides<select value={sides} onChange={e=>setSides(Number(e.target.value))}>{[6,8,10,12,20].map(n=><option key={n} value={n}>{n}</option>)}</select></label></div><div className="dice-results">{rolls.length ? rolls.map((value,index)=><span key={index} className="die-face">{value}</span>) : <span className="dice-placeholder">🎲 &nbsp; Choose your luck</span>}</div><button className="primary-button centered-action" onClick={roll}>Roll dice</button></GamePanel>
}

function MadLibs({ onFinish }: { onFinish: (result: GameResult) => void }) {
  const [words,setWords]=useState({adjective:'',noun:'',verb:'',place:''});const [story,setStory]=useState('')
  const update=(key:keyof typeof words,value:string)=>setWords(current=>({...current,[key]:value}))
  const makeStory=(event:FormEvent)=>{event.preventDefault();setStory(`One ${words.adjective} morning, a ${words.noun} decided to ${words.verb} all the way to ${words.place}. Everyone cheered, and the day became legendary!`);onFinish({score:500,message:'Your Mad Lib is ready!',outcome:'complete'})}
  return <GamePanel title="Make it ridiculous." subtitle="Fill in the blanks and read your very own mini-story." onRestart={()=>{setWords({adjective:'',noun:'',verb:'',place:''});setStory('')}}>{!story?<form className="word-form" onSubmit={makeStory}>{(['adjective','noun','verb','place'] as const).map(word=><label key={word}>{word}<input required value={words[word]} onChange={e=>update(word,e.target.value)} placeholder={`A ${word}…`} /></label>)}<button className="primary-button" type="submit">Create my story</button></form>:<div className="story-card"><span>YOUR VERY OWN STORY</span><p>{story}</p><button className="soft-button" onClick={()=>setStory('')}>Write another</button></div>}</GamePanel>
}

const EIGHT_BALL = ['It is certain.', 'Outlook good!', 'Ask again in a little while.', 'Signs point to yes.', 'My sources say no.', 'Very doubtful.', 'Absolutely!', 'The future is looking bright.']
function MagicEightBall({ onFinish }: { onFinish: (result: GameResult) => void }) {
  const [question,setQuestion]=useState('');const [answer,setAnswer]=useState('')
  const ask=(event:FormEvent)=>{event.preventDefault();setAnswer(EIGHT_BALL[Math.floor(Math.random()*EIGHT_BALL.length)]);onFinish({score:100,message:'The Magic 8-Ball has spoken.',outcome:'complete'})}
  return <GamePanel title="Ask the 8-Ball." subtitle="Think of a question you can answer with yes or no." onRestart={()=>{setQuestion('');setAnswer('')}}><form className="question-form" onSubmit={ask}><input required value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Will I have a lucky day?" aria-label="Your question"/><button className="primary-button">Ask away</button></form><div className={`eight-answer ${answer?'answered':''}`}>{answer || '🎱'}</div></GamePanel>
}

function PasswordGenerator({ onFinish }: { onFinish: (result: GameResult) => void }) {
  const [length,setLength]=useState(16);const [password,setPassword]=useState('');const [copied,setCopied]=useState(false)
  const generate=()=>{const chars='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*?';const random=new Uint32Array(length);crypto.getRandomValues(random);setPassword(Array.from(random,value=>chars[value%chars.length]).join(''));setCopied(false);onFinish({score:length*100,message:`Generated a ${length}-character password.`,outcome:'complete'})}
  const copy=async()=>{try{await navigator.clipboard.writeText(password);setCopied(true)}catch{setCopied(false)}}
  return <GamePanel title="Build a strong one." subtitle="Choose a length and generate a password on this device." onRestart={()=>{setPassword('');setCopied(false)}}><div className="choice-row length-control"><label>Password length <b>{length}</b><input type="range" min="8" max="32" value={length} onChange={e=>setLength(Number(e.target.value))}/></label></div><button className="primary-button centered-action" onClick={generate}>Generate password</button>{password&&<div className="password-output"><code>{password}</code><button className="soft-button" onClick={()=>void copy()}>{copied?'Copied':'Copy'}</button></div>}<p className="privacy-note">Generated here in your browser; it isn’t sent to the leaderboard.</p></GamePanel>
}

function PetSimulator({ onFinish }: { onFinish: (result: GameResult) => void }) {
  const [energy,setEnergy]=useState(3);const [happiness,setHappiness]=useState(2);const [actions,setActions]=useState(0);const [done,setDone]=useState(false)
  const act=(kind:'feed'|'play'|'nap')=>{if(done)return;const next=actions+1;setActions(next);if(kind==='feed')setEnergy(Math.min(5,energy+1));if(kind==='play'){setHappiness(Math.min(5,happiness+1));setEnergy(Math.max(0,energy-1))}if(kind==='nap')setEnergy(Math.min(5,energy+2));if(next>=6){setDone(true);const total=Math.min(10,happiness+(kind==='play'?1:0)+energy+(kind==='feed'||kind==='nap'?1:0));onFinish({score:total*100,message:'Your pet had a lovely day!',outcome:'complete'})}}
  return <GamePanel title="A tiny pet day." subtitle={done?'Your pet is happily tucked in. Restart for another day.':`Day ${actions+1} of 6 · Feed, play, or let your pet nap.`} onRestart={()=>{setEnergy(3);setHappiness(2);setActions(0);setDone(false)}}><div className="pet-scene"><div className="pet-face">{done?'😴':happiness>=4?'😸':'🐱'}</div><div className="pet-stats"><span>Happiness <b>{'♥'.repeat(happiness)}{'♡'.repeat(5-happiness)}</b></span><span>Energy <b>{'⚡'.repeat(energy)}{'·'.repeat(5-energy)}</b></span></div></div><div className="control-row"><button className="soft-button" disabled={done} onClick={()=>act('feed')}>🍓 Feed</button><button className="primary-button" disabled={done} onClick={()=>act('play')}>🧶 Play</button><button className="soft-button" disabled={done} onClick={()=>act('nap')}>💤 Nap</button></div></GamePanel>
}

const QUESTIONS=[
 {q:'What does CPU stand for?',options:['Central Processing Unit','Computer Power Utility','Core Program Unit'],answer:0},
 {q:'Which planet is known as the Red Planet?',options:['Venus','Mars','Jupiter'],answer:1},
 {q:'How many sides does a hexagon have?',options:['Five','Six','Eight'],answer:1},
 {q:'Which language is this arcade backend written in?',options:['Python','Ruby','Swift'],answer:0},
 {q:'What is the largest ocean on Earth?',options:['Atlantic','Indian','Pacific'],answer:2},
]
function TriviaQuiz({ onFinish }: { onFinish: (result: GameResult) => void }) {
  const [index,setIndex]=useState(0);const [correct,setCorrect]=useState(0);const [selected,setSelected]=useState<number|null>(null);const [done,setDone]=useState(false)
  const answer=(option:number)=>{if(selected!==null||done)return;setSelected(option);const nextCorrect=correct+(option===QUESTIONS[index].answer?1:0);setCorrect(nextCorrect);window.setTimeout(()=>{if(index===QUESTIONS.length-1){setDone(true);onFinish({score:nextCorrect*200,message:`Quiz complete: ${nextCorrect}/${QUESTIONS.length} correct.`,outcome:nextCorrect>=3?'win':'loss'})}else{setIndex(i=>i+1);setSelected(null)}},450)}
  const restart=()=>{setIndex(0);setCorrect(0);setSelected(null);setDone(false)}
  const question=QUESTIONS[index]
  return <GamePanel title={done?'Quiz complete!':`Question ${index+1} of ${QUESTIONS.length}`} subtitle={done?`You got ${correct} right.`:'Choose your answer.'} onRestart={restart}>{!done&&<div className="quiz-area"><h3>{question.q}</h3><div className="quiz-options">{question.options.map((option,i)=><button key={option} className={`quiz-option ${selected===i?(i===question.answer?'correct':'incorrect'):''}`} onClick={()=>answer(i)}>{option}</button>)}</div></div>}</GamePanel>
}

function NumberGuesser({ onFinish }: { onFinish: (result: GameResult) => void }) {
  const [target,setTarget]=useState(()=>1+Math.floor(Math.random()*100));const [guess,setGuess]=useState('');const [tries,setTries]=useState(0);const [hint,setHint]=useState('I’m thinking of a number from 1 to 100.');const [done,setDone]=useState(false)
  const submit=(event:FormEvent)=>{event.preventDefault();const value=Number(guess);const next=tries+1;setTries(next);setGuess('');if(value===target){setDone(true);setHint(`You got it in ${next} ${next===1?'guess':'guesses'}!`);onFinish({score:Math.max(100,(8-next)*150),message:`Number guessed in ${next} tries!`,outcome:'win'})}else if(next>=7){setDone(true);setHint(`Out of guesses — it was ${target}.`);onFinish({score:100,message:'The number got away this time.',outcome:'loss'})}else setHint(value<target?'Too low — try a little higher.':'Too high — try a little lower.')}
  return <GamePanel title="Find the number." subtitle={`${hint} ${!done?`${7-tries} guesses left.`:''}`} onRestart={()=>{setTarget(1+Math.floor(Math.random()*100));setGuess('');setTries(0);setHint('I’m thinking of a number from 1 to 100.');setDone(false)}}>{!done&&<form className="question-form" onSubmit={submit}><input type="number" min="1" max="100" required value={guess} onChange={e=>setGuess(e.target.value)} placeholder="Your guess"/><button className="primary-button">Guess</button></form>}<div className="guess-track">{Array.from({length:7},(_,i)=><span key={i} className={i<tries?'used':''}>{i+1}</span>)}</div></GamePanel>
}

function RockPaperScissors({ onFinish }: { onFinish: (result: GameResult) => void }) {
  const [wins,setWins]=useState(0);const [losses,setLosses]=useState(0);const [message,setMessage]=useState('First to three wins takes the match.');const [done,setDone]=useState(false)
  const play=(choice:string)=>{if(done)return;const options=['Rock','Paper','Scissors'];const computer=options[Math.floor(Math.random()*3)];const draw=choice===computer;const won=choice==='Rock'&&computer==='Scissors'||choice==='Paper'&&computer==='Rock'||choice==='Scissors'&&computer==='Paper';const nextWins=wins+(won?1:0);const nextLosses=losses+(!won&&!draw?1:0);setWins(nextWins);setLosses(nextLosses);setMessage(draw?`Both picked ${choice}. Draw!`:`You: ${choice} · Arcade: ${computer}`);if(nextWins===3||nextLosses===3){setDone(true);onFinish(nextWins===3?{score:900,message:'Rock Paper Scissors: match won!',outcome:'win'}:{score:200,message:'Rock Paper Scissors: nice match!',outcome:'loss'})}}
  return <GamePanel title="Rock, paper, scissors." subtitle={message} onRestart={()=>{setWins(0);setLosses(0);setMessage('First to three wins takes the match.');setDone(false)}}><div className="match-score"><span>You <b>{wins}</b></span><i>FIRST TO 3</i><span>Arcade <b>{losses}</b></span></div><div className="control-row"><button className="soft-button choice-emoji" disabled={done} onClick={()=>play('Rock')}>✊<small>Rock</small></button><button className="soft-button choice-emoji" disabled={done} onClick={()=>play('Paper')}>✋<small>Paper</small></button><button className="soft-button choice-emoji" disabled={done} onClick={()=>play('Scissors')}>✌️<small>Scissors</small></button></div></GamePanel>
}

const SCRAMBLE_WORDS=['python','college','project','coding','semester','arcade','memory','leaderboard','browser','react']
const makeScramble=()=>{const word=SCRAMBLE_WORDS[Math.floor(Math.random()*SCRAMBLE_WORDS.length)];let mixed=word.split('').sort(()=>Math.random()-.5).join('');while(mixed===word)mixed=word.split('').sort(()=>Math.random()-.5).join('');return {word,mixed}}
function WordScramble({ onFinish }: { onFinish: (result: GameResult) => void }) {
  const [round,setRound]=useState(makeScramble);const [guess,setGuess]=useState('');const [tries,setTries]=useState(0);const [message,setMessage]=useState('Unscramble the letters in three tries.');const [done,setDone]=useState(false)
  const submit=(event:FormEvent)=>{event.preventDefault();const next=tries+1;setTries(next);if(guess.trim().toLowerCase()===round.word){setDone(true);setMessage(`You found ${round.word}!`);onFinish({score:700-next*100,message:'Word unscrambled!',outcome:'win'})}else if(next>=3){setDone(true);setMessage(`The word was ${round.word}.`);onFinish({score:100,message:'Word scramble complete.',outcome:'loss'})}else setMessage('Not quite — try again!');setGuess('')}
  return <GamePanel title="Unscramble it." subtitle={done?message:`${message} ${3-tries} tries remaining.`} onRestart={()=>{setRound(makeScramble());setGuess('');setTries(0);setMessage('Unscramble the letters in three tries.');setDone(false)}}><div className="scramble-word">{round.mixed.toUpperCase()}</div>{!done&&<form className="question-form" onSubmit={submit}><input required value={guess} onChange={e=>setGuess(e.target.value)} placeholder="Type the word"/><button className="primary-button">Check</button></form>}</GamePanel>
}

function ConnectFour({ onFinish }: { onFinish: (result: GameResult) => void }) {
  const empty=():Array<string|null>=>Array(42).fill(null);const [board,setBoard]=useState<Array<string|null>>(empty);const [done,setDone]=useState(false);const [message,setMessage]=useState('Drop a pink token. Four in a row wins.');const [difficulty,setDifficulty]=useState<'easy'|'medium'|'hard'>('medium')
  const winner=(cells:Array<string|null>)=>{for(let r=0;r<6;r++)for(let c=0;c<7;c++){const token=cells[r*7+c];if(!token)continue;for(const [dr,dc] of [[0,1],[1,0],[1,1],[1,-1]]){let good=true;for(let step=1;step<4;step++){const nr=r+dr*step,nc=c+dc*step;if(nr<0||nr>=6||nc<0||nc>=7||cells[nr*7+nc]!==token){good=false;break}}if(good)return token}}return null}
  const drop=(cells:Array<string|null>,column:number,token:string)=>{const next=[...cells];for(let row=5;row>=0;row--){const i=row*7+column;if(!next[i]){next[i]=token;return next}}return null}
  const windows=(cells:Array<string|null>)=>{const found:Array<Array<string|null>>=[];for(let r=0;r<6;r++)for(let c=0;c<7;c++)for(const [dr,dc]of [[0,1],[1,0],[1,1],[1,-1]]){const endR=r+dr*3,endC=c+dc*3;if(endR<0||endR>=6||endC<0||endC>=7)continue;found.push(Array.from({length:4},(_,n)=>cells[(r+dr*n)*7+c+dc*n]))}return found}
  const evaluate=(cells:Array<string|null>)=>{let value=0;for(let row=0;row<6;row++)if(cells[row*7+3]==='C')value+=8;for(const line of windows(cells)){const cpu=line.filter(v=>v==='C').length,player=line.filter(v=>v==='P').length;if(cpu&&player)continue;if(cpu===4)value+=10000;else if(cpu===3)value+=80;else if(cpu===2)value+=12;else if(player===4)value-=10000;else if(player===3)value-=100;else if(player===2)value-=14}return value}
  const minimax=(cells:Array<string|null>,depth:number,alpha:number,beta:number,maximizing:boolean):{score:number;column:number}=>{const result=winner(cells);if(result==='C')return{score:100000+depth,column:3};if(result==='P')return{score:-100000-depth,column:3};const columns=[3,2,4,1,5,0,6].filter(col=>cells[col]===null);if(!depth||!columns.length)return{score:evaluate(cells),column:columns[0]??3};let bestColumn=columns[0];if(maximizing){let best=-Infinity;for(const col of columns){const next=drop(cells,col,'C')!;const value=minimax(next,depth-1,alpha,beta,false).score;if(value>best){best=value;bestColumn=col}alpha=Math.max(alpha,best);if(alpha>=beta)break}return{score:best,column:bestColumn}}let best=Infinity;for(const col of columns){const next=drop(cells,col,'P')!;const value=minimax(next,depth-1,alpha,beta,true).score;if(value<best){best=value;bestColumn=col}beta=Math.min(beta,best);if(alpha>=beta)break}return{score:best,column:bestColumn}}
  const play=(column:number)=>{
    if(done)return
    const playerBoard=drop(board,column,'P')
    if(!playerBoard)return
    setBoard(playerBoard)
    let result=winner(playerBoard)
    if(result){setDone(true);setMessage('You connected four!');onFinish({score:1000,message:'Connect Four: you won!',outcome:'win'});return}
    if(playerBoard.every(Boolean)){setDone(true);setMessage('A full board — it’s a draw.');onFinish({score:300,message:'Connect Four ended in a draw.',outcome:'complete'});return}
    const available=[3,2,4,1,5,0,6].filter(col=>playerBoard[col]===null)
    const winNow=available.find(col=>winner(drop(playerBoard,col,'C')||[])==='C')
    const block=available.find(col=>winner(drop(playerBoard,col,'P')||[])==='P')
    const cpuCol=difficulty==='easy'?available[Math.floor(Math.random()*available.length)]:difficulty==='medium'?(winNow??block??available[0]):minimax(playerBoard,4,-Infinity,Infinity,true).column
    const cpuBoard=drop(playerBoard,cpuCol,'C')||playerBoard
    setBoard(cpuBoard);result=winner(cpuBoard)
    if(result){setDone(true);setMessage('Arcade connected four this time.');onFinish({score:100,message:'Connect Four: the arcade bot won.',outcome:'loss'})}
    else if(cpuBoard.every(Boolean)){setDone(true);setMessage('A full board — it’s a draw.');onFinish({score:300,message:'Connect Four ended in a draw.',outcome:'complete'})}
  }
  return <GamePanel title="Connect four." subtitle={message} onRestart={()=>{setBoard(empty());setDone(false);setMessage('Drop a pink token. Four in a row wins.')}}><label className="difficulty-select">Opponent <select value={difficulty} onChange={event=>{setDifficulty(event.target.value as typeof difficulty);setBoard(empty());setDone(false)}}><option value="easy">Easy · Rookie</option><option value="medium">Medium · Smart</option><option value="hard">Hard · Alpha-beta</option></select></label><div className="connect-board">{Array.from({length:7},(_,col)=><button key={col} className="drop-button" disabled={done||board[col]!==null} onClick={()=>play(col)} aria-label={`Drop token in column ${col+1}`}>{col+1}</button>)}{board.map((cell,index)=><span key={index} className={`connect-cell ${cell==='P'?'player-token':cell==='C'?'cpu-token':''}`}/>)}</div><div className="game-instruction"><span className="symbol-chip x-cell">●</span> You <span className="instruction-separator">·</span><span className="symbol-chip o-cell">●</span> Arcade bot</div></GamePanel>
}

