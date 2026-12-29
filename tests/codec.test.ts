import {describe,it,expect} from 'vitest'
import {matrix, levels, formatOk, maxFileBytes, type Level} from '../src/codec'
import {decode, read} from '../src/reader'

function pixels(text:string, level:Level, invert=false) {
  const grid=matrix(text,level)!
  const scale=5
  const width=(grid.size+8)*scale
  const data=new Uint8ClampedArray(width*width*4).fill(255)
  for(let y=0;y<width;y++) {
    for(let x=0;x<width;x++) {
      const i=Math.floor(y/scale)-4, j=Math.floor(x/scale)-4
      const bit=i>=0&&j>=0&&i<grid.size&&j<grid.size&&Boolean(grid.get(i,j))
      const p=4*(y*width+x)
      if(bit!==invert)data.fill(0,p,p+3)
    }
  }
  return {width,height:width,data,colorSpace:'srgb'} as ImageData
}
describe('QR round trip',()=>{
  for(const level of levels) {
    for(const text of ['https://example.org/p?a=2&b=hello#frag','  第一行 🎉\nこんにちは 中文  ','1234567890','<img src=x onerror=alert(1)>']) {
      it(level+' '+text,()=>expect(decode(pixels(text,level)).text).toBe(text))
    }
  }
  it('inverted',()=>expect(decode(pixels('invert','M',true)).text).toBe('invert'))
  it('blank image',()=>{
    const blank=pixels('blank','M')
    blank.data.fill(255)
    expect(decode(blank)).toEqual({error:'failed'})
  })
  it('capacity',()=>{
    expect(matrix('码'.repeat(1200),'M')).toBeNull()
    expect(matrix('0'.repeat(10000),'M')).toBeNull()
    expect(matrix('','M')).toBeNull()
  })
  it('rejects active content disguised as an image',async()=>{
    const file=new Blob(['<svg></svg>'],{type:'image/png'})
    expect((await read(file,new AbortController().signal)).result?.error).toBe('badFile')
  })
  it('rejects oversized inputs before decoding',async()=>{
    const file=new Blob([new Uint8Array(maxFileBytes+1)])
    expect((await read(file,new AbortController().signal)).result?.error).toBe('big')
  })
  it('rejects non-WebP RIFF',()=>expect(formatOk(new TextEncoder().encode('RIFF0000WAVE'))).toBe(false))
})
