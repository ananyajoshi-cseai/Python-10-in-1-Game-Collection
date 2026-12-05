import { ArrowRight, Crown, Gamepad2, Sparkles, Trophy, Zap } from 'lucide-react'
import type { Game, PlayerProfile } from './api'
import { WORLDS } from './games/worlds'
import { recommendGames } from './games/recommendations'

type HomeHubProps = {
  name: string
  games: Game[]
  profile: PlayerProfile | null
  onPlay: (game: Game) => void
  onExplore: () => void
  onWorld: (worldId: string) => void
}

export default function HomeHub({ name, games, profile, onPlay, onExplore, onWorld }: HomeHubProps) {
  const statById = new Map((profile?.games_played || []).map(stat => [stat.game_id, stat]))
  const recent = profile?.recent_games?.[0]
  const continueGame = recent ? games.find(game => game.id === recent.game_id) : null
  const played = new Set(statById.keys())
  const suggestions = recommendGames(games, profile)
  const playedCount = profile?.games_played.reduce((sum, stat) => sum + stat.plays, 0) || 0

  return <div className="home-hub">
    <section className="hub-welcome">
      <div className="hub-welcome-copy">
        <div className="eyebrow"><span className="status-dot"/> YOUR PIXEL POP UNIVERSE</div>
        <h1>Ready for another<br/><span>adventure, {name || 'Player'}?</span></h1>
        <p>Explore new worlds, pick up where you left off, or find a game that fits your mood.</p>
        <div className="hub-actions">
          <button className="primary-button" onClick={() => suggestions[0] && onPlay(suggestions[0].game)}><Zap size={16}/> Quick play <ArrowRight size={16}/></button>
          <button className="soft-button" onClick={onExplore}><Gamepad2 size={16}/> Browse all {games.length} games</button>
        </div>
        <div className="hub-progress"><span><Crown size={15}/> LV {profile?.level || 1}</span><span>{profile?.xp || 0} XP</span><span><Trophy size={15}/> {profile?.achievements.length || 0} awards</span></div>
      </div>
      <div className="hub-welcome-art" aria-hidden="true"><span className="hub-orbit hub-orbit-one"/><span className="hub-orbit hub-orbit-two"/><span className="hub-mascot">👾</span><span className="hub-art-star star-a">✦</span><span className="hub-art-star star-b">✧</span><span className="hub-art-chip">+{profile?.coins || 0}<small>POP COINS</small></span></div>
    </section>

    {continueGame && <section className="hub-section">
      <div className="hub-section-heading"><div><div className="eyebrow muted">PICK UP WHERE YOU LEFT OFF</div><h2>Continue playing</h2></div><span className="hub-section-note">Best: {statById.get(continueGame.id)?.best_score?.toLocaleString() || 0}</span></div>
      <button className="hub-continue-card" onClick={() => onPlay(continueGame)}><span className={`hub-game-icon ${continueGame.color}`}>{iconFor(continueGame.icon)}</span><span><b>{continueGame.name}</b><small>{continueGame.description}</small></span><ArrowRight size={19}/></button>
    </section>}

    <section className="hub-section">
      <div className="hub-section-heading"><div><div className="eyebrow muted">SIX WORLDS TO EXPLORE</div><h2>Find your kind of fun</h2></div><span className="hub-section-note">{games.length} games across the arcade</span></div>
      <div className="world-grid">{WORLDS.map(world => {
        const count = world.gameIds.filter(id => games.some(game => game.id === id)).length
        return <button key={world.id} className={`world-card world-${world.accent}`} onClick={() => onWorld(world.id)}>
          <span className="world-icon">{world.icon}</span><span className="world-count">{count} {count === 1 ? 'game' : 'games'}</span><b>{world.name}</b><small>{world.tagline}</small><span className="world-enter">Enter world <ArrowRight size={14}/></span>
        </button>
      })}</div>
    </section>

    <section className="hub-passport">
      <div className="hub-section-heading"><div><div className="eyebrow muted">EXPLORE · MASTER · COLLECT</div><h2>Pixel Passport</h2></div><span className="hub-section-note">{WORLDS.filter(world => world.gameIds.some(id => played.has(id))).length}/{WORLDS.length} worlds explored</span></div>
      <div className="passport-track">{WORLDS.map(world => {
        const count = world.gameIds.filter(id => games.some(game => game.id === id)).length
        const visited = world.gameIds.filter(id => played.has(id) && games.some(game => game.id === id)).length
        const percent = count ? Math.round(visited / count * 100) : 0
        return <div className="passport-world" key={world.id} title={`${visited} of ${count} games played`}><span>{world.icon}</span><b>{world.name}</b><i><em style={{ width: `${percent}%` }}/></i><small>{visited}/{count} discovered</small></div>
      })}</div>
      <p className="passport-footnote">{playedCount ? 'Progress is based on finished rounds saved to this guest profile.' : 'Finish a round in any world to start your passport.'}</p>
    </section>

    <section className="hub-section hub-recommendations">
      <div className="hub-section-heading"><div><div className="eyebrow muted">A FEW IDEAS FOR YOUR NEXT ROUND</div><h2>Suggested for you <Sparkles size={20}/></h2></div><span className="hub-section-note">Uses favorites, play history, and category scores</span></div>
      <div className="hub-picks">{suggestions.map(({ game, reason }, index) => <button className="hub-pick" key={game.id} onClick={() => onPlay(game)}><span className={`hub-game-icon ${game.color}`}>{iconFor(game.icon)}</span><span className="hub-pick-copy"><b>{game.name}</b><small>{reason}</small></span><span className="hub-pick-rank">0{index + 1}</span></button>)}</div>
    </section>
  </div>
}

function iconFor(icon: string) {
  const icons: Record<string, string> = { 'gamepad-2': '🎮', 'grid-3x3': '🔲', brain: '🧠', zap: '⚡', 'mouse-pointer-2': '🎯' }
  return icons[icon] || '✨'
}
