import { chromium } from 'playwright-core'
import { readFile, mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'

const html=await readFile('dist/ui/index.html','utf8')
const policy="default-src 'none'; script-src 'unsafe-inline' blob: data:; style-src 'unsafe-inline'; img-src data: blob:; connect-src 'none'; frame-src 'none'; child-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'"
const bridge=`<script>
window.lang='zh-Hans'
window.willdeep={getContext:()=>({locale:window.lang}),clipboard:{write:async v=>{window.copied=v}}}
</script>`
const config=process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}
const browser=await chromium.launch(config)
try {
  const page=await browser.newPage({viewport:{width:1040,height:750}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const network=[]
  const mock='https://host.test/'
  await page.route('**/*',r=>{
    const url=r.request().url()
    if(url===mock) return r.fulfill({contentType:'text/html',body:'<iframe src="/qr" sandbox="allow-scripts" style="position:fixed;inset:0;width:100%;height:100%;border:0"></iframe>'})
    if(url===mock+'qr') return r.fulfill({contentType:'text/html; charset=utf-8',headers:{'Content-Security-Policy':policy},body:html.replace('<head>',()=>'<head>'+bridge)})
    network.push(url)
    return r.abort()
  })
  await page.goto(mock)
  const iframe=await page.waitForSelector('iframe')
  const frame=await iframe.contentFrame()
  page.setDefaultTimeout(7000)
  const byName=name=>frame.getByRole('button',{name,exact:true})
  const input=frame.locator('#input')
  const output=frame.locator('#output')
  const text='https://example.org/测试?color=绿&mode=qr#你好'
  const waitForText=async value=>frame.waitForFunction(v=>document.querySelector('#output')?.value===v,value)
  const file=frame.locator('input[type=file]')
  const preview=frame.locator('.paper img')
  await mkdir('reports',{recursive:true})
  await input.fill(text)
  await byName('松绿').click()
  await byName('增强').click()
  assert.equal(await byName('增强').getAttribute('aria-pressed'),'true')
  const paint=()=>frame.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
  await paint()
  await preview.evaluate(img=>img.decode())
  await page.screenshot({path:'reports/create.png'})
  const src=await preview.getAttribute('src')
  const payload={name:'code.png',mimeType:'image/png',buffer:Buffer.from(src.split(',')[1],'base64')}
  await byName('放大查看').last().click()
  await frame.locator('dialog[open]').waitFor()
  await page.keyboard.press('Escape')
  await byName('识别二维码').click()
  await file.setInputFiles(payload)
  await waitForText(text)
  await byName('复制文本').click()
  await byName('已复制').waitFor()
  await paint()
  assert.equal(await frame.evaluate(()=>window.copied),text)
  await page.screenshot({path:'reports/read.png'})
  await byName('移除图片').click()
  await file.setInputFiles({name:'fake.png',mimeType:'image/png',buffer:Buffer.from('not an image')})
  await frame.getByRole('alert').waitFor()
  await byName('生成二维码').click()
  const raw='  多行文本\n👋 <img src=foo>  '
  await input.fill(raw)
  await preview.evaluate(img=>img.decode())
  for (const [event,type] of [['paste','image/jpeg'],['drop','image/webp']]) {
    await preview.evaluate(async (img,[event,type])=>{
      const canvas=document.createElement('canvas')
      canvas.width=canvas.height=540
      const c=canvas.getContext('2d')
      c.fillStyle='#fff';c.fillRect(0,0,540,540)
      c.translate(270,270);c.rotate(Math.PI/2);c.drawImage(img,-210,-210,420,420)
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,type,0.94))
      const data=new DataTransfer()
      data.items.add(new File([blob],'screenshot',{type}))
      window.document.querySelector('main').dispatchEvent(event==='paste'
        ?new ClipboardEvent('paste',{clipboardData:data,bubbles:true,cancelable:true})
        :new DragEvent('drop',{dataTransfer:data,bubbles:true,cancelable:true}))
    },[event,type])
    await waitForText(raw)
    await byName('用此文本生成').click()
    assert.equal(await input.inputValue(),raw)
  }
  await byName('识别此图').click()
  await waitForText(raw)
  await paint()
  await frame.evaluate(()=>{window.willdeep.clipboard.write=()=>{window.denied=true;return Promise.reject(new Error('denied'))}})
  await byName('复制文本').click()
  assert.equal(await frame.evaluate(()=>window.denied),true)
  await frame.getByRole('status').waitFor()
  assert.equal(await output.evaluate(el=>el.selectionEnd),raw.length)
  await byName('生成二维码').click()
  await input.fill('码'.repeat(1300))
  await frame.getByRole('alert').waitFor()
  assert.equal(await preview.count(),0)
  await byName('清空').click()
  await byName('填入示例').click()
  await frame.evaluate(()=>{window.lang='en';window.dispatchEvent(new Event('willdeep:context-changed'))})
  await byName('Read QR').waitFor()
  await page.setViewportSize({width:375,height:790})
  await page.emulateMedia({colorScheme:'dark'})
  await paint()
  await page.screenshot({path:'reports/mobile.png'})
  assert.equal(await frame.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
  await frame.evaluate(()=>{window.lang='ja';window.dispatchEvent(new Event('willdeep:context-changed'))})
  await byName('読み取り').click()
  assert.equal(await output.inputValue(),raw)
  assert.deepEqual(errors,[])
  assert.deepEqual(network,[])
  console.log('PASS: sandbox, generation, upload PNG, paste JPEG, drop WebP, rotation, copy, retry, capacity, i18n, layout, offline')
} finally {
  await browser.close()
}
