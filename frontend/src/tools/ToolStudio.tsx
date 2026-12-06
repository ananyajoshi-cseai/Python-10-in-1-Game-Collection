import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { ArrowLeft, Clipboard, Download, Eraser, Pause, Play, RefreshCw, RotateCcw, RotateCw, Sparkles, Volume2, VolumeX } from 'lucide-react'
import * as QRCode from 'qrcode'
import { toolForId } from './catalog'

type ToolProps = { toolId: string; onBack: () => void }

export default function ToolStudio({ toolId, onBack }: ToolProps) {
  const tool = toolForId(toolId)
  if (!tool) return <section className="content-page tool-studio"><button className="text-button" onClick={onBack}><ArrowLeft size={15}/> Toolbox</button><h1>Tool not found</h1><p>Choose another helper from the toolbox.</p></section>
  const Tool = ({
    'password-generator': PasswordTool,
    'spin-wheel': WheelTool,
    'color-palette': PaletteTool,
    'focus-timer': FocusTool,
    'random-picker': PickerTool,
    'pixel-art-studio': PixelTool,
    'smart-calculator': CalculatorTool,
    'qr-generator': QrTool,
    'mini-music-studio': MusicTool,
  } as Record<string, () => JSX.Element>)[tool.id]
  return <section className="content-page tool-studio" style={{ '--tool-accent': `var(--tool-${tool.color})` } as CSSProperties}>
    <div className="back-row"><button className="text-button" onClick={onBack}><ArrowLeft size={15}/> All tools</button><span className="tool-private"><Sparkles size={13}/> Browser-based · Private</span></div>
    <div className="tool-studio-heading"><div className="eyebrow muted">PIXEL POP TOOLBOX · {tool.category.toUpperCase()}</div><h1>{tool.icon} {tool.name}<span className="heading-period">.</span></h1><p>{tool.tagline}</p></div>
    <div className="tool-workspace">{Tool ? <Tool/> : <p>This tool is not available.</p>}</div>
    <p className="tool-privacy-note">🔒 This helper runs in your browser. It never creates a game session or submits scores.</p>
  </section>
}

function PasswordTool() {
  const [length, setLength] = useState(18)
  const [groups, setGroups] = useState({ upper: true, lower: true, numbers: true, symbols: true })
  const [password, setPassword] = useState('')
  const [copied, setCopied] = useState(false)
  const [message, setMessage] = useState('')
  const chars = `${groups.upper ? 'ABCDEFGHJKLMNPQRSTUVWXYZ' : ''}${groups.lower ? 'abcdefghijkmnopqrstuvwxyz' : ''}${groups.numbers ? '23456789' : ''}${groups.symbols ? '!@#$%&*?_-+=' : ''}`
  const strength = password.length === 0 ? 0 : Math.min(4, Math.floor(password.length / 8) + (Object.values(groups).filter(Boolean).length >= 3 ? 1 : 0))
  const generate = () => {
    if (!chars) { setMessage('Choose at least one character set.'); return }
    const random = new Uint32Array(length)
    crypto.getRandomValues(random)
    setPassword(Array.from(random, value => chars[value % chars.length]).join(''))
    setCopied(false); setMessage('Generated on this device. Nothing was sent or saved.')
  }
  const copy = async () => { try { await navigator.clipboard.writeText(password); setCopied(true); setMessage('Copied to clipboard.') } catch { setCopied(false); setMessage('Clipboard access is unavailable. Select and copy the password.') } }
  return <div className="tool-panel password-tool"><div className="tool-panel-intro"><span>🔐</span><div><b>Make a password that fits</b><small>Uses the browser’s cryptographic random generator.</small></div></div>
    <label className="tool-range-label">Length <b>{length} characters</b><input type="range" min="8" max="64" value={length} onChange={event => setLength(Number(event.target.value))}/></label>
    <div className="tool-options" aria-label="Password character sets">{([['upper','Uppercase'],['lower','Lowercase'],['numbers','Numbers'],['symbols','Symbols']] as const).map(([key,label]) => <label key={key}><input type="checkbox" checked={groups[key]} onChange={event => setGroups(value => ({ ...value, [key]: event.target.checked }))}/>{label}</label>)}</div>
    <div className="password-strength" aria-label={`Strength ${strength} of 4`}>{['Weak','Fair','Good','Strong'].map((label,index)=><span key={label} className={index < strength ? `strength-on strength-${strength}` : ''}/>) }<small>{password ? ['Very weak','Weak','Good','Strong','Excellent'][strength] : 'Strength appears here'}</small></div>
    {password && <div className="tool-password-output"><code>{password}</code><button className="soft-button" onClick={() => void copy()}><Clipboard size={14}/>{copied ? 'Copied' : 'Copy'}</button></div>}
    <button className="primary-button tool-action" onClick={generate}><RefreshCw size={15}/> Generate password</button><p className="tool-status" role="status">{message || 'The generated password is not stored by the arcade.'}</p>
  </div>
}

function WheelTool() {
  const [text, setText] = useState('Play a puzzle\nTake a break\nTry something new\nSpin again')
  const [angle, setAngle] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [result, setResult] = useState('')
  const options = text.split('\n').map(value => value.trim()).filter(Boolean).slice(0, 12)
  const colors = ['#ff86b6','#7edfc0','#ffd36d','#8bbcff','#b69aff','#ff9c7e','#69d2df','#d2a0ff','#9edc85','#ffa6a6','#f5b56a','#81b5e8']
  const spin = () => {
    if (options.length < 2 || spinning) return
    const chosen = Math.floor(Math.random() * options.length)
    const sector = 360 / options.length
    const normalized = ((angle % 360) + 360) % 360
    const target = 360 * 6 + (360 - (chosen * sector + sector / 2))
    const delta = target - normalized
    setAngle(angle + delta); setSpinning(true); setResult('')
    window.setTimeout(() => { setResult(options[chosen]); setSpinning(false); toolTone(660, .18) }, 4300)
  }
  return <div className="tool-panel wheel-tool"><div className="wheel-stage"><span className="wheel-pointer" aria-hidden="true">▼</span><div className="choice-wheel" style={{ transform: `rotate(${angle}deg)`, background: `conic-gradient(${options.map((_,i) => `${colors[i % colors.length]} ${i * (360/options.length)}deg ${(i+1) * (360/options.length)}deg`).join(',')})` }}><span className="wheel-center">✦</span>{options.map((option,index)=><span className="wheel-label" key={`${option}-${index}`} style={{ transform: `rotate(${index * (360/options.length) + 360/options.length/2}deg) translateY(-81px) rotate(${-index * (360/options.length) - 360/options.length/2}deg)` }}>{option}</span>)}</div></div>
    <label className="tool-field">Your choices <small>One choice per line, up to 12.</small><textarea value={text} onChange={event=>setText(event.target.value)} rows={5} maxLength={420}/></label>
    <button className="primary-button tool-action" disabled={options.length<2||spinning} onClick={spin}>{spinning?'Spinning…':'🎡 Spin the wheel'}</button>
    {result&&<div className="tool-result" role="status"><Sparkles size={18}/><span>The wheel picked <b>{result}</b></span></div>}
  </div>
}

function PaletteTool() {
  const [seed, setSeed] = useState(() => Math.floor(Math.random()*360))
  const [locked, setLocked] = useState<boolean[]>([false,false,false,false,false])
  const [colors, setColors] = useState(() => makePalette(Math.floor(Math.random()*360)))
  const [message,setMessage]=useState('Tap a swatch to copy its HEX value.')
  const regenerate = () => { const next=makePalette(seed+67); setSeed(seed+67); setColors(current=>next.map((value,index)=>locked[index]?current[index]:value)) }
  const copy=async(value:string)=>{try{await navigator.clipboard.writeText(value);setMessage(`${value} copied.`)}catch{setMessage('Clipboard access is unavailable.') }}
  const exportPalette=()=>downloadText('pixel-pop-palette.json',JSON.stringify({name:'Pixel Pop palette',colors},null,2),'application/json')
  const gradient=`linear-gradient(115deg, ${colors.join(', ')})`
  return <div className="tool-panel palette-tool"><div className="palette-preview" style={{background:gradient}}><span>YOUR NEXT COLOR STORY</span><b>COLOR<br/>POP!</b><small>5 colors · one little palette</small></div>
    <div className="palette-swatches">{colors.map((color,index)=><article key={index}><button className="palette-color" style={{background:color}} aria-label={`Copy ${color}`} onClick={()=>void copy(color)}><span>{locked[index]?'🔒':'+'}</span></button><code>{color}</code><button className="palette-copy-rgb" onClick={()=>void copy(hexToRgb(color))}>Copy RGB</button><button className={`text-button palette-lock ${locked[index]?'locked':''}`} onClick={()=>setLocked(value=>value.map((item,i)=>i===index?!item:item))}>{locked[index]?'Unlock':'Lock'}</button></article>)}</div>
    <div className="tool-actions"><button className="primary-button" onClick={regenerate}><RefreshCw size={15}/> Generate palette</button><button className="soft-button" onClick={exportPalette}><Download size={15}/> Export JSON</button><button className="soft-button" onClick={()=>downloadText('pixel-pop-gradient.css',`.pixel-pop-gradient { background: ${gradient}; }\n`,'text/css')}><Download size={15}/> Export CSS</button></div><p className="tool-status" role="status">{message}</p>
  </div>
}
function makePalette(seed:number){return Array.from({length:5},(_,i)=>hslToHex((seed+i*31)%360,68,45+i%2*8))}
function hslToHex(h:number,s:number,l:number){s/=100;l/=100;const k=(n:number)=>(n+h/30)%12;const a=s*Math.min(l,1-l);const f=(n:number)=>Math.round(255*(l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1))))).toString(16).padStart(2,'0');return `#${f(0)}${f(8)}${f(4)}`}
function hexToRgb(hex:string){const match=hex.match(/[0-9a-f]{2}/gi)||[];return `rgb(${match.map(value=>parseInt(value,16)).join(', ')})`}

function FocusTool() {
  const [mode,setMode]=useState<'focus'|'break'|'stopwatch'>('focus')
  const [minutes,setMinutes]=useState(25)
  const [customMinutes,setCustomMinutes]=useState(25)
  const [seconds,setSeconds]=useState(25*60)
  const [running,setRunning]=useState(false)
  const [ambient,setAmbient]=useState(false)
  const [done,setDone]=useState(false)
  useEffect(()=>{if(!running||mode==='stopwatch')return;const timer=window.setInterval(()=>setSeconds(value=>{if(value<=1){window.clearInterval(timer);setRunning(false);setDone(true);toolTone(720,.45);return 0}return value-1}),1000);return()=>window.clearInterval(timer)},[running,mode])
  useEffect(()=>{if(!running||mode!=='stopwatch')return;const timer=window.setInterval(()=>setSeconds(value=>value+1),1000);return()=>window.clearInterval(timer)},[running,mode])
  useEffect(()=>{if(!ambient)return;const timer=window.setInterval(()=>toolTone(261,.5,.025),2200);return()=>window.clearInterval(timer)},[ambient])
  const choose=(next:'focus'|'break'|'stopwatch')=>{setMode(next);setRunning(false);setDone(false);setSeconds(next==='focus'?minutes*60:next==='break'?5*60:0)}
  const reset=()=>{setRunning(false);setDone(false);setSeconds(mode==='focus'?minutes*60:mode==='break'?5*60:0)}
  const time=`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`
  const radius=90;const circumference=2*Math.PI*radius;const progress=mode==='stopwatch'?0:seconds/((mode==='focus'?minutes:5)*60)
  return <div className="tool-panel focus-tool"><div className="tool-segmented" role="tablist" aria-label="Timer mode">{(['focus','break','stopwatch'] as const).map(item=><button key={item} className={mode===item?'selected-mode':''} onClick={()=>choose(item)}>{item==='focus'?'Focus':item==='break'?'Short break':'Stopwatch'}</button>)}</div>
    {mode==='focus'&&<div className="focus-duration"><label>Focus length <select value={[15,20,25,30,45,60].includes(minutes)?minutes:'custom'} onChange={event=>{const value=event.target.value==='custom'?customMinutes:Number(event.target.value);setMinutes(value);if(!running)setSeconds(value*60);setDone(false)}}>{[15,20,25,30,45,60].map(value=><option key={value} value={value}>{value} minutes</option>)}<option value="custom">Custom</option></select></label><label>Custom (1–120 min) <input type="number" min="1" max="120" value={customMinutes} onChange={event=>{const value=Math.max(1,Math.min(120,Number(event.target.value)||1));setCustomMinutes(value);setMinutes(value);if(!running)setSeconds(value*60)}}/></label></div>}
    <div className="timer-dial"><svg viewBox="0 0 220 220" aria-hidden="true"><circle cx="110" cy="110" r={radius} className="timer-track"/><circle cx="110" cy="110" r={radius} className="timer-progress" style={{strokeDasharray:circumference,strokeDashoffset:circumference*(1-progress)}}/></svg><div><small>{done?'TIME TO RESET':mode==='stopwatch'?'STOPWATCH':mode==='focus'?'FOCUS SPRINT':'SHORT BREAK'}</small><b>{time}</b>{done&&<span>Nice work ✨</span>}</div></div>
    <div className="tool-actions"><button className="primary-button" onClick={()=>{setDone(false);setRunning(value=>!value)}}>{running?<><Pause size={15}/> Pause</>:<><Play size={15}/> {seconds===0&&mode!=='stopwatch'?'Start again':'Start'}</>}</button><button className="soft-button" onClick={reset}><RotateCcw size={15}/> Reset</button><button className={`soft-button ${ambient?'selected-mode':''}`} aria-pressed={ambient} onClick={()=>setAmbient(value=>!value)}>{ambient?<Volume2 size={15}/>:<VolumeX size={15}/>} Ambient tone</button></div>
    <p className="tool-status">Timer runs locally. Keep this tab open during your sprint.</p>
  </div>
}

function PickerTool() {
  const [mode,setMode]=useState<'names'|'number'|'coin'|'shuffle'|'teams'>('names')
  const [names,setNames]=useState('Ananya\nAvni\nPoppy\nPixel')
  const [min,setMin]=useState(1);const [max,setMax]=useState(100);const [teamCount,setTeamCount]=useState(2)
  const [result,setResult]=useState('')
  const list=names.split(/\r?\n/).map(value=>value.trim()).filter(Boolean)
  const choose=(next:typeof mode)=>{setMode(next);setResult('')}
  const run=()=>{
    if(mode==='names'){if(list.length<2){setResult('Add at least two names, one per line.');return}setResult(`Picked: ${list[Math.floor(Math.random()*list.length)]}`)}
    if(mode==='number'){if(max<min){setResult('Maximum should be at least the minimum.');return}setResult(`Your number: ${Math.floor(Math.random()*(max-min+1))+min}`)}
    if(mode==='coin')setResult(Math.random()<.5?'🪙 Heads!':'🪙 Tails!')
    if(mode==='shuffle')setResult(list.length?shuffle(list).join('  ·  '):'Add a list to shuffle.')
    if(mode==='teams'){if(list.length<2){setResult('Add at least two names to make teams.');return}const shuffled=shuffle(list);const teams=Array.from({length:Math.min(teamCount,list.length)},()=>[] as string[]);shuffled.forEach((name,index)=>teams[index%teams.length].push(name));setResult(teams.map((team,index)=>`Team ${index+1}: ${team.join(', ')}`).join('  |  '))}
  }
  return <div className="tool-panel picker-tool"><div className="tool-segmented picker-tabs">{([['names','Names'],['number','Number'],['coin','Coin'],['shuffle','Shuffle'],['teams','Teams']] as const).map(([id,label])=><button key={id} className={mode===id?'selected-mode':''} onClick={()=>choose(id)}>{label}</button>)}</div>
    {mode==='names'&&<label className="tool-field">Names <small>Enter one choice on each line.</small><textarea rows={6} value={names} onChange={event=>setNames(event.target.value)}/></label>}
    {mode==='number'&&<div className="picker-number-range"><label>Minimum<input type="number" value={min} onChange={event=>setMin(Number(event.target.value))}/></label><label>Maximum<input type="number" value={max} onChange={event=>setMax(Number(event.target.value))}/></label></div>}
    {mode==='coin'&&<div className="picker-coin">🪙</div>}
    {(mode==='shuffle'||mode==='teams')&&<label className="tool-field">List <small>One item per line.</small><textarea rows={5} value={names} onChange={event=>setNames(event.target.value)}/></label>}
    {mode==='teams'&&<label className="focus-duration">Number of teams <input type="number" min="2" max="12" value={teamCount} onChange={event=>setTeamCount(Math.min(12,Math.max(2,Number(event.target.value))))}/></label>}
    <button className="primary-button tool-action" onClick={run}>{mode==='coin'?'Flip coin':mode==='number'?'Pick a number':mode==='teams'?'Make teams':mode==='shuffle'?'Shuffle list':'Pick a name'}</button>
    {result&&<div className="tool-result picker-result" role="status">{result}</div>}
  </div>
}
function shuffle<T>(items:T[]){const result=[...items];for(let index=result.length-1;index>0;index--){const other=Math.floor(Math.random()*(index+1));[result[index],result[other]]=[result[other],result[index]]}return result}

function PixelTool() {
  const [size,setSize]=useState(16);const [color,setColor]=useState('#ff6fae');const [pixels,setPixels]=useState<string[]>(Array(256).fill('transparent'));const [undo,setUndo]=useState<string[][]>([]);const [redo,setRedo]=useState<string[][]>([]);const [erase,setErase]=useState(false)
  useEffect(()=>{setPixels(Array(size*size).fill('transparent'));setUndo([]);setRedo([])},[size])
  const paint=(index:number)=>{const next=[...pixels];next[index]=erase?'transparent':color;setUndo(stack=>[...stack.slice(-29),pixels]);setRedo([]);setPixels(next)}
  const undoPaint=()=>{const previous=undo[undo.length-1];if(!previous)return;setRedo(stack=>[...stack,pixels]);setPixels(previous);setUndo(stack=>stack.slice(0,-1))}
  const redoPaint=()=>{const next=redo[redo.length-1];if(!next)return;setUndo(stack=>[...stack,pixels]);setPixels(next);setRedo(stack=>stack.slice(0,-1))}
  const exportPng=()=>{const canvas=document.createElement('canvas');const scale=16;canvas.width=size*scale;canvas.height=size*scale;const context=canvas.getContext('2d');if(!context)return;context.clearRect(0,0,canvas.width,canvas.height);pixels.forEach((fill,index)=>{if(fill!=='transparent'){context.fillStyle=fill;context.fillRect(index%size*scale,Math.floor(index/size)*scale,scale,scale)}});const link=document.createElement('a');link.download='pixel-pop-art.png';link.href=canvas.toDataURL('image/png');link.click()}
  return <div className="tool-panel pixel-tool"><div className="pixel-toolbar"><label>Grid<select value={size} onChange={event=>setSize(Number(event.target.value))}><option value={8}>8 × 8</option><option value={16}>16 × 16</option><option value={24}>24 × 24</option></select></label><label>Color<input aria-label="Pixel color" type="color" value={color} onChange={event=>setColor(event.target.value)}/></label><button className={`soft-button ${erase?'selected-mode':''}`} aria-pressed={erase} onClick={()=>setErase(value=>!value)}><Eraser size={14}/> Eraser</button><button className="soft-button" disabled={!undo.length} onClick={undoPaint}><RotateCcw size={14}/> Undo</button><button className="soft-button" disabled={!redo.length} onClick={redoPaint}><RotateCw size={14}/> Redo</button></div>
    <div className="pixel-canvas" role="grid" aria-label={`${size} by ${size} pixel drawing`} style={{'--pixel-size':size} as CSSProperties}>{pixels.map((fill,index)=><button role="gridcell" aria-label={`Pixel row ${Math.floor(index/size)+1}, column ${index%size+1}`} key={index} style={{background:fill}} onClick={()=>paint(index)} onPointerEnter={event=>{if(event.buttons===1)paint(index)}}/>)}</div>
    <div className="tool-actions"><button className="primary-button" onClick={exportPng}><Download size={15}/> Export PNG</button><button className="soft-button" onClick={()=>{setUndo(stack=>[...stack,pixels]);setPixels(Array(size*size).fill('transparent'));setRedo([])}}>Clear canvas</button></div>
  </div>
}

function CalculatorTool() {
  const [expression,setExpression]=useState('');const [answer,setAnswer]=useState('');const [history,setHistory]=useState<string[]>([])
  const [value,setValue]=useState('1');const [unitFrom,setUnitFrom]=useState('m');const [unitTo,setUnitTo]=useState('cm')
  const press=(key:string)=>{if(key==='AC'){setExpression('');setAnswer('');return}if(key==='⌫'){setExpression(current=>current.slice(0,-1));return}if(key==='='){try{const value=calculate(expression);if(!Number.isFinite(value))throw new Error();const pretty=String(Number(value.toPrecision(10)));setAnswer(pretty);setHistory(current=>[`${expression} = ${pretty}`,...current].slice(0,8))}catch{setAnswer('Check expression')}return}setExpression(current=>current+key);setAnswer('')}
  const unitScales:Record<string,number>={mm:.001,cm:.01,m:1,km:1000,in:.0254,ft:.3048,mi:1609.344}
  const converted=Number(value)*unitScales[unitFrom]/unitScales[unitTo]
  const keys=['7','8','9','/','4','5','6','*','1','2','3','-','0','.','%','+','(',')','^','⌫','sin(','cos(','sqrt(','pi','AC','=','']
  return <div className="tool-panel calculator-tool"><div className="calculator-columns"><div><div className="calculator-screen"><small>{expression||'0'}</small><b>{answer||' '}</b></div><div className="calculator-keys">{keys.filter(Boolean).map((key,index)=><button key={`${key}-${index}`} className={key==='='?'calc-equals':'+-*/^'.includes(key)?'calc-operator':''} onClick={()=>press(key)}>{key==='pi'?'π':key==='sqrt('?'√':key}</button>)}</div>{history.length>0&&<div className="calculator-history"><b>Recent calculations</b>{history.map((item,index)=><button key={index} onClick={()=>setExpression(item.split(' = ')[0])}>{item}</button>)}</div>}</div>
      <div className="unit-converter"><span className="eyebrow muted">LENGTH CONVERTER</span><h3>A little extra math</h3><input type="number" value={value} onChange={event=>setValue(event.target.value)}/><div><select value={unitFrom} onChange={event=>setUnitFrom(event.target.value)}>{Object.keys(unitScales).map(unit=><option key={unit}>{unit}</option>)}</select><span>to</span><select value={unitTo} onChange={event=>setUnitTo(event.target.value)}>{Object.keys(unitScales).map(unit=><option key={unit}>{unit}</option>)}</select></div><strong>{Number.isFinite(converted)?Number(converted.toPrecision(8)):0} {unitTo}</strong></div>
    </div></div>
}

function calculate(source:string):number {
  const tokens=source.replace(/π/g,'pi').match(/(?:\d+\.?\d*|\.\d+)|(?:sin|cos|tan|sqrt|log|ln|pi|e)|[()+\-*/^%]/gi)||[];let index=0
  const peek=()=>tokens[index];const consume=()=>tokens[index++]
  const primary=():number=>{const token=consume();if(!token)throw new Error('Missing value');if(token==='+' )return primary();if(token==='-')return-primary();if(token==='('){const result=add();if(consume()!==')')throw new Error('Missing )');return result}if(['sin','cos','tan','sqrt','log','ln'].includes(token.toLowerCase())){let argument=primary();if(peek()==='('){consume();argument=add();if(consume()!==')')throw new Error('Missing )')}return ({sin:Math.sin,cos:Math.cos,tan:Math.tan,sqrt:Math.sqrt,log:Math.log10,ln:Math.log}[token.toLowerCase()] as (value:number)=>number)(argument)}if(token.toLowerCase()==='pi')return Math.PI;if(token.toLowerCase()==='e')return Math.E;if(Number.isFinite(Number(token)))return Number(token);throw new Error('Unknown token')}
  const power=():number=>{let value=primary();while(peek()==='%'){consume();value/=100}if(peek()==='^'){consume();value**=power()}return value}
  const multiply=():number=>{let value=power();while(peek()==='*'||peek()==='/'){const op=consume();const right=power();value=op==='*'?value*right:value/right}return value}
  const add=():number=>{let value=multiply();while(peek()==='+'||peek()==='-'){const op=consume();const right=multiply();value=op==='+'?value+right:value-right}return value}
  const result=add();if(index!==tokens.length)throw new Error('Invalid expression');return result
}

function QrTool() {
  const [text,setText]=useState('https://pixel-pop-arcade.vercel.app')
  const [dark,setDark]=useState('#211b35');const [light,setLight]=useState('#ffffff');const [error,setError]=useState('')
  const canvas=useRef<HTMLCanvasElement|null>(null)
  useEffect(()=>{if(!canvas.current)return;void QRCode.toCanvas(canvas.current,text||' ',{width:260,margin:2,errorCorrectionLevel:'M',color:{dark,light}}).then(()=>setError('')).catch(()=>setError('Could not create this QR code.'))},[text,dark,light])
  const download=()=>{const link=document.createElement('a');link.download='pixel-pop-qr.png';link.href=canvas.current?.toDataURL('image/png')||'';link.click()}
  const downloadSvg=async()=>{try{const svg=await QRCode.toString(text||' ',{type:'svg',margin:2,color:{dark,light}});downloadText('pixel-pop-qr.svg',svg,'image/svg+xml')}catch{setError('Could not export an SVG QR code.')}}
  return <div className="tool-panel qr-tool"><label className="tool-field">Text or link<textarea rows={3} maxLength={1200} value={text} onChange={event=>setText(event.target.value)} placeholder="Paste a link or type some text"/></label><div className="qr-preview"><canvas ref={canvas} aria-label="Generated QR code"/></div><div className="qr-colors"><label>Code color<input type="color" value={dark} onChange={event=>setDark(event.target.value)}/></label><label>Background<input type="color" value={light} onChange={event=>setLight(event.target.value)}/></label></div><div className="tool-actions"><button className="primary-button" disabled={!text.trim()} onClick={download}><Download size={15}/> Download PNG</button><button className="soft-button" disabled={!text.trim()} onClick={()=>void downloadSvg()}><Download size={15}/> Download SVG</button></div>{error&&<p className="tool-status" role="status">{error}</p>}</div>
}

function MusicTool() {
  const [tempo,setTempo]=useState(112);const [playing,setPlaying]=useState(false);const [step,setStep]=useState(-1)
  const [pattern,setPattern]=useState(()=>Array.from({length:4},(_,row)=>Array.from({length:8},(_,col)=>(row+col)%4===0)))
  const patternRef=useRef(pattern);patternRef.current=pattern
  const notes=[523.25,587.33,659.25,783.99]
  useEffect(()=>{if(!playing)return;let current=0;const interval=window.setInterval(()=>{const currentStep=current%8;setStep(currentStep);patternRef.current.forEach((row,index)=>{if(row[currentStep])toolTone(index===0?110:index===1?220:notes[index],.12,index<2?.12:.08,index<2?'triangle':'sine')});current++},60000/tempo/2);return()=>{window.clearInterval(interval);setStep(-1)}},[playing,tempo])
  const playNote=(frequency:number)=>toolTone(frequency,.32,.18,'sine')
  const noteNames=['C4','D4','E4','G4','A4','C5']
  return <div className="tool-panel music-tool"><div className="music-toolbar"><label>Tempo <b>{tempo} BPM</b><input type="range" min="70" max="160" value={tempo} onChange={event=>setTempo(Number(event.target.value))}/></label><button className="primary-button" onClick={()=>setPlaying(value=>!value)}>{playing?<><Pause size={15}/> Stop loop</>:<><Play size={15}/> Play loop</>}</button></div>
    <div className="piano-keys">{noteNames.map((name,index)=><button key={name} onClick={()=>playNote(notes[index])}><span>♪</span><small>{name}</small></button>)}</div>
    <div className="music-sequencer" aria-label="Eight-step beat sequencer">{pattern.map((row,rowIndex)=><div className="sequencer-row" key={rowIndex}><b>{['Kick','Snare','Low','High'][rowIndex]}</b>{row.map((on,col)=><button key={col} aria-label={`${['Kick','Snare','Low','High'][rowIndex]} step ${col+1}${on?' on':''}`} aria-pressed={on} className={`${on?'is-on':''} ${step===col?'is-playing':''}`} onClick={()=>setPattern(current=>current.map((line,index)=>index===rowIndex?line.map((value,stepIndex)=>stepIndex===col?!value:value):line))}/>)}</div>)}</div>
    <button className="soft-button" onClick={()=>setPattern(Array.from({length:4},(_,row)=>Array.from({length:8},(_,col)=>(row+col)%4===0)))}><RefreshCw size={14}/> Reset beat</button><p className="tool-status">Synthesized locally with the Web Audio API. Start the loop to hear the sequencer.</p>
  </div>
}

let sharedAudioContext:AudioContext|null=null
function toolTone(frequency:number,duration:number,volume=.1,type:OscillatorType='sine') {
  try{const AudioContextClass=window.AudioContext;sharedAudioContext??=new AudioContextClass();const context=sharedAudioContext;if(context.state==='suspended')void context.resume();const oscillator=context.createOscillator();const gain=context.createGain();oscillator.type=type;oscillator.frequency.value=frequency;gain.gain.setValueAtTime(volume,context.currentTime);gain.gain.exponentialRampToValueAtTime(.001,context.currentTime+duration);oscillator.connect(gain);gain.connect(context.destination);oscillator.start();oscillator.stop(context.currentTime+duration);oscillator.onended=()=>{oscillator.disconnect();gain.disconnect()}}catch{/* Audio may be unavailable; visual controls still work. */}
}

function downloadText(filename:string,content:string,type:string){const blob=new Blob([content],{type});const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download=filename;link.click();URL.revokeObjectURL(url)}
