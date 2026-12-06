import { ArrowRight, LockKeyhole } from 'lucide-react'
import { TOOLS, type ArcadeTool } from './catalog'

export function Toolbox({ onOpen }: { onOpen: (tool: ArcadeTool) => void }) {
  return <section className="content-page toolbox-page">
    <div className="toolbox-hero">
      <div className="toolbox-copy">
        <span className="eyebrow"><span className="status-dot"/> PIXEL POP TOOLBOX</span>
        <h1 className="page-title">Little helpers,<br/><span>big possibilities.</span></h1>
        <p>Spin, create, calculate, focus, and explore. Nine useful mini-tools, no scores and no pressure.</p>
        <div className="toolbox-promise"><LockKeyhole size={15}/> Private by design <i/> No leaderboard <i/> No account required</div>
      </div>
      <div className="toolbox-hero-art" aria-hidden="true"><span>✦</span><b>9</b><small>WAYS TO<br/>MAKE A LITTLE MAGIC</small><i>♡</i></div>
    </div>
    <div className="toolbox-heading"><div><span className="eyebrow muted">BONUS TOOLS · BROWSER-BASED</span><h2>Pick a little helper<span className="heading-period">.</span></h2></div><span>{TOOLS.length} tools · 0 leaderboard entries</span></div>
    <div className="tool-grid">{TOOLS.map(tool => <ToolCard key={tool.id} tool={tool} onOpen={() => onOpen(tool)}/>)}</div>
  </section>
}

export function ToolCard({ tool, onOpen }: { tool: ArcadeTool; onOpen: () => void }) {
  return <button className={`tool-card tool-${tool.color}`} onClick={onOpen} aria-label={`Open ${tool.name}`}>
    <div className="tool-card-top"><span className="tool-category">{tool.category}</span><span className="tool-open"><ArrowRight size={17}/></span></div>
    <ToolArtwork id={tool.id}/>
    <div className="tool-card-copy"><h3>{tool.name}</h3><p>{tool.description}</p></div>
    <div className="tool-card-bottom"><span>Browser-based</span><span>Open tool <ArrowRight size={14}/></span></div>
  </button>
}

function ToolArtwork({ id }: { id: string }) {
  return <svg className={`tool-artwork artwork-${id}`} viewBox="0 0 150 92" role="img" aria-label={`${TOOLS.find(tool => tool.id === id)?.name} illustration`}>
    <rect x="7" y="7" width="136" height="78" rx="18" className="tool-art-bg"/>
    {id === 'password-generator' && <><rect x="52" y="39" width="46" height="32" rx="8" className="art-main"/><path d="M61 40v-8a14 14 0 0 1 28 0v8" fill="none" className="art-stroke" strokeWidth="6"/><circle cx="75" cy="53" r="4" className="art-detail"/><path d="M75 57v6" className="art-stroke" strokeWidth="4"/></>}
    {id === 'spin-wheel' && <><circle cx="75" cy="46" r="31" className="art-wheel"/><path d="M75 46 75 15A31 31 0 0 1 102 31Z" fill="#ffe17c"/><path d="M75 46 102 31A31 31 0 0 1 96 68Z" fill="#70e0bd"/><path d="M75 46 96 68A31 31 0 0 1 61 75Z" fill="#ff8fb3"/><circle cx="75" cy="46" r="7" className="art-detail"/><path d="m112 16-9 13h11l-8 13" fill="none" className="art-stroke" strokeWidth="4" strokeLinecap="round"/></>}
    {id === 'color-palette' && <><path d="M75 18c-21 0-37 14-37 33 0 14 10 25 24 25h5c5 0 8-5 6-9-2-4 0-8 5-8h9c12 0 20-8 20-19 0-12-13-22-32-22Z" className="art-main"/><circle cx="56" cy="42" r="5" fill="#ffd76a"/><circle cx="70" cy="32" r="5" fill="#ff8fb3"/><circle cx="88" cy="34" r="5" fill="#82b9ff"/><circle cx="97" cy="47" r="5" fill="#b79aff"/></>}
    {id === 'focus-timer' && <><circle cx="75" cy="48" r="29" fill="none" className="art-stroke" strokeWidth="7"/><path d="M75 22v27l18 10" fill="none" className="art-stroke" strokeWidth="5" strokeLinecap="round"/><path d="M65 13h20" className="art-stroke" strokeWidth="5" strokeLinecap="round"/><path d="m105 24 7-7" className="art-stroke" strokeWidth="4" strokeLinecap="round"/></>}
    {id === 'random-picker' && <><path d="M50 24h50l-18 22v21l-14 8V46Z" className="art-main"/><circle cx="53" cy="67" r="7" fill="#ffd76a"/><circle cx="101" cy="27" r="7" fill="#ff8fb3"/><path d="m107 53 4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1Z" fill="#82b9ff"/></>}
    {id === 'pixel-art-studio' && <><rect x="47" y="18" width="56" height="56" rx="6" className="art-grid-bg"/>{[[0,0,'#ff8fb3'],[1,0,'#ff8fb3'],[2,0,'#ff8fb3'],[0,1,'#ff8fb3'],[1,1,'#ff8fb3'],[2,1,'#ff8fb3'],[1,2,'#ff8fb3'],[2,2,'#ff8fb3'],[3,2,'#ff8fb3'],[2,3,'#ff8fb3'],[3,3,'#ff8fb3'],[4,3,'#ff8fb3'],[3,4,'#ff8fb3'],[4,4,'#ff8fb3']].map(([x,y,color])=><rect key={`${x}-${y}`} x={54+Number(x)*9} y={25+Number(y)*9} width="8" height="8" rx="1" fill={String(color)}/>)}</>}
    {id === 'smart-calculator' && <><rect x="49" y="14" width="52" height="65" rx="9" className="art-main"/><rect x="56" y="22" width="38" height="13" rx="3" fill="#191627"/><path d="M59 45h6m8 0h6m8 0h6m-34 11h6m8 0h6m8 0h6m-34 11h6m8 0h6m8 0h6" className="art-stroke" strokeWidth="4" strokeLinecap="round"/></>}
    {id === 'qr-generator' && <><rect x="45" y="14" width="60" height="64" rx="8" className="art-main"/><path d="M55 24h17v17H55zm4 4v9h9v-9zM79 24h17v17H79zm4 4v9h9v-9zM55 52h17v17H55zm4 4v9h9v-9zM79 52h7v7h-7zm10 0h7v7h-7zm-10 10h7v7h-7zm10 0h7v7h-7z" fill="#211b35" fillRule="evenodd"/><path d="M52 49h47" stroke="#ffffff" strokeWidth="3" opacity=".3"/></>}
    {id === 'mini-music-studio' && <><path d="M56 61V29l39-9v32" fill="none" className="art-stroke" strokeWidth="6" strokeLinejoin="round"/><ellipse cx="48" cy="64" rx="11" ry="7" className="art-main" transform="rotate(-15 48 64)"/><ellipse cx="87" cy="56" rx="11" ry="7" className="art-main" transform="rotate(-15 87 56)"/><path d="M105 27v34m-5-24h12m-12 10h12" className="art-stroke" strokeWidth="4" strokeLinecap="round"/><circle cx="109" cy="64" r="5" fill="#ffe17c"/></>}
  </svg>
}

export { TOOLS }
