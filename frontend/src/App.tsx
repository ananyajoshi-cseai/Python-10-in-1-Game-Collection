import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Brain, Check, ChevronDown, CircleHelp, Clock3, Crown, Gamepad2, Grid3X3, LoaderCircle, MousePointer2, RefreshCw, Sparkles, Trophy, UserRound, Zap } from 'lucide-react'
import { getGames, getScores, postScore, type Game, type Score } from './api'

type Screen = 'games' | 'leaderboard' | 'play'
type GameResult = { score: number; message: string }
const iconMap = { 'grid-3x3': Grid3X3, brain: Brain, zap: Zap, 'mouse-pointer-2': MousePointer2 }
const badgeLetters = ['A', 'J', 'M', 'R', 'S', 'T', 'K', 'L']

function App() {
  const [screen, setScreen] = useState<Screen>('games')
  const [games, setGames] = useState<Game[]>([])
  const [scores, setScores] = useState<Score[]>([])
  const [activeGame, setActiveGame] = useState<Game | null>(null)
  const [name, setName] = useState(() => localStorage.getItem('pixel-pop-name') || '')
  const [nameDraft, setNameDraft] = useState(name)
  const [editingName, setEditingName] = useState(!name)
  const [loading, setLoading] = useState(true)
  const [apiError, setApiError] = useState('')
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)
  const [filter, setFilter] = useState('All games')

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const [gameData, scoreData] = await Promise.all([getGames(), getScores()])
      setGames(gameData); setScores(scoreData); setApiError('')
    } catch (error) {
      setApiError(error instanceof Error ? error.message : 'Could not reach the arcade API.')
    } finally { setLoading(false) }
  }, [])
  useEffect(() => { void refresh() }, [refresh])

  const saveScore = useCallback(async (result: GameResult) => {
    if (!activeGame || saving) return
    const player = name.trim() || 'Player'
    setSaving(true); setNotice('')
    try {
      await postScore({ player_name: player, game_id: activeGame.id, score: result.score })
      setNotice(`${result.message} Score saved to the leaderboard!`)
      setScores(await getScores())
    } catch (error) {
      setNotice(`${result.message} ${error instanceof Error ? error.message : 'Score could not be saved.'}`)
    } finally { setSaving(false) }
  }, [activeGame, name, saving])

  const categories = useMemo(() => ['All games', ...new Set(games.map(game => game.category))], [games])
  const visibleGames = games.filter(game => filter === 'All games' || game.category === filter)
  const changeScreen = (next: Screen) => { setScreen(next); setActiveGame(null); setNotice('') }
  const play = (game: Game) => { setActiveGame(game); setScreen('play'); setNotice('') }
  const saveName = () => {
    const cleaned = nameDraft.trim().slice(0, 20)
    if (!cleaned) return
    setName(cleaned); localStorage.setItem('pixel-pop-name', cleaned); setEditingName(false)
  }

  return <div className="app-shell">
    <header className="topbar">
      <button className="brand" onClick={() => changeScreen('games')} aria-label="Pixel Pop Arcade home"><span className="brand-mark"><Gamepad2 size={22} /></span><span>pixel<span className="brand-accent">pop</span><small>ARCADE CLUB</small></span></button>
      <nav className="main-nav" aria-label="Main navigation">
        <button className={screen !== 'leaderboard' ? 'nav-link active' : 'nav-link'} onClick={() => changeScreen('games')}>Games <span className="nav-count">{games.length || '—'}</span></button>
        <button className={screen === 'leaderboard' ? 'nav-link active' : 'nav-link'} onClick={() => changeScreen('leaderboard')}>Leaderboard</button>
      </nav>
      <div className="profile-area">{editingName ? <form className="name-form" onSubmit={event => { event.preventDefault(); saveName() }}><UserRound size={16} /><input aria-label="Choose a player name" placeholder="Your nickname" maxLength={20} value={nameDraft} onChange={event => setNameDraft(event.target.value)} /><button aria-label="Save nickname" type="submit"><Check size={16} /></button></form> : <button className="profile-pill" onClick={() => { setNameDraft(name); setEditingName(true) }}><span className="avatar">{name.slice(0, 1).toUpperCase()}</span><span>{name}</span><ChevronDown size={14} /></button>}</div>
    </header>

    <main>
      {screen === 'games' && <>
        <section className="hero">
          <div className="hero-copy"><div className="eyebrow"><span className="status-dot" /> THE ARCADE IS OPEN</div><h1>Big fun.<br /><span>Little games.</span></h1><p>Pick a game, chase a high score, and make yourself at home.</p><button className="primary-button" onClick={() => document.getElementById('game-library')?.scrollIntoView({ behavior: 'smooth' })}>Explore games <ArrowRight size={17} /></button><div className="hero-footnote"><span className="avatar-stack"><i>A</i><i>J</i><i>+</i></span><span>Good games, good company.</span></div></div>
          <div className="hero-art" aria-hidden="true"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-spark spark-one">✦</div><div className="art-spark spark-two">✳</div><div className="art-spark spark-three">✦</div><div className="art-card card-back"><span>✦</span><small>PLAY</small></div><div className="art-card card-front"><span>✕</span><small>YOUR<br />MOVE</small></div><div className="art-sticker">LET'S<br />PLAY!</div><div className="art-score">+<b>250</b><small>POINTS</small></div></div>
          <div className="hero-tag">INSERT<br />GOOD MOOD</div>
        </section>

        <section className="stats-row" aria-label="Arcade stats"><div className="stat"><span className="stat-icon lilac"><Gamepad2 size={17}/></span><span><b>{games.length || '—'}</b><small>GAMES TO PLAY</small></span></div><div className="stat"><span className="stat-icon coral"><Trophy size={17}/></span><span><b>{scores.length}</b><small>TOP SCORES</small></span></div><div className="stat"><span className="stat-icon mint"><Sparkles size={17}/></span><span><b>100%</b><small>GOOD VIBES</small></span></div><button className="mini-link" onClick={() => changeScreen('leaderboard')}>See leaderboard <ArrowRight size={14}/></button></section>

        <section className="library-section" id="game-library"><div className="section-heading"><div><div className="eyebrow muted">YOUR NEXT LITTLE OBSESSION</div><h2>Choose your game<span className="heading-period">.</span></h2></div><label className="filter-select"><span className="sr-only">Filter games by category</span><select value={filter} onChange={event => setFilter(event.target.value)}>{categories.map(category => <option key={category}>{category}</option>)}</select><ChevronDown size={15}/></label></div>
          {apiError && <div className="error-banner"><CircleHelp size={17}/><span>Can’t connect to the game server. Start the API to load games and save scores. <small>{apiError}</small></span><button onClick={() => void refresh()}>Retry</button></div>}
          {loading ? <div className="loading-state"><LoaderCircle className="spin"/> Loading the games…</div> : <div className="game-grid">{visibleGames.map((game, index) => <GameCard key={game.id} game={game} index={index} onPlay={() => play(game)} />)}</div>}
        </section>
      </>}

      {screen === 'leaderboard' && <section className="content-page"><div className="back-row"><button className="text-button" onClick={() => changeScreen('games')}><ArrowLeft size={16}/> Back to games</button></div><div className="page-title-row"><div><div className="eyebrow muted">THE HALL OF FAME</div><h1 className="page-title">High scores<span className="heading-period">.</span></h1><p className="page-subtitle">The players who made it look easy.</p></div><div className="trophy-illustration"><Trophy size={38}/><span>TOP<br/>PLAYERS</span></div></div><div className="leaderboard-card"><div className="table-head"><span>RANK / PLAYER</span><span>GAME</span><span>SCORE</span></div>{scores.length ? scores.map((entry, index) => <div className="leader-row" key={`${entry.game_id}-${entry.created_at}-${index}`}><div className="player-cell"><span className={`rank rank-${index + 1}`}>{index === 0 ? <Crown size={15}/> : String(index + 1).padStart(2, '0')}</span><span className={`leader-avatar hue-${index % 5}`}>{entry.player_name.slice(0, 1).toUpperCase()}</span><b>{entry.player_name}</b></div><span className="game-label">{games.find(game => game.id === entry.game_id)?.name || entry.game_id}</span><strong className="score-label">{entry.score.toLocaleString()}<small> PTS</small></strong></div>) : <div className="empty-state"><div className="empty-icon"><Trophy/></div><h3>It’s a clean slate.</h3><p>Play a round and be the first name up here.</p><button className="primary-button" onClick={() => changeScreen('games')}>Pick a game <ArrowRight size={16}/></button></div>}</div><p className="leader-note"><Sparkles size={14}/> Scores from every game, all in one place.</p></section>}

      {screen === 'play' && activeGame && <section className="content-page play-page"><div className="back-row"><button className="text-button" onClick={() => changeScreen('games')}><ArrowLeft size={16}/> All games</button><span className={`category-tag ${activeGame.color}`}>{activeGame.category}</span></div><div className="play-title"><div><div className="eyebrow muted">ARCADE / {activeGame.category.toUpperCase()}</div><h1 className="page-title">{activeGame.name}<span className="heading-period">.</span></h1><p className="page-subtitle">{activeGame.description}</p></div><div className="play-meta"><span><UserRound size={14}/>{activeGame.players}</span><span><Clock3 size={14}/>{activeGame.duration}</span></div></div><div className="game-stage">{activeGame.id === 'tic-tac-toe' && <TicTacToe onFinish={saveScore}/ >}{activeGame.id === 'memory-match' && <MemoryMatch onFinish={saveScore}/ >}{activeGame.id === 'quick-math' && <QuickMath onFinish={saveScore}/ >}{activeGame.id === 'reaction-tap' && <ReactionTap onFinish={saveScore}/ >}</div>{notice && <div className="result-banner"><span><Sparkles size={17}/>{notice}</span>{saving && <LoaderCircle size={16} className="spin"/>}</div>}<div className="play-tip"><CircleHelp size={15}/><span>Scores save to the shared leaderboard. Pick a nickname in the top right to make yours stand out.</span></div></section>}
    </main>
    <footer className="footer"><span>PIXEL POP ARCADE <b>·</b> BUILT FOR A LITTLE BREAK</span><span>© 2026 <button onClick={() => changeScreen('games')}>BACK TO THE FUN ↑</button></span></footer>
  </div>
}

function GameCard({ game, index, onPlay }: { game: Game; index: number; onPlay: () => void }) {
  const Icon = iconMap[game.icon as keyof typeof iconMap] || Gamepad2
  return <article className={`game-card card-${game.color}`}><div className="card-top"><span className="game-icon"><Icon size={22}/></span><span className="game-number">0{index + 1}</span></div><div className="card-content"><span className={`category-tag ${game.color}`}>{game.category}</span><h3>{game.name}</h3><p>{game.description}</p></div><div className="card-bottom"><span><UserRound size={13}/>{game.players}</span><span><Clock3 size={13}/>{game.duration}</span><button className="play-button" onClick={onPlay} aria-label={`Play ${game.name}`}><ArrowRight size={18}/></button></div></article>
}

function GamePanel({ title, subtitle, children, onRestart }: { title: string; subtitle: string; children: ReactNode; onRestart: () => void }) {
  return <div className="game-panel"><div className="panel-heading"><div><span className="panel-kicker">READY WHEN YOU ARE</span><h2>{title}</h2><p>{subtitle}</p></div><button className="icon-button" onClick={onRestart} title="Restart game" aria-label="Restart game"><RefreshCw size={17}/></button></div>{children}</div>
}

function TicTacToe({ onFinish }: { onFinish: (result: GameResult) => void }) {
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null)); const [done, setDone] = useState(false); const [message, setMessage] = useState('Your turn — you are X.')
  const winnerOf = (cells: (string | null)[]) => { for (const [a,b,c] of [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]) if (cells[a] && cells[a] === cells[b] && cells[b] === cells[c]) return cells[a]; return null }
  const finish = (cells: (string|null)[], winner: string | null) => { const final = winner || (!cells.includes(null) ? 'draw' : null); if (final) { setDone(true); const result = final === 'X' ? {score:1000,message:'You got three in a row!'} : final === 'draw' ? {score:300,message:'A perfect draw!'} : {score:100,message:'Good round!'}; setMessage(final === 'X' ? 'You win!' : final === 'draw' ? 'It’s a draw!' : 'Computer wins this round.'); onFinish(result); return true } return false }
  const move = (index: number) => { if (board[index] || done) return; const next = [...board]; next[index] = 'X'; setBoard(next); if (finish(next, winnerOf(next))) return; const available = next.map((value,i) => value ? -1 : i).filter(i => i >= 0); const cpu = available[Math.floor(Math.random()*available.length)]; next[cpu] = 'O'; setBoard(next); if (!finish(next,winnerOf(next))) setMessage('Your turn — find your line.') }
  const restart = () => { setBoard(Array(9).fill(null)); setDone(false); setMessage('Your turn — you are X.') }
  return <GamePanel title="Three in a row." subtitle={message} onRestart={restart}><div className="ttt-board">{board.map((value,i)=><button key={i} className={`ttt-cell ${value === 'X' ? 'x-cell' : 'o-cell'}`} onClick={()=>move(i)} aria-label={`Cell ${i+1}${value ? `: ${value}` : ''}`} disabled={!!value||done}>{value}</button>)}</div><div className="game-instruction"><span className="symbol-chip x-cell">X</span> You <span className="instruction-separator">·</span><span className="symbol-chip o-cell">O</span> Arcade bot</div></GamePanel>
}

const EMOJIS = ['🍓','🍋','🍇','🍉','🍒','🍊','🥝','🫐']
function MemoryMatch({ onFinish }: { onFinish: (result: GameResult) => void }) {
  const shuffled = () => [...EMOJIS, ...EMOJIS].sort(()=>Math.random()-.5).map((emoji,id)=>({id,emoji}))
  const [cards,setCards]=useState(shuffled); const [open,setOpen]=useState<number[]>([]); const [matched,setMatched]=useState<number[]>([]); const [moves,setMoves]=useState(0); const [locked,setLocked]=useState(false); const [saved,setSaved]=useState(false)
  useEffect(()=>{ if(open.length!==2)return; setLocked(true); const [a,b]=open; const timer=window.setTimeout(()=>{ if(cards[a].emoji===cards[b].emoji){const next=[...matched,a,b];setMatched(next);if(next.length===cards.length&&!saved){setSaved(true);onFinish({score:Math.max(100,2000-moves*80),message:`All pairs found in ${moves} moves!`})}} setOpen([]);setLocked(false)},650);return()=>window.clearTimeout(timer) },[open,cards,matched,moves,saved,onFinish])
  const flip=(id:number)=>{if(locked||open.includes(id)||matched.includes(id))return;const next=[...open,id];setOpen(next);if(next.length===2)setMoves(moves+1)}
  const restart=()=>{setCards(shuffled());setOpen([]);setMatched([]);setMoves(0);setLocked(false);setSaved(false)}
  return <GamePanel title="Find your pairs." subtitle={`Moves: ${moves} · Find all 8 pairs to finish.`} onRestart={restart}><div className="memory-board">{cards.map(card=><button key={card.id} className={`memory-card ${open.includes(card.id)||matched.includes(card.id)?'revealed':''} ${matched.includes(card.id)?'matched':''}`} onClick={()=>flip(card.id)} aria-label={open.includes(card.id)||matched.includes(card.id)?card.emoji:'Flip card'}>{open.includes(card.id)||matched.includes(card.id)?card.emoji:'✦'}</button>)}</div></GamePanel>
}

type Problem={text:string;answer:number}
function nextProblem():Problem{const a=2+Math.floor(Math.random()*18),b=2+Math.floor(Math.random()*18);const op=Math.random()<.5?'+':'×';return {text:`${a} ${op} ${b}`,answer:op==='+'?a+b:a*b}}
function QuickMath({onFinish}:{onFinish:(result:GameResult)=>void}){
 const [problem,setProblem]=useState(nextProblem);const [answer,setAnswer]=useState('');const [round,setRound]=useState(1);const [correct,setCorrect]=useState(0);const [started,setStarted]=useState(false);const [done,setDone]=useState(false);const [seconds,setSeconds]=useState(30)
 useEffect(()=>{if(!started||done)return;const timer=window.setInterval(()=>setSeconds(s=>{if(s<=1){setDone(true);return 0}return s-1}),1000);return()=>window.clearInterval(timer)},[started,done])
 const scoreSent=useRef(false)
 useEffect(()=>{if(done&&!scoreSent.current){scoreSent.current=true;onFinish({score:correct*100+seconds*10,message:`Round complete — ${correct}/10 correct!`})}},[done])
 const submit=(event:FormEvent)=>{event.preventDefault();if(!started)setStarted(true);const right=Number(answer)===problem.answer;const updated=correct+(right?1:0);setCorrect(updated);setAnswer('');if(round>=10){setDone(true)}else{setRound(round+1);setProblem(nextProblem())}}
 const restart=()=>{setProblem(nextProblem());setAnswer('');setRound(1);setCorrect(0);setStarted(false);setDone(false);setSeconds(30);scoreSent.current=false}
 return <GamePanel title={done?'Nice thinking!':'Ready, set, solve.'} subtitle={done?`You scored ${correct} out of 10.`:`Question ${round} of 10 · ${seconds}s on the clock`} onRestart={restart}><div className="math-area"><div className="math-timer"><span>TIME LEFT</span><b className={seconds<=8?'urgent':''}>{seconds}<small>s</small></b></div><div className="math-question">{done?'✨':problem.text}</div>{!done&&<form className="math-form" onSubmit={submit}><input autoFocus type="number" value={answer} onChange={e=>setAnswer(e.target.value)} aria-label="Your answer" placeholder="?" required/><button className="primary-button" type="submit">{round===10?'Finish':'Answer'} <ArrowRight size={16}/></button></form>}</div></GamePanel>
}

function ReactionTap({onFinish}:{onFinish:(result:GameResult)=>void}){
 const [state,setState]=useState<'ready'|'wait'|'go'|'done'|'early'>('ready');const [start,setStart]=useState(0);const [elapsed,setElapsed]=useState(0);const timer=useMemo(()=>({id:0}),[])
 useEffect(()=>()=>window.clearTimeout(timer.id),[timer])
 const begin=()=>{window.clearTimeout(timer.id);setState('wait');timer.id=window.setTimeout(()=>{setStart(performance.now());setState('go')},900+Math.random()*2500)}
 const tap=()=>{if(state==='ready'){begin();return}if(state==='wait'){window.clearTimeout(timer.id);setState('early');return}if(state==='go'){const ms=Math.round(performance.now()-start);setElapsed(ms);setState('done');onFinish({score:Math.max(1,5000-ms),message:`Your reaction time: ${ms} ms.`})}if(state==='done'||state==='early')setState('ready')}
 const copy={ready:'Tap to start',wait:'Wait for green…',go:'TAP NOW!',done:`${elapsed} ms`,early:'Too soon!'}[state]
 return <GamePanel title="How quick are you?" subtitle={state==='early'?'Jumped the gun — give it another try.':state==='done'?'Your score has been added. Tap below for another go.':'Tap when the screen turns green.'} onRestart={()=>{window.clearTimeout(timer.id);setState('ready')}}><div className={`reaction-zone ${state}`}><button onClick={tap} aria-live="polite">{copy}</button>{state==='ready'&&<small>Ready? It can happen any time.</small>}{state==='wait'&&<small>Don’t tap yet…</small>}{state==='go'&&<small>NOW, NOW, NOW!</small>}</div></GamePanel>
}

export default App
