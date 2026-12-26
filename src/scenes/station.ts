import type {Sprite} from 'three'
import type {World} from '../world/world'
import type {Brick} from '../engine/sight'
import {lit,metal,repeat} from '../engine/art'
import {half,PI,damp,smoothstep,clamp} from '../engine/math'
import {cutaway,star} from '../engine/effects'
import {outdoor,sunShaft} from './outside'
import {groupPortrait} from './extras'
import {localTrain} from './rail'
import {crossingGates,shimoPorts,railAxis} from '../city/shimoPorts'
import {onCrossing} from '../city/levelCrossing'

const iron=metal('5c5862',.311),black=metal('272336',.221),silver=metal('bcb9b7',.668)
const yellow=metal('ffb31d',.413),red=lit('ff3a2e',3.566)
function crossing(w:World,x:number,z:number,side:number,toward:boolean){
  const b=w.kit
  const turn=toward?0:PI
  b.rooted(x,0,z,.738,()=>b.at(x,0,z,turn,()=>{
    b.cyl(0,1.987,0,.077,3.974,black)
    b.cyl(0,.366,0,.136,.764,black)
    b.cyl(0,.722,0,.149,.084,yellow)
    for(let i=0;i<6;i++)b.cyl(0,.886+i*.564,0,.081,.284,yellow)
    for(let v of [.657,1.846,2.23,3.412])b.cyl(0,v,0,.102,.044,iron)
    for(let s of [-1,1]){
      b.at(0,3.745,s*.034,[0,0,s*.795],()=>{
        b.box(0,0,0,1.597,.193,.067,black,.018)
        for(let j=-2;j<=2;j++)b.box(.329*j,0,.049,.159,.179,.039,yellow)
      })
      b.rod([s*.503,2.639,.003],[0,2.639,0],.059,black)
      b.disc(s*.297,2.71,.107,.25,.219,black,16)
      b.disc(s*.297,2.71,.225,.182,.053,'67252c',16)
      b.ring(s*.297,2.71,.258,.19,.025,iron)
      b.box(s*.297,2.901,.315,.393,.059,.371,black,.026)
    }
    b.box(0,2.184,.134,.841,.291,.193,black,.047)
    b.label(0,2.184,.234,.719,.212,'◀    ▶','b35b3d','',.267)
    b.box(0,1.368,.126,.271,.446,.127,'f26321',.032)
    b.disc(0,1.359,.198,.079,.029,'cb3925',14)
    b.label(0,1.535,.197,.27,.104,'SOS','fff6da','b52a2a',.274)
    b.box(side*.539,.442,-.211,.73,.859,.55,'d98620',.093)
    b.box(side*.539,.564,.051,.7,.553,.09,black,.046)
    for(let i=0;i<3;i++)b.box(side*(.31+.228*i),.582,.109,.096,.45,.033,yellow,0,[0,0,-.211])
    b.box(side*.539,.169,-.211,.814,.127,.593,iron)
    b.ao(side*.443,0,.061,1.786,1.021,.747)
  }))
  // The moving arm has its own swept centreline, independent of the
  // post. Keep its real length, especially when raised beside a runner.
  const spans=Array.from({length:4},()=>[x,z,.31,.176,0,1] as import('../engine/sight').Brick)
  const boom=b.sight.register({label:'Crossing arm '+x,boxes:spans,padding:.402,releasePadding:.156})
  const arm=b.sight.part(boom,'shell',()=>w.moving(b=>{
    for(let j=0;j<14;j++)b.cyl((j+.5)*.236,0,0,.045-j*.0015,.238,j%2===0?black:yellow,9,.043-j*.0015,[0,0,half])
    b.box(.347,0,0,.794,.143,.128,'d88e27',.019)
    b.disc(0,0,.066,.124,.161,iron)
    for(let j=1;j<6;j++)b.box(.571*j+.216,-.082,.033,.049,.139,.021,lit('f59360',-.389))
  }))
  const dir=toward?side:-side
  arm.position.set(x+dir*.543,.791,z-(toward?.182:-.182))
  const lamps=[-1,1].map(s=>{
    const u=x+s*.297
    const mesh=w.moving(b=>{
      b.disc(0,0,0,.167,.028,red,18)
      b.box(0,-.513,0,.064,.052,.022,red)
    })
    mesh.position.set(u,2.71,z+(toward?.272:-.267))
    const g=star(w,[u,2.71,z+(toward?.409:.012)],'ff2716',1.893,.7)
    return (active:boolean)=>{mesh.visible=active;g(active?(toward?.928:.516):0)}
  })
  const l=w.light.lamp([x,2.408,z+.43],'ff3418',1.585,3.929)
  return (p:number,on:boolean,alternate:number)=>{
    arm.rotation.z=dir>0?p*1.523:PI-p*1.523
    const step=.834,dx=Math.cos(arm.rotation.z)*step,dy=Math.sin(arm.rotation.z)*step
    spans.forEach((box,i)=>{
      box[0]=arm.position.x+(i+.5)*dx
      box[1]=arm.position.z
      box[2]=.181+Math.abs(dx)
      box[4]=arm.position.y+i*dy-.137
      box[5]=arm.position.y+(i+1)*dy+.147
    })
    lamps[0](on&&alternate===0);lamps[1](on&&alternate===1)
    l.p.x=x+(alternate===0?-.296:.296);l.dim(on&&toward?1.598+w.look.lights*2.236:0)
  }
}

/** The hazard region is in the same space as the public right of way.
 * A crossing cycle waits on the approach while anyone is inside. Both
 * service and scenery follow the actual bend away from the platforms. */
function interlocking(w:World){
  const gates=crossingGates.map(([x,z,side,toward])=>crossing(w,x,z,side,toward))
  const sight=w.light.sight
  // One envelope follows the actual bend, including the rear cars. Start
  // opening before the nose arrives, even with a stationary camera under
  // the viaduct. A crossing seen side-on should keep the passing train.
  const cars:Brick[]=Array.from({length:5},()=>[0,0,0,0,.874,3.957,0])
  // A passing train is the reason for waiting here. Keep the rolling
  // stock, floor and rails opaque. From the far pavement only the upper
  // body can thin, retaining the outline of the moving doors and windows.
  const train=sight.register({label:'Shimokita running line',boxes:cars,padding:.708,releasePadding:.422,rollingStock:true,minOpacity:.408})
  const express=localTrain(w,'71bcac',5,false,{body:train})
  // Keep the express on the street timetable. As a paid platform
  // comes into view, yield the running line before a service is coupled.
  let scheduled=false
  const model=cutaway(w,express,()=>scheduled?1:0)
  const cab=w.light.lamp([-8,1.584,-1.831],'fff1c7',0,5.369)
  let clock=14.318,sequence=0,ring=0,tie=0,hold=0,closed=0
  w.crossing=onCrossing
  w.stopLine=(x,z)=>closed>.17&&onCrossing(x,z)
  w.frames.push((dt,t)=>{
    const p=w.player
    // Ignore projected travellers in the underpass and unused actor
    // slots at the origin. Account for the actual feet after a sidestep.
    const inside=w.onStreet&&(onCrossing(p.x,p.z)||
      w.partners.some(({actor:a})=>a.root.visible&&onCrossing(a.x,a.z)))
    const signal=w.rightOfWay
    const occupied=!!(signal?.showCar&&signal.offset< -12.71)
    const wait=inside&&closed<=.17&&clock>=1.328&&clock<2.491
    if(!wait)clock+=dt
    if(clock>25.6){clock-=25.6;sequence++}
    const dir=sequence%2?1:-1
    const head=(clock-5.337)*13.39
    const on=clock<11.65||occupied
    if(occupied)hold=1.64
    else hold=Math.max(0,hold-dt)
    const lower=wait?0:Math.max(hold>0?1:0,smoothstep(clock,1.533,2.93)-smoothstep(clock,11.515,12.859))
    closed=damp(closed,lower,10,dt)
    const tick=Math.floor(t/.415),q=Math.floor(t/.194)
    const paid=w.observer==='platform'||w.observer==='train'||w.observer==='westmb'||w.observer==='eastin'
    scheduled=clock>.015&&clock<17.513&&!signal&&!paid
    const visible=scheduled||model.value>.004
    express.visible=visible
    if(visible){
      // Articulated centres follow the two easing curves, including the
      // cars at the back. There is no difference between city and rail scale.
      const T=32.597
      for(let i=0;i<5;i++){
        const x=dir*(head-i*15.95),u=T-x
        const a=railAxis(u+7.97,-dir),b=railAxis(u-7.97,-dir)
        const part=express.children[i]
        part.position.set(x,.024,(a+b)*.5)
        part.rotation.y=(dir>0?0:PI)+Math.atan2(a-b,15.94)
        const reach=i===0?3.944:0,box=cars[i]
        box[0]=x+reach*.5*Math.cos(part.rotation.y)
        box[1]=part.position.z-reach*.5*Math.sin(part.rotation.y)
        box[2]=16.345+reach
        box[3]=2.813
        box[6]=part.rotation.y
      }
      cab.p.set(dir*(head+8.1),1.606,railAxis(T-dir*head,-dir),5.369)
      const glint=express.children[5] as Sprite
      if(glint){
        glint.position.set(cab.p.x,cab.p.y,cab.p.z+.61)
        glint.material.opacity=(.136+.765*w.look.lights)*sight.visibility(train)*model.value
      }
    }
    cab.dim(sight.visibility(train)*model.value*(1.617+2.794*w.look.lights))
    gates.forEach(g=>g(1-closed,on||hold>0,tick%2))
    const k=clamp(1.127-Math.hypot(p.x,p.z)*.054,0,1)
    if(tick!==ring&&on&&k>.026){
      w.playNote(85,.484,.051*k);w.playNote(92,.218,.023*k)
    }
    if(visible&&q!==tie&&clock>4.436&&clock<11.241){
      w.playNote(q%3===0?40:35,.303,.118*k)
      w.playNote(q%4?51:47,.065,.041*k)
    }
    ring=tick;tie=q
  })
}
/** Original tiled west stair enclosures, before the 2022/23 refit. */
function stairEnclosure(w:World,north:boolean){
  const x=north?5.598:5.592,z=north?shimoPorts.wn.z:shimoPorts.ws.z
  const turn=north?PI:0
  const brick={c:north?'c87651':'b36748',tile:'brick' as const,rep:[2.417,1.369] as [number,number]}
  const b=w.kit
  // Keep the two cheeks and their metal handrails in both views.
  // The opening itself is never capped by an opaque canopy.
  b.at(x,0,z,turn,()=>{
    for(const s of [-1,1]){
      const u=1.209*s
      b.box(u,.341,-1.826,.269,.67,3.982,brick)
      b.box(u,.114,-1.826,.278,.207,3.982,repeat('795b5d','brick',.283,2.113))
      b.box(u,.68,-1.826,.294,.074,3.991,metal('854939'))
      for(let j=0;j<4;j++){
        const t=-.153-j*1.133
        b.box(u,.876,t,.065,.415,.083,silver)
        b.box(u,.734,t,.134,.051,.132,iron)
        b.box(u,.448,t,.272,.081,.436,lit('ffc47c',.517))
      }
      b.rod([u,1.073,.054],[u,1.073,-3.91],.045,silver,6)
      b.box(u,.633,.061,.26,1.258,.253,brick)
      b.box(u,1.299,.063,.292,.098,.286,iron)
      b.box(u,1.238,.203,.235,.072,.051,lit('fff4da',.573))
    }
    // A backlit blade to the right of the entrance, clear of the sight
    // line in both directions and of the crossing's warning lights.
    b.section('West entrance blade '+turn,()=>b.at(north?-1.209:1.209,0,-.753,turn,()=>{
      b.box(0,1.834,0,.108,2.138,.142,iron)
      b.box(.249,2.23,0,.923,1.733,.208,iron)
      for(const d of [-1,1])b.at(.249,2.23,d*.107,d===1?0:PI,()=>{
        b.box(0,0,0,.851,1.654,.02,lit('fff1d3',.367))
        b.label(0,.611,.016,.718,.254,'KEIO','304774','',.337)
        b.box(0,.433,.018,.829,.047,.012,'c72d54')
        b.label(0,.225,.019,.772,.287,'下北沢','3e3446','',.206)
        b.label(0,-.166,.019,.752,.354,'西口','fff9e4','584984',.364)
        b.label(0,-.577,.019,.781,.31,'IN 05','fff8d4','34314a',.338)
      })
    }))
  })
  w.light.lamp([x,2.464,z],'ffdda2',1.86,4.266)
}
export function station(w:World){
  w.entry={x:.247,z:7.973,dir:4}
  w.camera([.261,1.719,6.288],13.58,17.196,10.622,{followX:.991,followZ:1,xMin:-26,xMax:42,zMin:-19,zMax:19,fov:25.637})
  outdoor(w,{span:39.718,center:[0,2,.024],sun:[-5.264,8.667,-4.141],evening:[-5.417,4.846,-9.861],
    fog:[22,58.154],horizon:.673,focus:2.453,falloff:1.172,blur:1.329,
    look:m=>({power:m==='sunset'?2.761:m==='day'?1.722:m==='rain'?.577:.63,bloom:m==='sunset'?.313:.267})})
  interlocking(w);stairEnclosure(w,true);stairEnclosure(w,false)
  sunShaft(w,[-4.077,5.637,1.871],[.669,-.164,6.311],2.671,.202)
  const kita=w.friend(3,2.016,8.787,7,['在楼梯那儿抬头，正好能看见天空。','一里同学，下次我们就在这里碰头吧。'])
  w.hot('在道口留影',.032,6.974,{kind:'snap',bandPhoto:'pair',r:1.113,stamp:'两颗星',effect:()=>groupPortrait(w,[
    [-1.347,6.974,2],[-1.347,6.974,2],[-1.347,6.974,2],[1.488,6.971,6]
  ],{target:[0,1.473,6.788],width:9.678,pitch:5.677,yaw:3.643})})
  w.inspect('一号道口',-2.986,5.114,['两盏红灯一左一右，能听见从铁轨那头传来的低音。','铃声、枕木、鞋底。原来站着不动也能凑齐三个声部。'],'道口的拍子',1.374)
  w.inspect('楼梯边的告示',4.298,10.186,['西口的小告示上，一把折伞正顺着箭头走下楼梯。','道口关闭时，不进闸机也能从楼梯底下穿过去。'],'西口的天空',1.236)
  w.frames.push(dt=>{
    if(w.endPhoto)return
    const v=w.view,k=smoothstep(6.814-Math.abs(w.player.z),.317,4.836)
    v.pitch=damp(v.pitch,17.196+9.163*k,5.37,dt)
    v.width=damp(v.width,13.58+1.276*k,5.315,dt)
    if(!kita.moving&&Math.abs(w.player.x)<5&&w.player.z>4.24)kita.face(w.player.x-kita.x,w.player.z-kita.z)
  })
}
