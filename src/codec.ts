import QRCode from 'qrcode'

export const levels = ['M','Q','H'] as const
export type Level = typeof levels[number]
export const palette = ['#142127','#086054','#1452a6','#563596','#8c2850']
export const example = 'https://github.com/niuwoai'
export const maxFileBytes = 12 * 1024 * 1024
export const maxPixels = 24_000_000
export const maxSide = 1600
export const quiet = 4
export const outputSize = 1024
const maxNumeric = 7089

export function matrix(text:string, level:Level, minVersion = 1) {
  if (!text || text.length > maxNumeric) return null
  try {
    const qr = QRCode.create(text, {errorCorrectionLevel:level})
    return qr.version >= minVersion ? qr.modules :
      QRCode.create(text, {errorCorrectionLevel:level,version:minVersion}).modules
  } catch (error) {
    if (error instanceof Error && /too big|too large/i.test(error.message)) return null
    throw error
  }
}

export function render(text:string, level:Level, color:string) {
  try {
    const code = matrix(text, level)
    if (!code) return {error:'tooLong' as const}
    const blocks = code.size + 2 * quiet
    const step = Math.floor(outputSize / blocks)
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = blocks * step
    const ctx = canvas.getContext('2d')
    if (!ctx) return {error:'invalid' as const}
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = color
    for (let row=0; row<code.size; row++) {
      for (let col=0; col<code.size; col++) {
        if (code.get(row,col)) ctx.fillRect((col+quiet)*step, (row+quiet)*step, step, step)
      }
    }
    return {url:canvas.toDataURL('image/png'), size:canvas.width}
  } catch (error) {
    console.warn('QR rendering failed', error instanceof Error ? error.name : 'Error')
    return {error:'invalid' as const}
  }
}

export function formatOk(bytes:Uint8Array) {
  const head = String.fromCharCode(...bytes.slice(0,12))
  return head.startsWith('\x89PNG\r\n\x1a\n') || head.startsWith('\xff\xd8\xff')
    || (head.startsWith('RIFF') && head.endsWith('WEBP'))
}
