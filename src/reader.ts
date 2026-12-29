import {formatOk,maxFileBytes,maxPixels,maxSide} from './codec'

import jsQR from 'jsqr'
type Failure = 'badFile' | 'big' | 'failed' | 'binary'
export type Result = {text:string,error?:never} | {text?:never,error:Failure}
export type Scan = {image?:string, loading?:boolean, result?:Result}
export function decode(pixels:ImageData):Result {
  const code = jsQR(pixels.data,pixels.width,pixels.height,{inversionAttempts:'attemptBoth'})
  if (!code) return {error:'failed'}
  return code.data ? {text:code.data} : {error:'binary'}
}

async function raster(file: Blob) {
  const bitmap = await createImageBitmap(file)
  try {
    const {width,height} = bitmap
    if (width*height > maxPixels) return null
    const factor = Math.min(1,maxSide/Math.max(width,height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1,Math.round(width*factor))
    canvas.height = Math.max(1,Math.round(height*factor))
    const ctx = canvas.getContext('2d',{alpha:false})
    if (!ctx) throw new Error('Canvas unavailable')
    ctx.fillStyle = '#fff'
    ctx.fillRect(0,0,canvas.width,canvas.height)
    ctx.drawImage(bitmap,0,0,canvas.width,canvas.height)
    return canvas
  } finally {
    bitmap.close()
  }
}

export async function loadImage(file:Blob, signal:AbortSignal) {
  if (file.size > maxFileBytes) return {error:'big' as const}
  try {
    if (!formatOk(new Uint8Array(await file.slice(0,12).arrayBuffer()))) return {error:'badFile' as const}
    if (signal.aborted) return {error:'badFile' as const}
    const frame = await raster(file)
    return frame ? {frame} : {error:'big' as const}
  } catch {
    return {error:'badFile' as const}
  }
}

export async function read(file:Blob, signal:AbortSignal):Promise<Scan> {
  try {
    const {frame,error}=await loadImage(file,signal)
    if (signal.aborted) return {}
    if (!frame) return {result:{error}}
    const result=decode(frame.getContext('2d')!.getImageData(0,0,frame.width,frame.height))
    return {image:frame.toDataURL('image/jpeg',0.9),result}
  } catch {
    return {result:{error:'badFile'}}
  }
}
