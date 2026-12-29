import {describe,expect,it} from 'vitest'
import {matrix} from '../src/codec'
import {attempts} from '../src/art'

describe('art module layout',()=>{
  it('uses version 5 as a minimum for artwork only',()=>{
    const code=matrix('cup','H',5)!
    expect(code.size).toBe(37)
    expect(matrix('cup','H')!.size).toBeLessThan(code.size)
    expect(code.isReserved(0,0)).toBeTruthy()
    expect(code.isReserved(6,15)).toBeTruthy()
    expect(code.isReserved(30,30)).toBeTruthy()
  })
  it('grows beyond the minimum for long text',()=>{
    expect(matrix('茶'.repeat(75),'H',5)!.size).toBeGreaterThan(37)
  })
  it('rejects oversized payloads without truncating',()=>{
    expect(matrix('茶'.repeat(800),'H',5)).toBeNull()
  })
  it('falls back in strictly decreasing order, ending in plain modules',()=>{
    for(let n=0;n<=100;n+=5){
      const options=attempts(n)
      expect(options[0]).toBe(n)
      expect(options.at(-1)).toBe(0)
      expect(options.slice(1).every((v,i)=>v<options[i])).toBe(true)
    }
  })
})
