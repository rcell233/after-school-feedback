import type { Kit } from '../engine/geometry'
import { rng, sample } from '../engine/math'
import { foliage } from './green'
import { metal,sticker } from '../engine/art'

/** Tree in the side street. Broad hand-inked leaf lobes and the ochre outline
 * are drawn in pigment space; stains and paper remnants sit over the paint. */
export function treePainting(b:Kit){
  const p=b.art.make('tree wall',576,512,d=>{
    const r=rng(103)
    d.fillStyle='#efe5cc'
    d.fillRect(0,0,576,512)
    const varying=(x:number,y:number,c:string[])=>{
      const g=d.createLinearGradient(x,y,x+32,y+139)
      c.forEach((k,i)=>g.addColorStop(i/(c.length-1),'#'+k))
      return g
    }
    const ink='#4b4646'
    const line=(s:string,col:string,w:number)=>{
      d.lineCap='round';d.lineJoin='round';d.lineWidth=w;d.strokeStyle=col
      d.stroke(new Path2D(s))
    }
    const shape=(s:string,col:string|CanvasGradient,w=4,c=ink,echo=true)=>{
      const path=new Path2D(s)
      if(echo){
        d.save();d.translate(-5,7)
        d.fillStyle='#e5d57e';d.fill(path);d.restore()
      }
      d.fillStyle=col;d.fill(path);d.lineWidth=w;d.strokeStyle=c;d.lineJoin='round';d.stroke(path)
    }
    const leaf=(x:number,y:number,k:number,a:number,j=0)=>{
      d.save();d.translate(x,y);d.rotate(a);d.scale(k,k)
      const g=varying(-24,-77,j?['e3efb6','85cdb6','66aea0','c9e5a2']:['a9d9c7','60c2ac','c8e9b3','f1efa0'])
      shape('M-78 -21 Q-101 -52 -66 -46 Q-81 -79 -33 -56 Q-40 -77 -12 -62 Q-1 -103 17 -65 Q54 -93 40 -57 Q94 -71 69 -35 Q108 -36 84 -4 C117 -11 101 35 72 26 Q76 46 57 38 Q69 90 31 49 Q36 80 12 58 C2 91 -9 78 -9 56 Q-45 91 -33 49 Q-57 79 -58 39 Q-111 72 -78 27 Q-121 39 -92 7 Q-123 -13 -78 -21Z',g,4.65/k)
      line('M-63 14 Q-49 -10 -16 -15 M-26 41 Q1 29 9 14 M31 -21 Q51 -17 57 -2','#f6f9d9',4.9)
      line('M-69 -24 Q-44 -28 -26 -45 M12 -54 Q20 -24 40 -38 M30 22 Q57 26 62 9','#a0dac2',3)
      d.restore()
    }
    leaf(104,126,1.14,.18)
    leaf(202,111,1.4,-.33,1)
    leaf(292,186,1.18,.258)
    leaf(461,92,1.651,.55,1)
    leaf(554,186,.895,.36)
    leaf(342,36,1.34,-.2)
    leaf(162,2,1.037,.65)
    leaf(88,211,.812,.17,1)
    leaf(225,219,1.07,-.211)
    shape('M266 512 Q334 502 369 466 C407 426 413 302 412 214 Q381 164 293 137 C216 105 130 101 48 160 Q68 130 141 106 Q36 95 -15 51 Q43 82 127 84 Q95 48 96 23 Q137 78 169 86 Q218 88 269 101 Q202 63 204 34 Q250 82 301 103 Q372 129 404 165 Q406 95 360 37 Q402 69 419 119 Q432 53 415 -5 L473 -11 Q448 72 464 133 Q534 102 575 25 L581 67 Q548 124 486 159 Q534 185 579 153 L579 183 Q539 203 482 186 C506 273 495 356 534 444 Q547 479 583 492 L580 522Z',varying(401,259,['c09072','b0785e','895a4e']),5)
    shape('M338 512 Q387 502 415 431 Q413 491 388 512Z','#664443',.3,'#644642',false)
    line('M302 503 Q366 494 391 445 M460 414 Q451 474 434 508 M485 426 Q499 472 544 498','#74463e',5)
    line('M424 321 Q432 218 418 193 M405 177 Q333 117 301 119 M241 101 Q149 82 64 140 M469 142 Q542 114 568 61','#daa086',4)
    line('M295 132 Q273 159 248 196 M276 150 L201 166 M128 115 Q109 165 91 171 M402 208 Q349 186 329 151 M352 119 Q328 70 295 35',ink,5)
    for(let [x,y,s,a,t] of [[-19,26,1.256,.6,0],[32,1,.91,.094,1],[343,14,.875,-.26,0],[546,8,1.49,.11,1],[563,222,.671,.44,1],[333,196,.802,.529,1],[368,158,.502,.119,0],[488,52,.59,-.051,0]])leaf(x,y,s,a,t)
    d.save()
    d.globalAlpha=.36
    for(let i=0;i<153;i++){
      const x=r()*576|0,y=r()*512|0
      d.fillStyle=r()>.5?'#9c775939':'#fff6ee47'
      d.fillRect(x,y,1+r()*4,13+r()*104)
    }
    for(let i=0;i<23122;i++){
      d.fillStyle=sample(['#493c4a44','#ffefc647','#fcf7e998','#ebc98069'],r())
      d.fillRect(r()*576|0,r()*512|0,1+r()*2|0,1+r()*3|0)
    }
    d.restore()
    for(let i=0;i<2600;i++){
      d.fillStyle=sample(['#342b3759','#5b4a3444','#6c775852','#653c3029'],r())
      d.fillRect(r()*576|0,511-r()**4*24|0,1+r()*4,1+r()*5)
    }
  })
  b.face(0,2.88,.008,6.48,5.76,p)
  // The drain pipe has been painted over. The two thin boundary lines are raised on the tube.
  const x=-1.126
  b.cyl(x,2.937,.087,.077,5.874,metal('e2d5be',.228),14)
  for(let [y,h,c] of [[3.003,.029,'6a5752'],[3.507,.961,'c8e2ae'],[4.419,.878,'7dc6ad'],[4.861,.026,'534947']] as const)b.cyl(x,y,.087,.078,h,c,14)
  for(let j of [.232,1.792,3.694,5.581])b.cyl(x,j,.087,.086,.037,metal('ae9f86'))
  for(let j=0;j<7;j++)b.face(x+.032*(ramp(j)-.5),1.103+j*.118,.169,.103,.118,sticker(j),0,.341*Math.sin(j))
  b.box(-2.834,3.042,.044,.19,.262,.071,'b9aa95',.009)
  b.box(-2.834,3.05,.084,.178,.228,.033,'ddd6c7')
  b.cyl(-2.993,2.516,.043,.023,5.052,metal('ae9c87',.289))
  const rand=rng(4312)
  for(let i=0;i<42;i++){
    const u=-3.7+5.842*rand(),h=4.95+Math.sin(u*2.7)*.381+rand()*1.139+.221*u
    const size=.46+rand()*.983
    b.face(u,h,.197+rand()*.15,size*1.33,size,foliage(i%3,'afcfaa',.025),.138*rand(),rand()*.659-.332,-.187)
    if(i%4===0)for(let j=0;j<4;j++)b.face(u+.073*Math.sin(j*14),h-.414-j*.136,.383,.395-j*.039,.49-j*.02,foliage(0,'98c49a',.023),-.066,.439*Math.sin(j*7))
  }
}
const ramp=(j:number)=>.5+.5*Math.cos(j*157)
