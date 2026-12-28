import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {lit,metal,paint,repeat,sticker} from '../engine/art'
import {half,PI} from '../engine/math'
import {treads,deck,parapet,signBar,pier} from '../scenes/railworks'
import {timeline} from '../scenes/seto'
import {baseDeck,upperDeck,climb,stepGoing,stepRise,crest,eastRun,westRun,rest,deckEdge,highEast,highWest,turnZ} from './westPassSite'
const silver=metal('a19ea7',.675),ink=metal('333644'),black=metal('414654',.463),light=lit('fff6ce',-1.78),green='8bcd89'
const span=10*stepGoing,h=10*stepRise,cyan=metal('287d89')
function stairs(b:Kit,[left,right]:[number,number]){
  const x=(left+right)*.5,width=right-left
  b.at(x,baseDeck,climb,-half,()=>{
    treads(b,0,0,0,10,span,h,width)
    treads(b,span+rest,h,0,10,span,h,width)
    b.box(span+rest*.5,h-.194,0,rest,.386,width,ink)
    b.flat(span+rest*.5,h+.002,0,rest,width-.046,paint('bfb3a3','pavement'))
    for(const s of [-1,1]){
      b.section('West passage stair rail '+x+'/'+s,()=>{
        parapet(b,0,0,s*width*.5,span,h)
        parapet(b,span,h,s*width*.5,rest)
        parapet(b,span+rest,h,s*width*.5,span,h)
        for(const y of [.782,.997])b.rod([span-.013,y+h,s*(width*.5-.135)],[span+rest+.017,y+h,s*(width*.5-.135)],.033,silver)
      },{padding:.51,releasePadding:.19})
      const side=s*width*.5
      for(const [u,v] of [[0,0],[span+rest,h]]){
        b.box(u+span*.5,v+h*.5-.351,side,Math.hypot(span,h)+.151,.314,.171,black,0,[0,0,Math.atan2(h,span)])
        b.box(u+span*.5,v+h*.5-.13,side+s*.052,Math.hypot(span,h),.064,.077,cyan,0,[0,0,Math.atan2(h,span)])
      }
    }
  })
  timeline(b,left+.176,baseDeck,climb-.544,0,Math.floor(width/.328),true)
  timeline(b,left+.176,upperDeck,crest+.522,0,Math.floor(width/.328),true)
}
function terminalRoof(b:Kit){
  const x=(westRun[0]+eastRun[1])*.5,z=(crest+deckEdge)*.5
  const span=eastRun[1]-westRun[0],depth=deckEdge-crest
  b.at(x,upperDeck,z,0,()=>{
    const N=8,unit=span/N
    // Glass, bracing and the windbreak on each side move as one.
    // Leave the solid toe plate and bearings visible from the street.
    for(const s of [-1,1]){
      const v=s*(depth*.5-.075)
      b.section('West passage windbreak '+s,()=>{
        for(let i=0;i<=N;i++){
          const u=i*unit-span*.5
          if(s<0&&(u< -span/2+3.185||u>span/2-1.942))continue
          b.box(u,1.481,v,.122,3.039,.139,black)
          b.box(u,.152,v,.198,.304,.203,silver)
          b.box(u,.982,v,.167,.09,.167,silver)
          if(i===N||s<0&&u+unit>=span/2-1.903)continue
          b.box(u+unit*.5,.523,v,unit-.123,.934,.069,repeat('88979e','steel',2,.749))
          if(i%2===1)b.box(u+unit*.5,.636,v-s*.048,unit-.14,.148,.03,cyan)
          for(const k of [-1,1])b.box(u+unit*.5,.974,v+k*.06,unit,.055,.054,silver)
          b.box(u+unit*.5,2.52,v,unit-.133,.524,.045,paint('a3c4cf','glass',.732,-.338))
          b.rod([u+.056,1.061,v],[u+.412,2.706,v],.033,silver,7)
          b.rod([u+unit-.056,1.061,v],[u+unit-.412,2.706,v],.033,silver,7)
        }
      },.609)
      const a=s<0?westRun[1]-x:-span/2,end=s<0?eastRun[0]-x:span/2
      b.box((a+end)*.5,.108,v,end-a,.205,.146,ink)
      b.box((a+end)*.5,.164,v+s*.088,end-a,.061,.066,cyan)
    }
    b.section('West passage standing seam roof',()=>{
      for(let i=0;i<=N;i++){
        const u=i*unit-span*.5
        b.box(u,2.891,0,.147,.167,depth+.161,silver)
        if(i%2===1){
          b.box(u,2.772,0,.171,.094,1.853,black)
          b.box(u,2.702,0,.128,.05,1.688,light)
        }
      }
      for(const s of [-1,1]){
        b.box(0,3.237,s*(depth*.249),span+.405,.141,depth*.519,repeat('606775','blinds',span*.593,1.154),0,[s*.111,0,0])
        b.box(0,3.081,s*depth*.49,span+.551,.239,.207,ink)
        b.box(0,3.138,s*(depth*.5+.108),span+.537,.116,.056,silver)
      }
      b.box(0,3.329,0,span+.391,.057,.137,silver)
    },.975)
    b.box(0,-.306,0,span+.278,.209,depth+.117,black)
    for(const s of [-1,1])b.box(0,-.475,s*(depth*.5-.275),span,.276,.224,ink)
    b.label(0,-.212,depth*.5+.067,3.852,.276,'金 沢 八 景 駅　自由通路','e9f1eb','',.336)
  })
  // No columns on the tracks. The two abutments take the load.
  for(const u of [-128.164,-105.465]){
    b.box(u,4.753,z,.616,8.758,1.061,repeat('b6aea1','concrete',.785,4.423),.083)
    b.box(u,8.717,z,2.366,.631,2.087,paint('ac9d95','concrete'),.107)
    b.box(u,8.976,z,2.884,.264,2.853,black)
    b.cyl(u-.381,4.711,z+.339,.061,8.341,silver)
  }
}
export function westPass(w:World){
  const b=w.kit,f=w.frame,[ox,oz]=f.local(0,0)
  b.at(ox,-f.y,oz,-f.angle,()=>{
    stairs(b,eastRun);stairs(b,westRun)
    const midX=(westRun[0]+eastRun[1])*.5,midZ=(crest+deckEdge)*.5
    deck(b,midX,upperDeck,midZ,eastRun[1]-westRun[0],deckEdge-crest)
    deck(b,(-128+westRun[1])*.5,baseDeck,turnZ,westRun[1]+128,3.632)
    deck(b,highWest,baseDeck,(-23.925+climb)*.5,westRun[1]-westRun[0],climb+23.925)
    b.section('West passage lower landing',()=>parapet(b,-128,baseDeck,-27.549,westRun[1]+128))
    parapet(b,-128,baseDeck,-23.925,westRun[0]+128)
    parapet(b,westRun[0],baseDeck,-23.925,climb+23.925,0,-half)
    b.section('West passage lower return',()=>parapet(b,westRun[1],baseDeck,-27.557,climb+27.557,0,-half))
    for(const [u,s] of [[westRun[0],-1],[eastRun[1],1]]){
      b.section('West passage end screen '+s,()=>{
      parapet(b,u,upperDeck,crest,deckEdge-crest,0,-half)
      for(let j=0;j<2;j++){
        b.box(u,1.641+upperDeck,crest+.724+j*1.457,.091,1.027,1.292,ink)
        b.at(u-s*.069,upperDeck+1.641,crest+.724+j*1.457,-s*half,()=>b.face(0,0,0,1.166,.92,sticker(s>0?9+j:3+j)))
      }
      },.563)
    }
    b.section('West passage railway guard',()=>parapet(b,westRun[1],upperDeck,crest,eastRun[0]-westRun[1]))
    timeline(b,-125.511,upperDeck,-14.008,0,59)
    timeline(b,-125.448,baseDeck,-22.777,half,10)
    for(let j=0;j<16;j++)b.flat(-126.172+j*1.302,upperDeck+.009,midZ,.019,2.837,'827d81')
    for(const [x,s] of [[highEast,1],[highWest,-1]]){
      b.flat(x,upperDeck+.013,midZ,.487,.444,paint('e1b346','mesh'))
      b.flat(x-1.473*s,upperDeck+.011,midZ+.685,1.612,.443,b.art.label(s>0?'←　西 口':'京急線　→','fffcdf','317774',.081,4,45))
    }
    b.section('West passage park gate',()=>{
      b.at(-126.762,baseDeck,turnZ,half,()=>signBar(b,0,2.478,0,2.959,'権現山公園','GONGENYAMA PARK',green,'↑'))
      b.box(-126.763,baseDeck+1.391,-27.374,.153,2.856,.154,black)
      b.box(-126.763,baseDeck+1.391,-24.099,.153,2.856,.154,black)
    },.651)
    b.section('West passage stair signs',()=>{
      b.at(-125.476,baseDeck+2.844,climb,PI,()=>signBar(b,0,0,0,2.859,'駅東口・京急線','East Exit / Keikyu',green,'↑'))
      b.at(highEast,baseDeck+2.773,climb,PI,()=>signBar(b,0,0,0,1.908,'西口・公園','West Exit',green,'↑'))
      b.box(highEast,baseDeck+3.172,climb,2.21,.149,.27,black)
      // Both flights are visible from the outside. Print the return
      // direction on the back of the suspended panels too.
      for(const [x,y,width,word,key] of [[highEast,2.773,1.908,'西 口','West Exit'],
          [-125.476,2.844,2.859,'東口 ・ 京急線','East Exit   /   Keikyu']] as const){
        b.label(x,y+.089,climb+.092,width-.171,.247,word,'fffcda','39706a',.363)
        b.label(x,y-.159,climb+.093,width-.214,.127,key,'f7f4db','',.779)
      }
    },.651)
    // Read across the railway, like the gates: the flight to the west exit is on the left.
    b.flat(highEast,baseDeck+.016,-23.327,1.328,.502,b.art.label('← 西 口','ffffe8','478076',.11,2.643,51),half)
    terminalRoof(b)
    b.section('West passage portal',()=>{
      for(let s of [-1,1]){
        b.box(highWest+s*1.411,baseDeck+1.389,climb,.144,2.95,.131,silver)
        b.box(highEast+s*.909,baseDeck+1.463,climb,.128,3.083,.112,silver)
      }
      b.box(-125.491,baseDeck+3.184,climb,3.153,.153,.287,ink)
    },.651)
    // Shallow steelwork above the western wire, with the legs outside
    // the moving train. The deep concrete diaphragm fouled the collector.
    b.box(-125.982,baseDeck-.538,-24.681,4.226,.363,4.903,repeat('87848c','steel',2.112,2.417))
    pier(b,-128.019,.082,-24.676,5.472,.196)
  })
  const [x,z]=f.local(-113.464,-14.728)
  w.inspect('隔着玻璃数铁轨',x,z,['进站时听见的广播还在桥下响。','从海这边数起，第一、第二站台在近处。往横滨去的是第三、第四站台。'],'站在列车上方',1.737)
  const [u,v]=f.local(highEast,-23.288)
  w.inspect('东西自由通道',u,v,['去山上不用过闸。沿绿色的西口标志上楼，跨过铁轨再下去。','往横滨的电车在检票口里面。'],'闸机旁的岔路',1.137)
}
