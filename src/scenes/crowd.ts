import type {Object3D} from 'three'
import type {Kit} from '../engine/geometry'
import type {World} from '../world/world'
import {PI,rng,sample,type V3} from '../engine/math'
import {lit,metal,type Dye} from '../engine/art'
import {glow} from '../engine/effects'

/** A back-facing crowd painted six pixels to a head radius. The hair silhouette,
 * collar and coloured rim carry further than a face seen from the back. */
function spectator(b:Kit,j:number):Dye{
  const c=['29283f','322539','40333d','382e47','20213b','34293c','292642','483a40'][j%8]
  const shirt=['645868','35364d','785461','82727a','384059','485475','423457'][j%7]
  const ink='#130f26',coat='#'+shirt,hair='#'+c
  return b.art.make('crowd/'+j,42,64,d=>{
    d.translate(20,0)
    const p=(c:string,x:number,y:number,w:number,h:number)=>{d.fillStyle=c;d.fillRect(x,y,w,h)}
    const oval=(c:string,x:number,y:number,w:number,h:number)=>{
      for(let i=-h;i<=h;i++){
        const n=Math.round(w*Math.sqrt(1-i*i/(h*h)))
        p(c,x-n,y+i,1+2*n,1)
      }
    }
    const girl=j%3!==2,bag=j%3===1
    for(let s of [-1,1]){
      p(ink,4*s-3,38,7,23);p(girl?'#76565e':'#393144',4*s-2,39,5,18)
      if(girl){p('#353048',4*s-2,52,5,9);p('#514058',4*s-2,43,4,3)}
      p(ink,5*s-3,59,8,4);p('#524151',5*s-2,60,6,2)
      p(ink,9*s-3,26,6,14);p('#553c50',9*s-2,27,4,13)
      p('#856675',10*s-1,33,2,7);p(ink,10*s-1,40,2,1)
    }
    oval(ink,0,26,12,6);oval(coat,0,26,11,5)
    p(ink,-9,30,19,12);p(coat,-8,29,17,13)
    p('#47334b',-7,34,2,8);p('#594056',6,34,2,9)
    for(let i=0;i<9;i++){
      const u=8+(girl?Math.floor(i/4):0)
      p(ink,-u,39+i,u*2+1,1);p('#30283d',-u+1,39+i,u*2-1,1)
      if(i===5||i===7)p('#473954',-u+1,39+i,u*2-1,1)
    }
    if(girl)for(let x=-7;x<=7;x+=4)p('#221f33',x,40,1,7)
    for(let s of [-1,1]){p('#53485e',s*11-1,25,2,8);p('#a57874',10*s,24,1,3)}
    if(bag){
      for(let s of [-1,1])p(ink,s*6-1,22,3,12)
      oval(ink,0,33,9,7);p(ink,-9,32,19,10);p('#3a3150',-8,31,17,10)
      p('#645376',-6,32,13,1);p(ink,-5,36,11,4);p('#594458',-4,36,9,3)
      p('#a27570',-5,35,2,2)
    }else{
      p('#635163',-6,36,8,1);p('#41354b',-4,37,8,1)
      if(j%2){p('#312740',-7,22,14,6);p('#66596f',-6,26,12,2)}
    }
    p('#ad7b70',-4,16,9,7);p(ink,-3,17,7,4)
    oval(ink,0,13,11,11);oval(hair,0,13,10,10)
    oval('#241d32',0,16,9,7);oval(hair,0,12,10,8)
    if(j%4===1||j%6===0){
      for(let i=0;i<17;i++){
        const a=Math.round(Math.sin(i*.27+j)),u=10-(i>>3)
        p(ink,a-u,i+15,2*u+1,1);p(hair,a-u+1,i+15,2*u-1,1)
        p('#554259',a-u+2,i+15,1,1)
      }
      for(let x=-7;x<8;x+=3)p('#221d32',x,28,1,5)
    }else if(j%4===2){
      oval(ink,8,8,4,6);oval('#433648',8,8,3,5)
      p('#82637d',9,5,2,1)
    }else{
      for(let s of [-1,1])p(ink,s*9,14,2,6)
      if(j%5===1){p(hair,-6,3,4,2);p('#765869',-4,1,1,5)}
    }
    for(let i=-9;i<=9;i++){
      const y=3+Math.round(i*i/14)
      p('#785e60',i,y,1,i<1?2:1)
      if(i>-5&&i<0)p('#b17b68',i,y,1,1)
    }
    p('#5e4758',-7,10,4,1);p('#72525d',-3,9,2,1);p('#533e55',3,10,4,1)
  })
}

/** Painted figures are flat. Seen from the side of the hall a row of them
 * was a bunch of sticks, so they stand in four sets an eighth of a turn
 * apart and only the one that faces the lens is there. */
export function facing(w:World,parent:Object3D,draw:(b:Kit,turn:number)=>void){
  const sets=[0,1,2,3].map(n=>w.moving(b=>draw(b,n*PI/4),parent))
  w.frames.push(()=>{
    const n=((Math.round(w.streetYaw/(PI/4))%4)+4)%4
    for(const [i,g] of sets.entries())g.visible=i===n
  })
}
/** Loose phases, not a single wall of moving heads. Each section has its own
 * shadows, sway and glow stick pivot anchored at shoulder height. */
export function audience(w:World,visible:()=>boolean){
  const b=w.kit,r=rng(618),root=w.piece(),tints=['bbb8c4','bcacc4','d7c2b8','a698ac','c8b0b6']
  const rows:Array<[number,number,number,Dye]>[]=Array.from({length:5},()=>[])
  const sticks:V3[]=[]
  for(let s of [-1,1])for(let j=0;j<7;j++)for(let k=0;k<7;k++){
    const z=2.219+j*.706+r()*.166
    const x=s*(1.166+k*.724+r()*.124+(j%2)*.192)
    const h=1.474+.337*r()
    const p=spectator(b,Math.floor(r()*16))
    rows[Math.floor(5*r())].push([x,z,h,{...p,c:sample(tints,r()),glow:.399,noShadow:true}])
    if((k+3*j+(s===1?2:0))%8===0)sticks.push([x+s*.264,h*.609,z+.051])
  }
  for(const [k,line] of rows.entries()){
    const g=w.moving(b=>{
      for(let [x,z] of line)b.ao(x,.003,z,.991,.802,.752)
    },root)
    facing(w,g,(b,turn)=>{
      for(let [x,z,h,p] of line)b.face(x,h*.502,z,h*42/64,h,p,turn+.05*Math.sin(x*41+z*17))
    })
    w.frames.push((dt,t,beat)=>{
      const amp=w.show?.127:.021
      g.position.y=amp*Math.max(0,Math.cos(beat*PI*2+k*.619))**2
      g.position.x=Math.cos(beat*PI*.5+.77*k)*amp*.659
    })
  }
  for(let [i,at] of sticks.entries()){
    const c=sample(['ffbe61','ffd06d','ffdd80','ff7556'],r())
    const g=w.moving(b=>{
      b.rod([0,0,0],[.041,.578,.042],.052,'503b51',7,.032)
      b.cyl(.042,.619,.037,.042,.192,metal('856065'),7)
      b.cyl(.043,.869,.041,.027,.339,lit(c,4.672),8)
    },root)
    g.position.set(...at)
    const shine=glow(w,[.047,.874,.049],1.33,c,.681,'glow',g)
    w.frames.push((dt,t,beat)=>{
      g.rotation.z=(w.show?.459:.247)*Math.sin(beat*PI*.5+i*.67)+.183*Math.cos(i*.532)
      g.rotation.x=-.428+.221*Math.sin(beat*PI*.5+i)
      shine.material.opacity=.754+.235*Math.sin(i+t*2.39)
    })
  }
  w.frames.push(()=>{root.visible=w.show||visible()})
  return root
}
