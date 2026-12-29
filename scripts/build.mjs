import { build } from 'esbuild'
import { mkdir, readFile, writeFile, mkdtemp, rename, rm } from 'node:fs/promises'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { QrCode } from 'lucide-react'

const read = path => readFile(path,'utf8')
const {name,version,description} = JSON.parse(await read('package.json'))
const bundle = async (entry,define={}) => (await build({
  entryPoints:[entry], write:false, bundle:true, format:'iife', target:'es2022', platform:'browser',
  minify:true, legalComments:'inline',define:{'process.env.NODE_ENV':'"production"',...define}
})).outputFiles[0].text

const app = await bundle('src/main.tsx')
const css = await read('src/style.css')
const page = `<!doctype html>
<html lang="zh-Hans"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="version" content="${version}"><title>QR</title>
<style>${css}</style></head><body><div id="root"></div>
<script>${app.replaceAll(/<\/script/gi,'<\\/script')}</script></body></html>`
const target = await mkdtemp('.qr-build-')
const write = (path,data) => writeFile(target+'/'+path,data)
const json = (path,data) => write(path,JSON.stringify(data,null,2)+'\n')
for(const dir of ['ui','.codex-plugin','.willdeep-plugin/locales']) {
  await mkdir(target+'/'+dir,{recursive:true})
}
await json('.codex-plugin/plugin.json',{name,version,description,interface:{displayName:'方码'}})
await json('.willdeep-plugin/plugin.json',{
  schemaVersion:1,permissions:['clipboard.write'],
  contributes:{
    destinations:[{id:'qrcode',titleKey:'qr.title',icon:'ui/qr.svg',mainPage:'qr.main',defaultPinned:true}],
    pages:[{id:'qr.main',runtime:'localWeb',entryPath:'ui/index.html'}],
    commands:[{id:'qr.open',titleKey:'qr.open',handler:{type:'navigate',destination:'qrcode'}}],
    menus:{commandPalette:['qr.open']}
  }
})
for (const [lang,title,open] of [['zh-Hans','方码','打开方码 · 二维码'],['en','Square QR','Open Square QR'],['ja','方碼','方碼を開く']]) {
  await json('.willdeep-plugin/locales/'+lang+'.json',{'qr.title':title,'qr.open':open})
}
await write('ui/index.html',page)
await write('ui/qr.svg',renderToStaticMarkup(createElement(QrCode,{color:'#087763',size:32})))
const names = ['react','react-dom','scheduler','lucide-react','qrcode','dijkstrajs','jsqr']
const files = {qrcode:'license', dijkstrajs:'LICENSE.md'}
const licenses = await Promise.all(names.map(async p=>p+'\n'+await read('node_modules/'+p+'/'+(files[p]||'LICENSE'))))
await write('ui/licenses.txt',licenses.join('\n').trimEnd()+'\n')
await rm('dist',{force:true,recursive:true})
await rename(target,'dist')
console.log(name,version,Buffer.byteLength(page),'bytes')
