import {Mesh,ShaderMaterial} from 'three'
import type {World} from '../world/world'
import {color,rng,smoothstep,lerp} from '../engine/math'
import {lit,metal,paint,repeat} from '../engine/art'
import {reflect} from '../engine/water'
import {ochanoBuildings} from '../city/ochanoTowers'
import {ochanoCivic} from '../city/ochanoCivic'
import {ochaMarks,riverStart,riverEnd,waterLevel,type OchaName} from '../city/ochanoPlan'
import {volume} from '../city/mass'
import {outdoor} from './outside'
import {tree} from './green'
import {passer} from './extras'
import {animal} from './animals'
import {handoff} from './ochanoTrial'

function street(w:World,id:OchaName,width:number,pitch:number,yaw:number,height=1.968,dx=.578,dz=-.49){
  const [x,z]=ochaMarks.find(m=>m[0]===id)![2]
  w.entry={x,z,dir:0}
  w.camera([x+dx,w.height(x,z)+height,z+dz],width,pitch,yaw,{
    followX:.969,followZ:.969,fov:25.9,xMin:-66,xMax:64,zMin:-76,zMax:97})
  outdoor(w,{center:[x,2.16,z],span:36,falloff:.988,focus:2.04,blur:1.365,
    look:id==='kandagawa'?m=>({farBlur:.34,fog:m==='day'?'98cdf0':m==='sunset'?'f3be8d':m==='rain'?'8ea3bd':'3a527e'}):undefined})
  ochanoBuildings(w,id)
  ochanoCivic(w,id)
}
function counter(w:World,seed:number,title:string,lines:string[],stamp:string){
  const p=w.city!.plan
  const m=volume(p,p.lots.find(l=>l.seed===seed)!)
  if(!m.access||!m.lot.interior||m.lot.host!==w.id)throw new Error('Missing sales floor at '+m.lot.text)
  const [x,z]=w.frame.local(...m.point(...m.access.service))
  w.hot(title,x,z,{lines,stamp,r:1.62,h:1.316})
  return m
}

export function ochano(w:World){
  street(w,'ochano',18.889,18.942,-53.259,2.451,1.417,-1.147)
  w.frames.push(()=>{
    const {x,z}=w.player,v=w.view
    const approach=(1-smoothstep(z,-5.161,5.629))*smoothstep(x,-3.176,5.184)
    const east=smoothstep(x,-9.631,7.791)
    v.width=lerp(15.471,19.926,approach)
    v.pitch=lerp(22.817,17.681,approach)
    v.yaw=lerp(lerp(31.309,-36.493,east),-55.765,approach)
    v.target[1]=lerp(1.891,2.798,approach)
    v.target[0]=w.entry.x+lerp(-.753,1.153,east)+.434*approach
  })
  w.inspect('消火栓的红圆牌',7.094,16.72,[
    '找银行的时候，只看见乐器店。找乐器店的时候，还是只看见乐器店。',
    '过了前面那条小路，第二家有一扇贴满折扣价的玻璃门。'
  ],'红色的路标',1.45)
  w.inspect('半把琴的倒影',10.167,8.316,[
    '橱窗里的木吉他缺了一小块。退后半步，才发现那是自己背上琴袋的轮廓。'
  ])
  passer(w,13,[[8.891,6.982,3.07,2],[8.751,14.93,.9,0],[8.816,21.854,2.29,2],[9.096,19.09,3.86,2],[8.997,8.407,3.5,2]],1.131,.926)
  passer(w,11,[[-9.316,27.728,1.746,6],[-8.911,19.55,1.4,6],[-8.79,8.714,4.19,6],[-9.007,14.633,2.307,6]],1.036,.972)
  passer(w,7,[[9.156,-7.262,3.172,2],[8.395,-6.81],[8.118,3.973],[15.664,3.691,1.175,0],[28.689,4.126,2.3,0],[8.031,3.985],[8.442,-6.811]],1.227,.99)
}
/** Gorge masonry, overhanging greenery, the red Marunouchi truss with passing
 * subway car, and the distant Hijiribashi arch close the river cut cleanly under
 * clear anime daylight aerial perspective (zero milky fog soup). */
function kandagawaGorge(w:World){
  const stone=repeat('8a8175','sandstone',16,3.2)
  const masonry=repeat('726b67','brick',28,3.6)
  const concrete=paint('9c958b','concrete',.16)
  const railMetal=metal('466866',.44),iron=metal('42404e',.48)
  const crimson=metal('c82f2c',.36),crimsonDark=metal('8f1f20',.42)
  const tunnelNorth=riverEnd-.91,tunnelSouth=riverStart+.91
  const r=rng(1208)
  const bank=w.moving(b=>{
    // Extend north & south retaining walls cleanly beyond Hijiribashi.
    b.box(96,waterLevel+5.6,riverEnd-1.45,56,11.6,1.1,stone)
    b.box(96,waterLevel+5.6,riverStart+1.45,56,11.6,1.1,stone)
    // Weathered stone pilasters, mossy waterline bands, and lush 3D gorge greenery.
    for(const edge of [riverEnd,riverStart]){
      const sign=edge===riverEnd?1:-1
      b.box(58,waterLevel+.45,edge+sign*.12,98,1.1,.52,'4f6152')
      b.box(58,waterLevel+2.25,edge-sign*.35,98,.38,1.1,concrete)
      for(let x=14;x<=98;x+=6.4){
        b.box(x,waterLevel+3.4,edge-sign*.18,.84,7.2,.68,concrete)
        if(x<88){
          const bx=x+1.8,bz=edge-sign*(1.2+r()*.65)
          b.oval(bx,waterLevel+2.85,bz,3.3+r()*1.2,2.2+r()*.8,2.5+r()*.7,r()>.45?'588248':'709958',8)
          b.oval(bx+1.4,waterLevel+3.75,bz-sign*.45,2.7+r()*.9,1.9+r()*.7,2.2,r()>.5?'4b7240':'82a862',8)
        }
      }
      for(let x=15;x<=82;x+=8.6){
        const z=edge-sign*(1.95+r()*.7)
        tree(b,x,waterLevel+3.0,z,5.0+r()*1.8,Math.round(x*17+sign*9),0,.98)
      }
    }
    // South gorge embankment shelf between river parapet and JR cutting.
    b.box(68,waterLevel+2.6,riverStart+1.8,118,5.6,3.6,masonry)
    b.box(68,waterLevel+5.3,riverStart+1.7,118,.42,3.9,concrete)
    b.box(-46,waterLevel+2.6,riverStart+1.8,72,5.6,3.6,masonry)
    // South cutting retaining wall under the street edge (closes skyline gap).
    // The deck already owns the strip between x = -10.8 and 10.8.
    // Recess both wings below the rail crossing and pavement.
    b.box(68.9,-4.019,-3.65,116.2,7.762,.85,masonry)
    b.box(-46.4,-4.019,-3.65,71.2,7.762,.85,masonry)
    // River continuation below & beyond Hijiribashi into clean blue horizon haze.
    b.flat(106,waterLevel-.04,(riverEnd+riverStart)*.5,48,riverStart-riverEnd+1.6,paint('3e7b84','concrete',.28))
    // Iconic Marunouchi Line vivid crimson steel truss bridge crossing the Kandagawa.
    const mx=29.5,mz=(riverEnd+riverStart)*.5,mSpan=riverStart-riverEnd+2.6
    b.box(mx,waterLevel+4.45,mz,4.8,.72,mSpan,iron)
    b.box(mx,waterLevel+4.84,mz,4.1,.12,mSpan,'5d585e')
    for(const s of [-1,1]){
      const ux=mx+s*2.28
      b.box(ux,waterLevel+6.25,mz,.26,.3,mSpan,crimson)
      b.box(ux,waterLevel+4.92,mz,.26,.28,mSpan,crimsonDark)
      for(let z=riverEnd-.4;z<=riverStart+.4;z+=2.9){
        b.box(ux,waterLevel+5.58,z,.22,1.38,.2,crimson)
        if(z+2.9<=riverStart+.5)b.rod([ux,waterLevel+4.92,z],[ux,waterLevel+6.25,z+2.9],.085,crimson,6)
      }
    }
    // Keep the transverse bracing BELOW the running rails. The former
    // waist-high cross ties cut through every passing carriage.
    for(let z=riverEnd+1.2;z<=riverStart-1.2;z+=5.8)b.box(mx,waterLevel+4.052,z,4.6,.18,.22,crimsonDark)
    for(const s of [-1,1])b.box(mx+s*.572,waterLevel+4.929,mz,.081,.068,mSpan,railMetal)
    for(const [edge,dir] of [[tunnelNorth,1],[tunnelSouth,-1]]){
      b.box(mx,waterLevel+2.3,edge,5.8,4.9,2.6,concrete)
      b.box(mx,waterLevel+6.41,edge-dir*.14,3.34,3.44,.18,'261f34')
      b.box(mx,waterLevel+8.63,edge,5.8,1.29,1.22,stone)
      b.box(mx,waterLevel+9.34,edge,6.12,.164,1.48,concrete)
      for(const s of [-1,1]){
        b.box(mx+s*2.265,waterLevel+6.35,edge,1.27,3.41,1.312,stone)
        b.box(mx+s*1.602,waterLevel+6.376,edge+dir*.075,.201,3.43,1.316,concrete)
        b.box(mx+s*1.427,waterLevel+7.64,edge+dir*.526,.154,.123,.24,lit('ffd98b',1.1))
      }
      b.box(mx,waterLevel+8.02,edge+dir*.056,3.42,.273,1.367,concrete)
    }
    // Iconic Hijiribashi (聖橋) concrete arch bridge framing the eastern gorge vista.
    const hx=54,hz=(riverEnd+riverStart)*.5,hSpan=riverStart-riverEnd+8.5,hW=10.6
    b.box(hx,-.45,hz,hW,.9,hSpan,concrete)
    for(const s of [-1,1]){
      b.box(hx+s*(hW*.5-.18),.62,hz,.28,1.15,hSpan,railMetal)
      for(let j=0;j<6;j++){
        const lz=riverEnd+1.5+j*4.2
        b.cyl(hx+s*(hW*.5-.2),2.2,lz,.08,3.2,iron,7)
        b.oval(hx+s*(hW*.5-.2),3.85,lz,.34,.34,.34,lit('ffe3ad',-1.4),8)
      }
    }
    // Parabolic concrete arch ribs + spandrel columns under Hijiribashi.
    const segs=16,archSpan=riverStart-riverEnd-.8
    for(let i=0;i<segs;i++){
      const t0=i/segs,t1=(i+1)/segs
      const z0=riverEnd+.4+t0*archSpan,z1=riverEnd+.4+t1*archSpan,zm=(z0+z1)*.5
      const yAt=(t:number)=>waterLevel+2.2+7.8*(1-(2*t-1)*(2*t-1))
      const y0=yAt(t0),y1=yAt(t1),ym=(y0+y1)*.5
      const pitch=Math.atan2(y1-y0,z1-z0),segLen=Math.hypot(z1-z0,y1-y0)
      b.box(hx,ym,zm,hW-.4,1.1,segLen+.22,concrete,0,[-pitch,0,0])
      const colH=Math.max(0,-.8-ym)
      if(colH>.35)for(const s of [-1,1])b.box(hx+s*(hW*.42),ym+colH*.5,zm,.72,colH,.56,concrete)
    }
    // Clean sunlit Ochanomizu / Akihabara city silhouettes behind Hijiribashi.
    const silhouettes:[number,number,number,number,number,string][]=[
      [74,-64,14,22,12,'8b9eb2'],[90,-66,18,28,14,'96aac0'],
      [76,-20,16,24,14,'8e9fb0'],[92,-22,18,30,16,'98aac0'],
      [82,-43,12,18,10,'9fb2c4'],[96,-44,16,25,18,'a4b6c8']
    ]
    for(const [sx,sz,sw,sh,sd,col] of silhouettes){
      b.box(sx,waterLevel+sh*.5+1.5,sz,sw,sh,sd,paint(col,'concrete',.08))
    }
  })
  reflect(bank)
  // Animated Tokyo Metro Marunouchi Line 2000-series red subway train gliding across the gorge truss.
  const metro=w.moving(b=>{
    const body=paint('c42b29','steel',.42),roof=metal('a7abb5',.46),hvac=metal('868b96',.36)
    const trim=metal('c3c7cf',.48),glass=paint('243547','glass',.66,.18),cabGlass=paint('1c2938','glass',.68,.16)
    const under='252732',band='ece6da',accent='2b2d38'
    for(let c=0;c<3;c++){
      const cz=(c-1)*8.85
      // Underframe skirt & twin bogies.
      b.box(0,.3,cz,1.94,.42,8.1,under)
      for(const bz of [-2.55,2.55])b.box(0,.22,cz+bz,2.08,.32,1.65,'1d1f29')
      // Sleek vermilion carbody with beveled eaves & crisp waist livery.
      b.box(0,1.52,cz,2.24,2.04,8.42,body,.12)
      b.box(0,2.34,cz,2.28,.13,8.44,band)
      b.box(0,2.24,cz,2.28,.045,8.44,accent)
      b.box(0,.62,cz,2.27,.07,8.43,trim)
      // Curved-step brushed-aluminum roof & rooftop HVAC units.
      b.box(0,2.58,cz,1.98,.14,8.25,roof,.05)
      for(const az of [-2.1,2.1]){
        b.box(0,2.71,cz+az,1.08,.14,1.95,hvac,.03)
        b.box(0,2.79,cz+az,.78,.03,1.55,'5c616d')
      }
      // Side facades: dark-tinted recessed windows & brushed-steel double sliding doors.
      for(const s of [-1,1]){
        const sx=s*1.125
        b.box(sx,1.68,cz,.03,.76,7.92,'1c2330')
        for(const dz of [-3.42,-1.22,1.22,3.42]){
          b.box(sx+s*.015,1.68,cz+dz,.025,.66,1.08,glass)
          b.box(sx+s*.028,1.88,cz+dz,.015,.035,1.08,trim)
        }
        for(const dz of [-2.38,0,2.38]){
          b.box(sx+s*.012,1.42,cz+dz,.025,1.66,.98,trim)
          b.box(sx+s*.024,1.68,cz+dz,.02,.68,.84,glass)
          b.box(sx+s*.032,1.42,cz+dz,.014,1.66,.035,accent)
        }
      }
      // Inter-car rubber gangway bellows.
      if(c<2)b.box(0,1.48,cz+4.42,1.58,1.92,.46,'2a2d36')
      // Lead & tail cab wraparound windshield, destination sign & lights.
      if(c===0||c===2){
        const dir=c===2?1:-1,ez=cz+dir*4.22
        b.box(0,1.72,ez,1.84,.82,.06,cabGlass)
        b.box(0,2.24,ez+dir*.01,.76,.16,.05,lit('ffd88a',.6))
        for(const lx of [-.66,.66])b.box(lx,1.02,ez+dir*.015,.22,.14,.04,c===2?lit('fff2c8',1.2):lit('e6383e',.8))
      }
    }
  })
  metro.traverse(o=>{
    if(!(o instanceof Mesh)||!(o.material instanceof ShaderMaterial))return
    const m=o.material
    // The rest of the block shares the original material. Keep its live
    // lighting uniforms but compile clipping only for the moving cars.
    const clipped=new ShaderMaterial({uniforms:m.uniforms,vertexShader:m.vertexShader,fragmentShader:m.fragmentShader,
      side:m.side,transparent:m.transparent,depthWrite:m.depthWrite,forceSinglePass:true})
    clipped.defines={...m.defines,TRACK_WINDOW:1,TRACK_START:tunnelNorth,TRACK_END:tunnelSouth}
    o.material=clipped
  })
  reflect(metro)
  // Distant-LOD JR Chuo/Sobu railway cutting bed so the south gorge never drops
  // into bare sky when the JR platform are not actively streamed.
  const cutting=w.moving(b=>{
    const trackY=-7.35
    b.box(68,trackY-.55,-16.8,118,1.1,26.8,repeat('7a7270','road',44,10))
    for(const tz of [-25.8,-22.2,-14.6,-11.0]){
      b.box(68,trackY+.04,tz,118,.12,1.65,repeat('655f5e','paver',58,1))
      for(const s of [-1,1])b.box(68,trackY+.12,tz+s*.54,118,.07,.06,iron)
    }
    for(let x=14;x<=106;x+=16){
      b.box(x,trackY+5.2,-17.5,.28,.34,24.5,iron)
      for(const pz of [-29.2,-18.0,-5.4])b.box(x,trackY+2.6,pz,.34,5.4,.34,iron)
    }
    // Distant Ochanomizu station platform canopies visible from the bridge.
    for(const pz of [-22.5,-11.0]){
      b.box(50,trackY+1.1,pz,42,1.4,4.2,concrete)
      b.box(50,trackY+4.3,pz,40,.28,4.6,paint('b7b2ac','steel',.22))
    }
  })
  w.frames.push((_dt,t)=>{
    cutting.visible=w.onStreet&&!w.neighbours.some(n=>(n.id==='jc03')&&n.visibleMix>.5)
    const phase=((t+5.5)%18)/18
    const z=lerp(riverEnd-16,riverStart+16,phase)
    metro.position.set(29.5,waterLevel+4.9,z)
    metro.visible=z>tunnelNorth-13.15&&z<tunnelSouth+13.15
  })
  // Override the narrow-street city fog distance on the open Kandagawa bridge
  // vista so the crimson Marunouchi truss & lush gorge stay crisp and vibrant.
  w.beforeDraw.push(()=>{
    if(!w.active)return
    const scale=w.mode==='rain'?.58:w.mode==='night'?.82:1
    const haze=color(w.mode==='day'?'9ad0f2':w.mode==='sunset'?'f3be8d':w.mode==='rain'?'8ea3bd':'3a527e')
    for(const set of [w,...w.neighbours]){
      if(!set.city)continue
      set.light.common.mist.value.set(56*scale,168*scale)
      set.light.common.haze.value.copy(haze)
    }
  })
}
export function kandagawa(w:World){
  street(w,'kandagawa',17.763,36.367,-116.697,1.087,2.131,1.356)
  kandagawaGorge(w)
  w.frames.push(()=>{
    const v=w.view,{x,z}=w.player,side=smoothstep(x,-8.691,8.192)
    const east=side*(1-smoothstep(z,-24.661,-12.937))
    v.yaw=lerp(lerp(27.948,-48.286,side),-119.72,east)
    v.target[0]=w.entry.x+lerp(-1.896,2.342,side)
    v.target[2]=w.entry.z+lerp(-.541,1.342,east)
    v.fov=lerp(26.741,32.02,east)
    v.pitch=lerp(30.731,39.621,east)
  })
  w.inspect('桥栏和铁轨',10.135,-23.863,[
    '底下的电车一节节驶进站台。风裹着车轮声，从镂空的栏杆里挤进来。',
    '桥南边就是御茶之水桥口。沿着那排街灯上街，就能看到乐器行。'
  ],'铁道的和声',2.173)
  w.hot('听水面上的回声',10.302,-40.586,{kind:'listen',r:2.058,lines:[
    '哼出刚才路过唱片店时听到的最后三个音。对岸又轻轻唱了一遍。'
  ],effect:()=>[64,69,66,64,69,66].forEach((n,i)=>w.pluck(n,.677,i<3?.092:.029,i*.231+(i>2?.428:0),.722,0,i<3?-.42:.58))})
  passer(w,11,[[-8.572,-6.647,2.13,6],[-9.015,-34.813,3.822,6],[-9.024,-59.123,1.746,0]],1.356,.933)
  passer(w,12,[[9.364,-57.463,2.384,2],[8.605,-34.245,3.5,2],[8.619,-12.33,1.92,2]],1.121,.967)
}
export function meidai(w:World){
  street(w,'meidai',13.393,19.313,-65,1.703,1.31,-.22)
  handoff(w)
  w.frames.push(()=>{
    const v=w.view,east=smoothstep(w.player.x,-10.321,8.221)
    v.yaw=lerp(46.06,-65,east)
    v.target[0]=w.entry.x+lerp(-1.092,1.31,east)
    v.width=lerp(14.897,13.393,east)
  })
  w.inspect('收购告示',10.008,35.824,[
    '「旧琴欢迎估价。琴盒、保修卡请一并带来。」',
    '琴盒可以，保修卡……十年前搬家时，妈妈说过她会收好。'
  ],undefined,1.216)
  w.inspect('二手乐器部',-10.083,45.91,[
    '最角落那把琴，琴头上有个小小的月牙形磕痕。价格标签背面写着「已预订」。'
  ],'隔街的二手琴',1.56)
  w.inspect('被划掉的公演日',7.386,44.795,[
    '候车亭的玻璃上留着半张传单。演出改期了，空白处还贴着手绘地图。',
    '连便利店的屋顶是什么颜色都画了出来。怕有人走丢吧。'
  ])
  w.inspect('红色雨棚下的楼层表',10.064,50.076,[
    '一楼有弦、背带和拨片。顺着靠右的木楼梯上去，可以试琴，也可以请店员帮忙把琴装好。',
    '从这里往车站方向走，黑泽乐器的试音室在柜台后面。'
  ],undefined,1.062)
  passer(w,12,[[8.81,27.903,2.16,2],[9.116,31.034,4.129,2],[8.71,43.2],[8.9,51.647,2.782,2],[8.925,65.387,4.01,2],[8.771,42.94],[8.834,34.13,1.07,2]],1.051,.921)
  passer(w,13,[[-8.335,42.316,1.086,6],[-8.979,55.8,3.657,6],[-8.397,69.341,1.812,6]],1.186,.978)
}
export function suruga(w:World){
  street(w,'suruga',14.243,27.104,5.264)
  const cafe=counter(w,2126,'今日的深焙咖啡',[
    '「只剩吧台里面的位子，可以吗？」',
    '从那里刚好看清店主翻唱片。他把杯把也转了半圈，朝向我这边。'
  ],'一颗深焙豆')
  const turntable=cafe.point(2.813,-cafe.access!.counter-.286)
  w.hot('听唱片的 B 面',...w.frame.local(...turntable),{kind:'listen',h:1.24,r:1.47,
    lines:['一声轻轻的沙响。钢琴把最后一拍让给了贝斯。','纸套上夹了一行小字。「这边才是我喜欢的。」'],
    effect:()=>[52,59,66,68,71,69,66,47,49].forEach((n,i)=>
      w.pluck(n,i<4?.931:.478,.065,[0,.024,.043,.061,.425,.702,.825,1.285,1.549][i],.443,0,i<7?-.165:.178))})
  counter(w,2136,'翻一翻旧谱',[
    '书脊都压平了。副歌上一排密密麻麻的铅笔记号，到了间奏，只有一句「这里看鼓手」。',
    '「想抄的话，铅笔在那边。别把原来的字擦掉啊。」'
  ],'铅笔的指挥')
  w.inspect('录音室的价目表',-39.464,36.991,[
    '平日六点前进场，学生可以多用半小时。价目表边上的钟，快了五分钟。'
  ],undefined,1.48)
  w.inspect('一百日元的旧书',-37.317,37.781,[
    '最上面一本是爵士和弦。里面夹着一张御茶之水到高圆寺的旧车票。'
  ])
  animal(w,1,[[-43.194,39.571],[-38.705,39.18],[-35.849,38.328],[-36.681,39.983]],'旧书摊的猫',.91)
  passer(w,11,[[-33.131,71.775,3.538,4],[-33.408,52.003],[-33.425,38.577,1.578,6],[-33.4,16.826,2.63,6]],1.158,.976)
}
export function nichidai(w:World){
  street(w,'nichidai',14.573,23.721,11.26)
  counter(w,2176,'修琴师的工作台',[
    '手工锉刀按粗细排成一列。小纸条上写着「调弦的时候，别盯着人家看呀」。',
    '我移开视线。玻璃上，修琴师正偷偷看我有没有在看。'
  ],'修琴师的纸条')
  w.hot('空出来的一小时',31.974,47.664,{kind:'listen',h:1.364,r:1.423,
    lines:['门口的预约表刚擦掉一格。','门后传来两声鼓棒轻敲。隔着墙，也能听清第二下是怎么抢了半拍。'],
    effect:()=>{w.pluck(72,.066,.038,0,.214);w.pluck(72,.062,.034,.284,.214)}})
  w.hot('看旧城图',39.712,33.765,{h:1.291,r:1.512,lines:[
    '图上这条蓝线是神田川。沿着河岸找到御茶之水桥，才认出画里的路口。','桥没怎么变。变得最多的，是车站前的招牌。']})
  w.hot('橱窗外的一页诗',39.712,41.553,{h:1.291,r:1.523,lines:[
    '晒白了的书页上写着「清晨，第一辆电车摇过铁桥」。','后半行被一张旧车票压着。有人在旁边用铅笔添了四个音符。'],stamp:'铁桥上的四个音'})
  w.inspect('贝斯专门馆',27.934,28.197,[
    '橱窗前有两个并排的额头印。一个高，一个低。'
  ])
  animal(w,2,[[37.879,44.871],[38.938,43.907],[38.854,38.396],[38.997,31.337],[37.928,36.792]],'穿过小巷的猫',.964)
  passer(w,7,[[34.221,30.871,2.8,6],[34.197,46.568,3.412,6],[34.19,60.326,1.464,6],[34.116,68.36,2.746,6]],1.066,.977)
}
