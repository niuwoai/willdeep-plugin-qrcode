import type {BitMatrix} from 'qrcode'
import {matrix,outputSize,quiet} from './codec'
import {background,type Pattern} from './patterns'
import {decode} from './reader'

const minVersion=5
const thumbSize=320
const ink='#09282a'
const paper='#ffffff'
export const defaultStrength=70
export const strengthStep=5

export type ArtOutput =
  | {url:string,size:number,actual:number,error?:never}
  | {url?:never,size?:never,actual?:never,error:'artLimit'|'invalid'|'unreadable'}

export function attempts(requested:number) {
  return [...new Set([requested,75,60,40,20,0].filter(v=>v<=requested))]
}

function stamp(ctx:CanvasRenderingContext2D,code:BitMatrix,step:number,strength:number) {
  const t=strength/100
  const dim=ctx.canvas.width
  const pixels=ctx.getImageData(0,0,dim,dim).data
  const radius=step*(0.71-0.59*t)
  for(let row=0;row<code.size;row++){
    for(let col=0;col<code.size;col++){
      const x=(col+quiet)*step,y=(row+quiet)*step
      const dark=code.get(row,col)
      ctx.fillStyle=dark?ink:paper
      // Preserve every function module, including timing and alignment patterns.
      if(!strength || code.isReserved(row,col)){
        ctx.fillRect(x,y,step,step)
        continue
      }
      const cx=x+step/2,cy=y+step/2
      const p=4*(Math.floor(cy)*dim+Math.floor(cx))
      const luma=.299*pixels[p]+.587*pixels[p+1]+.114*pixels[p+2]
      const matches=dark?luma<98:luma>176
      ctx.globalAlpha=Math.max(0,1-t*1.55)
      ctx.fillRect(x,y,step,step)
      ctx.globalAlpha=matches?Math.max(.15,1-t):1
      ctx.beginPath()
      ctx.arc(cx,cy,radius,0,Math.PI*2)
      ctx.fill()
      ctx.globalAlpha=1
    }
  }
}

function verifies(ctx:CanvasRenderingContext2D,expected:string) {
  const size=ctx.canvas.width
  return decode(ctx.getImageData(0,0,size,size)).text===expected
}

export function renderArt(text:string,pattern:Pattern,strength:number):ArtOutput {
  try {
    const code=matrix(text,'H',minVersion)
    if(!code)return {error:'artLimit'}
    const blocks=code.size+quiet*2
    const step=Math.floor(outputSize/blocks)
    const size=step*blocks
    const image=background(pattern,step*code.size)
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=size
    const ctx=canvas.getContext('2d',{willReadFrequently:true})!
    const thumb=document.createElement('canvas')
    thumb.width=thumb.height=thumbSize
    const small=thumb.getContext('2d',{willReadFrequently:true})!
    // A softened thumbnail is less forgiving of tiny, perfectly centred dots.
    small.imageSmoothingQuality='high'
    small.filter='blur(0.75px)'
    ctx.fillStyle=paper
    ctx.fillRect(0,0,size,size)
    for(const actual of attempts(strength)){
      ctx.drawImage(image,quiet*step,quiet*step)
      stamp(ctx,code,step,actual)
      small.clearRect(0,0,thumbSize,thumbSize)
      small.drawImage(canvas,0,0,thumbSize,thumbSize)
      if(verifies(small,text)&&verifies(ctx,text)){
        return {url:canvas.toDataURL('image/png'),size,actual}
      }
    }
    return {error:'unreadable'}
  } catch(error) {
    console.warn('QR artwork failed',error instanceof Error?error.name:'Error')
    return {error:'invalid'}
  }
}
