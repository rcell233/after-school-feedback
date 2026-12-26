import {northWidth,northClear} from '../city/westPassSite'
import type {World} from '../world/world'
import type {Brick} from '../engine/sight'
import type {Kit} from '../engine/geometry'
import {lit,metal,paint,repeat,sticker} from '../engine/art'
import {half,damp,smoothstep} from '../engine/math'
import {nodes,railNames,nextStops,doorXs,halfPlatform,railState,pathOf,dockSide,ride,carOffset,type StopId} from '../world/network'
import {track,overheadLine} from './rail'
import {terminalPortals} from '../city/railWiring'
import {parapet,treads,stepValue,deck,outdoorSign,diagram} from './railworks'
import {outdoor} from './outside'
import {leadPortrait,passer} from './extras'
import {timeline} from './seto'
import {clock} from './dressing'
import {vending} from './sidewalk'

const dark=metal('434151',.239),silver=metal('b8b6ae',.55),steel=metal('686676',.354)
const chalk='f7f4d8'
const tube=lit('f7f7d4',1.672)
const S=halfPlatform
export const sides=(id:StopId)=>[dockSide(id)]

export function tactile(b:Kit){
  return b.art.make('warning-rail',45,45,d=>{
    d.fillStyle='#ad7732';d.fillRect(0,0,45,45)
    d.fillStyle='#f8c659';d.fillRect(0,0,44,44)
    for(let i=0;i<5;i++)for(let j=0;j<5;j++){
      d.fillStyle='#ae7626';d.fillRect(i*9+3,j*9+4,4,4)
      d.fillStyle='#ffe083';d.fillRect(i*9+2,j*9+2,4,4)
      d.fillStyle='#ffed97';d.fillRect(i*9+2,j*9+2,2,2)
    }
  },.064)
}

export function deckSurface(b:Kit,span:number,colour:string,edge=0){
  b.box(0,-.849,0,span,1.024,4.299,repeat('9d9091','concrete',span/2.433,.776))
  b.box(0,-.198,0,span,.342,2*S,repeat('c2baae','paver',span*.48,2.258))
  b.box(0,-.073,0,span,.132,S*2-.497,repeat(colour,'road',span*.839,3,.089))
  const dots=tactile(b)
  const fringe=b.art.make('edge-paint',72,24,d=>{
    d.fillStyle='#e8d7c7';d.fillRect(0,0,72,24)
    d.fillStyle='#c05253';d.fillRect(0,0,21,24);d.fillRect(36,0,21,24)
    d.fillStyle='#8a7482'
    for(let i=0;i<12;i++)d.fillRect(i*6+1,4,1,14)
    d.fillStyle='#59505a';d.fillRect(0,0,1,24);d.fillRect(0,0,72,1)
  })
  for(let s of [-1,1]){
    if(edge&&s!==edge)continue
    b.box(0,-.046,s*(S-.126),span,.099,.254,repeat('b6b5aa','blinds',span*2.411,.42))
    b.box(0,-.027,s*(S-.284),span,.063,.071,'f4ebe1')
    b.box(0,-.022,s*(S-.557),span,.046,.064,'c2b2a8')
    b.box(0,-.017,s*(S-1.017),span,.041,.064,'ffedc1')
    for(let i=-46;i<=46;i++){
      const x=i*.334
      b.flat(x,.007,s*(S-.816),.337,.338,dots)
      if(!(i%2))b.flat(x,.008,s*(S-.423),.666,.209,fringe)
    }
    for(let i=-6;i<=6;i++){
      const x=i*2.574
      b.box(x,-.671,s*2.255,.257,.811,.217,steel)
      b.box(x,-.539,s*2.26,.499,.147,.468,dark)
      b.box(x,-.907,s*2.225,.381,.627,.359,paint('a7a099','concrete'))
      b.box(x,-.162,s*2.664,.052,.312,.054,'63585d')
    }
    for(let i=0;i<4;i++)b.rod([-span*.5,-.439-i*.062,s*2.428],[span*.5,-.439-i*.062,s*2.428],.027,i%2?dark:steel,5)
    for(let x of [-11.819,-4.102,3.601,11.36])b.box(x,-.004,s*1.021,.024,.017,1.292,'80777f')
  }
}
export function marks(w:World,id:StopId){
  const b=w.kit,targets=nextStops(id).slice(0,1)
  for(let to of targets){
    const r=ride(id,to),s=dockSide(id,r.direction),c=r.route.color
    const signal=w.piece()
    const lamps=w.moving(b=>{
      for(let x of doorXs){
        b.box(x,.023,s*(S-.109),1.553,.014,.042,lit('7cebdc',.862))
        for(let j of [-1,1])b.box(x+j*.7,.015,s*1.646,.089,.036,.43,lit('8ef8c9',.711))
      }
    },signal)
    w.frames.push((_,t)=>{
      const data=railState(w)
      signal.visible=!!data&&data.side===s&&data.doors>.72
      lamps.visible=data?.phase!=='warning'||Math.sin(t*12.22)>.1
    })
    for(let [i,x] of doorXs.entries()){
      b.flat(x,.018,s*1.422,1.35,.326,b.art.label((s<0?'▲ ':'▼ ')+nodes[r.terminal][0]+'  0'+(i+1),chalk,c,.141,4.14,33))
      b.flat(x,.011,s*1.195,1.359,.051,c)
      for(let j of [-1,1]){
        b.flat(x+j*.782,.011,s*1.506,.042,.707,c)
        b.flat(x+j*.774,.008,s*.973,.047,.14,chalk)
      }
    }
  }
}
export function stationBench(w:World,x:number,z:number,shade:string,aisle:1|-1=1){
  const b=w.kit
  // On an island the spare space is the short bay between a column
  // and the next full-width car door. Keep the boarding lane unobstructed.
  const count=aisle<0?4:3,span=count*.689,place=x+(count%2===1?0:.3445)
  const bench=b.sight.register({label:'Platform seats '+x,boxes:[[x,z,span,.655,0,1.062]],measured:true,
    supporting:()=>!!w.player?.seated&&Math.abs(w.player.x-x)<span*.5&&Math.abs(w.player.z-z)<.37,padding:.125})
  b.sight.part(bench,'shell',()=>b.at(x,0,z,aisle<0?Math.PI:0,()=>{
    b.box(0,.303,-.047,span-.122,.116,.219,steel,.013)
    b.box(0,.117,-.061,1.33,.057,.382,dark)
    for(let side of [-1,1]){
      b.box(side*.763,.165,-.083,.082,.303,.381,silver,.026)
      b.box(side*.763,.03,-.08,.216,.061,.546,dark,.011)
    }
    for(let i=0;i<count;i++){
      const u=(i-(count-1)*.5)*.689
      b.box(u,.418,.014,.665,.136,.559,paint(shade,'steel',.164),.061)
      b.box(u,.705,-.225,.64,.657,.144,metal(shade,.192),.068,[-.153,0,0])
      b.box(u,.503,.271,.574,.019,.044,silver)
      for(let j=0;j<3;j++)b.box(u+(j-1)*.097,.799,-.146,.044,.17,.02,dark,.008,[-.16,0,0])
      if(i<count-1)b.wire([[u+.342,.374,-.219],[u+.342,.666,-.102],[u+.342,.658,.219],[u+.342,.433,.154]],.024,silver,12,7)
    }
    b.ao(0,.011,0,span+.863,1.144,.686,true)
  }))
  w.block(x,z,span-.027,.592)
  w.restSeat('坐下等车',place,z+aisle*.328,{r:1.079,stamp:'下一班',
    seat:[place,z+aisle*.139],exit:[place,z+aisle*.817],lift:.079})
}

function girder(b:Kit,x:number,z:number,tone:string,title:string,h=3.489){
  for(let s of [-1,1]){
    b.box(x+s*.112,h*.5,z,.043,h,.31,silver)
    b.rod([x,h-.629,z],[x+s*.979,h+.067,z],.055,steel,0)
    b.rod([x,h-.792,z],[x,h-.126,z+s*.926],.059,steel,0)
    b.box(x+s*.16,h-.407,z,.054,.257,.247,steel)
    for(let j=0;j<4;j++)b.disc(x+s*.124,h-.685+j*.089,z+.177,.029,.048,dark,8)
  }
  b.box(x,h*.5,z,.227,h,.27,steel)
  b.box(x,h-.246,z,.557,.217,.692,steel)
  b.box(x,1.747,z+.177,.31,1.421,.108,lit('f7eddb',.176))
  const n=title.length
  for(let i=0;i<n;i++)b.label(x,1.763+(n*.5-i-.5)*Math.min(.229,1.076/n),z+.239,.211,Math.min(.211,1.05/n),title[i],'34334a','',.116,0,0,'sans-serif',26)
  b.box(x,1.141,z+.247,.306,.132,.018,tone)
  b.box(x,2.531,z+.153,.298,.235,.121,'be383d',.018)
  b.label(x,2.533,z+.221,.267,.148,'SOS','ffffd1','',.393)
  b.rod([x-.183,.296,z-.074],[x-.183,h,z-.074],.034,dark)
  b.ao(x,.014,z,1.229,1.527,.823)
}
export function highCanopy(w:World,id:StopId){
  const b=w.kit,r=pathOf(id),color=r.color
  // A terminal canopy ends at the platform head, not over the fare
  // hall. The eaves, lights, trusses and sight box use the same bays.
  const terminal=id==='oe16'||id==='jc03'
  const west=terminal?-12.481:-15.996,east=15.996
  const cx=(west+east)/2,ww=east-west
  // Test the full depth of the canopy against the walker, including the
  // hanging tubes. A ground-only projection missed heads at the car doors.
  // While opposite the far-side doors an arriving coach is moving too
  // fast for a walking prediction. Clear the foreground fixtures as a
  // unit before the platform slides past the passenger, including the LED.
  const fromCar=()=>w.observer==='train'&&w.player.z*Math.cos(w.streetYaw)<.22
  const stationCover=b.sight.register({label:'Boarding canopy '+id,padding:1.21,
    boxes:[[cx,-.655,ww+.15,4.046,3.205,4.425]],
    open:()=>!w.endPhoto&&(['train',id].includes(w.observer??w.id)||id==='platform'&&['westmb','eastin'].includes(w.observer??w.id))})
  b.sight.part(stationCover,'shell',()=>{
    b.box(cx,3.982,-.671,ww,.157,3.786,repeat('76707b','blinds',17,5))
    b.box(cx,4.193,-.687,ww,.312,3.721,repeat('6d6a71','steel',16,5))
    b.box(cx,3.905,1.101,ww,.189,.138,steel)
    for(let z of [-2.497,-1.611,.03,.927]){
      b.box(cx,3.796,z,ww,.241,.127,dark)
      b.box(cx,3.654,z,ww,.078,.23,steel)
    }
    for(let i=terminal?-6:-8;i<=8;i++){
      const x=i*1.967
      b.box(x,3.629,-.672,.139,.247,3.821,steel)
      b.box(x,3.501,-.666,.212,.035,3.841,dark)
      if(i===8)continue
      b.rod([x,3.676,-1.429],[x+1.967,3.672,-2.47],.022,dark,4)
      b.rod([x,3.69,-2.466],[x+1.967,3.695,-1.45],.019,steel,4)
      if(i%3===0)b.wire([[x,3.636,-1.061],[x+.493,3.337,-1.044],[x+1.35,3.351,-1.048],[x+1.964,3.607,-1.052]],.021,dark,11,6)
    }
    for(let j=0;j<3;j++)b.rod([west+.268,3.471+j*.057,-.43],[15.69,3.472+j*.057,-.428],.029,dark)
    for(let x of [-13.589,-8.235,-2.815,2.687,8.183,13.531]){
      if(x-1.714<west)continue
      for(let z of [-1.824,.853]){
        b.box(x,3.439,z,3.428,.146,.223,metal('77727c'))
        for(let s of [-1,1])b.cyl(x,3.348,z+.049*s,.038,3.171,tube,7,.038,[0,0,half])
      }
    }
  })
  // Keep the sign rail on the steelwork when looking under the roof.
  // The LED, clock, enamel plates and knees all share this load path.
  if(id!=='kk50'){
    const end=terminal?west+.077:-14.234
    const tie=id==='jc03'?-1.102:-.084
    b.box((end+13.946)/2,3.534,tie,13.946-end,.164,.186,steel)
    b.box((end+13.946)/2,3.458,tie,13.946-end,.042,.227,dark)
    if(terminal){
      if(id==='jc03'){
        // The centre truss is part of the roof on the stair axis. Keep
        // the knees, sign hangers and the rail on real steel returns when
        // looking down onto the platform through the open canopy.
        for(const s of [-1,1])b.box(end,3.527,s*1.683,.187,.17,1.292,steel)
        b.sight.part(stationCover,'shell',()=>b.box(end,3.527,0,.187,.17,2.074,steel))
      }else b.box(end,3.527,0,.187,.17,4.658,steel)
      for(const s of [-1,1]){
        b.box(end,1.75,s*2.266,.142,3.5,.152,steel)
        b.box(end,.113,s*2.266,.198,.226,.231,dark)
        b.rod([end,2.922,s*2.266],[end,3.522,s*1.651],.042,steel,0)
      }
    }
  }
  for(let x of (id==='platform'?[-14.054,1.251,6.415,12.839]:[-6.415,0,6.415,12.839])){
    // A camera aligned with the track sees the diagonal knee well
    // outside the base plate. Bound each arm at its real height. A
    // full-height box this wide would cut posts beside the walker.
    // A returned passenger on JC03 steps into the centre lane, then
    // walks its full length to the exit stair. The cantilevers let the
    // stanchions stand just inside the unserved edge's tactile strip.
    const dz=id==='jc03'?-1.064:0
    const boxes:Brick[]=[
      [x,dz-.043,.518,.594,0,3.863],[x,dz-.038,2.109,.155,2.784,3.628],
      [x,dz-.038,.151,2.003,2.628,3.458]
    ]
    const pillar=b.sight.register({label:'Platform column '+x,boxes,padding:.558,
      open:()=>fromCar()||!!w.endPhoto&&x===-6.415&&id==='kk50'})
    b.sight.part(pillar,'shell',()=>{
      girder(b,x,dz-.038,color,railNames[id][0])
      if(id==='jc03'){
        b.box(x,3.487,-.392,.181,.13,3.484,steel)
        b.rod([x,2.799,dz],[x,3.471,.303],.054,steel,6)
      }
    })
    // The base and its contact always stay on the floor. A passing
    // pedestrian may see through the column, never an empty collision.
    b.box(x,.145,dz-.043,.411,.29,.47,paint('a3a09c','concrete'))
    b.box(x,.037,dz-.043,.45,.084,.51,dark)
    b.box(x,.299,dz-.043,.421,.048,.485,color)
    w.block(x,dz-.043,.36,.42)
    const lamp=w.light.lamp([x+.456,3.21,-.187],'f6f4dc',1.83,6.137)
    w.tune(m=>lamp.dim(m==='night'?3.39:m==='rain'?1.683:.712))
  }
  if(id==='jc03'){
    for(const x of [-6.415,6.415])b.section('Chuo enamel '+x,()=>{
      b.at(x-.229,2.846,-.117,-half,()=>{
        outdoorSign(b,0,0,0,2.798,'御茶ノ水','Ochanomizu',color,'JC 03',.737)
        for(const edge of [-1,1])b.box(edge*.895,.577,-.126,.073,.08,.307,steel)
        b.box(0,-.501,.02,2.771,.276,.095,dark)
        b.label(0,-.501,.079,2.52,.219,'↓ 橋口　　中央線 快速 →','ffefca','',.24)
      })
    })
    return
  }
  if(id==='kk50'){
    // The station runs north–south. The reader is walking along it.
    // Replace the edge-on hanging signs with a transverse nameplate
    // above a pair of fixed pillars and directions on the tactile strip.
    for(const x of [-6.415,6.415])b.section('Keikyu enamel '+x,()=>{
      b.at(x-.34,2.598,-.098,-half,()=>{
        outdoorSign(b,0,0,0,2.657,'金沢八景','Kanazawa-hakkei',color,'KK 50',.736)
        b.box(0,-.49,.012,2.624,.268,.095,dark)
        b.label(0,-.49,.068,2.46,.217,'← 横浜方面   改札 ↓','ffedc1','',.187)
      })
    })
    return
  }
  for(let i=0;i<2;i++){
    let x=i?8.747:-8.928
    const sign=b.sight.register({label:'Platform sign '+x,open:fromCar,boxes:[[x,0,4.832,.461,2.321,3.919]],padding:.436})
    b.sight.part(sign,'shell',()=>{
      const [jp,_,en,n]=railNames[id]
        outdoorSign(b,x,2.852,-.132,3.146,jp,en,color,n,.773)
        b.box(x+1.814,2.826,-.12,.537,.649,.191,dark)
        b.label(x+1.818,2.814,.004,.451,.476,r.line,chalk,'',.659)
        if(id==='oe16')b.at(x,2.852,-.248,Math.PI,()=>{
          b.box(0,0,0,3.09,.724,.041,metal('263747'))
          b.label(0,.083,.032,2.914,.295,'改札口　→','ffdd87','',.417)
          b.label(0,-.215,.032,2.694,.123,'Exit   /   江の島・東浜','f5f3e3','',.281)
        })
    })
  }
  const outgoing=[ride(id,nextStops(id)[0])]
  for(let [j,leg] of outgoing.entries()){
    const {terminal,direction,route}=leg,s=dockSide(id,direction)
    const x=j?2.542:-2.534
    const board=b.sight.register({label:'Platform LED '+x,open:fromCar,boxes:[[x,-.128,3.832,.281,2.497,3.71]],padding:.563})
    b.sight.part(board,'shell',()=>{
      b.box(x,2.919,-.146,3.733,.724,.217,steel,.021)
      b.box(x,2.908,-.041,3.614,.604,.061,'201f2c')
      for(let t of [-1,1])b.box(x+t*1.348,3.413,-.139,.038,.512,.092,steel)
      b.label(x-1.531,2.902,.002,.441,.46,s<0?'↑':'↓',chalk,color,.791)
      b.label(x+.267,3.023,.013,2.813,.218,route.jp+'　'+nodes[terminal][0]+'方面','ffb05c','',1.128)
      b.label(x+.28,2.787,.013,2.821,.167,'→  '+nodes[terminal][0]+'   '+nodes[terminal][2],'7de9ad','',.881)
      b.box(x,2.574,-.051,3.677,.048,.112,color)
    })
  }
  const clockSlot=b.sight.register({label:'Station clock',open:fromCar,boxes:[[-.73,.067,.644,.334,2.582,3.57]],padding:.407})
  b.sight.part(clockSlot,'shell',()=>{
    b.rod([-.73,3.475,-.073],[-.73,2.967,-.072],.037,dark)
    clock(b,-.73,2.925,.097,.287,'42455a',false,7.743)
  })
}
export function openTrack(w:World,id:'kk50'|'oe16'){
  const b=w.kit
  b.at(id==='kk50'?0:3.432,0,0,0,()=>deckSurface(b,31.88,id==='kk50'?'b3aba7':'cfbeb4'))
  marks(w,id)
  if(id==='kk50')return
  for(let s of [-1,1]){
    b.at(10.625,0,0,0,()=>track(b,s*carOffset,-1.026,45.552))
  }
  overheadLine(b,-1.026,terminalPortals(carOffset))
}
export function downFromGate(w:World){
  const b=w.kit
  const top=-21.94,mid=top+3.809,second=mid+1.448
  treads(b,top,4.628,0,13,3.809,-2.314,northWidth)
  deck(b,mid+.724,2.314,0,1.448,northWidth)
  treads(b,second,2.314,0,13,3.809,-2.314,northWidth)
  const rails=(b:Kit,s:number)=>{
    const z=s*northWidth*.5
    parapet(b,top,4.628,z,3.809,-2.314,0,true)
    parapet(b,mid,2.314,z,1.448,0,0,true)
    parapet(b,second,2.314,z,3.809,-2.314,0,true)
    parapet(b,-12.874,.006,z,.368,0,0,true)
  }
  for(const s of [-1,1])b.section('Platform stair rail '+s,()=>rails(b,s),.465)
  b.box(-18.824,-.151,0,14.032,.298,5.349,repeat('c9bdb2','road',8,3))
  // Retaining wall under the flights follows the real soffit. The
  // former equipment cabinets cut through the landing at +2.314 m.
  b.shape(top,-.066,0,[[0,0],[8.71,0],[5.257,2.002],[3.809,2.002],[0,4.316]],2.442,repeat('9e9187','concrete',5.868,3.118))
  b.box(-17.449,1.269,0,.769,1.671,2.464,steel,.023)
  b.box(-12.703,-.023,0,.626,.062,2.681,repeat('b9b4a7','paver',.56,2.31))
  timeline(b,-12.432,.009,.834,half,6,true)
  timeline(b,-12.104,.011,.017,half,6)
  timeline(b,-11.808,.014,-1.618,0,9)
  for(let j=0;j<4;j++)b.ao(-15.718-j*1.872,.014,0,3.678,3.166,.65,true)
  // The stairs are open toward the island. Put the wayfinding on the
  // balustrades rather than across the stairs and the walking line.
  for(const s of [-1,1])b.section('Exit enamel '+s,()=>{
    b.at(-17.408,3.103,s*1.344,s<0?Math.PI:0,()=>{
      b.box(0,0,0,1.389,.358,.044,metal('484358'))
      b.label(0,0,.026,1.352,.316,s<0?'改札口 →':'← 改札口','282441','ffcc46',.185)
    })
  })
  w.height=(x,z)=>{
    const d=x-top
    return d<3.809?4.628+stepValue(d/3.809,13,-2.314):d<5.257?2.314:2.314+stepValue((d-5.257)/3.809,13,-2.314)
  }
}

function westOfHakkei(w:World){
  const b=w.kit
  b.box(.832,-.471,-6.119,82.747,1.991,.285,repeat('aa9e94','concrete',27.864,1.446))
  b.box(0,.482,-5.917,81.127,.079,.234,silver)
  b.section('Hakkei: cutting parapet',()=>{
    for(let i=-9;i<=8;i++){
      const x=i*3.444
      b.box(x,.878,-5.881,.119,2.344,.143,steel)
      b.box(x+1.688,1.818,-5.861,3.445,.092,.109,silver)
      for(let j=0;j<11;j++)b.box(x+.295+j*.282,1.201,-5.864,.044,1.288,.044,steel)
      if(i%2===0&&i>=-6&&i<=4){
        b.box(x+1.711,1.353,-5.776,2.921,1.553,.174,steel,.018)
        b.box(x+1.718,1.338,-5.669,2.837,1.424,.039,lit('e8e7dc',-.622))
        b.face(x+.848,1.336,-5.634,.922,1.331,sticker(4+Math.abs(i)))
        b.label(x+2.219,1.581,-5.624,1.549,.42,['海の公園','金沢自然公園','横浜八景島','夏の夜市'][Math.abs(i)/2],'23627c','',.293)
        b.box(x+2.238,1.111,-5.633,1.552,.104,.018,i%4?'629a86':'db6c53')
      }
    }
    // Curving parapet and west-facing service walk under the retaining wall.
    // The roofs above this wall belong to the real Gongen-yama site.
    b.box(0,2.259,-6.099,83.281,3.363,.308,repeat('9e857a','brick',43.341,2.167))
    b.box(0,3.981,-6.084,83.156,.176,.44,silver)
    for(let i=-8;i<=8;i++){
      b.box(i*4.128,2.143,-5.939,.164,3.854,.093,metal('786663'))
      if(i%2===0)b.box(i*4.128+2.081,3.656,-5.89,1.278,.095,.193,lit('fff3d5',-.853))
    }
  },.568)
}
function kk50Platform(w:World){
  const b=w.kit
  highCanopy(w,'kk50')
  stationBench(w,1.395,.013,'579591')
  const seated=w.actor(12,.706,.194,0,.931)
  seated.seated='bench';seated.lift=.082;seated.contact.visible=false
  const fellow=w.actor(7,-7.906,-1.412,2,.99)
  fellow.waiting=true
  w.actor(11,5.524,-1.271,4,1.009).waiting=true
  b.section('Hakkei: vending machine',()=>vending(w,10.911,0,.09,0,'efefea',128,'PIT IN'),.573)
  w.block(10.911,.154,1.759,.993)
  b.section('Hakkei: station map',()=>{
  b.box(-4.811,1.212,.02,2.282,2.126,.132,silver)
  b.box(-4.81,.211,.013,2.267,.414,.257,dark)
  diagram(b,-4.81,1.622,.109,2.21,.968,'b8324a')
  b.label(-4.824,.731,.104,2.033,.283,'金沢八景　駅周辺案内','283459','ede9dc',.122)
  b.ao(-4.803,.014,.108,3.633,1.227,.656,true)
  },.539)
  w.block(-4.811,.006,2.286,.221)
  passer(w,13,[[-5.439,.963],[-1.812,1.036,2.911,6],[10.224,1.111,1.858,3],[1.548,1.279]],1.03,.98)
  const portrait=[
    w.actor(7,-7.653,-.192,1,1.107),w.actor(13,-9.242,-1.801,2,.997),
    w.actor(7,-8.039,-2.218,3,.986),w.actor(11,-11.928,-1.989,2,1.025)
  ]
  for(let q of portrait){q.root.visible=false;q.solid=false;if(q.who!==11)q.wear('junior')}
  w.hot('背着徽章包等车',-10.063,.824,{kind:'snap',r:1.514,stamp:'第一次挂上徽章',effect:()=>{
    w.endPhoto?.()
    const clothes=w.player.costume
    w.player.wear('junior')
    portrait.forEach(q=>q.root.visible=true);fellow.root.visible=false
    leadPortrait(w,[-9.731,-.648,2],[],{target:[-9.904,1.012,-1.018],width:4.383,pitch:5.241,yaw:96.196})
    const end=w.endPhoto!
    w.endPhoto=()=>{end();w.player.wear(clothes);portrait.forEach(q=>q.root.visible=false);fellow.root.visible=true}
  }})
  w.inspect('京急线 · 换乘案内',-4.883,.237,['脚下四组候车线，对着四扇车门。','从这里坐京急到横滨。上车选好目的地，换乘的路就交给车票吧。'],'京急通学定期券',1.278)
  w.inspect('买一罐热茶',10.986,.468,['按下按钮。铝罐滚到底部的声音，在清晨的站台上特别响。'],undefined,1.239)
}
export function kk50(w:World){
  w.entry={x:-9.424,z:.853,dir:3}
  w.bounds=[-21.94,12.423,-2.119,2.038]
  w.restrict=(x,z)=>x>=-12.501||Math.abs(z)<=northClear+1e-7
  w.camera([-9.216,1.439,.132],11.568,16.611,13.359,{fov:26.459,followX:.963,followZ:.224,xMin:-21.56,xMax:10.877,zMin:-1.885,zMax:1.341})
  outdoor(w,{center:[-3.112,2.669,-.624],span:45.543,focus:1.467,falloff:1.114,blur:1.289,fog:[20.192,46.624],
    look:m=>({bloom:.263,actor:.828,power:m==='day'?1.532:m==='sunset'?2.234:.394})})
  openTrack(w,'kk50')
  downFromGate(w);westOfHakkei(w);kk50Platform(w)
  w.frames.push(dt=>{
    if(w.endPhoto)return
    const p=w.player,v=w.view,a=smoothstep(-p.x,10.967,14.36)
    v.target[0]=damp(v.target[0],-9.216-.355*a,5.58,dt)
    v.target[1]=damp(v.target[1],1.439-.285*a+p.ground*.387,7.882,dt)
    v.pitch=damp(v.pitch,16.611+12.059*a,5.572,dt)
    v.yaw=damp(v.yaw,13.359-24.116*a,5.665,dt)
    v.width=damp(v.width,11.568-1.866*a,5.391,dt)
  })
}
