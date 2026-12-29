import {useEffect, useMemo, useRef, useState} from 'react'
import {createRoot} from 'react-dom/client'
import {ArrowRight, Check, Copy, Download, Expand, ImagePlus, LoaderCircle, Palette, QrCode, ScanLine, ShieldCheck, Trash2, TriangleAlert, X} from 'lucide-react'
import {ArtControls,useArtwork,useVerifiedArt,type Artwork} from './ArtControls'
import {example, levels, palette, render, type Level} from './codec'
import {locale, type Messages} from './messages'
import {read, type Scan} from './reader'
import {version} from '../package.json'

const mac = /Mac|iPhone|iPad/.test(navigator.platform)
const standalone = window.self === window.top && !window.willdeep

type Mode='create'|'art'|'read'
type GeneratorProps={t:Messages,text:string,change:(s:string)=>void,inspect:(file:Blob)=>void,art:Artwork,mode:Mode}
function Generator({t,text,change,inspect,art,mode}:GeneratorProps) {
  const [ink, setInk] = useState(palette[0])
  const [level, setLevel] = useState<Level>('M')
  const dialog = useRef<HTMLDialogElement>(null)
  const artistic=mode==='art'
  const plain=useMemo(()=>mode==='create'?render(text || example,level,ink):undefined,[text,level,ink,mode])
  const verified=useVerifiedArt(text || example,artistic,art)
  const output=artistic?verified:plain
  const error=artistic?art.notice ?? verified?.error:plain?.error
  const pending=!output && (!error || error==='loadingArt')
  const bytes = new TextEncoder().encode(text).length
  const zoom = ()=>dialog.current?.showModal()
  function reread(url:string) {
    const binary=atob(url.split(',')[1])
    inspect(new Blob([Uint8Array.from(binary,c=>c.charCodeAt(0))],{type:'image/png'}))
  }
  return <section className={artistic?'split artistic':'split'}>
    <div className="panel editor">
      <div className="bar"><label htmlFor="input">{t.source}</label>
        {text && <button className="link" onClick={()=>change('')}><Trash2/>{t.clear}</button>}
      </div>
      <div className="entry">
        <textarea id="input" value={text} onChange={e=>change(e.target.value)} placeholder={t.hint} spellCheck={false} dir="auto"/>
        <div className="bar">
          {!text && <button className="link accent" onClick={()=>change(example)}>{t.example}<ArrowRight/></button>}
          <small className="count">{bytes} {t.bytes}</small>
        </div>
      </div>
      {artistic ? <ArtControls art={art} t={t}/> : <div className="options">
        <fieldset><legend>{t.ink}</legend>
          <div className="inks">{palette.map((color,i)=>
            <button key={color} className={'ink ink'+i} aria-label={t.colors[i]} title={t.colors[i]}
              aria-pressed={ink===color} onClick={()=>setInk(color)}>{color===ink && <Check/>}</button>)}</div>
        </fieldset>
        <fieldset><legend>{t.correction}</legend>
          <div className="levels">{levels.map((l,i)=>
            <button key={l} aria-pressed={level===l} onClick={()=>setLevel(l)}>
              {[t.standard,t.strong,t.max][i]}
            </button>)}</div>
        </fieldset>
      </div>}
    </div>
    <div className="panel preview">
      <div className="bar"><strong>{text?t.preview:t.demo}</strong>
        {output?.url && <small>{output.size} × {output.size} PNG</small>}</div>
      <div className="stage" aria-live="polite">
        {pending ? <p><LoaderCircle className="spin"/>{error?t[error]:t.checking}</p> :
        output?.url ? <button className="paper" onClick={zoom} aria-label={t.zoom}>
          <img src={output.url} alt={t.imageAlt}/>
        </button> : <p role="alert"><TriangleAlert/>{t[error ?? 'invalid']}</p>}
      </div>
      {artistic && <div className="verification" role="status">
        {verified?.url && <><small className="accent"><ShieldCheck/>
          {verified.actual===art.strength?t.verified:t.adjusted.replace('{n}',String(verified.actual))}</small>
          <small>{t.proof}</small></>}
        {art.notice && art.notice!=='loadingArt' && <button className="link" onClick={()=>art.choose(art.pattern)}>{t.close}</button>}
      </div>}
      <div className="actions">
        {standalone ? <a className="btn primary" href={output?.url} aria-disabled={!output?.url} download="QR.png"><Download/>{t.save}</a>
        : <button className="btn primary" disabled={!output?.url} onClick={zoom}><Expand/>{t.zoom}</button>}
        <button className="btn" disabled={!output?.url} onClick={()=>output?.url && reread(output.url)}><ScanLine/>{t.scanner}</button>
      </div>
      <dialog ref={dialog} aria-label={t.zoom} onClick={e=>{if(e.target===e.currentTarget) dialog.current?.close()}}>
        <div className="bar"><strong>{text?t.preview:t.demo}</strong><button aria-label={t.close} className="link" onClick={()=>dialog.current?.close()}><X/></button></div>
        <img src={output?.url} alt={t.imageAlt}/><small>{t.saveHint}</small>
      </dialog>
    </div>
  </section>
}

function Reader({t,scan,inspect,reset,create}:{t:Messages,scan:Scan,inspect:(b:Blob)=>void,reset:()=>void,create:(s:string)=>void}) {
  const input=useRef<HTMLInputElement>(null)
  const result=useRef<HTMLTextAreaElement>(null)
  const [status,setStatus]=useState<'copied'|'manual'|null>(null)
  const text=scan.result?.text ?? ''
  const error=scan.result?.error
  useEffect(()=>{setStatus(null)},[scan])
  async function copy() {
    const target=result.current
    if (!text || !target) return
    try {
      if (window.willdeep) await window.willdeep.clipboard!.write(text)
      else await navigator.clipboard.writeText(text)
      if (result.current===target) setStatus('copied')
    } catch {
      if (result.current===target) {
        target.select()
        setStatus('manual')
      }
    }
  }
  return <section className="split reader">
    <div className="panel editor">
      <div className="bar"><strong>{t.photo}</strong>
        {(scan.loading || scan.result) && <button className="link" onClick={reset}><Trash2/>{t.reset}</button>}
      </div>
      <input hidden type="file" ref={input} accept="image/png,image/jpeg,image/webp" aria-label={t.browse}
        onChange={e=>{const file=e.target.files?.[0];e.target.value='';if(file)inspect(file)}}/>
      <button className="drop" onClick={()=>input.current?.click()} aria-label={scan.image?t.replace:t.browse}>
        {scan.image ? <img alt={t.photo} src={scan.image}/> : <>
          <span className="pic"><ImagePlus/></span><strong>{t.drop}</strong>
          <span>{t.paste.replace('{key}',mac?'⌘ V':'Ctrl + V')}</span>
        </>}
        <span className="btn">{scan.image?t.replace:t.browse}</span>
      </button>
      <small>{scan.image?t.replaceTitle:t.formats}</small>
    </div>
    <div className="panel preview">
      <div className="bar"><label htmlFor="output">{t.decoded}</label>
      {text && <small>{new TextEncoder().encode(text).length} {t.bytes}</small>}</div>
      <div className="results" aria-live="polite">
        {text ? <textarea ref={result} id="output" readOnly dir="auto" value={text} spellCheck={false}/>
        : scan.loading ? <p><LoaderCircle className="spin"/>{t.loading}</p>
        : error ? <p role="alert"><TriangleAlert/>{t[error]}</p>
        : <p><ScanLine/>{t.waiting}</p>}
      </div>
      {status==='manual' && <small role="status">{t.manual}</small>}
      <div className="actions">
        <button className="btn primary" disabled={!text} onClick={copy}>{status==='copied'?<Check/>:<Copy/>}{status==='copied'?t.copied:t.copy}</button>
        <button className="btn" disabled={!text} onClick={()=>create(text)}>{t.regenerate}<ArrowRight/></button>
      </div>
    </div>
  </section>
}

function App() {
  const [{t,lang},setLocale]=useState(locale)
  const [text,change]=useState('')
  const [mode,setMode]=useState<Mode>('create')
  const art=useArtwork()
  const [drag,setDrag]=useState(false)
  const [scan,setScan]=useState<Scan>({})
  const job=useRef<AbortController|null>(null)
  const depth=useRef(0)
  function reset(){job.current?.abort();setScan({})}
  function inspect(file:Blob) {
    document.querySelector<HTMLDialogElement>('dialog[open]')?.close()
    job.current?.abort()
    const task=new AbortController()
    job.current=task
    setMode('read')
    setScan({loading:true})
    void read(file,task.signal).then(data=>{if(!task.signal.aborted)setScan(data)})
  }
  function receive(file:Blob) {
    if(mode==='art'){
      document.querySelector<HTMLDialogElement>('dialog[open]')?.close()
      art.upload(file)
    } else inspect(file)
  }
  useEffect(()=>{
    function context(){setLocale(locale())}
    function paste(e:ClipboardEvent){
      const file=Array.from(e.clipboardData?.files??[]).find(f=>f.type.startsWith('image/'))
      if(file){e.preventDefault();receive(file)}
    }
    window.addEventListener('willdeep:context-changed',context)
    window.addEventListener('paste',paste)
    return ()=>{
      window.removeEventListener('willdeep:context-changed',context)
      window.removeEventListener('paste',paste)
    }
  },[mode])
  useEffect(()=>()=>job.current?.abort(),[])
  useEffect(()=>{document.documentElement.lang=lang;document.title=t.title},[lang,t])
  return <main onDragOver={e=>e.preventDefault()}
    onDragEnter={e=>{if(e.dataTransfer.types.includes('Files')){depth.current++;setDrag(true)}}}
    onDragLeave={()=>{if(--depth.current<=0){depth.current=0;setDrag(false)}}}
    onDrop={e=>{e.preventDefault();depth.current=0;setDrag(false);const file=e.dataTransfer.files[0];if(file)receive(file)}}>
    <div className="wrap">
      <header><div className="brand"><span className="logo"><QrCode/></span><h1>{t.title}</h1></div>
        <small><ShieldCheck/>{t.local}</small></header>
      <nav aria-label={t.switcher}>
        <button aria-pressed={mode==='create'} onClick={()=>setMode('create')}><QrCode/>{t.create}</button>
        <button aria-pressed={mode==='art'} onClick={()=>setMode('art')}><Palette/>{t.art}</button>
        <button aria-pressed={mode==='read'} onClick={()=>setMode('read')}><ScanLine/>{t.read}</button>
      </nav>
      <div hidden={mode==='read'}><Generator t={t} text={text} change={change} inspect={inspect} art={art} mode={mode}/></div>
      {mode==='read' && <Reader t={t} scan={scan} inspect={inspect} reset={reset} create={s=>{change(s);setMode('create')}}/>}
      <footer>{version}</footer>
    </div>
    {drag && <div className="overlay"><ImagePlus/>{mode==='art'?t.artDrag:t.drop}</div>}
  </main>
}

createRoot(document.getElementById('root')!).render(<App/>)
