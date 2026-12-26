import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {half,PI,rng,sample,type V3} from '../engine/math'
import {lit,metal,paint,repeat} from '../engine/art'
import {cutaway} from '../engine/effects'
import {patch} from '../scenes/textiles'
import {gutter,manhole} from '../scenes/road'
import {shape,middle,along,type Footprint,type Rect} from './blueprint'
import {footprint,rectangle} from './fabric'
import {islandTown,stationBridge,bankEast,footBridge,bridges,coastY,shoreLine,fan,eastPark,eastBank,riverside,
  seaY,quayY,streetY,bronzeGate,shoppingFall,footFlights,underground,exitEast,exitWest,riverPier,toriiPad,innerGate,
  shrineClear,heart,topPark,pier,axis,gateY,gardenY,middleY,shrineY,redY,approachBase,escalatorEntry,transfer,westQuay,
  enoshimaY,blend,type Flight} from './enoshimaSite'

import {landings,kame,slopeFlights} from './enoshimaEastPlan'

const ivory='f7f1dd',rail=metal('a6b5b4',.381),dark=metal('515c6b',.417)
function pad(b:Kit,a:Rect,y:number,c:string,tile='paver',scale=2.168){
  b.rooted(0,0,0,-1,()=>{
    rectangle(b,a,y,repeat(c,tile,(a[1]-a[0])/scale,(a[3]-a[2])/scale,.148))
  })
}
/** Extrude each border down to its own retaining level. The upper plaza
 * stays an open surface, particularly over the four arms of the subway. */
function reveal(b:Kit,f:Footprint,y:number,bottom:number,ink='827e7e',tile='sandstone',omit:number[]=[]){
  const q=shape(f)
  for(let i=0;i<q.length;i++){
    if(omit.includes(i))continue
    const [x,z]=q[i],[u,v]=q[(i+1)%q.length],d=Math.hypot(x-u,z-v)
    b.box((x+u)*.5,(bottom+y)*.5,(z+v)*.5,d+.015,y-bottom,.069,repeat(ink,tile,d/2.87,(y-bottom)/2.183,.063),0,[0,along([x,z],[u,v]),0])
  }
}
function dryLand(b:Kit){
  for(const q of islandTown.paving){
    if(q.kind==='enoshima.station')pad(b,q.area as Rect,-.014,'d8c8bb')
  }
  reveal(b,riverside,-.021,seaY-.274,'747a89','brick',[0,1])
  // Western arm and the old landing for the fishing boats.
  b.rooted(0,0,0,-1,()=>{
    footprint(b,westQuay,-.013,'c6bfb3','pavement')
  })
  reveal(b,westQuay,-.019,seaY-.273,'878789','sandstone')
  reveal(b,eastBank,-.032,seaY-.321,'7e7780','brick',[0])
  for(const [l,r] of [[-100.54,-36.078],[-32.562,bankEast]])pad(b,[l,r,-10.64,25.21],-.022,'ccbfb3')
  pad(b,[-36.078,-32.562,-5.214,25.21],-.022,'ccbfb3')
  for(const [l,r,z0,z1] of [[-100.544,bankEast,-10.61,-6.439],[-100.483,-40.227,8.115,10.983],[-73.817,-48.916,17.626,19.976]]){
    for(const [a,c] of z0<0?[[l,-36.134],[-32.496,r]]:[[l,r]]){
      pad(b,[a,c,z0,z1],-.014,'aaa6ac','road')
      for(const s of [z0+.228,z1-.241])gutter(b,(a+c)*.5,-.006,s,c-a-.051)
    }
  }
  for(const [l,r,n,s] of [[-52.123,-49.416,-6.422,8.096],[-77.835,-75.171,4.587,24.271],[-89.158,-85.736,3.241,8.11],[-76.633,-34.319,23.122,24.944]]){
    pad(b,[l,r,n,s],-.01,'bab6b5','road')
    manhole(b,l+1.062,-.006,(n+s)*.5,.357)
  }
  // The shopping approach turns the pedestrian desire line from the river
  // bridge south. Ribbons of blue porcelain and the tactile strip meet it.
  for(const [l,r,n,s] of [[-40.174,-36.169,-6.392,24.823],[-36.17,-29.152,-5.194,4.321],[-32.491,-29.152,-6.419,-5.193]])
    pad(b,[l,r,n,s],-.014,'d1ad8a','pavement',1.738)
  for(const x of [-38.717,-36.952]){
    b.flat(x,-.005,9.603,.097,29.487,'90a9b4')
    for(let j=0;j<8;j++)b.flat(x,-.003,-4.381+j*4.032,.254,.266,j%2?'5a86a2':'feebb8',PI/4)
  }
  for(const [x,z,u,v] of [[-32.269,.091,-7.117,.091],[-34.307,.097,-32.27,.097],[-34.307,.097,-34.307,-4.958]]){
    const d=Math.hypot(x-u,z-v)
    b.at((x+u)/2,.001,(z+v)/2,along([x,z],[u,v]),()=>{
      b.flat(0,0,0,d,.287,'e3ae45')
      for(let j=-2;j<=2;j++)b.flat(0,.005,j*.043,d-.042,.017,'ffe8a2')
    })
  }
  pad(b,eastPark,-.005,'cfba81','sand')
  for(const [l,r,n,s] of [[-63.654,-62.117,-5.957,7.544],[-70.414,-61.225,4.278,5.349]])pad(b,[l,r,n,s],.002,'cec6ba')
  const rand=rng(416)
  for(let i=0;i<187;i++){
    const x=-69.991+rand()*8.519,z=-5.717+rand()*12.43
    if(x>-63.703&&x< -62.08||z>4.162&&z<5.481)continue
    b.flat(x,.003,z,.014+rand()*.151,.046,sample(['877c69','f9e5a7','b57d52','9a9c5d'],rand()),rand()*PI)
  }
  for(const [x,z] of [[-38.111,2.843],[-56.841,9.482],[-72.732,-8.326],[-81.267,18.076],[-5.332,14.832],[19.017,16.783]])
    manhole(b,x,-.003,z,.377)
  for(const [j,q] of [stationBridge,footBridge].entries()){
    const [l,r,n,s]=q,[x,z]=middle(q)
    pad(b,q,-.007,j?'aaa6ac':'e2cdb4',j?'road':'pavement')
    b.rooted(0,0,0,-1,()=>{
      b.box(x,-.243,z,r-l,.461,s-n,repeat('a39996','concrete',6,1))
      for(const v of [n+.116,s-.116]){
        b.box(x,-.138,v,r-l,.307,.247,'d3c7b4')
        b.box(x,-.356,v,r-l,.131,.289,'949995')
        b.box(x,-.493,v,r-l,.085,.291,'e1dfcb')
        b.box(x,-.702,v,r-l,.349,.229,paint('9b7474','steel',.284))
      }
      for(let k=-1;k<=1;k++){
        const u=x+k*6.226
        b.box(u,-.82,z,1.237,.496,s-n+.118,paint('98978e','concrete'),.073)
        for(const side of [-1,1])b.cyl(u,-1.266,z+side*(s-n)*.285,.393,1.189,'8a868c',10,.461)
      }
      for(const u of [l+.031,r-.031])b.flat(u,.005,z,.108,s-n-.423,dark)
    })
    if(!j){
      for(const u of [l+.202,r-.196])for(const v of [n+.181,s-.181]){
        b.box(u,.517,v,.377,1.146,.352,paint('747481','sandstone'),.028)
        b.box(u,1.094,v,.446,.112,.421,'aea298',.023)
        b.label(u,.794,v>.01?v-.18:v+.18,.273,.098,'弁天橋','e7c498','5a5350',.061,v>.01?PI:0)
      }
    }
  }
}

/** Physical stairs have a tread length of 31–36 cm. Footfall height in
 * enoshimaSite uses the same integer index. The side walls are tilted
 * solid sections; at the sunken access they double as the tunnel liner. */
function flight(b:Kit,f:Flight){
  const {a,b:q,w,lo,hi,n,style}=f,dy=hi-lo,length=Math.hypot(q[0]-a[0],q[1]-a[1])
  const run=length/n,rise=dy/n,angle=Math.atan2(dy,length),under=style==='under'
  const metalcap=under?rail:metal('8a7971',.298)
  const floor=under?'bcc0ba':style==='path'?'c4bdb0':'bbbcb6'
  b.at(a[0],lo,a[1],Math.atan2(a[0]-q[0],a[1]-q[1]),()=>{
    b.rooted(0,0,0,-1,()=>{
      for(let i=0;i<n;i++){
        const h=rise*(i+1),v=-(i+.5)*run
        b.box(0,h-.124,v,w,.223,run+.007,repeat(i%3?'959594':'9c9a98','sandstone',w*.47,.241,.109))
        b.flat(0,h-.008,v,w,run+.003,repeat(i%5?floor:'d5cec0','sandstone',w*.411,.232,.187))
        const edge=Math.sign(dy)*(run*.5-.02)
        if(under){
          // At the downward look angle the nosings on consecutive steps
          // overlap on screen. Use a rubber insert with short ochre ends
          // and reserve the continuous warning strip for the landings.
          b.box(0,h-.018,v+edge,w-.06,.034,.047,'817d76')
          b.flat(0,h-.003,v+edge*.58,w-.43,.047,'747577')
          for(const s of [-1,1]){
            b.flat(s*(w*.5-.117),h-.002,v,.094,run-.016,'aaa69d')
            b.box(s*(w*.5-.189),h-.015,v+edge,.28,.038,.052,'d49d43')
          }
        }else b.box(0,h-.016,v+Math.sign(dy)*(run*.5-.012),w,.036,.03,'e2ddca')
      }
      if(!under){
        // Flight ends are plumb, including the stone fill below them.
        // A long oblique section would project beyond the landing.
        const bottom=seaY-1.329-lo,end=length/2
        b.shape(0,0,-end,[[-end,bottom],[end,bottom],[end,dy-.191],[-end,-.191]],w-.041,repeat('847e73','sandstone',.541,.468,.099),0,[0,half,0])
        b.box(0,dy*.5-.388,-length*.5,w,.509,Math.hypot(length,dy)+.08,paint('8b8981','sandstone'),0,[angle,0,0])
      }
    })
    for(const s of [-1,1]){
      const x=s*(w*.5-.013)
      if(under){
        for(let i=0;i<n;i++){
          const h=rise*(i+1),v=-(i+.5)*run,cap=.16-lo
          b.box(x,(h+cap)*.5-.05,v,.142,cap-h+.1,run+.009,repeat('cabfaf','brick',.266,(cap-h+.092)*.769))
        }
        b.box(x,.118-lo,-length*.5,.231,.121,length+.01,'f1ebd8')
        b.section('R134: outer rail '+a.join('/')+' '+s,()=>{
          b.box(x,.346-lo,-length*.5,.066,.079,length+.021,rail)
          b.box(x,.776-lo,-length*.5,.079,.089,length+.031,rail)
          for(let j=0;j<=4;j++)b.cyl(x,.483-lo,-length*j/4,.049,.779,rail,7)
        },{padding:.51,releasePadding:.185})
      }else{
        const stairStone=repeat('88796c','sandstone',.193,length*.573)
        const end=length/2
        b.shape(x,0,-end,[[-end,-.721],[end,dy-.721],[end,dy+.347],[-end,.347]],.227,stairStone,0,[0,half,0])
        b.shape(x,0,-end,[[-end,.298],[end,dy+.298],[end,dy+.408],[-end,.408]],.252,'d1c7ad',0,[0,half,0])
      }
      const u=x-s*(under?.113:0),count=Math.ceil(length/1.455)
      const top=.921+(under?-.072:.052)
      b.section('Island handrail '+a.join('/')+' '+s,()=>{
        b.rod([u,top,.001],[u,dy+top,-length],.036,metalcap,7)
        for(let i=0;i<=count;i++){
          const h=dy*i/count,v=-length*i/count
          if(under)b.rod([x,h+top-.16,v],[u,h+top-.14,v],.026,rail,5)
          b.cyl(u,h+top-(under?.086:.311),v,.026,under?.168:.659,metalcap,6)
          if(!under){
            b.box(u,h+.365,v,.194,.778,.16,'d8ceba',.012)
            b.box(u,h+.789,v,.202,.103,.178,'e6e1c9')
            b.box(u,h+.223,v,.226,.235,.238,'9a8c80')
          }
        }
      },{padding:.412,releasePadding:.247})
    }
  })
}
function underpass(w:World){
  const b=w.kit
  // A solid cutaway plane leaves no uncovered sky between the four
  // stair returns when the overhead street is hidden by the camera.
  b.rooted(0,0,0,-1,()=>{
    b.flat(-36.093,-2.887,-14.391,22.314,8.231,repeat('716e70','concrete',8.449,3.776))
  })
  for(const [l,r] of [[-47.277,-36.078],[-32.562,-25.021]]){
    b.box((l+r)/2,-1.612,-12.552,r-l,2.471,3.911,repeat('92867f','brick',(r-l)*.573,1.423))
    b.flat((l+r)/2,-.369,-12.552,r-l,3.884,repeat('bcb6a7','paver',(r-l)*.502,2.114))
  }
  pad(b,underground,-2.728,'b2a8a1','pavement',1.874)
  for(const q of [exitEast,exitWest,riverPier])pad(b,q,-.012,'d1c7bc')
  reveal(b,riverPier,-.018,seaY-.526,'837677','brick',[2,3])
  for(const [u,s] of [[-36.078,1],[-32.562,-1]]){
    b.box(u,-1.307,-12.59,.181,2.874,3.899,repeat('dedbd1','brick',1.801,1.422))
    b.box(u,-1.93,-12.59,.212,.131,3.896,'7399b6')
    b.box(u,-2.323,-12.59,.212,.647,3.896,repeat('6486a1','brick',2,.477))
    b.box(u,-2.701,-12.59,.241,.134,3.896,'423f46')
    b.label(u+s*.101,-1.198,-12.831,2.992,.473,s>0?'江の島弁天橋　→':'←　江の島弁天橋','fff3db','02739e',.211,half*s)
    b.rod([u+.137*s,-1.738,-14.547],[u+.137*s,-1.738,-10.611],.034,rail)
  }
  b.rooted(0,0,0,-1,()=>{
    for(const [x,z,r] of [[-34.32,-10.788,0],[-34.32,-17.991,0],[-35.793,-16.339,half],[-32.918,-16.339,half]]){
      // Matte tactile tiles mark the four landings in the underpass.
      b.at(x,-2.712,z,r,()=>{
        b.flat(0,0,0,3.054,.282,'ac783c')
        for(let i=0;i<10;i++){
          b.flat((i-4.5)*.305,.005,0,.293,.261,repeat(i%3?'d69d40':'d19a3e','paver',.256,.248,.035))
        }
      })
    }
    for(let j=0;j<4;j++)b.flat(-34.413+.048*j,-2.701,-13.874,.028,6.021,'ebbe63')
  })
  // Each of the four headers is read from two different approaches.
  // Set the outward face to the way in and the other to the destination.
  const mouths=[
    [-34.32,-5.632,0,'江の島 ・ 東浜　地下道','片瀬江ノ島駅'],
    [-34.32,-23.453,PI,'駅 ・ 東浜　地下道','江の島弁天橋'],
    [-44.179,-16.382,-half,'江の島 ・ 駅　地下道','東浜 海水浴場'],
    [-27.558,-16.338,half,'江の島 ・ 駅　地下道','川沿い遊歩道']
  ] as const
  // Distinguish the beach turn from the island stairs at the actual
  // decision point. The overhead boards are edge-on in the walking view.
  for(const [x,z,width,words,c] of [
    [-34.32,-17.29,1.93,'↑ 江の島','15678a'],[-34.32,-15.262,1.86,'駅 ↓','2e6880'],
    [-35.206,-16.337,1.289,'← 東浜','286e64'],[-33.434,-16.337,1.289,'川岸 →','386582']
  ] as const)b.flat(x,-2.691,z,width,.481,b.art.label(words,'fff6db',c,.23,width/.481,39))
  for(const [x,z,yaw,tx,back] of mouths){
    b.section('Subway wayfinding '+tx,()=>b.at(x,0,z,yaw,()=>{
      for(const s of [-1,1]){
        b.box(1.704*s,1.289,0,.116,2.56,.139,'537e97')
        b.box(1.704*s,.243,0,.223,.483,.241,'365f7d')
      }
      b.box(0,2.58,0,3.688,.487,.178,'e5ecdc',.031)
      b.label(0,2.581,.095,3.423,.392,tx,'f9eed5','116994',-.571)
      b.label(0,2.581,-.095,3.423,.392,back,'f9eed5','116994',-.571,PI)
      b.box(0,2.888,0,3.761,.131,.429,'3f8aa3')
    }),{padding:.457,releasePadding:.148})
  }
  const road=(b:Kit,l:number,r:number,zone:boolean)=>{
    const x=(l+r)*.5,d=r-l
    b.box(x,-.201,-14.381,d,.375,7.469,repeat('9c9494','concrete',d/3.762,2.048,.114))
    b.flat(x,-.009,-14.381,d,7.472,repeat('868088','road',d/2.73,2.829,.167))
    b.flat(x,.004,-14.38,d,.093,'ecaa59')
    for(const z of [-10.993,-17.752]){
      b.flat(x,.001,z,d,.088,ivory)
      gutter(b,x,.004,z+-Math.sign(z+14.38)*.227,d-.095)
    }
    for(const span of bridges){
      if(span[1]<l||span[0]>r)continue
      for(let j=0;j<8;j++)b.flat((span[0]+span[1])*.5,.009,-11.159-.919*j,span[1]-span[0]-.447,.485,ivory)
      for(const s of [-1,1])b.flat(span[s<0?0:1]+s*.406,.007,-14.388+s*1.627,.296,2.97,ivory)
    }
    if(!zone)return
    b.box(-34.32,-.423,-14.381,3.543,.088,7.457,'d0dace')
    for(let k=0;k<4;k++){
      const z=-11.07-k*2.128
      b.box(-34.32,-.521,z,1.17,.122,.228,'515b5e')
      b.box(-34.32,-.592,z,1.129,.035,.151,lit('ddffff',1.448))
    }
  }
  for(const [l,r] of [[-143.117,-47.188],[-25.329,93.419]])road(b,l,r,false)
  const roof=w.moving(q=>road(q,-47.188,-25.329,true))
  roof.name='R134 cutaway span'
  cutaway(w,roof,()=>{
    const {x,z}=w.player
    return 1-blend((z+24.031)/3.482)*blend((-z-4.603)/3.251)*blend((x+48.415)/3.024)*blend((-x-24.831)/3.201)
  })
  for(const z of [-11.639,-16.853]){
    const lamp=w.light.lamp([-34.311,-.578,z],'cbf4ff',.955,4.713)
    w.tune(()=>lamp.dim(1.089+.897*w.look.lights))
  }
  for(const x of [-7.812,-19.809,-25.125]){
    b.box(x,-.542,-14.378,.939,.372,7.413,'8f8c89')
    for(const s of [-1,1])b.cyl(x,-.972,-14.378+2.478*s,.451,1.286,'8b8c85',8,.518)
  }
}

function sandbar(b:Kit){
  const west=-44.131,east=-100.54
  // Two mesh rows land exactly on the wet/dry boundary, including the
  // inclined ends of the beach. End points match the water's five segments.
  const cuts=[east,-94.39,-94.361,-85.146,-54.7,-52.024,-49.84,-49.82,-47.28,-46.123,-44.9,-44.146,west]
  b.rooted(0,0,0,-1,()=>{
    for(let i=0;i<cuts.length-1;i++){
      const c0=cuts[i],c1=cuts[i+1],width=c1-c0
      const cols=Math.max(1,Math.ceil(width*(c0>=-54.7||c0< -85.146?3.1:1.511)))
      const strip=(rows:number,range:(lip:number)=>[number,number],shade:string,h:number,gloss:number)=>{
        patch(b,cols,rows,(u,t)=>{
          const x=c0+width*u,lip=shoreLine(x)
          const [from,to]=range(lip),z=from+(to-from)*t
          return [x,coastY(x,z)-.013-Math.max(0,lip-z)*.413,z]
        },repeat(shade,'sand',width/4.683,h,gloss))
      }
      strip(21,()=>[-18.119,-29.74],'e8cc9a',3.052,.056)
      strip(17,lip=>[-29.74,lip+1.15],'fff2d3',2.694,.031)
      strip(8,lip=>[lip+1.15,lip+.66],'ebcda3',.122,.085)
      strip(6,lip=>[lip+.66,lip],'dcb888',.165,.116)
      strip(3,lip=>[lip,lip-.534],'d1ae84',.133,.133)
    }
    pad(b,[-100.54,-44.131,-21.382,-18.119],-.006,'cdbfae')
    footprint(b,fan,-.009,'c7c4bb','paver')
  })
  reveal(b,fan,-.015,seaY-.443,'85798a','brick',[0,1,2,3,4,5,8])
  b.rooted(0,0,0,-1,()=>{
    b.flat(-34.381,-.003,-27.503,4.969,7.235,repeat('dbc2a3','pavement',1.514,2.516,.237))
    for(const u of [-36.578,-32.184]){
      b.flat(u,.002,-27.501,.096,7.233,'7895a9')
      for(let j=0;j<4;j++)b.flat(u,.004,-24.348-j*2,.196,.196,'f5ead1',PI/4)
    }
    for(const [x,z] of [[-31.611,-23.782],[-47.39,-20.121],[-81.325,-19.131]])manhole(b,x,.002,z,.311)
    for(const [l,r] of [[-99.877,-88.263],[-87.117,-76.173],[-75.113,-61.512],[-59.768,-45.754]]){
      b.box((l+r)*.5,-.009,-21.477,r-l,.131,.196,'baac9b')
      b.flat((l+r)*.5,-.001,-21.039,r-l,.117,'e6bd61')
    }
  })
  for(let i=0;i<80;i++){
    const x=east+(west-east)*(i+.5)/80,z=-29.551+Math.sin(12.316*i)*1.773
    if(x< -53)b.flat(x,coastY(x,z)+.003,z,.074,.104,i%2?'cab67e':'e09068',i*.674)
  }
}
function promenade(b:Kit){
  b.rooted(0,0,0,-1,()=>{
    footprint(b,pier,quayY-.011,'c7bfb2','paver',2.764)
  })
  reveal(b,pier,quayY-.019,seaY-.343,'847d84','brick',[10])
  b.rooted(0,0,0,-1,()=>{
    // The striped port crossing splits the granite approach into two
    // landings. Leave the carriageway and its paint on a single surface.
    const x=bronzeGate.x
    for(const [a,bottom] of [[-120.841,-117.825],[-137.909,-126.057]]){
      const d=bottom-a,z=(a+bottom)/2
      b.flat(x,quayY-.008,z,9.046,d,repeat('a59380','sandstone',4.186,d/1.948,.173))
      b.flat(x,quayY-.004,z,7.711,d,repeat('cebba8','pavement',4.638,d*.531,.239))
      for(const side of [-1,1]){
        b.flat(x+side*2.561,quayY+.002,z,.097,d,'fff0cd')
        b.flat(x+side*2.692,quayY+.002,z,.126,d,'897a70')
        b.flat(x+side*3.782,quayY+.001,z,.141,d,repeat('605960','blinds',.296,d*1.356))
        b.flat(x+side*2.014,quayY+.003,a< -126?bottom-.325:a+.325,.912,.346,repeat('e8bc70','steel',1.262,.485))
      }
    }
    for(const z of [-126.351,-120.558])b.flat(x,quayY+.002,z,3.119,.361,repeat('f3c45e','steel',3.04,.404))
    for(const side of [-1,1])for(const z of [-129.263,-131.445,-134.037,-136.307]){
      b.flat(x+side*3.226,quayY+.001,z,.371,.371,'68847e',PI/4)
      b.flat(x+side*3.226,quayY+.004,z,.238,.238,'c7a565',PI/4)
    }
    manhole(b,x+1.541,quayY,-130.669,.399)
    const [l,r,n,s]=shoppingFall
    const rise=(v:number)=>quayY+(streetY-quayY)*blend(v)
    const seam=(v:number)=>-41.426+1.201*blend(v)
    const band=(u:number,v:number)=>[seam(v)+(u-.5)*(7.348+1.578*v),rise(v)-.005,s-v*(s-n)] as V3
    patch(b,3,37,(u,v)=>[l+u*(r-l),rise(v)-.031,s-v*(s-n)],repeat('b8a48e','paver',9.384,6.336,.134))
    patch(b,7,37,band,repeat('cbaf94','pavement',4.161,7.378,.212))
    for(const i of [0,.096,.876,.97]){
      patch(b,1,37,(u,v)=>{
        const [x,y,z]=band(i+.019*u,v)
        return [x,y+.009,z]
      },repeat(i<.045||i>.913?'867568':'ead2a5','concrete',.133,7.416,.132))
    }
    for(const x of [l,r])patch(b,36,1,(v,u)=>[x,rise(v)*u-2.716*(1-u),s-v*(s-n)],repeat('877f70','sandstone',7,.991))
  })
  for(const [area,y,c,tile] of [[approachBase,streetY,'ceb49b','paver'],[escalatorEntry,streetY,'c6bbac','pavement'],
    [transfer,gateY,'aab3b3','steel'],[innerGate,gateY,'b9b2a8','paver'],[toriiPad,redY,'c4bdb4','sandstone']] as const){
    pad(b,area,y-.015,c,tile)
    reveal(b,area,y-.025,Math.min(.097,y-2.261),'8a7f76','sandstone',[area===approachBase?2:-1])
  }
  // Cut the stair slot out of the shrine court. Backfilling that rectangle
  // would put a ceiling through the upper half of the approach stairs.
  const [a,h,j,k]=shrineClear
  const left=axis-2.143,right=axis+2.143
  const slabs:Rect[]=[[a,left,j,k],[right,h,j,k],[left,right,j,-190.11]]
  for(const f of slabs){
    pad(b,f,shrineY-.016,'d4c5ae','sandstone',2.439)
    reveal(b,f,shrineY-.027,seaY-.366,'807d73','sandstone')
  }
  pad(b,heart,middleY-.015,'cec0a8','sandstone',2.813)
  reveal(b,heart,middleY-.028,seaY-.417,'847767','sandstone')
  b.rooted(0,0,0,-1,()=>{
    footprint(b,topPark,gardenY-.016,'dac6a0','pavement',2.609)
  })
  reveal(b,topPark,gardenY-.031,seaY-.437,'80746b','sandstone')
  b.rooted(0,0,0,-1,()=>{
    for(const [x,z,d] of [[-30.494,-211,16.538],[-43.474,-193.928,36.64],[-55.867,-209.649,16.52]]){
      const h=enoshimaY(x,z)
      b.flat(x,h-.005,z,d,1.739,repeat('b59d8a','paver',d/1.783,.757,.153))
      for(const s of [-1,1])b.flat(x,h-.001,z+.766*s,d,.102,'ede1b6')
    }
  })
}
export function kataseGround(w:World){
  const b=w.kit
  b.noCast(()=>{
    dryLand(b)
    sandbar(b)
    promenade(b)
  })
  for(const f of [...footFlights,...slopeFlights])flight(b,f)
  for(const [r,y,id]of landings){
    pad(b,r,y-.017,id==='village'?'bdaead':id==='court'?'c6b89e':'bdb5a8',id==='turn'?'sandstone':'paver',id==='village'?2.411:1.963)
    reveal(b,r,y-.029,Math.min(y-1.81,seaY-.321),id==='village'?'776d76':'807b72','sandstone')
  }
  b.rooted(0,0,0,-1,()=>{
    footprint(b,kame,gardenY-.017,'cdb991','pavement',2.139)
  })
  reveal(b,kame,gardenY-.029,seaY-.381,'807467','sandstone',[0,1])
  underpass(w)
}
