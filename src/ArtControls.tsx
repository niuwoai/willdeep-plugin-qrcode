import {useEffect,useMemo,useRef,useState} from 'react'
import {ImagePlus,Trash2} from 'lucide-react'
import {defaultStrength,renderArt,strengthStep,type ArtOutput} from './art'
import {background,type Pattern} from './patterns'
import {loadImage} from './reader'
import type {Messages} from './messages'

export function useArtwork() {
  const [pattern,select]=useState<Pattern>('coffee')
  const [strength,setStrength]=useState(defaultStrength)
  const [photo,setPhoto]=useState<HTMLCanvasElement>()
  const [notice,setNotice]=useState<'loadingArt'|'big'|'badFile'>()
  const job=useRef<AbortController|null>(null)
  useEffect(()=>()=>job.current?.abort(),[])
  function choose(next:Pattern) {
    job.current?.abort()
    setNotice(undefined)
    select(next)
  }
  function remove() {
    choose('coffee')
    setPhoto(undefined)
  }
  function upload(file:Blob) {
    job.current?.abort()
    const task=new AbortController()
    job.current=task
    setNotice('loadingArt')
    void loadImage(file,task.signal).then(({frame,error})=>{
      if(task.signal.aborted)return
      setNotice(error)
      if(frame){setPhoto(frame);select(frame)}
    })
  }
  return {pattern,choose,photo,upload,notice,remove,strength,setStrength}
}

export type Artwork=ReturnType<typeof useArtwork>

export function useVerifiedArt(text:string,active:boolean,art:Artwork) {
  const {pattern,strength,notice}=art
  const request=useMemo(()=>active && !notice ? {text,pattern,strength} : null,
    [text,active,notice,pattern,strength])
  const [last,setLast]=useState<{request:typeof request,output:ArtOutput}>()
  useEffect(()=>{
    if(!request){setLast(undefined);return}
    // Wait for a pause in typing or dragging before running both decoders.
    const timer=setTimeout(()=>{
      const output=renderArt(request.text,request.pattern,request.strength)
      setLast({request,output})
    },150)
    return ()=>clearTimeout(timer)
  },[request])
  return request && last?.request===request ? last.output : undefined
}

function Tile({art,pattern,name}:{art:Artwork,pattern:Pattern,name:string}) {
  const thumbnail=useMemo(()=>background(pattern,144).toDataURL(),[pattern])
  return <button type="button" className="tile" onClick={()=>art.choose(pattern)}
    aria-pressed={art.pattern===pattern}><img alt="" src={thumbnail}/>{name}</button>
}

export function ArtControls({art,t}:{art:Artwork,t:Messages}) {
  const input=useRef<HTMLInputElement>(null)
  return <div className="options">
    <fieldset>
      <div className="bar"><strong>{t.pattern}</strong>
        {art.photo && <button className="link" onClick={art.remove}><Trash2/>{t.reset}</button>}
      </div>
      <div className="tiles">
        <Tile art={art} pattern="coffee" name={t.coffee}/>
        <Tile art={art} pattern="car" name={t.car}/>
        {art.photo && <Tile art={art} pattern={art.photo} name={t.custom}/>}
        <input type="file" hidden aria-label={t.upload} ref={input} accept="image/png,image/jpeg,image/webp"
          onChange={e=>{const file=e.target.files?.[0];e.target.value='';if(file)art.upload(file)}}/>
        <button type="button" className="tile upload" onClick={()=>input.current?.click()}>
          <ImagePlus/>{art.photo?t.replace:t.upload}
        </button>
      </div>
      <small>{t.artDrop}</small>
    </fieldset>
    <div className="slider">
      <div className="bar"><label htmlFor="strength">{t.strength}</label><output htmlFor="strength">{art.strength}%</output></div>
      <input type="range" id="strength" min="0" max="100" step={strengthStep}
        value={art.strength} onChange={e=>art.setStrength(e.target.valueAsNumber)}/>
      <div className="bar"><small>{t.safer}</small><small>{t.vivid}</small></div>
    </div>
  </div>
}
