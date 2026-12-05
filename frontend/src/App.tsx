import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronDown, CircleHelp, Clock3, Crown, Gamepad2, Heart, LoaderCircle, Search, Sparkles, Star, Sun, Moon, Trophy, UserRound, Zap, Flame, Coins, CalendarDays, BarChart3, Award, Volume2, VolumeX, Settings as SettingsIcon } from 'lucide-react'
import { addFavorite, equipCosmetic, getAchievements, getBonusTools, getChallenges, getGames, getProfile, getScores, getShop, postScore, purchaseCosmetic, removeFavorite, startSession, updateProfile, type Achievement, type Challenge, type Cosmetic, type Game, type PlayerProfile, type Score } from './api'
import type { GameResult } from './games/newGames'
import { GameCard, GameRenderer } from './games/legacyGames'
import { playButtonTone, playGameTune, playOutcomeTune } from './audio'

type Screen = 'games' | 'leaderboard' | 'play' | 'dashboard' | 'challenges' | 'achievements' | 'shop' | 'settings'
const GUEST_KEY = 'pixel-pop-guest-id'
function getGuestId() {
  let id = localStorage.getItem(GUEST_KEY)
  if (!id) { id = crypto.randomUUID(); localStorage.setItem(GUEST_KEY, id) }
  return id
}
function screenFromPath(): Screen {
  const path = window.location.pathname
  if (path === '/leaderboard') return 'leaderboard'
  if (path === '/profile') return 'dashboard'
  if (path === '/challenges') return 'challenges'
  if (path === '/achievements') return 'achievements'
  if (path === '/shop') return 'shop'
  if (path === '/settings') return 'settings'
  if (path.startsWith('/games/') || path.startsWith('/tools/')) return 'play'
  return 'games'
}

function App() {
  const guestId = useMemo(getGuestId, [])
  const [screen, setScreen] = useState<Screen>(screenFromPath)
  const [games, setGames] = useState<Game[]>([])
  const [bonusTools, setBonusTools] = useState<Game[]>([])
  const [scores, setScores] = useState<Score[]>([])
  const [activeGame, setActiveGame] = useState<Game | null>(null)
  const [profile, setProfile] = useState<PlayerProfile | null>(null)
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [challenges, setChallenges] = useState<Record<'daily' | 'weekly', Challenge> | null>(null)
  const [shopItems, setShopItems] = useState<Cosmetic[]>([])
  const [name, setName] = useState(() => localStorage.getItem('pixel-pop-name') || '')
  const [nameDraft, setNameDraft] = useState(name)
  const [editingName, setEditingName] = useState(!name)
  const [loading, setLoading] = useState(true)
  const [apiError, setApiError] = useState('')
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)
  const [filter, setFilter] = useState('All games')
  const [search, setSearch] = useState('')
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [leaderboardGame, setLeaderboardGame] = useState('tic-tac-toe')
  const [leaderboardSeason, setLeaderboardSeason] = useState<'current'|'all-time'>('all-time')
  const [theme, setTheme] = useState<'dark'|'light'>(() => localStorage.getItem('pixel-pop-theme') === 'light' ? 'light' : 'dark')
  const [soundOn,setSoundOn]=useState(()=>localStorage.getItem('pixel-pop-sound')!=='off')
  const [celebration,setCelebration]=useState(false)
  const [lastOutcome,setLastOutcome]=useState<'win'|'loss'|'complete'>('complete')
  const sessionRef = useRef<{ id: string; player: string } | null>(null)
  const savingRef = useRef(false)
  const routeRestored = useRef(false)

  const refreshProfile = useCallback(async () => {
    try {
      const [nextProfile, nextChallenges] = await Promise.all([getProfile(guestId), getChallenges(guestId)])
      setProfile(nextProfile); setChallenges(nextChallenges); setName(nextProfile.player_name); setNameDraft(nextProfile.player_name)
    } catch { /* a new guest has no profile until their first game session */ }
  }, [guestId])
  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const [gameData, bonusData, scoreData, achievementData, shopData] = await Promise.all([getGames(), getBonusTools(), getScores(leaderboardGame,leaderboardSeason), getAchievements(), getShop()])
      setGames(gameData); setBonusTools(bonusData); setScores(scoreData); setAchievements(achievementData); setShopItems(shopData); setApiError('')
      void refreshProfile()
    } catch (error) { setApiError(error instanceof Error ? error.message : 'Could not reach the arcade API.') }
    finally { setLoading(false) }
  }, [leaderboardGame, leaderboardSeason, refreshProfile])
  useEffect(() => { void refresh() }, [refresh])
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('pixel-pop-theme', theme) }, [theme])
  useEffect(() => { document.documentElement.dataset.arcadeTheme = profile?.equipped_cosmetic_id || '' }, [profile?.equipped_cosmetic_id])
  useEffect(() => {
    localStorage.setItem('pixel-pop-sound', soundOn ? 'on' : 'off')
    if (!soundOn) return
    const playClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element) || !event.target.closest('button')) return
      playButtonTone()
    }
    document.addEventListener('click', playClick)
    return () => document.removeEventListener('click', playClick)
  }, [soundOn])
  useEffect(() => {
    if (!celebration) return
    const timer = window.setTimeout(() => setCelebration(false), 3200)
    return () => window.clearTimeout(timer)
  }, [celebration])
  useEffect(() => { if (screen === 'leaderboard') void getScores(leaderboardGame,leaderboardSeason).then(setScores).catch(()=>undefined) }, [leaderboardGame, leaderboardSeason, screen])
  useEffect(() => {
    const pop = () => {
      const match = window.location.pathname.match(/^\/games\/([^/]+)$/)
      const tool = window.location.pathname.match(/^\/tools\/([^/]+)$/)
      const target = (match && games.find(game => game.id === match[1])) || (tool && bonusTools.find(game => game.id === tool[1]))
      if (target) void play(target, false)
      else { setScreen(screenFromPath()); setActiveGame(null); sessionRef.current = null }
    }
    window.addEventListener('popstate', pop); return () => window.removeEventListener('popstate', pop)
  }, [games,bonusTools])
  useEffect(() => {
    if (routeRestored.current || loading || !games.length) return
    routeRestored.current = true
    const match = window.location.pathname.match(/^\/games\/([^/]+)$/); const tool = window.location.pathname.match(/^\/tools\/([^/]+)$/)
    const target = (match && games.find(game=>game.id===match[1])) || (tool && bonusTools.find(game=>game.id===tool[1]))
    if (target) void play(target, false)
  }, [games, bonusTools, loading])

  const navigate = (next: Screen, game?: Game | null) => {
    const path = next === 'games' ? '/' : next === 'dashboard' ? '/profile' : next === 'play' && game ? game.id==='password-generator'?`/tools/${game.id}`:`/games/${game.id}` : `/${next}`
    if (window.location.pathname !== path) window.history.pushState({}, '', path)
    setScreen(next); setActiveGame(next === 'play' ? game || null : null); sessionRef.current = null; setNotice('')
  }
  const saveScore = useCallback(async (result: GameResult) => {
    if (!activeGame || savingRef.current) return
    const outcome = result.outcome || 'complete'
    setLastOutcome(outcome)
    if (soundOn) playOutcomeTune(outcome)
    if (outcome === 'win') setCelebration(true)
    const session = sessionRef.current
    if (!session) { setNotice('This guest session could not be verified. Return to the library and open the game again.'); return }
    savingRef.current = true; setSaving(true); setNotice('')
    try {
      const receipt = await postScore({ player_name: session.player, game_id: activeGame.id, score: Math.max(0, Math.min(100000, Math.round(result.score))), session_id: session.id })
      sessionRef.current = null
      const rewards = (receipt as Score & { rewards?: { xp: number; coins: number; achievements: { name: string }[]; challenges: { name: string }[] } }).rewards
      const bonus = rewards ? ` · +${rewards.xp} XP · +${rewards.coins} PopCoins` : ''
      const unlock = rewards?.achievements?.[0]?.name ? ` · Achievement: ${rewards.achievements[0].name}` : ''
      setNotice(`${result.message} Saved${bonus}${unlock}.`)
      const [nextScores] = await Promise.all([getScores(leaderboardGame), refreshProfile()]); setScores(nextScores)
      try { const nextSession = await startSession({ player_name: session.player, game_id: activeGame.id, guest_id: guestId }); sessionRef.current = { id: nextSession.session_id, player: session.player } }
      catch { setNotice(`${result.message} Saved. Reopen the game to start another round.`) }
    } catch (error) { setNotice(`${result.message} ${error instanceof Error ? error.message : 'Score could not be saved.'}`) }
    finally { savingRef.current = false; setSaving(false) }
  }, [activeGame, guestId, leaderboardGame, refreshProfile, soundOn])

  const play = async (game: Game, pushRoute = true) => {
    const player = name.trim() || 'Player'
    if(game.id==='password-generator') {
      sessionRef.current=null;setActiveGame(game);setScreen('play');setNotice('');if(soundOn)playGameTune(game.id)
      if(pushRoute&&window.location.pathname!==`/tools/${game.id}`)window.history.pushState({},'','/tools/'+game.id)
      return
    }
    setNotice('Starting your play session…')
    try {
      const session = await startSession({ player_name: player, game_id: game.id, guest_id: guestId })
      localStorage.setItem(GUEST_KEY, session.guest_id)
      if (soundOn) playGameTune(game.id)
      sessionRef.current = { id: session.session_id, player }; setActiveGame(game); setScreen('play'); setNotice('')
      if (pushRoute && window.location.pathname !== `/games/${game.id}`) window.history.pushState({}, '', `/games/${game.id}`)
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Could not start this game. Please try again.') }
  }
  const saveName = async () => {
    const cleaned = nameDraft.trim().slice(0,20); if (!cleaned) return
    setName(cleaned); localStorage.setItem('pixel-pop-name', cleaned); setEditingName(false)
    if (profile) { try { setProfile(await updateProfile(guestId, cleaned)) } catch (error) { setNotice(error instanceof Error ? error.message : 'Nickname could not be updated.') } }
  }
  const toggleFavorite = async (gameId: string) => {
    if (!profile) { setNotice('Play once to create your guest profile before saving favorites.'); return }
    const favorite = profile.favorite_ids.includes(gameId)
    try { await (favorite ? removeFavorite(guestId,gameId) : addFavorite(guestId,gameId)); await refreshProfile() }
    catch (error) { setNotice(error instanceof Error ? error.message : 'Favorite could not be updated.') }
  }
  const buyCosmetic = async (id: string) => {
    try { const result = await purchaseCosmetic(guestId,id); setProfile(result.profile); setNotice(`${result.item.name} added to your collection.`); await refreshProfile() }
    catch (error) { setNotice(error instanceof Error ? error.message : 'Purchase could not be completed.') }
  }
  const equip = async (id:string) => {try{setProfile(await equipCosmetic(guestId,id));setNotice('Cosmetic equipped.')}catch(error){setNotice(error instanceof Error?error.message:'Cosmetic could not be equipped.')}}
  const categories = useMemo(() => ['All games', ...new Set(games.map(game => game.category))], [games])
  const filteredGames = games.filter(game => (filter === 'All games' || game.category === filter) && game.name.toLowerCase().includes(search.toLowerCase()) && (!favoritesOnly || profile?.favorite_ids.includes(game.id)))

  return <div className="app-shell v2-shell">
    <AmbientBackdrop />
    <ConfettiBurst active={celebration} />
    <header className="topbar v2-topbar">
      <button className="brand" onClick={() => navigate('games')} aria-label="Pixel Pop Arcade home"><span className="brand-mark"><Gamepad2 size={22}/></span><span>pixel<span className="brand-accent">pop</span><small>ARCADE UNIVERSE</small></span></button>
      <nav className="main-nav v2-nav" aria-label="Main navigation">
        <button className={screen==='games'||screen==='play'?'nav-link active':'nav-link'} onClick={()=>navigate('games')}>Explore</button>
        <button className={screen==='challenges'?'nav-link active':'nav-link'} onClick={()=>navigate('challenges')}>Quests</button>
        <button className={screen==='achievements'?'nav-link active':'nav-link'} onClick={()=>navigate('achievements')}>Awards</button>
        <button className={screen==='leaderboard'?'nav-link active':'nav-link'} onClick={()=>navigate('leaderboard')}>Rankings</button>
        <button className={screen==='shop'?'nav-link active':'nav-link'} onClick={()=>navigate('shop')}>Pop Shop</button>
      </nav>
      <button className="theme-toggle" onClick={()=>navigate('settings')} aria-label="Open settings"><SettingsIcon size={16}/></button>
      <button className="theme-toggle" onClick={()=>setTheme(theme==='dark'?'light':'dark')} aria-label={`Switch to ${theme==='dark'?'light':'dark'} theme`}>{theme==='dark'?<Sun size={17}/>:<Moon size={17}/>}</button>
      <button className="theme-toggle" onClick={()=>setSoundOn(v=>!v)} aria-label={soundOn?'Mute arcade sounds':'Enable arcade sounds'}>{soundOn?<Volume2 size={16}/>:<VolumeX size={16}/>}</button>
      <div className="profile-area">{editingName?<form className="name-form" onSubmit={event=>{event.preventDefault();void saveName()}}><UserRound size={16}/><input aria-label="Choose a player name" placeholder="Your nickname" maxLength={20} value={nameDraft} onChange={event=>setNameDraft(event.target.value)}/><button aria-label="Save nickname" type="submit"><Check size={16}/></button></form>:<button className="profile-pill" onClick={()=>navigate('dashboard')}><span className={`avatar ${profile?.equipped_cosmetic_id?.startsWith('frame-')?'avatar-framed':''}`}>{name.slice(0,1).toUpperCase()||'P'}</span><span className="profile-name"><span>{name||'Player'}</span>{profile?.equipped_cosmetic_id==='title-stargazer'&&<small>STARGAZER</small>}</span><ChevronDown size={14}/></button>}</div>
    </header>
    <main>
      {screen==='games'&&<>
        <section className="hero v2-hero"><div className="hero-copy"><div className="eyebrow"><span className="status-dot"/> YOUR ARCADE UNIVERSE</div><h1>Ready,<br/><span>Player One?</span></h1><p>30 games, tiny quests, and one more round waiting for you.</p><button className="primary-button" onClick={()=>document.getElementById('game-library')?.scrollIntoView({behavior:'smooth'})}>Play now <ArrowRight size={17}/></button><div className="hero-footnote"><span className="hero-level">LV {profile?.level||1}</span><span>{profile?.xp||0} XP · {profile?.coins||0} PopCoins</span></div></div><div className="hero-art v2-art" aria-hidden="true"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-spark spark-one">✦</div><div className="art-spark spark-two">✳</div><div className="art-spark spark-three">✦</div><div className="art-card card-back"><span>2048</span><small>MERGE</small></div><div className="art-card card-front"><span>🐍</span><small>YOUR<br/>NEXT RUN</small></div><div className="art-sticker">30<br/>GAMES</div><div className="art-score">+<b>20</b><small>XP / ROUND</small></div></div><div className="hero-tag">PICK<br/>YOUR PLAY</div></section>
        <section className="progress-strip"><div className="progress-stat"><span className="stat-icon lilac"><Crown size={17}/></span><span><b>Level {profile?.level||1}</b><small>{profile?.xp_into_level||0}/{profile?.xp_to_next_level||100} XP TO NEXT</small></span></div><div className="xp-track"><span style={{width:`${profile?.xp_into_level||0}%`}}/></div><button className="progress-stat clickable" onClick={()=>navigate('dashboard')}><span className="stat-icon coral"><Trophy size={17}/></span><span><b>{profile?.achievements.length||0}/40</b><small>ACHIEVEMENTS</small></span></button><button className="progress-stat clickable" onClick={()=>navigate('challenges')}><span className="stat-icon mint"><Flame size={17}/></span><span><b>{challenges?.daily.progress||0}/3</b><small>DAILY QUEST</small></span></button><button className="coins-pill" onClick={()=>navigate('shop')}><Coins size={17}/>{profile?.coins||0}<small>POP COINS</small></button></section>
        <section className="library-section v2-library" id="game-library"><div className="section-heading"><div><div className="eyebrow muted">FIND YOUR NEXT OBSESSION</div><h2>Choose your game<span className="heading-period">.</span></h2><p className="page-subtitle">New games, old favorites, and a bonus toolbox.</p></div><div className="library-controls"><label className="search-box"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search 30 games" aria-label="Search games"/></label><label className="filter-select"><span className="sr-only">Filter games by category</span><select value={filter} onChange={event=>setFilter(event.target.value)}>{categories.map(category=><option key={category}>{category}</option>)}</select><ChevronDown size={15}/></label></div></div>
          <div className="library-tools"><button className={`soft-button ${favoritesOnly?'selected-mode':''}`} onClick={()=>setFavoritesOnly(value=>!value)}><Heart size={15}/>{favoritesOnly?'Showing favorites':'Favorites'}</button><span>{filteredGames.length} games</span></div>
          {apiError&&<div className="error-banner"><CircleHelp size={17}/><span>Can’t connect to the game server. <small>{apiError}</small></span><button onClick={()=>void refresh()}>Retry</button></div>}
          {loading?<div className="loading-state"><LoaderCircle className="spin"/> Loading the games…</div>:filteredGames.length?<><div className="game-grid">{filteredGames.map((game,index)=><GameCard key={game.id} game={game} index={index} favorite={!!profile?.favorite_ids.includes(game.id)} onFavorite={()=>void toggleFavorite(game.id)} onPlay={()=>void play(game)}/>)}</div><div className="bonus-tools"><div><span className="eyebrow muted">BONUS TOOLS</span><h3>Little helpers, outside the leaderboard.</h3><p>Password Generator runs in your browser and never sends the result to the API.</p></div>{bonusTools.map(tool=><GameCard key={tool.id} game={tool} index={30} favorite={false} onFavorite={()=>undefined} onPlay={()=>void play(tool)}/>)}</div></>:<div className="empty-state"><h3>No games found.</h3><p>Try another search or clear a filter.</p><button className="soft-button" onClick={()=>{setSearch('');setFilter('All games');setFavoritesOnly(false)}}>Clear filters</button></div>}
        </section>
      </>}
      {screen==='leaderboard'&&<section className="content-page"><div className="back-row"><button className="text-button" onClick={()=>navigate('games')}><ArrowLeft size={16}/> Back to games</button></div><div className="page-title-row"><div><div className="eyebrow muted">SKILL, GAME BY GAME</div><h1 className="page-title">High scores<span className="heading-period">.</span></h1><p className="page-subtitle">Rankings stay within one game so different scoring systems are never compared.</p></div><div className="trophy-illustration"><Trophy size={38}/><span>TOP<br/>PLAYERS</span></div></div><div className="leaderboard-controls"><label className="filter-select leaderboard-filter"><span>Game</span><select value={leaderboardGame} onChange={e=>setLeaderboardGame(e.target.value)}>{games.map(game=><option key={game.id} value={game.id}>{game.name}</option>)}</select><ChevronDown size={15}/></label><label className="filter-select leaderboard-filter"><span>Season</span><select value={leaderboardSeason} onChange={e=>setLeaderboardSeason(e.target.value as typeof leaderboardSeason)}><option value="current">This month</option><option value="all-time">All time</option></select><ChevronDown size={15}/></label></div><div className="leaderboard-card"><div className="table-head"><span>RANK / PLAYER</span><span>GAME</span><span>SCORE</span></div>{scores.length?scores.map((entry,index)=><div className="leader-row" key={`${entry.game_id}-${entry.created_at}-${index}`}><div className="player-cell"><span className={`rank rank-${index+1}`}>{index===0?<Crown size={15}/>:String(index+1).padStart(2,'0')}</span><span className={`leader-avatar hue-${index%5}`}>{entry.player_name.slice(0,1).toUpperCase()}</span><b>{entry.player_name}</b></div><span className="game-label">{games.find(game=>game.id===entry.game_id)?.name||entry.game_id}</span><strong className="score-label">{entry.score.toLocaleString()}<small> PTS</small></strong></div>):<div className="empty-state"><div className="empty-icon"><Trophy/></div><h3>It’s a clean slate.</h3><p>Play {games.find(game=>game.id===leaderboardGame)?.name||'a game'} and set a score.</p><button className="primary-button" onClick={()=>navigate('games')}>Pick a game <ArrowRight size={16}/></button></div>}</div></section>}
      {screen==='play'&&activeGame&&<section className="content-page play-page"><div className="back-row"><button className="text-button" onClick={()=>navigate('games')}><ArrowLeft size={16}/> All games</button><span className={`category-tag ${activeGame.color}`}>{activeGame.category}</span></div><div className="play-title"><div><div className="eyebrow muted">ARCADE / {activeGame.category.toUpperCase()}</div><h1 className="page-title">{activeGame.name}<span className="heading-period">.</span></h1><p className="page-subtitle">{activeGame.description}</p></div><div className="play-meta"><span><UserRound size={14}/>{activeGame.players}</span><span><Clock3 size={14}/>{activeGame.duration}</span></div></div><div className="game-stage"><GameRenderer game={activeGame} onFinish={saveScore}/></div>{notice&&<div className={`result-banner outcome-${lastOutcome}`}><span><Sparkles size={17}/>{notice}</span>{saving&&<LoaderCircle size={16} className="spin"/>}</div>}<div className="play-tip"><CircleHelp size={15}/><span>Guest progress is saved to this browser profile. XP and PopCoins are earned by the arcade server.</span></div></section>}
      {screen==='dashboard'&&<Dashboard profile={profile} games={games} achievements={achievements} onBrowse={()=>navigate('games')} onAchievements={()=>navigate('achievements')}/>}
      {screen==='challenges'&&<Challenges challenges={challenges} profile={profile} onBrowse={()=>navigate('games')}/>}
      {screen==='achievements'&&<Achievements achievements={achievements} profile={profile}/>}
      {screen==='shop'&&<Shop items={shopItems} profile={profile} onBuy={buyCosmetic} onEquip={equip}/>}
      {screen==='settings'&&<SettingsPage theme={theme} soundOn={soundOn} onTheme={setTheme} onSound={setSoundOn} onBrowse={()=>navigate('games')}/>}
    </main>
    <footer className="footer"><span>PIXEL POP ARCADE <b>·</b> PLAY A LITTLE, LEVEL UP</span><span>© 2026 <button onClick={()=>navigate('games')}>BACK TO THE FUN ↑</button></span></footer>
  </div>
}

function Dashboard({profile,games,achievements,onBrowse,onAchievements}:{profile:PlayerProfile|null;games:Game[];achievements:Achievement[];onBrowse:()=>void;onAchievements:()=>void}) {
  if(!profile)return <section className="content-page"><div className="empty-state"><div className="eyebrow muted">PLAYER DASHBOARD</div><h1>Start your player story.</h1><p>Play a round to create your local guest profile and begin tracking progress.</p><button className="primary-button" onClick={onBrowse}>Explore games <ArrowRight size={16}/></button></div></section>
  const unlocked=new Set(profile.achievements.map(a=>a.achievement_id));const gameMap=new Map(games.map(g=>[g.id,g]))
  const totalScore=profile.games_played.reduce((sum,g)=>sum+g.total_score,0);const average=profile.total_plays?Math.round(totalScore/profile.total_plays):0
  const categories=[...new Set(profile.games_played.map(g=>gameMap.get(g.game_id)?.category).filter(Boolean))]
  const activity=new Map(profile.activity_days.map(day=>[day.day,day.plays]));const calendar=Array.from({length:28},(_,i)=>{const date=new Date();date.setUTCDate(date.getUTCDate()-(27-i));const key=date.toISOString().slice(0,10);return{key,count:activity.get(key)||0}})
  return <section className="content-page v2-page"><div className="eyebrow muted">YOUR ARCADE STORY</div><div className="dashboard-heading"><div className="avatar dashboard-avatar">{profile.player_name.slice(0,1).toUpperCase()}</div><div><h1 className="page-title">{profile.player_name}<span className="heading-period">.</span></h1><p className="page-subtitle">Level {profile.level} · Pixel Explorer · Guest profile on this browser</p></div><div className="coins-pill"><Coins size={17}/>{profile.coins}<small>POP COINS</small></div></div><div className="metric-grid"><Metric icon={<Gamepad2/>} label="Games played" value={profile.total_plays}/><Metric icon={<Star/>} label="Unique games" value={`${profile.unique_games}/30`}/><Metric icon={<Zap/>} label="XP earned" value={profile.xp}/><Metric icon={<Coins/>} label="Coins earned" value={profile.coins_earned}/></div><div className="analytics-row"><section className="surface-card"><div className="surface-heading"><div><span className="eyebrow muted">LAST 28 DAYS</span><h2>Arcade activity</h2></div><CalendarDays/></div><div className="activity-calendar" aria-label="Daily completed rounds for the last 28 days">{calendar.map(day=><span key={day.key} title={`${day.key}: ${day.count} rounds`} className={`activity-cell activity-${Math.min(day.count,4)}`}/>)}</div><p className="muted-copy">Each tile represents completed sessions on that day.</p></section><section className="surface-card"><div className="surface-heading"><div><span className="eyebrow muted">NORMALIZED PERFORMANCE</span><h2>By category</h2></div><BarChart3/></div>{profile.category_performance.length?profile.category_performance.map(row=><div className="performance-row" key={row.category}><span>{row.category}</span><div className="performance-track"><i style={{width:`${row.value}%`}}/></div><b>{row.value}%</b></div>):<p className="muted-copy">Play a few categories to compare your normalized best scores.</p>}<p className="muted-copy">Average score divided by that game’s score cap. This is a personal progress indicator, not a cross-game ranking.</p></section></div><div className="dashboard-columns"><section className="surface-card"><div className="surface-heading"><div><span className="eyebrow muted">PERSONAL BESTS</span><h2>Your arcade records</h2></div><BarChart3/></div>{profile.games_played.length?profile.games_played.slice().sort((a,b)=>b.best_score-a.best_score).slice(0,8).map(stat=><div className="history-row" key={stat.game_id}><span>{gameMap.get(stat.game_id)?.name||stat.game_id}</span><b>{stat.best_score.toLocaleString()} pts</b><small>{stat.plays} plays</small></div>):<p className="muted-copy">Your best scores will show here.</p>}</section><section className="surface-card"><div className="surface-heading"><div><span className="eyebrow muted">PLAY HISTORY</span><h2>Recent rounds</h2></div><Clock3/></div>{profile.recent_games.length?profile.recent_games.map((round,i)=><div className="history-row" key={`${round.created_at}-${i}`}><span>{gameMap.get(round.game_id)?.name||round.game_id}</span><b>{round.score.toLocaleString()} pts</b><small>{new Date(round.created_at).toLocaleDateString()}</small></div>):<p className="muted-copy">Recent sessions appear after your first finished game.</p>}</section></div><div className="surface-card"><div className="surface-heading"><div><span className="eyebrow muted">COLLECTION</span><h2>Achievements · {unlocked.size}/{achievements.length}</h2></div><button className="text-button" onClick={onAchievements}>See all <ArrowRight size={14}/></button></div><div className="achievement-row">{achievements.slice(0,6).map(a=><AchievementTile key={a.id} achievement={a} unlocked={unlocked.has(a.id)}/>)}</div><p className="muted-copy">Across {categories.length} game categories · Average score {average.toLocaleString()} per round. No cross-game ranking is calculated.</p></div></section>
}
function Metric({icon,label,value}:{icon:ReactNode;label:string;value:string|number}){return <div className="metric-card"><span>{icon}</span><small>{label}</small><b>{value}</b></div>}
function Challenges({challenges,profile,onBrowse}:{challenges:Record<'daily'|'weekly',Challenge>|null;profile:PlayerProfile|null;onBrowse:()=>void}){return <section className="content-page v2-page"><div className="eyebrow muted">A LITTLE REASON TO RETURN</div><h1 className="page-title">Today's quests<span className="heading-period">.</span></h1><p className="page-subtitle">Finish games to earn server-awarded XP and PopCoins.</p>{!profile?<div className="empty-state"><p>Play once to open your first guest profile and quest progress.</p><button className="primary-button" onClick={onBrowse}>Find a game <ArrowRight size={16}/></button></div>:<div className="quest-grid">{(['daily','weekly'] as const).map(type=>{const quest=challenges?.[type];if(!quest)return null;return <article className="quest-card" key={type}><div className="quest-icon">{type==='daily'?<Sun/>:<CalendarDays/>}</div><span className="eyebrow muted">{type.toUpperCase()} QUEST</span><h2>{quest.name}</h2><p>{quest.description}</p><div className="quest-progress"><span style={{width:`${Math.min(100,quest.progress/quest.target*100)}%`}}/></div><div className="quest-bottom"><b>{quest.progress}/{quest.target}</b><span>+{quest.reward_xp} XP · +{quest.reward_coins} coins</span></div><small>{quest.completed?'Completed — reward collected':`Resets ${new Date(`${quest.period_ends}T00:00:00`).toLocaleDateString()}`}</small></article>})}</div>}</section>}
function Achievements({achievements,profile}:{achievements:Achievement[];profile:PlayerProfile|null}){const unlocked=new Set(profile?.achievements.map(a=>a.achievement_id)||[]);return <section className="content-page v2-page"><div className="eyebrow muted">COLLECT YOUR MOMENTS</div><h1 className="page-title">Achievements<span className="heading-period">.</span></h1><p className="page-subtitle">{unlocked.size} of {achievements.length} unlocked · Each one is earned by your play history.</p><div className="achievement-grid">{achievements.map(a=><AchievementTile key={a.id} achievement={a} unlocked={unlocked.has(a.id)}/>)}</div></section>}
function AchievementTile({achievement,unlocked}:{achievement:Achievement;unlocked:boolean}){return <article className={`achievement-tile ${unlocked?'unlocked':''}`}><span className="achievement-icon"><Award size={19}/></span><div><b>{achievement.name}</b><p>{achievement.description}</p></div><span className="achievement-state">{unlocked?'✓':'LOCKED'}</span></article>}
function Shop({items,profile,onBuy,onEquip}:{items:Cosmetic[];profile:PlayerProfile|null;onBuy:(id:string)=>void;onEquip:(id:string)=>void}){return <section className="content-page v2-page"><div className="eyebrow muted">EARNED IN THE ARCADE · NEVER FOR SALE</div><h1 className="page-title">The Pop Shop<span className="heading-period">.</span></h1><p className="page-subtitle">Trade game-earned PopCoins for a little personality. No real-money purchases.</p><div className="shop-balance"><Coins/>{profile?.coins||0}<span>PopCoins available</span></div><div className="shop-grid">{items.map(item=>{const owned=profile?.inventory_ids.includes(item.id)||false;const equipped=profile?.equipped_cosmetic_id===item.id;return <article className="shop-item" key={item.id}><div className="cosmetic-preview" style={{'--cosmetic-color':item.color} as React.CSSProperties}><span>{item.type==='Theme'?'✦':item.type==='Avatar frame'?'◉':'✧'}</span></div><small>{item.type}</small><h3>{item.name}</h3>{owned?<button className="soft-button" disabled={equipped} onClick={()=>onEquip(item.id)}>{equipped?'Equipped':'Equip'}</button>:<button className="soft-button" disabled={!profile||profile.coins<item.price} onClick={()=>onBuy(item.id)}><Coins size={14}/>{item.price} coins</button>}</article>})}</div></section>}

function SettingsPage({theme,soundOn,onTheme,onSound,onBrowse}:{theme:'dark'|'light';soundOn:boolean;onTheme:(value:'dark'|'light')=>void;onSound:(value:boolean|((current:boolean)=>boolean))=>void;onBrowse:()=>void}){return <section className="content-page v2-page"><div className="eyebrow muted">MAKE THE ARCADE YOURS</div><h1 className="page-title">Settings<span className="heading-period">.</span></h1><p className="page-subtitle">Appearance and sound preferences are stored in this browser.</p><div className="settings-list"><div className="settings-row"><div><b>Color theme</b><p>Choose the look that feels easiest on your eyes.</p></div><div className="segmented-control"><button className={theme==='dark'?'selected-mode':''} onClick={()=>onTheme('dark')}><Moon size={15}/> Dark</button><button className={theme==='light'?'selected-mode':''} onClick={()=>onTheme('light')}><Sun size={15}/> Light</button></div></div><div className="settings-row"><div><b>Arcade sounds</b><p>Each game has its own start tune, with shared win and loss sounds. Mute anytime.</p></div><button className={`soft-button ${soundOn?'selected-mode':''}`} onClick={()=>onSound(value=>!value)}>{soundOn?<><Volume2 size={15}/> Sound on</>:<><VolumeX size={15}/> Sound off</>}</button></div><div className="settings-row"><div><b>Guest profile</b><p>Progress belongs to a random guest ID saved in local browser storage. Clearing site data can make this profile inaccessible. Account sign-in is not configured yet.</p></div><span className="guest-badge">GUEST</span></div><div className="settings-row"><div><b>Motion</b><p>Animations respect your device’s reduced-motion accessibility setting.</p></div><span className="guest-badge">SYSTEM</span></div></div><button className="primary-button" onClick={onBrowse}>Back to the arcade <ArrowRight size={16}/></button></section>}

const ambientIcons = ['✦', '♡', '✨', '💖', '✧', '🎮', '🌟', '🪄', '♡', '⭐', '🦋', '✦', '💫', '🎀', '✨', '💖', '🌙', '✧', '🪄', '♡']
const confettiColors = ['#ff8fb3', '#ffd76a', '#70e0bd', '#a78bfa', '#82b9ff', '#fff0a8']

function AmbientBackdrop() {
  return <div className="ambient-backdrop" aria-hidden="true">{ambientIcons.map((icon, index) => <span key={index} style={{
    '--particle-left': `${(index * 47 + 7) % 100}%`,
    '--particle-size': `${13 + (index * 7) % 15}px`,
    '--particle-duration': `${19 + (index * 5) % 17}s`,
    '--particle-delay': `${-((index * 11) % 31)}s`,
    '--particle-drift': `${(index * 29) % 90 - 45}px`,
    '--particle-opacity': `${0.16 + (index % 4) * 0.07}`,
  } as CSSProperties}>{icon}</span>)}</div>
}

function ConfettiBurst({ active }: { active: boolean }) {
  if (!active) return null
  return <div className="confetti-burst" aria-hidden="true">{Array.from({ length: 48 }, (_, index) => <i key={index} style={{
    '--confetti-left': `${(index * 61 + 3) % 100}%`,
    '--confetti-delay': `${-((index * 7) % 18) / 10}s`,
    '--confetti-duration': `${2.2 + (index % 7) * 0.16}s`,
    '--confetti-drift': `${(index * 43) % 190 - 95}px`,
    '--confetti-color': confettiColors[index % confettiColors.length],
    '--confetti-shape': index % 3 === 0 ? '50%' : '2px',
  } as CSSProperties} />)}</div>
}

export default App
