export type Pattern = 'coffee' | 'car' | HTMLCanvasElement
const side = 592

function cup(c:CanvasRenderingContext2D){
  const ellipse=(x:number,y:number,r:number,h:number,color:string)=>{c.beginPath();c.ellipse(x,y,r,h,0,0,2*Math.PI);c.fillStyle=color;c.fill()}
  const shape=(p:string,color:string)=>{c.fillStyle=color;c.fill(new Path2D(p))}
  const steam=(x:number,y:number,k:number)=>{
    c.save();c.translate(x,y);c.scale(k,k)
    shape('M0 0 C-48 -35 34 -58 -6 -94 C51 -56 -15 -36 0 0','#fbf8e7')
    c.restore()
  }
  c.fillStyle='#d1eae2'
  c.fillRect(0,0,592,592)
  ellipse(294,298,248,246,'#a3d4c6')
  ellipse(310,448,224,44,'#37736c')
  ellipse(286,424,197,56,'#fff3d8')
  ellipse(282,424,155,39,'#ebb885')
  ellipse(289,419,129,31,'#924730')
  c.lineWidth=34;c.strokeStyle='#ae3820'
  c.beginPath();c.ellipse(449,310,66,58,-.56,0,2*Math.PI);c.stroke()
  c.lineWidth=17;c.strokeStyle='#ff8850';c.stroke()
  shape('M104 226 L455 226 Q449 439 289 448 Q119 446 104 226','#b64125')
  shape('M104 226 L414 238 Q394 436 257 431 Q118 413 104 226','#f16c32')
  shape('M127 269 Q173 294 226 296 Q217 377 245 410 Q142 375 127 269','#ff9854')
  ellipse(279,228,176,58,'#fff4d5')
  ellipse(279,227,157,46,'#632e20')
  ellipse(277,236,143,36,'#9b5029')
  ellipse(274,238,119,28,'#522916')
  shape('M282 252 C172 215 244 212 278 231 C316 202 377 225 282 252','#ffdda6')
  steam(209,182,.97);steam(280,159,1.36);steam(350,178,.87)
}

function car(c:CanvasRenderingContext2D) {
  const path=(d:string,fill:string)=>{c.fillStyle=fill;c.fill(new Path2D(d))}
  const circle=(x:number,y:number,r:number,color:string)=>{
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()
  }
  c.fillStyle='#a3dbda';c.fillRect(0,0,side,side)
  circle(330,222,162,'#ffde82')
  path('M0 289L112 172 210 270 292 201 446 305 520 231 592 277V405H0Z','#4a928d')
  path('M0 324L85 292 220 363 502 293 592 274V430H0Z','#236066')
  c.fillStyle='#e9b578';c.fillRect(0,392,side,200)
  path('M39 423Q268 413 548 423L494 451H92Z','#7f493c')
  path('M52 333L75 279L148 271L211 204Q226 189 271 189H339Q357 191 373 208L437 277L517 304Q546 310 546 349V391H45Z','#b32424')
  path('M52 333L75 279L148 271L211 204Q226 189 271 189H339Q357 191 373 208L437 277L517 304Q540 310 546 351L49 358Z','#fa5130')
  path('M179 270L231 214Q244 205 270 205H281V270Z M299 205H338Q355 207 364 222L406 272H299Z','#183544')
  path('M231 214L254 208L206 270H180Z M314 206H338L376 270H354Z','#76c1bf')
  path('M48 351H544V368H48Z M287 291H318V299H287Z','#ffe7ae')
  path('M485 296L523 306Q542 315 544 337H500Z M36 367H91V388H36Z M495 369H563V391H495Z','#fff7d7')
  for(const x of [154,440]){
    circle(x,381,61,'#172832');circle(x,381,37,'#fff4d1')
    circle(x,381,26,'#71817c');circle(x,381,15,'#182d37')
  }
}

export function background(pattern:Pattern,size:number) {
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=size
  const ctx=canvas.getContext('2d')!
  if(typeof pattern==='string'){
    ctx.scale(size/side,size/side)
    if(pattern==='coffee')cup(ctx)
    else car(ctx)
  } else {
    const {width,height}=pattern
    const cut=Math.min(width,height)
    ctx.drawImage(pattern,(width-cut)/2,(height-cut)/2,cut,cut,0,0,size,size)
  }
  return canvas
}
