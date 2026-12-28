import type {World} from '../world/world'
import {lit,metal,paint,repeat} from '../engine/art'
import {half,damp,smoothstep} from '../engine/math'
import {outdoor} from './outside'
import {locator} from './crossings'
import {vending} from './sidewalk'
import {timeline} from './seto'
import {passer} from './extras'
import {steel,dark,silver} from './metropolis'
import {floorGuide} from './platformFixtures'
import {omeBusStop} from '../city/koenjiSurvey'

const warm='fff3ce',red='ce3b44',ink='373347',gold='ffd149'
const poleMetal=metal('695d68'),tube=lit('fff5de',-1.458)
// The red band, stair nosings and glazed parapets belong to one entrance.
// The open air continues along the first flight. There is no second station
// house on the north pavement, and no solid box over the passenger.
function umezato(w:World){
  const front=6.534,z=15.972,b=w.kit
  b.at(front,0,z,-half,()=>{
    b.box(0,.013,.174,2.66,.04,.354,repeat('c8b79f','blinds',4,1))
    timeline(b,-1.147,.037,.539,0,8,true)
    for(const side of [-1,1]){
      const x=side*1.46
      b.box(x,.177,-3.316,.223,.348,6.682,repeat('d7c9b8','paver',.21,4.32))
      b.box(x,.358,-3.316,.209,.066,6.681,red)
      // The street-side guard is open steelwork. A solid panel is
      // appropriate only on the far side, behind the nameplate.
      if(side<0)b.box(x,.814,-3.316,.051,.936,6.66,paint('7aafbd','glass',.426,.194))
      else for(const h of [.592,.8,1.051])b.box(x,h,-3.316,.026,.026,6.646,silver)
      b.box(x,1.364,-3.316,.124,.055,6.78,silver)
      b.rod([x-side*.103,.931,.023],[x-side*.103,.931,-6.644],.032,silver)
      for(let i=0;i<6;i++)b.box(x,.831,-1.323*i,.119,1.121,.082,steel)
    }
    b.box(0,.626,-6.758,3.146,1.232,.24,repeat('ccbaa5','paver',2.7,.92))
    b.box(0,1.253,-6.758,3.146,.074,.291,silver)
    b.box(0,.924,-6.624,3.061,.143,.048,red)
  })
  // Cantilever the sign over the north rail, clear of the kiosk awning.
  // Its posts stay behind the tile return and outside the stair opening.
  b.at(front+.303,0,z-1.27,0,()=>{
    for(const u of [0,3.521]){
      b.box(u,1.586,-.362,.141,3.164,.158,metal('aaa6ad'))
      b.box(u,.367,-.362,.272,.724,.268,repeat('aaa49e','concrete',.3,.66))
      for(const y of [2.417,3.061])b.box(u,y,-.214,.141,.091,.315,steel)
    }
    b.box(1.757,2.739,0,3.971,1.083,.189,dark,.03)
    b.box(1.757,2.739,.101,3.898,1.007,.074,lit('eee9df',-.36))
    b.box(1.757,2.324,.153,3.902,.136,.041,red)
    b.disc(.298,2.789,.17,.334,.032,red)
    b.disc(.298,2.789,.19,.285,.031,'fff8e8')
    b.label(.298,2.789,.224,.404,.384,'M',ink,'',.043)
    b.label(1.874,2.941,.169,2.023,.403,'新高円寺駅',ink,'',.067)
    b.label(1.874,2.566,.17,2.177,.172,'Shin-koenji Sta.',ink,'',.086)
    b.label(3.29,2.813,.178,.592,.727,'1',ink,gold,.191)
    b.box(1.757,2.172,.098,3.626,.069,.184,tube)
    b.at(-.218,2.724,-.065,-half,()=>{
      b.box(0,0,0,1.122,.973,.087,steel)
      b.label(0,0,.056,1.052,.902,'M 03','fffcec',red,.43)
    })
  })
  w.light.lamp([front+1.9,2.09,z-.981],warm,1.84,5.127)
  b.section('M03 · blue dispenser',()=>vending(w,5.872,.005,z-2.981,0,'3761b0',12,'WATER'))
  w.inspect('车站旁的自动贩卖机',5.586,z-2.18,['探进取物口，是一瓶没见过的弹珠汽水。','和昨天一样，她把硬币按顺序排在手心里。'],'上学的零钱',1.288)
  timeline(b,front-.539-13*.328,.013,z,0,13)
  floorGuide(b,3.387,.038,z-1.001,'→ 梅里口','2b6d91',1.763)
}
const white=metal('efeadf')

export function ome(w:World){
  const b=w.kit
  // The south plaza connects the subway to the school route by the red postbox.
  w.entry={x:1.416,z:8.0,dir:0}
  w.camera([1.416,1.807,7.6],13.603,19.194,-24.0,{followX:.799,followZ:.962,xMin:-128,xMax:93,zMin:-89,zMax:147,fov:25.64})
  outdoor(w,{span:46.763,center:[-.557,1.711,.08],fog:[26.717,58.776],focus:2.007,falloff:.934,blur:1.41,horizon:.687})
  umezato(w)
  floorGuide(b,1.124,.038,16.634,'← 秀華高校 ・ 松ノ木','865060',2.717)
  w.inspect('五日市街道的方向',-.491,16.86,['五日市街道从青梅街道一路向南。','沿街往南走，到路口右转，再往左拐。经过红邮筒和松之木公园，前面就是校门。'],'校门外的岔路',1.723)
  b.noCast(()=>{
    b.section('Ome junction overhead sign',()=>locator(b,-7.46,5.61,-5.962,0,'市ヶ谷　新宿 →','五日市街道　梅里 ↓','2c73bb',1.048,3.175),.67)
    b.cyl(-7.514,2.484,-5.949,.061,5.702,steel,9)
  })
  const [stopX,stopZ]=omeBusStop
  b.at(stopX,0,stopZ,0,()=>b.section('Ome bus stop',()=>{
    b.cyl(0,1.539,0,.053,3.095,poleMetal,9)
    b.cyl(0,.167,0,.258,.347,steel,12,.23)
    b.box(0,1.341,0,.861,1.476,.125,white,.045)
    b.label(0,1.891,.08,.792,.224,'新高円寺駅',ink,'ffd550',.159)
    for(let j=0;j<11;j++)b.box(0,1.67-j*.085,.075,.685,.039,.019,j%3?'a59989':'498389')
    b.disc(0,2.65,0,.472,.096,red)
    b.disc(0,2.65,.056,.407,.054,ivory)
    b.label(0,2.66,.101,.699,.316,'バス停',red,'',.224)
  },.683))

  passer(w,11,[[-12.463,-9.291],[1.231,-9.617,1.37],[5.174,-9.281],[-7.17,-9.26]],1.176,.963)
  passer(w,7,[[4.59,15.791,2.01],[-.463,14.055,.19],[-3.053,15.651],[-5.565,19.567,5.816],[-1.919,14.331,1.33],[1.43,15.66]],1.25)
  passer(w,12,[[.72,16.197,2.43,5],[.688,-7.78,2.698,4],[2.711,-16.474,2.191],[1.138,-13.975],[.44,-6.958]],1.248,.97)
  w.frames.push(dt=>{
    if(w.endPhoto)return
    const p=w.player,v=w.view,k=smoothstep(Math.abs(p.z),6.501,15.593),door=k*smoothstep(p.x,-3.156,3.386)*(1-smoothstep(Math.abs(p.x-4.762),3.572,7.262))
    v.pitch=damp(v.pitch,31.151-11.077*k,5.544,dt)
    v.width=damp(v.width,16.347-3.927*k+.937*(1-door),6.137,dt)
    v.yaw=damp(v.yaw,9.471-53.391*door,5.666,dt)
    v.target[0]=damp(v.target[0],2.789+.964*door,5.619,dt)
    v.target[1]=damp(v.target[1],1.426+.371*k,5.192,dt)
    v.target[2]=damp(v.target[2],14.623+.428*k,6.617,dt)
  })
}
const ivory='fff7d9'
