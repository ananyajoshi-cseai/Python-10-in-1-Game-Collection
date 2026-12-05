import { useEffect, useState } from 'react'
import { Sparkles, X } from 'lucide-react'
import type { Game, PlayerProfile } from './api'
import type { GameOutcome } from './audio'

type PoppyProps = {
  screen: string
  activeGame: Game | null
  profile: PlayerProfile | null
  outcome: GameOutcome
  notice: string
}

function messageFor({ screen, activeGame, profile, outcome, notice }: PoppyProps) {
  if (screen === 'play' && notice.includes('Saved')) return 'Your round is in the books. Ready for another?'
  if (screen === 'play' && outcome === 'win') return 'You did it! Lovely run. Want to chase a new best?'
  if (screen === 'play' && outcome === 'loss') return 'So close! Every round gets you closer. Try again?'
  if (screen === 'play' && activeGame) return `Need a hand? Open “How to play” for ${activeGame.name}.`
  if (screen === 'challenges') return 'A little quest is a lovely excuse for one more game.'
  if (screen === 'achievements') return 'Every badge tells a little story about how you play.'
  if (screen === 'dashboard') return `Welcome back${profile?.player_name ? `, ${profile.player_name}` : ''}! Your next record is waiting.`
  if (screen === 'shop') return 'Your PopCoins can unlock something cute in the shop.'
  return 'Hi, I’m Poppy! Pick a game and I’ll cheer you on.'
}

export default function PoppyCompanion(props: PoppyProps) {
  const [open, setOpen] = useState(() => localStorage.getItem('pixel-pop-poppy') !== 'dismissed')
  const message = messageFor(props)

  useEffect(() => {
    if (localStorage.getItem('pixel-pop-poppy') === 'dismissed') return
    setOpen(true)
    const timer = window.setTimeout(() => setOpen(false), 9000)
    return () => window.clearTimeout(timer)
  }, [props.screen, props.activeGame?.id, props.outcome, props.notice])

  const dismiss = () => {
    localStorage.setItem('pixel-pop-poppy', 'dismissed')
    setOpen(false)
  }

  return <aside className="poppy-companion" aria-label="Poppy arcade companion">
    {open && <div className="poppy-bubble" role="status"><div><b>Poppy</b><button onClick={dismiss} aria-label="Dismiss Poppy tips"><X size={14}/></button></div><p>{message}</p></div>}
    <button className="poppy-trigger" aria-label={open ? 'Hide Poppy message' : 'Ask Poppy for a tip'} aria-expanded={open} onClick={() => setOpen(value => !value)}>
      <span className="poppy-sprite" aria-hidden="true"><span className="poppy-eye eye-left"/><span className="poppy-eye eye-right"/><span className="poppy-cheek cheek-left"/><span className="poppy-cheek cheek-right"/><span className="poppy-mouth"/></span>
      <span className="poppy-spark"><Sparkles size={13}/></span>
    </button>
    <span className="sr-only">{message}</span>
  </aside>
}
