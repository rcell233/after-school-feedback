import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {half,PI,rng} from '../engine/math'
import {paint,repeat,metal} from '../engine/art'
import {gutter,manhole} from './road'
import {pot,blackPine,hedge} from './green'
import {passer} from './extras'
import {vermilion,cinnabar,brackets,palaceRoof,karahafu} from './temple'
import {berthProps} from '../city/enoshimaEastPlan'
import {quayY,streetY,seaY} from '../city/enoshimaSite'

const metalCap=metal('687079',.437)
const cutStone=paint('aaa698','sandstone',.117),plaster=paint('e5ddc9','stucco')
const tar='453c46'
const random=rng

/** A hand-cut fishing quay. Cleats and cargo sit against the parapet,
 * leaving the clear channel shared with the occasional delivery van. */
function quayside(b:Kit){
  const rng=random(6619)
  for(const [x,z,W,D,key]of berthProps){
    b.at(x,quayY,z,.001,()=>{
      b.ao(0,.008,0,W+.348,D+.433,.572,true)
      if(key==='post'){
        b.box(0,.074,0,W,.151,D,paint('806959','steel'),.021)
        b.cyl(0,.276,0,.107,.303,tar,8,.089)
        b.cyl(0,.412,0,.131,.071,metalCap,9)
        b.rod([-.181,.331,0],[.174,.331,0],.037,tar,6)
        for(let j=0;j<3;j++)b.ring(0,.181+j*.039,0,.101,.024,'cb9161',[half,0,0],11)
      }else if(key==='rope'){
        for(let j=0;j<9;j++){
          const a=j*2.47
          b.ring(-W*.182+.019*Math.sin(a),.05+j*.043,.018*Math.cos(a),D*.286+rng()*.047,.031,j%3?'c19c73':'a58363',[half+.066*Math.cos(a),.078*j,.02],14)
        }
        for(let i=0;i<4;i++)b.oval(.147*W+rng()*.128,.125+(i%2)*.178,(i-1.5)*.083,.261,.213,.329,i%3?'e28d3b':'ede3bd',7,[.21,.826*i,.13])
      }else if(key==='chill'){
        for(let j=0;j<2;j++){
          b.at((j-.5)*.604,0,0,j?.062:-.066,()=>{
            b.box(0,.229,0,.588,.458,.596,paint(j?'7fa1b7':'e2e0d4','steel'),.036)
            b.box(0,.474,0,.608,.078,.626,'d5d2c6',.019)
            b.label(0,.244,.303,.467,.119,'湘南漁協','254073','',.089)
            for(const s of [-1,1])b.box(.181*s,.416,.032,.047,.053,.612,'496982')
            b.flat(0,.518,0,.213,.253,'f4efe2',.311)
          })
        }
      }else{
        for(let j=0;j<3;j++){
          const x=(j-1)*.633
          for(let k=0;k<2+j%2;k++){
            const y=.097+.213*k
            b.box(x,y,0,.597,.206,.582,paint(j?'3c7291':'c9804a','steel'))
            b.box(x,y+.094,0,.634,.037,.596,j?'82b0bc':'f5c785')
            for(const s of [-1,1]){
              for(let u=-2;u<=2;u++)b.box(x+u*.104,y,s*.293,.061,.076,.021,'2d4852')
            }
          }
          b.oval(x,.514+.207*(j%2),0,.512,.231,.469,paint(j%2?'456c60':'596461','cloth'),7)
          for(let i=0;i<5;i++){
            const a=.117*(i-2)
            b.wire([[x+a,.438,.287],[x+a,.594+.207*(j%2),.083],[x+a,.62+.207*(j%2),-.071],[x+a,.438,-.277]],.012,'a2ae83',7,4)
          }
        }
      }
    })
  }
  // Continuous salt staining changes shade with the high-water band.
  for(const [l,r,z]of [[-74.511,-59.735,-116.813],[-41.44+2.798,-32.444,-117.82]]){
    for(let j=0;j<24;j++){
      const x=l+(j+.5)/24*(r-l)
      const edge=z+(l< -50?-.115*(r-x)/(r-l):0)
      const h=.117+rng()*.457
      b.box(x,seaY+h*.37,edge+.059,(r-l)/24+.016,h,.033,paint(j%5?'74807a':'606e72','brick',.316))
      if(j%6===0){
        b.ring(x,-.564,edge+.158,.318,.105,tar,[0,0,0],12)
        b.rod([x+.027,.264,edge+.177],[x,.116-.457,edge+.144],.027,'928668',6)
      }
    }
  }
}

/** Stone torii by the vehicle purification court, facing the narrow road. */
export function stoneGate(b:Kit,w:number,height:number,c='d8d5c8'){
  const p=paint(c,'sandstone',.16)
  const h=height
  for(const s of [-1,1]){
    const x=s*w*.5
    b.rod([x,.124,0],[x*.953,h-.202,0],.151,p,10,.127)
    b.cyl(x,.096,0,.201,.194,cutStone,10)
    b.cyl(x,.199,0,.173,.063,'aea993',12)
    b.cyl(x*.953,h-.261,0,.176,.142,cutStone,10)
    b.ao(x,.014,0,.724,.617,.529)
  }
  b.box(0,h-.632,0,w*1.242,.141,.153,p)
  b.box(0,h-.363,0,.113,.431,.152,p)
  b.box(0,h-.173,0,w*1.301,.144,.241,cutStone)
  b.box(0,h-.059,0,w*1.446,.127,.311,p,.021)
  b.box(0,h+.022,0,w*1.483,.057,.337,'acafa8')
}
function prayerCourt(b:Kit){
  b.at(-80.225,quayY,-149.749,0,()=>{
    b.box(0,.041,-2.566,3.847,.119,5.061,repeat('c7b9a9','sandstone',2.764,3.946,.11))
    stoneGate(b,3.179,3.546)
    for(const s of [-1,1]){
      b.box(s*1.893,.376,-2.589,.127,.693,4.982,plaster)
      b.box(s*1.898,.738,-2.564,.173,.083,5.021,'a9a8a5')
      for(let j=0;j<7;j++)b.box(s*1.89,.788,-.195-j*.782,.134,.231,.155,cutStone)
      b.cyl(1.138*s,.416,-.009,.038,.847,metalCap,7)
      b.box(1.138*s,.521,0,.083,.316,.096,'d04131')
    }
    b.wire([[-1.137,.807,0],[0,.643,.033],[1.137,.807,0]],.021,'b3a88b',12,5)
    b.box(.122,.513,.031,.891,.347,.033,'f7edda')
    b.label(.123,.527,.056,.829,.257,'車祓所','434456','',.071)
    b.at(0,.098,-3.971,0,()=>{
      b.box(0,.137,0,3.179,.27,1.857,cutStone)
      b.box(0,1.078,0,2.867,1.612,1.598,plaster)
      for(const s of [-1,1]){
        b.box(.543*s,1.057,.858,1.014,1.341,.092,'623938')
        for(let i=-3;i<=3;i++)b.box(.543*s+.131*i,1.247,.922,.047,.827,.083,cinnabar)
        b.box(1.277*s,1.203,.823,.151,1.719,.212,vermilion)
        b.box(1.413*s,1.141,-.684,.159,1.677,.141,vermilion)
        b.box(1.432*s,1.887,0,.162,.124,2.113,vermilion)
        brackets(b,1.273*s,1.897,.948,.563)
      }
      b.box(0,2.022,0,3.042,.187,1.958,cinnabar)
      palaceRoof(b,0,2.163,0,3.651,2.397,1.021,true,.103,true)
      karahafu(b,0,2.163,1.078,2.163,.572,.889,true,true)
      b.box(0,1.811,.977,1.106,.324,.103,'534040')
      b.label(0,1.815,1.032,.992,.276,'江 島 神 社','f7dd8b','',.087,0,0,'KaiTi')
      b.box(0,.317,1.112,1.848,.199,.569,paint('7b614d','wood'))
      b.ao(0,.013,0,4.183,2.787,.532,true)
    })
    b.cyl(-1.412,.51,-2.284,.191,.789,cutStone,8)
    b.box(-1.412,.841,-2.284,.752,.356,.522,cutStone,.048)
    b.flat(-1.412,1.023,-2.284,.64,.386,metal('69979a',.6))
  })
}
function street(b:Kit){
  for(const [x,z,w,d]of [[-70.743,-145.427,30.517,3.156],[-76.525,-154.274,2.617,14.592],[-62.679,-141.24,4.02,11.76],[-65.555,-155.13,19.273,1.546]]){
    b.flat(x,quayY-.009,z,w,d,repeat('b6a9a2','pavement',w*.638,d*.616,.194))
  }
  for(const k of [-146.817,-143.947])gutter(b,-70.784,quayY-.004,k,30.664)
  for(const [x,z]of [[-71.471,-145.616],[-76.693,-155.994],[-63.317,-139.641]])manhole(b,x,quayY+.002,z,.337)
  b.at(-76.481,quayY-.012,-154.559,half,()=>gutter(b,0,.013,-1.191,13.743))
  // A white trail notice on the drain side of the alley. It faces people
  // arriving from the harbour and remains legible on the return journey.
  b.at(-75.356,quayY,-148.412,-1.042,()=>{
    b.cyl(0,1.168,0,.072,2.336,'51555a',8)
    b.box(0,1.388,0,.336,1.664,.149,'f6f1de',.01)
    for(let i=0;i<6;i++)b.label(.006,2.042-i*.239,.081,.219,.234,'頂上へ行く道'[i],'363131','',.049,0,0,'KaiTi')
    b.label(0,.762,.082,.221,.164,'↑','495262','',.148)
    b.label(0,2.047,-.085,.273,.234,'東町','294059','',.032,PI)
    b.box(0,.188,0,.147,.379,.139,'858385')
  })
  b.at(-84.377,quayY,-153.067,0,()=>{
    b.box(0,.205,0,2.288,.416,4.563,paint('8a877e','brick'))
    b.flat(0,.416,0,2.173,4.511,paint('84a357','grass'))
    b.rooted(-84.612,quayY+.344,-153.561,1.033,()=>blackPine(b,-.235,.344,-.494,5.827,655,.184))
    hedge(b,0,.341,1.247,1.989,.776,true,861,.997)
    pot(b,.424,.411,-1.476,.532,'a66e59')
  })
}
export function fishingDistrict(w:World){
  w.kit.at(40,-streetY,163.4,0,()=>{
    quayside(w.kit)
    prayerCourt(w.kit)
    street(w.kit)
  })
  const r=(x:number,z:number,t?:number,dir?:number):[number,number,number?,number?]=>[x+40,z+163.4,t,dir]
  passer(w,11,[r(-68.57,-145.12,2.713,0),r(-75.891,-145.533),r(-76.535,-153.963),r(-76.691,-159.332,3.941,6),
    r(-76.539,-155.176),r(-64.477,-155.328),r(-63.233,-155.091),r(-63.16,-145.78),r(-61.423,-144.742,2.048,4)],1.166)
  w.inspect('墙柱上的小路标',-35.771,15.2,['写着「上山的路」。从这里穿过人家的后巷，越过石阶，就能到中津宫广场。','另一条岔路通向朱鸟居。'],'渔村的近路',1.144)
}
