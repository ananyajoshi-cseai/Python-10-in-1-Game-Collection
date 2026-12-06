import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronDown, CircleHelp, Clock3, Crown, Gamepad2, Heart, LoaderCircle, RefreshCw, Search, Sparkles, Star, Sun, Moon, Trophy, UserRound, Zap, Flame, Coins, CalendarDays, BarChart3, Award, Volume2, VolumeX, Settings as SettingsIcon } from 'lucide-react'
import { addFavorite, equipCosmetic, getAchievements, getChallenges, getGames, getProfile, getScores, getShop, postScore, purchaseCosmetic, removeFavorite, startSession, updateProfile, type Achievement, type Challenge, type Cosmetic, type Game, type PlayerProfile, type Score } from './api'
import type { GameResult } from './games/newGames'
import { GameCard } from './games/legacyGames'
import { getSoundSettings, playButtonTone, playGameActionTone, playGameTune, playOutcomeTune, setSoundSettings, startGameMusic, stopGameMusic, unlockAudio, type SoundSettings } from './audio'
import PoppyCompanion from './PoppyCompanion'
import GameRoom from './GameRoom'
import HomeHub from './HomeHub'
import { GAMES as LOCAL_GAMES } from './games/catalog'
import { WORLDS } from './games/worlds'
import AccountMenu from './AccountMenu'
import SocialHub from './SocialHub'
import { TOOLS, type ArcadeTool } from './tools/catalog'
import { Toolbox } from './tools/Toolbox'
import ToolStudio from './tools/ToolStudio'

type Screen = 'home' | 'games' | 'tools' | 'leaderboard' | 'play' | 'dashboard' | 'challenges' | 'achievements' | 'shop' | 'settings' | 'friends'
type ResultDetails = GameResult & { gameId: string; gameName: string; previousBest: number; saved: boolean; rewards?: { xp: number; coins: number; achievements: { name: string }[]; challenges: { name: string }[] } }
const GUEST_KEY = 'pixel-pop-guest-id'
function getGuestId() {
  let id = localStorage.getItem(GUEST_KEY)
  if (!id) { id = crypto.randomUUID(); localStorage.setItem(GUEST_KEY, id) }
  return id
}
function screenFromPath(): Screen {
  const path = window.location.pathname
  if (path === '/games') return 'games'
  if (path === '/tools' || path === '/tools/') return 'tools'
  if (path === '/leaderboard') return 'leaderboard'
  if (path === '/profile') return 'dashboard'
  if (path === '/challenges') return 'challenges'
  if (path === '/achievements') return 'achievements'
  if (path === '/shop') return 'shop'
  if (path === '/settings') return 'settings'
  if (path === '/friends') return 'friends'
  if (path.startsWith('/games/') || path.startsWith('/tools/')) return 'play'
  return path === '/' ? 'home' : 'games'
}

function App() {
  const [guestId, setGuestId] = useState(getGuestId)
  const [screen, setScreen] = useState<Screen>(screenFromPath)
  const [games, setGames] = useState<Game[]>([])
  const [scores, setScores] = useState<Score[]>([])
  const [activeGame, setActiveGame] = useState<Game | null>(null)
  const [activeTool, setActiveTool] = useState<ArcadeTool | null>(null)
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
  const [selectedWorld, setSelectedWorld] = useState('all')
  const [search, setSearch] = useState('')
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [leaderboardGame, setLeaderboardGame] = useState('tic-tac-toe')
  const [leaderboardSeason, setLeaderboardSeason] = useState<'current'|'all-time'>('all-time')
  const [theme, setTheme] = useState<'dark'|'light'>(() => localStorage.getItem('pixel-pop-theme') === 'light' ? 'light' : 'dark')
  const [motionLevel,setMotionLevel]=useState<'full'|'calm'>(()=>localStorage.getItem('pixel-pop-motion')==='calm'?'calm':'full')
  const [soundSettings,setSoundSettingsState]=useState<SoundSettings>(getSoundSettings)
  const soundOn = soundSettings.effectsEnabled || soundSettings.musicEnabled
  const [celebration,setCelebration]=useState(false)
  const [lastOutcome,setLastOutcome]=useState<'win'|'loss'|'complete'>('complete')
  const [resultDetails,setResultDetails]=useState<ResultDetails|null>(null)
  const sessionRef = useRef<{ id: string; player: string } | null>(null)
  const sessionGenerationRef = useRef(0)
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
      const [gameResult,scoreResult,achievementResult,shopResult] = await Promise.allSettled([getGames(),getScores(leaderboardGame,leaderboardSeason),getAchievements(),getShop()])
      const gameData=gameResult.status==='fulfilled'?gameResult.value:LOCAL_GAMES
      setGames(gameData);setScores(scoreResult.status==='fulfilled'?scoreResult.value:[]);setAchievements(achievementResult.status==='fulfilled'?achievementResult.value:[]);setShopItems(shopResult.status==='fulfilled'?shopResult.value:[])
      setApiError(gameResult.status==='rejected'?'The server is offline. The local game catalog is available for casual play; scores and rewards need a connection.':'')
      void refreshProfile()
    } catch (error) { setApiError(error instanceof Error ? error.message : 'Could not load the arcade catalog.') }
    finally { setLoading(false) }
  }, [leaderboardGame, leaderboardSeason, refreshProfile])
  useEffect(() => { void refresh() }, [refresh])
  useEffect(() => { if (!loading) void refreshProfile() }, [guestId])
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('pixel-pop-theme', theme) }, [theme])
  useEffect(() => { document.documentElement.dataset.world = selectedWorld }, [selectedWorld])
  useEffect(() => { document.documentElement.dataset.motion = motionLevel; localStorage.setItem('pixel-pop-motion',motionLevel) }, [motionLevel])
  useEffect(() => { document.documentElement.dataset.arcadeTheme = profile?.equipped_cosmetic_id || '' }, [profile?.equipped_cosmetic_id])
  useEffect(() => { document.documentElement.dataset.victoryEffect = profile?.equipped_cosmetic_id || '' }, [profile?.equipped_cosmetic_id])
  useEffect(() => {
    const unlock = () => unlockAudio()
    if (soundSettings.musicEnabled) {
      document.addEventListener('pointerdown', unlock, { once: true })
      document.addEventListener('keydown', unlock, { once: true })
    }
    const playClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element) || !event.target.closest('button')) return
      if (activeGame) playGameActionTone(activeGame.id)
      else playButtonTone()
    }
    if (soundSettings.effectsEnabled) document.addEventListener('click', playClick)
    return () => { document.removeEventListener('pointerdown', unlock); document.removeEventListener('keydown', unlock); document.removeEventListener('click', playClick) }
  }, [activeGame?.id, soundSettings.effectsEnabled, soundSettings.musicEnabled])
  const updateSound = (next: SoundSettings) => { setSoundSettings(next); setSoundSettingsState(next) }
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
      const target = match && games.find(game => game.id === match[1])
      const selectedTool = tool && TOOLS.find(entry => entry.id === tool[1])
      if (target) void play(target, false)
      else if (selectedTool) openTool(selectedTool, false)
      else { sessionGenerationRef.current++; stopGameMusic(); setScreen(screenFromPath()); setActiveGame(null); setActiveTool(null); sessionRef.current = null }
    }
    window.addEventListener('popstate', pop); return () => window.removeEventListener('popstate', pop)
  }, [games])
  useEffect(() => {
    if (routeRestored.current || loading || !games.length) return
    routeRestored.current = true
    const match = window.location.pathname.match(/^\/games\/([^/]+)$/); const tool = window.location.pathname.match(/^\/tools\/([^/]+)$/)
    const target = match && games.find(game=>game.id===match[1])
    const selectedTool = tool && TOOLS.find(entry=>entry.id===tool[1])
    if (target) void play(target, false)
    else if (selectedTool) openTool(selectedTool, false)
  }, [games, loading])

  const navigate = (next: Screen, game?: Game | null) => {
    const path = next === 'home' ? '/' : next === 'games' ? '/games' : next === 'tools' ? '/tools' : next === 'dashboard' ? '/profile' : next === 'play' && game ? `/games/${game.id}` : `/${next}`
    sessionGenerationRef.current++
    if (next !== 'play') stopGameMusic()
    if (window.location.pathname !== path) window.history.pushState({}, '', path)
    setScreen(next); setActiveGame(next === 'play' ? game || null : null); setActiveTool(null); sessionRef.current = null; setNotice(''); setResultDetails(null)
  }
  const openTool = (tool: ArcadeTool, pushRoute = true) => {
    sessionGenerationRef.current++; sessionRef.current = null; setActiveGame(null); setActiveTool(tool); setScreen('play'); setNotice(''); setResultDetails(null); stopGameMusic()
    if (pushRoute && window.location.pathname !== `/tools/${tool.id}`) window.history.pushState({}, '', `/tools/${tool.id}`)
  }
  const saveScore = useCallback(async (result: GameResult) => {
    if (!activeGame || savingRef.current) return
    const outcome = result.outcome || 'complete'
    const previousBest = profile?.games_played.find(stat => stat.game_id === activeGame.id)?.best_score || 0
    setLastOutcome(outcome)
    if (soundSettings.effectsEnabled) playOutcomeTune(outcome)
    stopGameMusic()
    if (outcome === 'win') setCelebration(true)
    setResultDetails({ ...result, outcome, gameId: activeGame.id, gameName: activeGame.name, previousBest, saved: false })
    const session = sessionRef.current
    if (!session) { setNotice('Offline round complete. Your score and rewards were not saved. Reconnect to continue your arcade progress.'); return }
    const sessionGeneration = sessionGenerationRef.current
    const finishedGame = activeGame
    savingRef.current = true; setSaving(true); setNotice('')
    try {
      const receipt = await postScore({ player_name: session.player, game_id: finishedGame.id, score: Math.max(0, Math.min(100000, Math.round(result.score))), session_id: session.id })
      if (sessionRef.current?.id === session.id) sessionRef.current = null
      const rewards = (receipt as Score & { rewards?: { xp: number; coins: number; achievements: { name: string }[]; challenges: { name: string }[] } }).rewards
      if(sessionGenerationRef.current===sessionGeneration)setResultDetails(current => current ? { ...current, saved: true, rewards } : current)
      const bonus = rewards ? ` · +${rewards.xp} XP · +${rewards.coins} PopCoins` : ''
      const unlock = rewards?.achievements?.[0]?.name ? ` · Achievement: ${rewards.achievements[0].name}` : ''
      if (sessionGenerationRef.current === sessionGeneration) setNotice(`${result.message} Saved${bonus}${unlock}.`)
      const [nextScores] = await Promise.all([getScores(leaderboardGame), refreshProfile()]); setScores(nextScores)
      if (sessionGenerationRef.current === sessionGeneration && screen === 'play' && activeGame?.id === finishedGame.id) {
        try { const nextSession = await startSession({ player_name: session.player, game_id: finishedGame.id, guest_id: guestId }); if(sessionGenerationRef.current===sessionGeneration)sessionRef.current = { id: nextSession.session_id, player: session.player } }
        catch { if(sessionGenerationRef.current===sessionGeneration)setNotice(`${result.message} Saved. Reopen the game to start another round.`) }
      }
    } catch (error) { if(sessionGenerationRef.current===sessionGeneration){setResultDetails(current => current ? { ...current, saved: false } : current);setNotice(`${result.message} ${error instanceof Error ? error.message : 'Score could not be saved.'}`)} }
    finally { savingRef.current = false; setSaving(false) }
  }, [activeGame, guestId, leaderboardGame, refreshProfile, screen, soundSettings.effectsEnabled])

  const play = async (game: Game, pushRoute = true) => {
    const sessionGeneration = ++sessionGenerationRef.current
    setResultDetails(null)
    setActiveTool(null)
    const player = name.trim() || 'Player'
    setNotice('Starting your play session…')
    try {
      const session = await startSession({ player_name: player, game_id: game.id, guest_id: guestId })
      if (sessionGenerationRef.current !== sessionGeneration) return false
      localStorage.setItem(GUEST_KEY, session.guest_id)
      if (soundSettings.effectsEnabled) playGameTune(game.id)
      startGameMusic(game.id)
      sessionRef.current = { id: session.session_id, player }; setActiveGame(game); setScreen('play'); setNotice('')
      if (pushRoute && window.location.pathname !== `/games/${game.id}`) window.history.pushState({}, '', `/games/${game.id}`)
      return true
    } catch {
      if(sessionGenerationRef.current!==sessionGeneration)return false
      sessionRef.current=null;setActiveGame(game);setScreen('play');setNotice('Offline play mode · your score and rewards will not be saved.');if(soundSettings.effectsEnabled)playGameTune(game.id);startGameMusic(game.id)
      if (pushRoute && window.location.pathname !== `/games/${game.id}`) window.history.pushState({}, '', `/games/${game.id}`)
      return true
    }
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
  const filteredGames = games.filter(game => (filter === 'All games' || game.category === filter) && (selectedWorld === 'all' || !!WORLDS.find(world => world.id === selectedWorld)?.gameIds.includes(game.id)) && game.name.toLowerCase().includes(search.toLowerCase()) && (!favoritesOnly || profile?.favorite_ids.includes(game.id)))
  const exploreWorld = (worldId: string) => { setSelectedWorld(worldId); setFilter('All games'); setSearch(''); setFavoritesOnly(false); navigate('games'); window.setTimeout(() => document.getElementById('game-library')?.scrollIntoView({ behavior: 'smooth' }), 80) }

  return <div className="app-shell v2-shell">
    <AmbientBackdrop />
    <ConfettiBurst active={celebration} />
    <header className="topbar v2-topbar">
      <button className="brand" onClick={() => navigate('home')} aria-label="Pixel Pop Arcade home"><span className="brand-mark"><Gamepad2 size={22}/></span><span>pixel<span className="brand-accent">pop</span><small>ARCADE UNIVERSE</small></span></button>
      <nav className="main-nav v2-nav" aria-label="Main navigation">
        <button className={screen==='home'?'nav-link active':'nav-link'} onClick={()=>navigate('home')}>Home</button>
        <button className={screen==='games'||(screen==='play'&&!!activeGame)?'nav-link active':'nav-link'} onClick={()=>{setSelectedWorld('all');navigate('games')}}>Explore</button>
        <button className={screen==='tools'||(screen==='play'&&!!activeTool)?'nav-link active':'nav-link'} onClick={()=>navigate('tools')}>Toolbox</button>
        <button className={screen==='friends'?'nav-link active':'nav-link'} onClick={()=>navigate('friends')}>Friends</button>
        <button className={screen==='challenges'?'nav-link active':'nav-link'} onClick={()=>navigate('challenges')}>Quests</button>
        <button className={screen==='achievements'?'nav-link active':'nav-link'} onClick={()=>navigate('achievements')}>Awards</button>
        <button className={screen==='leaderboard'?'nav-link active':'nav-link'} onClick={()=>navigate('leaderboard')}>Rankings</button>
        <button className={screen==='shop'?'nav-link active':'nav-link'} onClick={()=>navigate('shop')}>Pop Shop</button>
      </nav>
      <AccountMenu guestId={guestId} onLinked={id => { localStorage.setItem(GUEST_KEY, id); setGuestId(id) }}/>
      <button className="theme-toggle" onClick={()=>navigate('settings')} aria-label="Open settings"><SettingsIcon size={16}/></button>
      <button className="theme-toggle" onClick={()=>setTheme(theme==='dark'?'light':'dark')} aria-label={`Switch to ${theme==='dark'?'light':'dark'} theme`}>{theme==='dark'?<Sun size={17}/>:<Moon size={17}/>}</button>
      <button className="theme-toggle" onClick={()=>updateSound({...soundSettings,effectsEnabled:!soundOn,musicEnabled:!soundOn})} aria-label={soundOn?'Mute arcade audio':'Enable arcade audio'}>{soundOn?<Volume2 size={16}/>:<VolumeX size={16}/>}</button>
      <div className="profile-area">{editingName?<form className="name-form" onSubmit={event=>{event.preventDefault();void saveName()}}><UserRound size={16}/><input aria-label="Choose a player name" placeholder="Your nickname" maxLength={20} value={nameDraft} onChange={event=>setNameDraft(event.target.value)}/><button aria-label="Save nickname" type="submit"><Check size={16}/></button></form>:<button className="profile-pill" onClick={()=>navigate('dashboard')}><span className={`avatar ${profile?.equipped_cosmetic_id?.startsWith('frame-')?'avatar-framed':''}`}>{avatarGlyph(name,profile?.equipped_cosmetic_id)}</span><span className="profile-name"><span>{name||'Player'}</span>{(profile?.equipped_cosmetic_id==='title-stargazer'||profile?.equipped_cosmetic_id==='title-world-walker')&&<small>{profile?.equipped_cosmetic_id==='title-world-walker'?'WORLD WALKER':'STARGAZER'}</small>}</span><ChevronDown size={14}/></button>}</div>
    </header>
    <main>
      {screen==='home'&&loading?<section className="home-hub"><div className="loading-state"><LoaderCircle className="spin"/> Opening your universe…</div></section>:screen==='home'&&<HomeHub name={name} games={games} profile={profile} onPlay={game=>void play(game)} onExplore={()=>{setSelectedWorld('all');navigate('games')}} onWorld={exploreWorld}/>}
      {screen==='friends'&&<SocialHub/>}
      {screen==='tools'&&<Toolbox onOpen={tool=>openTool(tool)}/>}
      {screen==='games'&&<>
        <section className="hero v2-hero"><div className="hero-copy"><div className="eyebrow"><span className="status-dot"/> YOUR ARCADE UNIVERSE</div><h1>Ready,<br/><span>Player One?</span></h1><p>40 games across six worlds, tiny quests, and one more round waiting for you.</p><button className="primary-button" onClick={()=>document.getElementById('game-library')?.scrollIntoView({behavior:'smooth'})}>Play now <ArrowRight size={17}/></button><div className="hero-footnote"><span className="hero-level">LV {profile?.level||1}</span><span>{profile?.xp||0} XP · {profile?.coins||0} PopCoins</span></div></div><div className="hero-art v2-art" aria-hidden="true"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-spark spark-one">✦</div><div className="art-spark spark-two">✳</div><div className="art-spark spark-three">✦</div><div className="art-card card-back"><span>2048</span><small>MERGE</small></div><div className="art-card card-front"><span>🐍</span><small>YOUR<br/>NEXT RUN</small></div><div className="art-sticker">40<br/>GAMES</div><div className="art-score">+<b>20</b><small>XP / ROUND</small></div></div><div className="hero-tag">PICK<br/>YOUR PLAY</div></section>
        <section className="progress-strip"><div className="progress-stat"><span className="stat-icon lilac"><Crown size={17}/></span><span><b>Level {profile?.level||1}</b><small>{profile?.xp_into_level||0}/{profile?.xp_to_next_level||100} XP TO NEXT</small></span></div><div className="xp-track"><span style={{width:`${profile?.xp_into_level||0}%`}}/></div><button className="progress-stat clickable" onClick={()=>navigate('dashboard')}><span className="stat-icon coral"><Trophy size={17}/></span><span><b>{profile?.achievements.length||0}/100</b><small>ACHIEVEMENTS</small></span></button><button className="progress-stat clickable" onClick={()=>navigate('challenges')}><span className="stat-icon mint"><Flame size={17}/></span><span><b>{challenges?.daily.progress||0}/3</b><small>DAILY QUEST</small></span></button><button className="coins-pill" onClick={()=>navigate('shop')}><Coins size={17}/>{profile?.coins||0}<small>POP COINS</small></button></section>
        <section className="library-section v2-library" id="game-library"><div className="section-heading"><div><div className="eyebrow muted">FIND YOUR NEXT OBSESSION</div><h2>{selectedWorld==='all'?'Choose your game':WORLDS.find(world=>world.id===selectedWorld)?.name}<span className="heading-period">.</span></h2><p className="page-subtitle">New games, old favorites, and a bonus toolbox.</p></div><div className="library-controls"><label className="search-box"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={`Search ${games.length} games`} aria-label="Search games"/></label><label className="filter-select"><span className="sr-only">Filter games by category</span><select value={filter} onChange={event=>setFilter(event.target.value)}>{categories.map(category=><option key={category}>{category}</option>)}</select><ChevronDown size={15}/></label></div></div>
          <div className="library-tools"><button className={`soft-button ${favoritesOnly?'selected-mode':''}`} onClick={()=>setFavoritesOnly(value=>!value)}><Heart size={15}/>{favoritesOnly?'Showing favorites':'Favorites'}</button><span>{filteredGames.length} games</span></div>
          {apiError&&<div className="error-banner"><CircleHelp size={17}/><span>Can’t connect to the game server. <small>{apiError}</small></span><button onClick={()=>void refresh()}>Retry</button></div>}
          {loading?<div className="loading-state"><LoaderCircle className="spin"/> Loading the games…</div>:filteredGames.length?<><div className="game-grid">{filteredGames.map((game,index)=><GameCard key={game.id} game={game} index={index} favorite={!!profile?.favorite_ids.includes(game.id)} onFavorite={()=>void toggleFavorite(game.id)} onPlay={()=>void play(game)}/>)}</div><div className="toolbox-callout"><div><span className="eyebrow muted">BONUS TOOLS · OUTSIDE THE LEADERBOARD</span><h3>Little helpers, big possibilities.</h3><p>Nine browser-based tools for making, deciding, focusing, and exploring.</p></div><button className="primary-button" onClick={()=>navigate('tools')}>Open the toolbox <ArrowRight size={16}/></button></div></>:<div className="empty-state"><h3>No games found.</h3><p>Try another search or clear a filter.</p><button className="soft-button" onClick={()=>{setSearch('');setFilter('All games');setFavoritesOnly(false);setSelectedWorld('all')}}>Clear filters</button></div>}
        </section>
      </>}
      {screen==='leaderboard'&&<section className="content-page"><div className="back-row"><button className="text-button" onClick={()=>navigate('games')}><ArrowLeft size={16}/> Back to games</button></div><div className="page-title-row"><div><div className="eyebrow muted">SKILL, GAME BY GAME</div><h1 className="page-title">High scores<span className="heading-period">.</span></h1><p className="page-subtitle">Rankings stay within one game so different scoring systems are never compared.</p></div><div className="trophy-illustration"><Trophy size={38}/><span>TOP<br/>PLAYERS</span></div></div><div className="leaderboard-controls"><label className="filter-select leaderboard-filter"><span>Game</span><select value={leaderboardGame} onChange={e=>setLeaderboardGame(e.target.value)}>{games.map(game=><option key={game.id} value={game.id}>{game.name}</option>)}</select><ChevronDown size={15}/></label><label className="filter-select leaderboard-filter"><span>Season</span><select value={leaderboardSeason} onChange={e=>setLeaderboardSeason(e.target.value as typeof leaderboardSeason)}><option value="current">This month</option><option value="all-time">All time</option></select><ChevronDown size={15}/></label></div><div className="leaderboard-card"><div className="table-head"><span>RANK / PLAYER</span><span>GAME</span><span>SCORE</span></div>{scores.length?scores.map((entry,index)=><div className="leader-row" key={`${entry.game_id}-${entry.created_at}-${index}`}><div className="player-cell"><span className={`rank rank-${index+1}`}>{index===0?<Crown size={15}/>:String(index+1).padStart(2,'0')}</span><span className={`leader-avatar hue-${index%5}`}>{entry.player_name.slice(0,1).toUpperCase()}</span><b>{entry.player_name}</b></div><span className="game-label">{games.find(game=>game.id===entry.game_id)?.name||entry.game_id}</span><strong className="score-label">{entry.score.toLocaleString()}<small> PTS</small></strong></div>):<div className="empty-state"><div className="empty-icon"><Trophy/></div><h3>It’s a clean slate.</h3><p>Play {games.find(game=>game.id===leaderboardGame)?.name||'a game'} and set a score.</p><button className="primary-button" onClick={()=>navigate('games')}>Pick a game <ArrowRight size={16}/></button></div>}</div></section>}
      {screen==='play'&&activeTool&&<ToolStudio toolId={activeTool.id} onBack={()=>navigate('tools')}/>}
      {screen==='play'&&activeGame&&<section className="content-page play-page"><div className="back-row"><button className="text-button" onClick={()=>navigate('games')}><ArrowLeft size={16}/> All games</button><span className={`category-tag ${activeGame.color}`}>{activeGame.category}</span></div><div className="play-title"><div><div className="eyebrow muted">ARCADE / {activeGame.category.toUpperCase()}</div><h1 className="page-title">{activeGame.name}<span className="heading-period">.</span></h1><p className="page-subtitle">{activeGame.description}</p></div><div className="play-meta"><span><UserRound size={14}/>{activeGame.players}</span><span><Clock3 size={14}/>{activeGame.duration}</span></div></div><GameRoom game={activeGame} onFinish={saveScore} onRestart={()=>play(activeGame,false)}/>{notice&&<div className={`result-banner outcome-${lastOutcome}`} role="status"><span><Sparkles size={17}/>{notice}</span>{saving&&<LoaderCircle size={16} className="spin"/>}</div>}<div className="play-tip"><CircleHelp size={15}/><span>Guest progress is saved to this browser profile. XP and PopCoins are earned by the arcade server.</span></div></section>}
      {screen==='dashboard'&&<Dashboard profile={profile} games={games} achievements={achievements} onBrowse={()=>navigate('games')} onAchievements={()=>navigate('achievements')}/>}
      {screen==='challenges'&&<Challenges challenges={challenges} profile={profile} onBrowse={()=>navigate('games')}/>}
      {screen==='achievements'&&<Achievements achievements={achievements} profile={profile}/>}
      {screen==='shop'&&<Shop items={shopItems} profile={profile} onBuy={buyCosmetic} onEquip={equip}/>}
      {screen==='settings'&&<SettingsPage theme={theme} motionLevel={motionLevel} soundSettings={soundSettings} onTheme={setTheme} onMotion={setMotionLevel} onSound={patch=>updateSound({...soundSettings,...patch})} onBrowse={()=>navigate('games')}/>}
    </main>
    <footer className="footer"><span>PIXEL POP ARCADE <b>·</b> PLAY A LITTLE, LEVEL UP</span><span>© 2026 <button onClick={()=>navigate('games')}>BACK TO THE FUN ↑</button></span></footer>
    {resultDetails&&activeGame&&<GameResultDialog result={resultDetails} saving={saving} onClose={()=>setResultDetails(null)} onRetry={()=>{setResultDetails(null);void play(activeGame,false)}} onBrowse={()=>navigate('games')}/>}
    <PoppyCompanion screen={screen} activeGame={activeGame} profile={profile} outcome={lastOutcome} notice={notice}/>
  </div>
}

function Dashboard({profile,games,achievements,onBrowse,onAchievements}:{profile:PlayerProfile|null;games:Game[];achievements:Achievement[];onBrowse:()=>void;onAchievements:()=>void}) {
  if(!profile)return <section className="content-page"><div className="empty-state"><div className="eyebrow muted">PLAYER DASHBOARD</div><h1>Start your player story.</h1><p>Play a round to create your local guest profile and begin tracking progress.</p><button className="primary-button" onClick={onBrowse}>Explore games <ArrowRight size={16}/></button></div></section>
  const unlocked=new Set(profile.achievements.map(a=>a.achievement_id));const gameMap=new Map(games.map(g=>[g.id,g]))
  const totalScore=profile.games_played.reduce((sum,g)=>sum+g.total_score,0);const average=profile.total_plays?Math.round(totalScore/profile.total_plays):0
  const categories=[...new Set(profile.games_played.map(g=>gameMap.get(g.game_id)?.category).filter(Boolean))]
  const activity=new Map(profile.activity_days.map(day=>[day.day,day.plays]));const calendar=Array.from({length:28},(_,i)=>{const date=new Date();date.setUTCDate(date.getUTCDate()-(27-i));const key=date.toISOString().slice(0,10);return{key,count:activity.get(key)||0}})
  return <section className="content-page v2-page"><div className="eyebrow muted">YOUR ARCADE STORY</div><div className="dashboard-heading"><div className="avatar dashboard-avatar">{avatarGlyph(profile.player_name,profile.equipped_cosmetic_id)}</div><div><h1 className="page-title">{profile.player_name}<span className="heading-period">.</span></h1><p className="page-subtitle">Level {profile.level} · Pixel Explorer · Guest profile on this browser</p></div><div className="coins-pill"><Coins size={17}/>{profile.coins}<small>POP COINS</small></div></div><div className="metric-grid"><Metric icon={<Gamepad2/>} label="Games played" value={profile.total_plays}/><Metric icon={<Star/>} label="Unique games" value={`${profile.unique_games}/40`}/><Metric icon={<Zap/>} label="XP earned" value={profile.xp}/><Metric icon={<Coins/>} label="Coins earned" value={profile.coins_earned}/></div><div className="analytics-row"><section className="surface-card"><div className="surface-heading"><div><span className="eyebrow muted">LAST 28 DAYS</span><h2>Arcade activity</h2></div><CalendarDays/></div><div className="activity-calendar" aria-label="Daily completed rounds for the last 28 days">{calendar.map(day=><span key={day.key} title={`${day.key}: ${day.count} rounds`} className={`activity-cell activity-${Math.min(day.count,4)}`}/>)}</div><p className="muted-copy">Each tile represents completed sessions on that day.</p></section><section className="surface-card"><div className="surface-heading"><div><span className="eyebrow muted">NORMALIZED PERFORMANCE</span><h2>By category</h2></div><BarChart3/></div>{profile.category_performance.length?profile.category_performance.map(row=><div className="performance-row" key={row.category}><span>{row.category}</span><div className="performance-track"><i style={{width:`${row.value}%`}}/></div><b>{row.value}%</b></div>):<p className="muted-copy">Play a few categories to compare your normalized best scores.</p>}<p className="muted-copy">Average score divided by that game’s score cap. This is a personal progress indicator, not a cross-game ranking.</p></section></div><section className="surface-card skill-ratings"><div className="surface-heading"><div><span className="eyebrow muted">PLAYER INTELLIGENCE REPORT</span><h2>Game skill ratings</h2></div><Sparkles/></div>{profile.skill_ratings.length?profile.skill_ratings.slice().sort((a,b)=>b.rating-a.rating).map(item=><div className="performance-row" key={item.category}><span>{item.category}</span><div className="performance-track"><i style={{width:`${Math.max(0,Math.min(100,(item.rating-600)/12))}%`}}/></div><b>{item.rating}</b></div>):<p className="muted-copy">Complete a few rounds to build your first game skill ratings.</p>}<p className="muted-copy">Ratings use your game scores normalized to their score caps. They describe arcade progress, not intelligence or a validated assessment.</p></section><div className="dashboard-columns"><section className="surface-card"><div className="surface-heading"><div><span className="eyebrow muted">PERSONAL BESTS</span><h2>Your arcade records</h2></div><BarChart3/></div>{profile.games_played.length?profile.games_played.slice().sort((a,b)=>b.best_score-a.best_score).slice(0,8).map(stat=><div className="history-row" key={stat.game_id}><span>{gameMap.get(stat.game_id)?.name||stat.game_id}</span><b>{stat.best_score.toLocaleString()} pts</b><small>{stat.plays} plays</small></div>):<p className="muted-copy">Your best scores will show here.</p>}</section><section className="surface-card"><div className="surface-heading"><div><span className="eyebrow muted">PLAY HISTORY</span><h2>Recent rounds</h2></div><Clock3/></div>{profile.recent_games.length?profile.recent_games.map((round,i)=><div className="history-row" key={`${round.created_at}-${i}`}><span>{gameMap.get(round.game_id)?.name||round.game_id}</span><b>{round.score.toLocaleString()} pts</b><small>{new Date(round.created_at).toLocaleDateString()}</small></div>):<p className="muted-copy">Recent sessions appear after your first finished game.</p>}</section></div><div className="surface-card"><div className="surface-heading"><div><span className="eyebrow muted">COLLECTION</span><h2>Achievements · {unlocked.size}/{achievements.length}</h2></div><button className="text-button" onClick={onAchievements}>See all <ArrowRight size={14}/></button></div><div className="achievement-row">{achievements.slice(0,6).map(a=><AchievementTile key={a.id} achievement={a} unlocked={unlocked.has(a.id)}/>)}</div><p className="muted-copy">Across {categories.length} game categories · Average score {average.toLocaleString()} per round. No cross-game ranking is calculated.</p></div></section>
}
function Metric({icon,label,value}:{icon:ReactNode;label:string;value:string|number}){return <div className="metric-card"><span>{icon}</span><small>{label}</small><b>{value}</b></div>}
function Challenges({challenges,profile,onBrowse}:{challenges:Record<'daily'|'weekly',Challenge>|null;profile:PlayerProfile|null;onBrowse:()=>void}){return <section className="content-page v2-page"><div className="eyebrow muted">A LITTLE REASON TO RETURN</div><h1 className="page-title">Today's quests<span className="heading-period">.</span></h1><p className="page-subtitle">Finish games to earn server-awarded XP and PopCoins.</p>{!profile?<div className="empty-state"><p>Play once to open your first guest profile and quest progress.</p><button className="primary-button" onClick={onBrowse}>Find a game <ArrowRight size={16}/></button></div>:<div className="quest-grid">{(['daily','weekly'] as const).map(type=>{const quest=challenges?.[type];if(!quest)return null;return <article className="quest-card" key={type}><div className="quest-icon">{type==='daily'?<Sun/>:<CalendarDays/>}</div><span className="eyebrow muted">{type.toUpperCase()} QUEST</span><h2>{quest.name}</h2><p>{quest.description}</p><div className="quest-progress"><span style={{width:`${Math.min(100,quest.progress/quest.target*100)}%`}}/></div><div className="quest-bottom"><b>{quest.progress}/{quest.target}</b><span>+{quest.reward_xp} XP · +{quest.reward_coins} coins</span></div><small>{quest.completed?'Completed — reward collected':`Resets ${new Date(`${quest.period_ends}T00:00:00`).toLocaleDateString()}`}</small></article>})}</div>}</section>}
function Achievements({achievements,profile}:{achievements:Achievement[];profile:PlayerProfile|null}){const unlocked=new Set(profile?.achievements.map(a=>a.achievement_id)||[]);return <section className="content-page v2-page"><div className="eyebrow muted">COLLECT YOUR MOMENTS</div><h1 className="page-title">Achievements<span className="heading-period">.</span></h1><p className="page-subtitle">{unlocked.size} of {achievements.length} unlocked · Each one is earned by your play history.</p><div className="achievement-grid">{achievements.map(a=><div className="achievement-share-card" key={a.id}><AchievementTile achievement={a} unlocked={unlocked.has(a.id)}/>{unlocked.has(a.id)&&<button className="text-button" onClick={()=>void shareAchievement(a)}>Share achievement</button>}</div>)}</div></section>}
async function shareAchievement(achievement:Achievement){const text=`I unlocked ${achievement.name} in Pixel Pop Arcade! ${achievement.description}`;if(navigator.share)await navigator.share({title:'Pixel Pop Arcade achievement',text,url:window.location.origin});else await navigator.clipboard?.writeText(`${text} ${window.location.origin}`)}
function avatarGlyph(name:string,cosmetic:string|null|undefined){if(cosmetic==='mascot-poppy')return '🐾';if(cosmetic==='mascot-orbit')return '🪐';if(cosmetic==='accessory-starry-crown')return '👑';if(cosmetic==='accessory-rainbow-trail')return '🌈';return name.slice(0,1).toUpperCase()||'P'}
function AchievementTile({achievement,unlocked}:{achievement:Achievement;unlocked:boolean}){return <article className={`achievement-tile ${unlocked?'unlocked':''}`}><span className="achievement-icon"><Award size={19}/></span><div><b>{achievement.name}</b><p>{achievement.description}</p></div><span className="achievement-state">{unlocked?'✓':'LOCKED'}</span></article>}
function Shop({items,profile,onBuy,onEquip}:{items:Cosmetic[];profile:PlayerProfile|null;onBuy:(id:string)=>void;onEquip:(id:string)=>void}){return <section className="content-page v2-page"><div className="eyebrow muted">EARNED IN THE ARCADE · NEVER FOR SALE</div><h1 className="page-title">The Pop Shop<span className="heading-period">.</span></h1><p className="page-subtitle">Trade game-earned PopCoins for a little personality. No real-money purchases.</p><div className="shop-balance"><Coins/>{profile?.coins||0}<span>PopCoins available</span></div><div className="shop-grid">{items.map(item=>{const owned=profile?.inventory_ids.includes(item.id)||false;const equipped=profile?.equipped_cosmetic_id===item.id;return <article className="shop-item" key={item.id}><div className="cosmetic-preview" style={{'--cosmetic-color':item.color} as React.CSSProperties}><span>{item.type==='Theme'?'✦':item.type==='Avatar frame'?'◉':'✧'}</span></div><small>{item.type}</small><h3>{item.name}</h3>{owned?<button className="soft-button" disabled={equipped} onClick={()=>onEquip(item.id)}>{equipped?'Equipped':'Equip'}</button>:<button className="soft-button" disabled={!profile||profile.coins<item.price} onClick={()=>onBuy(item.id)}><Coins size={14}/>{item.price} coins</button>}</article>})}</div></section>}

function SettingsPage({theme,motionLevel,soundSettings,onTheme,onMotion,onSound,onBrowse}:{theme:'dark'|'light';motionLevel:'full'|'calm';soundSettings:SoundSettings;onTheme:(value:'dark'|'light')=>void;onMotion:(value:'full'|'calm')=>void;onSound:(patch:Partial<SoundSettings>)=>void;onBrowse:()=>void}){
  const volumeControl=(label:keyof Pick<SoundSettings,'master'|'music'|'effects'>,title:string)=> <label className="audio-volume-row"><span>{title}<b>{Math.round(soundSettings[label]*100)}%</b></span><input aria-label={title} type="range" min="0" max="1" step="0.01" value={soundSettings[label]} onChange={event=>onSound({[label]:Number(event.target.value)})}/></label>
  return <section className="content-page v2-page"><div className="eyebrow muted">MAKE THE ARCADE YOURS</div><h1 className="page-title">Settings<span className="heading-period">.</span></h1><p className="page-subtitle">Appearance and audio preferences are stored here. Motion follows your device accessibility setting.</p><div className="settings-list"><div className="settings-row"><div><b>Color theme</b><p>Choose the look that feels easiest on your eyes.</p></div><div className="segmented-control"><button className={theme==='dark'?'selected-mode':''} onClick={()=>onTheme('dark')}><Moon size={15}/> Dark</button><button className={theme==='light'?'selected-mode':''} onClick={()=>onTheme('light')}><Sun size={15}/> Light</button></div></div><div className="settings-row audio-settings-row"><div><b>Arcade Audio Studio</b><p>Game music loops while a round is open. Effects cover button sounds and game results. Audio begins after your first interaction.</p><div className="audio-volume-controls">{volumeControl('master','Master volume')}{volumeControl('music','Music volume')}{volumeControl('effects','Effects volume')}</div></div><div className="audio-switches"><button className={`soft-button ${soundSettings.musicEnabled?'selected-mode':''}`} aria-pressed={soundSettings.musicEnabled} onClick={()=>onSound({musicEnabled:!soundSettings.musicEnabled})}>{soundSettings.musicEnabled?'Music on':'Music off'}</button><button className={`soft-button ${soundSettings.effectsEnabled?'selected-mode':''}`} aria-pressed={soundSettings.effectsEnabled} onClick={()=>onSound({effectsEnabled:!soundSettings.effectsEnabled})}>{soundSettings.effectsEnabled?<><Volume2 size={15}/> Effects on</>:<><VolumeX size={15}/> Effects off</>}</button></div></div><div className="settings-row"><div><b>Guest profile</b><p>Progress belongs to a random guest ID saved in local browser storage. Clearing site data can make this profile inaccessible. Account sign-in is not configured yet.</p></div><span className="guest-badge">GUEST</span></div><div className="settings-row"><div><b>Animation intensity</b><p>Choose a calmer arcade or keep the full motion effects. Your device’s reduced-motion setting always takes priority.</p></div><div className="segmented-control"><button className={motionLevel==='full'?'selected-mode':''} aria-pressed={motionLevel==='full'} onClick={()=>onMotion('full')}>Full</button><button className={motionLevel==='calm'?'selected-mode':''} aria-pressed={motionLevel==='calm'} onClick={()=>onMotion('calm')}>Calm</button></div></div></div><button className="primary-button" onClick={onBrowse}>Back to the arcade <ArrowRight size={16}/></button></section>
}

function GameResultDialog({result,saving,onClose,onRetry,onBrowse}:{result:ResultDetails;saving:boolean;onClose:()=>void;onRetry:()=>void;onBrowse:()=>void}){
  const dialogRef=useRef<HTMLElement|null>(null)
  useEffect(()=>{const previous=document.activeElement instanceof HTMLElement?document.activeElement:null;dialogRef.current?.querySelector<HTMLElement>('.result-dialog-close')?.focus();return()=>previous?.focus()},[])
  const isBest=result.saved&&result.score>result.previousBest
  const improvement=result.previousBest>0?Math.round((result.score-result.previousBest)/result.previousBest*100):null
  const title=result.outcome==='win'?'YOU WIN!':result.outcome==='loss'?'SO CLOSE!':'ROUND COMPLETE'
  return <div className="result-dialog-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)onClose()}}><section ref={dialogRef} className={`result-dialog result-dialog-${result.outcome}`} role="dialog" aria-modal="true" aria-labelledby="result-dialog-title"><button className="result-dialog-close" onClick={onClose} aria-label="Close results">×</button><span className="result-dialog-sparkle" aria-hidden="true">{result.outcome==='win'?'✦  ✧  ★  ✦':'♡  ✧  ♡'}</span><div className="eyebrow muted">{result.gameName}</div><h2 id="result-dialog-title">{title}</h2>{isBest&&<div className="personal-best-badge"><Trophy size={15}/> New personal best{improvement!==null?` · +${improvement}%`:''}</div>}<p className="result-dialog-message">{result.message}</p><div className="result-score-card"><span>FINAL SCORE</span><strong>{result.score.toLocaleString()}</strong>{result.previousBest>0&&<small>Previous best: {result.previousBest.toLocaleString()}</small>}</div><div className="reward-strip"><div><Zap size={16}/><b>+{result.rewards?.xp||0}</b><span>XP</span></div><div><Coins size={16}/><b>+{result.rewards?.coins||0}</b><span>PopCoins</span></div></div>{result.rewards?.achievements.length? <div className="result-unlocks"><b><Sparkles size={15}/> Unlocked</b><span>{result.rewards.achievements.map(item=>item.name).join(' · ')}</span></div>:null}{result.rewards?.challenges.length?<div className="result-unlocks"><b>Quest progress</b><span>{result.rewards.challenges.map(item=>item.name).join(' · ')}</span></div>:null}{!result.saved&&<p className="result-save-note" role="status">{saving?'Saving your score and rewards…':'Your score could not be saved. You can still play another round.'}</p>}<div className="result-dialog-actions"><button className="primary-button" onClick={onRetry}><RefreshCw size={15}/> Play again</button><button className="soft-button" onClick={onBrowse}>Back to games</button></div></section></div>
}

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
