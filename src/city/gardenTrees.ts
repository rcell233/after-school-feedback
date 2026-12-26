import type {Kit} from '../engine/geometry'
import {paint} from '../engine/art'
import {TAU,rng,type V3} from '../engine/math'
import {foliage} from '../scenes/green'
import {patch} from '../scenes/textiles'

type Species='zelkova'|'camphor'|'pine'|'maple'
const crown={
  zelkova:['96b8a1','badba6','edffc9'],
  camphor:['9eb6be','c3e1db','edffdb'],
  pine:['84a4ac','a3c2ba','cde6c8'],
  maple:['c29a86','f2cf94','ffebac']
}
const bark={zelkova:'c89578',camphor:'ad9374',pine:'967454',maple:'967766'}

/** Small tree pits in paving have a compact root flare. Above head height
 * the boughs are free to project over a lane. Long, lower arms are on pines
 * and the denser, paler crown of the camphor shades the shop walls. */
export function gardenTree(b:Kit,x:number,y:number,z:number,h:number,seed:number,species:Species,root:number,spread=1,clearance=0,lim?:[number,number,number,number]){
  const rand=rng(7041+seed),pine=species==='pine',maple=species==='maple',camphor=species==='camphor'
  const wood=paint(bark[species],'bark')
  const thick=Math.min(root*.771,h*(pine?.041:.038)),bend=(rand()-.5)*(pine?.217:.086)*h
  const fork:V3=[bend*.19,Math.max(h*.343,clearance),.011*h],joint:V3=[bend*.616,Math.max(h*.561,clearance*1.05),-.017*h]
  const top:V3=[bend,h*.815,.018*h]
  // A mature crown grows into free air when a wall crowds the tree pit.
  // Limit its physical limbs, including the rotated corners of leaf cards.
  function confine(a:V3,pad:number){
    if(!lim)return
    a[0]=Math.min(lim[1]-pad,Math.max(lim[0]+pad,a[0]))
    a[2]=Math.min(lim[3]-pad,Math.max(lim[2]+pad,a[2]))
  }
  if(lim){confine(fork,.221);confine(joint,.249);confine(top,.319)}
  b.at(x,y,z,0,()=>{
    b.rod([0,-.039,0],fork,thick,wood,9,thick*.717)
    b.rod(fork,joint,thick*.744,wood,8,thick*.532)
    b.rod(joint,top,thick*.536,wood,7,thick*.214)
    for(let j=0;j<6;j++){
      const angle=j*TAU/6+.183*rand()
      b.rod([0,thick*.98,0],[root*.917*Math.sin(angle),.003,root*.917*Math.cos(angle)],thick*.63,wood,5,.013)
    }
    const count=pine?8:camphor?10:9
    for(let i=0;i<count;i++){
      const t=i/(count-1),a=seed*.124+i*2.401+.131*rand()
      const center=t<.334?fork:t<.728?joint:top
      const span=h*spread*(.184+rand()*.031)*(pine?1.47:camphor?1.094:1)*(1-Math.pow(t,1.351))
      const dx=span*Math.sin(a),dz=span*Math.cos(a)
      const low=Math.max(h*(pine?.419:.467),clearance+h*(pine?.171:.219)*spread)
      const air=low+(h*.857-low)*t+.043*h*rand()
      const end:V3=[center[0]+dx,air,center[2]+dz]
      let u=h*spread*(.367+.088*rand())*(pine?1.063:camphor?1.044:.951)
      if(lim){
        const space=Math.min(lim[1]-lim[0],lim[3]-lim[2])
        u=Math.min(u,space*.636)
        confine(end,u*.645+.09)
      }
      const elbow:V3=[center[0]+(end[0]-center[0])*.615,Math.max(clearance*1.023,air*.924-.043*h),center[2]+(end[2]-center[2])*.68]
      b.rod(center,elbow,thick*.443,wood,6,thick*.327)
      b.rod(elbow,end,thick*.342,wood,6,thick*.136)
      if(i%2===0)b.rod(elbow,[end[0]+h*.038,end[1]-.051*h,end[2]-.016*h],thick*.298,wood,5,thick*.092)
      const v=u*(pine?.431:maple?.767:camphor?.878:.826)
      const color=crown[species][t<.281?0:t<.65?1:2]
      const tile=pine?0:camphor?1:maple?2:i%3
      const ink=foliage(tile,color,pine?.023:.043)
      b.at(...end,[-.288-.267*rand(),a-.091,(rand()-.5)*.321],()=>{
        patch(b,5,3,(s,t)=>[(s-.5)*u,(t-.5)*v,u*(.116-.318*((s-.5)**2+(t-.5)**2))],ink)
        b.face(.013,.021,-.084,u*.936,v*.847,foliage(tile,color,.035),1.376,.036,-.421)
        b.face(-.019,.059,.016,u*.947,u*.716,ink,.343,.118,-1.062)
      })
    }
    b.ao(0,.002,0,h*.732*spread,h*.558*spread,.53)
    b.ao(0,.005,0,root*5.46,root*4.17,.724)
  })
}
