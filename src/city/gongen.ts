import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {half,PI,TAU,rng,sample,lerp,smoothstep,type V2} from '../engine/math'
import {lit,paint,metal,repeat} from '../engine/art'
import {ahead} from '../engine/packet'
import {glow} from '../engine/effects'
import {outdoor} from '../scenes/outside'
import {foliage,pot} from '../scenes/green'
import {along,type Polygon} from './blueprint'
import {
  gardenBench,signWidths,cherry,court,fences,flowerBed,gateY,gongenY,hall,lights,office,patioPosts,signs,tables
} from './gongenSite'
import {patch} from '../scenes/textiles'
import {guestPavilion} from './gardenTemple'
import {gardenTree} from './gardenTrees'
import {gardenLantern,hydrangea,rock} from './terraceGarden'

const iron=metal('49474c',.482),aluminium=metal('b5b1aa',.724)
const cedar=paint('a25c3a','wood',.101),dark=paint('5e493d','wood',.177)
const stone=paint('a39279','concrete',.148)
const seatPaint=paint('845743','wood',.141)
const mid=([x,z]:V2,[a,c]:V2,t=.5):V2=>[lerp(x,a,t),lerp(z,c,t)]
function surveyPanel(b:Kit){
  return b.art.make('gongen/guide-map',252,176,d=>{
    d.fillStyle='#f7efd4';d.fillRect(0,0,252,176)
    // North points right. The paths terminate at the actual bench,
    // basin and door. Do not advertise a climb across the closed bank.
    const point=([x,z]:V2)=>[(-z-15.3)*7.79+7,(x+146.3)*8.21+7] as V2
    const loop=(p:Polygon,color:string)=>{
      d.fillStyle=color;d.beginPath();d.moveTo(...point(p[0]))
      for(let i=1;i<p.length;i++)d.lineTo(...point(p[i]))
      d.closePath();d.fill()
    }
    const path=(r:Polygon,color:string,w:number)=>{
      d.strokeStyle=color;d.lineWidth=w;d.beginPath();d.moveTo(...point(r[0]))
      for(let j=1;j<r.length;j++)d.lineTo(...point(r[j]))
      d.stroke()
    }
    d.fillStyle='#65897a';d.fillRect(4,4,244,168)
    loop(court,'#e9d5a5');loop(office,'#9fb17a');loop(flowerBed,'#8a9dac')
    loop([[hall[0],hall[2]],[hall[1],hall[2]],[hall[1],-29],[-136,-29],[-136,hall[3]],[hall[0],hall[3]]],'#b06a45')
    path([[-129,-25.75],[-134,-25.75],[-134,-30.1]],'#fff9e7',6)
    path([[-134,-26.6],[-142.44,-29.31],[-142.5,-40.51],[-139,-42.37],[-134,-42.92],[-130.71,-39.27],[-130.71,-26.03]],'#fff9e7',5)
    const dot=(at:V2,r:number,c:string)=>{
      d.fillStyle=c;d.beginPath();d.arc(...point(at),r,0,TAU);d.fill()
    }
    dot(cherry,9,'#d38c89');dot([-129.5,-24.1],6,'#bd423a')
    d.font='bold 12px sans-serif'
    d.fillStyle='#fff6e9';d.fillText('客 殿',154,88);d.fillText('散策路 整備中',85,18)
    d.fillStyle='#384752';d.fillText('入口',86,150);d.fillText('桜',71,71)
    d.fillText('北 →',215,17)
  },.181)
}
function boards(b:Kit){
  for(const [i,[x,z,a,title,desc]] of signs.entries()){
    const width=signWidths[i],height=i===0?1.34:i===1?.661:.558
    const bottom=i===0?.376:.661,col=i===1?'604132':'3f5752'
    b.section('Gongen · board '+i,()=>{
      if(ahead())return
      b.at(x,gongenY(x,z),z,a,()=>{
        for(const s of [-1,1]){
          b.box(s*(width*.5-.092),bottom*.5,0,.067,bottom+.192,.092,dark)
          b.box(s*(width*.5-.092),.052,0,.103,.148,.116,stone)
        }
        b.box(0,bottom+.5*height,0,width,height,.103,paint(col,'wood'))
        b.box(0,bottom+height,0,width+.022,.036,.125,metal('725c4e'))
        b.box(0,bottom+.018,0,width-.014,.021,.125,'bf996b')
        b.label(0,bottom+height-.146,.056,width*.891,i===0?.168:.188,title,'ffefd2','',.24,0,0,i===1?'serif':'sans-serif',32)
        b.label(0,bottom+.151,.056,width*.851,.119,desc,'f6e2bd','',.193,0,0,'sans-serif',28)
        if(i===0){
          b.face(0,bottom+.651,.058,1.231,.821,surveyPanel(b))
          // Also dress the courtyard-facing side so the park map is readable from inside.
          b.label(0,bottom+height-.146,-.056,width*.891,.168,title,'ffefd2','',.24,PI,0,'sans-serif',32)
          b.label(0,bottom+.151,-.056,width*.851,.119,desc,'f6e2bd','',.193,PI,0,'sans-serif',28)
          b.face(0,bottom+.651,-.058,1.231,.821,surveyPanel(b),PI)
        }else b.box(0,bottom+height*.512,.053,width*.841,.009,.011,'c69d5f')
        for(const u of [-1,1])for(const v of [-1,1]){
          b.disc((width*.5-.041)*u,bottom+height*.5+(height*.5-.063)*v,.056,.013,.018,aluminium,5)
        }
        b.ao(0,.011,0,width+.197,.514,.481,true)
      })
    },0.524)
  }
}
function terraceSeat(b:Kit,x:number,z:number){
  const y=gongenY(x,z)
  b.at(x,y,z,-.16,()=>{
    b.ao(0,.005,0,1.948,1.51,.611)
    b.cyl(0,.694,0,.412,.059,cedar,14)
    b.cyl(0,.707,0,.411,.023,aluminium,14)
    b.cyl(0,.733,0,.391,.021,paint('bf7951','wood'),14)
    b.cyl(0,.337,0,.041,.674,iron,7)
    for(let j=0;j<4;j++){
      b.at(0,0,0,j*half,()=>b.box(0,.053,.16,.037,.044,.336,aluminium))
    }
    for(const s of [-1,1])b.at(.542*s,0,0,s*half,()=>{
      for(const k of [-1,1]){
        for(const l of [-1,1])b.rod([.146*k,.011,.149*l],[.136*k,.417,.123*l],.013,aluminium,5)
        b.rod([.149*k,.392,.141],[.149*k,.797,.197],.016,aluminium,5)
        b.box(.145*k,.372,0,.037,.026,.351,iron)
      }
      for(let i=0;i<5;i++){
        const t=i*.064
        b.box(0,.406,t-.128,.336,.041,.057,cedar)
        b.box(0,.526+t,.163+.122*t,.324,.052,.036,cedar,0,[.12,0,0])
      }
    })
    // Folded visitor leaflet and the remaining iced tea.
    b.box(-.155,.749,.093,.127,.008,.213,'dcd2b9',0,[0,.283,0])
    b.flat(-.173,.756,.09,.077,.147,'81a7a0',.283)
    b.cyl(.101,.809,.046,.034,.132,paint('bb7c49','glass',.642),9,.052)
    b.cyl(.101,.876,.046,.052,.014,'e1d7c9',9)
    b.rod([.091,.874,.046],[.073,.948,.046],.007,'dc9c89',5)
  })
}
function officeHouse(b:Kit){
  // Low stone-walled garden rest terrace with open cedar pergola beams so the
  // south side of the courtyard stays sunny, unoccluded, and free of phantom shadows.
  b.shape(0,gateY+.46,0,office,.92,paint('c8b69b','sandstone',.11),0,[half,0,0])
  b.shape(0,gateY+.95,0,office,.09,paint('9e8c78','sandstone',.12),.02,[half,0,0])
  b.shape(0,gateY+1.01,0,office,.05,repeat('7f9a5b','grass',.56,.55),0,[half,0,0])
  const canopy:Polygon=[[-141.4,-23.55],[-133.8,-23.1],[-133.55,-21.1],[-141.65,-21.8]]
  for(const [x,z] of patioPosts){
    b.cyl(x,gateY+1.16,z,.052,2.32,dark,8)
    b.cyl(x,gateY+.08,z,.082,.16,stone,8)
  }
  for(let i=0;i<3;i++){
    const a=canopy[0],c=canopy[1],d=canopy[2],e=canopy[3]
    const p=mid(a,e,i/2),q=mid(c,d,i/2)
    b.rod([p[0],gateY+2.3,p[1]],[q[0],gateY+2.3,q[1]],.042,cedar,6)
  }
  for(let j=0;j<9;j++){
    const a=mid(canopy[0],canopy[1],(j+.5)/9),z=mid(canopy[3],canopy[2],(j+.5)/9)
    b.rod([a[0],gateY+2.36,a[1]],[z[0],gateY+2.36,z[1]],.028,cedar,5)
  }
  for(let j=0;j<10;j++){
    const u=-142.8+j*.92
    b.face(u,gateY+1.28,-21.55+j*.04,1.05,.62,foliage(j%3,'9dc472',.022),.15+j*.3,0,-.22)
  }
  for(const [x,z] of tables)terraceSeat(b,x,z)
  pot(b,-141.513,gateY,-22.884,.961,'866349')
  b.ao(-138.51,gateY+.012,-21.131,11.622,6.585,.42,true)
}

function bankHeight(x:number,z:number){
  const west=Math.max(0,-143.966-x),north=Math.max(0,-45.042-z)
  const d=Math.sqrt(.18*west*west+.14*north*north)
  const swale=.6*Math.sin(z*.48+x*.241)+.4*Math.cos(z*.29-x*.41)
  return gateY-.247+Math.min(d,12.1)+smoothstep(d,0,3.22)*swale
}
function scenicSlope(b:Kit){
  const r=rng(7756)
  // Compact courtyard ground, rail cutting and low-poly wooded hillside backdrop.
  if(!ahead())b.rooted(0,0,0,-1,()=>{
    b.shape(0,gateY-.453,0,court,.906,repeat('e9d7b3','sand',.463,.463,.236),0,[half,0,0])
    for(let i=0;i<12;i++){
      const x=-128.219-i*.439
      b.flat(x,gateY+.005,-25.741,.431,3.512,repeat(i%2?'b4b3ac':'c3bcb0','pavement',.163,1.344,.213))
    }
    for(let i=0;i<3;i++)b.flat(-133.979,gateY+.009,-27.823+i*.328,2.536,.311,paint('e6d3b1','concrete'))
    // Natural granite stepping stones curving from the entry apron to the pavilion and water basin.
    const stones:[number,number,number,number,number][]=[
      [-133.8,-25.9,.76,.52,.12],[-134.6,-26.5,.68,.48,-.24],[-134.1,-27.2,.72,.46,.08],
      [-135.7,-26.8,.70,.48,.31],[-136.7,-27.4,.66,.46,-.14],[-137.8,-28.0,.74,.50,.22],
      [-139.0,-28.3,.68,.44,-.18],[-140.2,-28.6,.72,.48,.14],[-141.3,-29.2,.66,.46,-.26],
      [-142.1,-30.1,.70,.48,.34],[-142.5,-31.2,.64,.46,-.12],[-142.4,-32.5,.68,.46,.16],
      [-136.4,-25.5,.64,.44,-.28],[-137.2,-24.6,.68,.48,.19]
    ]
    for(const [sx,sz,sw,sd,rot] of stones){
      b.box(sx,gateY+.012,sz,sw,.024,sd,paint(sw>.7?'b8aea0':'c5baa9','sandstone',.12),.01,[0,rot,0])
    }
    // Retaining bank along the east rail edge down to track level.
    // The courtyard already owns the top face of the retaining wall.
    // Set the coping below the pavers and behind the sand apron. Both
    // the top and the tall east face are visible from the platform.
    b.box(-128.196,(gateY-1.998)*.5,-30,.328,gateY+1.962,52,repeat('80756a','sandstone',16,3.2,.124))
    // One stitched terrain behind the stone wall. The two old quads
    // met at different heights, leaving a bright crack in the north bank.
    patch(b,48,54,(u,v)=>{
      const x=-178+49.83*u,z=-71+57*v
      return [x,bankHeight(x,z),z]
    },repeat('83a46c','grass',19,24,.075,.023))
  })
  // Courtyard fences & west stone parapet.
  for(const {kind,h,route} of fences){
    const isStone=kind==='stone',col=isStone?stone:iron
    for(let i=1;i<route.length;i++){
      const a=route[i-1],z=route[i],w=Math.hypot(a[0]-z[0],a[1]-z[1])
      const m=mid(a,z),yaw=along(a,z),n=Math.max(1,Math.round(w/1.6))
      if(isStone){
        b.at(m[0],gateY,m[1],yaw,()=>{
          b.box(0,.143,0,w,.592,.279,repeat('948979','sandstone',w*.5,.338))
          b.box(0,.442,0,w,.058,.304,'bdaa94')
        })
      }
      b.section('Gongen hillside railing '+a.join('/'),()=>{
        for(let j=0;j<=n;j++){
          const p=mid(a,z,j/n)
          b.box(p[0],gateY+h*.5,p[1],.065,h+.12,.065,col)
        }
        b.rod([a[0],gateY+h,a[1]],[z[0],gateY+h,z[1]],.038,isStone?cedar:'534753',6)
        if(!isStone)b.rod([a[0],gateY+h*.55,a[1]],[z[0],gateY+h*.55,z[1]],.024,iron,5)
      },.611)
    }
  }
  // Curated trees framing the thatched pavilion & wooded hill backdrop.
  const heroes:[number,number,number,number,Parameters<typeof gardenTree>[6]][]=[
    [-146.5,gateY+1.4,-37.5,5.8,'pine'],[-148.8,gateY+2.4,-29.2,6.0,'camphor'],
    [-147.2,gateY+1.9,-21.0,5.4,'zelkova'],[-153.0,gateY+4.2,-35.0,6.2,'pine'],
    [-154.5,gateY+4.8,-24.0,5.9,'maple'],[-143.8,gateY+1.2,-46.5,5.6,'maple'],
    [-133.5,gateY+1.6,-47.8,5.8,'camphor'],[-149.5,gateY+2.8,-44.5,6.1,'pine']
  ]
  heroes.forEach(([x,,z,h,s],i)=>{
    const y=bankHeight(x,z)
    b.section('Hillside canopy '+i,()=>{
      if(!ahead())gardenTree(b,x,y-.17,z,h,127+i,s,.38,1.08)
    },.349)
  })
  // Receding stands of blue-green cedar and warm deciduous crowns.
  // Anchor each cluster to the terrain, keeping a clear view down the
  // narrow path at the back of the guest hall.
  for(let j=0;j<3;j++){
    for(let i=0;i<17;i++){
      const x=i<8?-160.1+i*4.1+r()*1.6:-149.2-j*5.69-r()*3
      const z=i<8?-49-j*5.82-r()*2.18:-48+(i-8)*3.57+r()*1.3
      const y=bankHeight(x,z),h=4.37+r()*3.9
      const hue=j===2?'7999ad':j===1?'84ac9f':'b6ce91'
      b.section('Station forest '+j+'/'+i,()=>{
        b.cyl(x,y+h*.21-.24,z,.115,h*.56,paint('77605c','bark'),6,.063)
        for(let k=0;k<3;k++){
          b.face(x,y+h*.657,z,h*.941,h*.837,foliage((i+j)%3,hue,.053),k*1.047+r()*.21)
        }
      },.345)
    }
  }
  if(ahead())return
  for(let i=0;i<126;i++){
    const x=i<84?-144.3-r()*4.6:-145.17+r()*15.97
    const z=i<84?-44.7+r()*24.21:-45.72-r()*3.42
    const y=bankHeight(x,z)
    if(i%4===0)rock(b,x,y+.055,z,.59+r()*.49,.41+r()*.57,.711,817+i)
    for(let j=0;j<3;j++)b.face(x,y+.311,z,1.11+r()*.75,.837+r()*.49,
      foliage(i%3,i%5?'92be71':'d2b671',.026),j*1.047+.132*i,0,-.34)
  }
}
function restBenches(b:Kit){
  const [x,z,yaw]=gardenBench
  b.at(x,gongenY(x,z),z,yaw,()=>{
    for(const s of [-1,1]){
      b.box(.574*s,.176,0,.131,.381,.316,stone)
      b.box(.574*s,.352,0,.144,.063,.423,iron)
      b.box(.574*s,.034,0,.159,.086,.347,paint('846b5b','sandstone'))
    }
    for(let j=0;j<5;j++){
      const v=(j-2)*.083
      b.box(0,.416,v,1.646,.081,.073,j%2?seatPaint:paint('9d6443','wood'))
    }
    b.ao(0,.013,0,2.132,.897,.676,true)
  })
}
function planted(b:Kit,blossom:number){
  const r=rng(6659)
  b.shape(0,gateY+.067,0,flowerBed,.143,repeat('bdbf87','grass',.681,.677),0,[half,0,0])
  for(let i=0;i<17;i++){
    const z=-30.168-i*.669,x=-129.088+Math.min(0,(z+39.714)*.481)
    b.rooted(x,gateY+.077,z,.452,()=>{
      hydrangea(b,x,gateY+.077,z,.737+.391*r(),[0,0,1,1,3,2][i%6],3898+i)
    })
    if(i%4===1)rock(b,x-.067,gateY+.117,z,.322,.389,.531,478+i)
  }
  const [x,z]=cherry
  b.at(x,gateY-.142,z,0,()=>{
    // A low stone course keeps the trunk rooted when its crown opens.
    b.cyl(0,.148,0,1.237,.293,stone,20)
    b.cyl(0,.299,0,1.166,.033,paint('b5b369','grass'),20)
    for(let i=0;i<20;i++)b.at(0,0,0,i*TAU/20,()=>{
      b.box(0,.347,1.163,.364,.106,.151,paint(i%4?'cbbdae':'c4ae93','sandstone'))
      b.face(0,.413,.938,.317,.221,foliage(i%4?1:4,'deff9c',.027))
    })
    b.sight.part(blossom,'shell',()=>{
      // Early summer, after the main blossom. Occasional pale seed clusters
      // and two timber props break the silhouette below its green crown.
      for(const s of [-1,1]){
        b.rod([.772*s,.314,.221],[.073*s,1.948,0],.046,dark,6)
        b.rod([.807*s,.314,-.182],[.073*s,1.948,0],.043,dark,6)
      }
      gardenTree(b,0,.318,0,4.784,553,'zelkova',.264,1.046,1.867)
      for(let j=0;j<7;j++){
        const a=j*2.41
        b.face(Math.sin(a)*1.115,3.338+.483*Math.sin(a*2.7),Math.cos(a)*1.093,.612,.339,foliage(4,'d0dfaa',.047),a,-.121,-.632)
      }
    })
    b.ao(0,.011,0,4.179,3.591,.583)
  })
  for(let i=0;i<53;i++){
    const a=r()*TAU,u=1.307+r()*.852
    b.flat(x+Math.cos(a)*u,gateY+.018,z+Math.sin(a)*u,.056,.023,sample(['f3d5b0','e9b9a8','a2a750','aaa548'],r()),a)
  }
  // Stone garden lanterns tucked inside existing garden/flowerBed masks.
  gardenLantern(b,-136.4,gateY,-31.35,.86)
  gardenLantern(b,-129.3,gateY+.07,-30.2,.82)
  // Low mossy stone & foliage accents along the west stone parapet edge.
  for(let i=0;i<6;i++){
    const gz=-23.4-i*2.8
    rock(b,-143.45,gateY+.04,gz,.52,.28+.12*r(),.48,910+i)
    b.face(-143.35,gateY+.28,gz+.5,.68,.42,foliage(i%3,'a7c478',.02),r()*PI,0,-.24)
  }
}
function lighting(w:World){
  const b=w.kit
  for(const [x,z] of lights){
    const y=gongenY(x,z)
    if(!ahead()){
      b.cyl(x,y+1.366,z,.054,2.731,iron,8,.036)
      b.cyl(x,y+.109,z,.096,.222,iron,8,.081)
      b.cyl(x,y+2.724,z,.054,.183,iron,9,.136)
      b.cyl(x,y+2.891,z,.108,.189,lit('fff0bc',-2.349),10,.173)
      b.cyl(x,y+3.011,z,.207,.071,metal('68615d'),12,.137)
      b.cyl(x,y+3.045,z,.12,.034,iron,10,.047)
      b.ao(x,y+.014,z,.49,.43,.543)
    }
    const light=w.light.lamp([x,y+2.756,z],'ffdda8',0,4.918)
    const flare=glow(w,[x,y+2.884,z],1.481,'ffdcac',0)
    w.tune(()=>{
      light.dim(w.look.lights*1.431)
      flare.material.opacity=w.look.lights*.433
    })
  }
  const patio=w.light.lamp([-137.554,gateY+2.241,-23.042],'ffcc92',0,5.243)
  w.tune(()=>patio.dim(w.look.lights*1.353+.134))
}
function trails(w:World){
  const [px,pz]=cherry
  w.inspect('金泽八景权现山公园',-129.537,-23.808,[
    '越过铁轨就是这座庭院。右边的茅草屋保留着旧圆通寺客殿的格局。',
    '山坡后的林间步道正在养护，可以在庭院和客殿里吹吹风、听电车经过。',
    '园区开放 9:00–17:00，客殿开放 9:30–16:30。夜间自由漫步为游戏中的特别时光。'
  ],'越过站台',1.167)
  w.inspect('樱树下',px,pz-1.21,['白色的花瓣早就落完了。树梢深处，几颗小小的果实还在慢慢变红。'],undefined,1.042)
  w.inspect('休憩栋的桌子',-135.656,-23.246,['地图被风掀开了一个角。有人用一杯喝了一半的麦茶压住了它。'],undefined,1.243)
  const [x,z,yaw]=gardenBench,u=Math.sin(yaw),v=Math.cos(yaw)
  w.restSeat('客殿背后的小径',x+u*.287,z+v*.287,{
    r:1.097,stamp:'权现山庭院',
    lines:['从这里望过去，茅草屋檐下可以数出一排整整齐齐的椽子。'],
    seat:[x+.024*u,z+.024*v],exit:[x+.752*u,z+.752*v],lift:.086
  })
}

export function gongen(w:World){
  const [x,z]=w.city!.plan.marks.find(m=>m.id===w.id)?.focus??[-135.1,-27.4]
  w.entry={x,z,dir:6}
  w.camera([x-.6,w.height(x,z)+1.7,z-1.2],15.4,24.5,24,{
    fov:26.5,followX:.94,followZ:.94,xMin:-145,xMax:-127,zMin:-46,zMax:-18
  })
  outdoor(w,{center:[x,gateY+2,z],span:32,falloff:1.072,blur:1.35})
  const b=w.kit
  scenicSlope(b)
  if(!ahead())restBenches(b)
  b.section('Gongen: tea terrace and pergola',()=>{if(!ahead())officeHouse(b)},.789)
  const blossom=b.sight.register({label:'Gongen: cherry crown',boxes:[[
    cherry[0],cherry[1],3.86,3.86,gateY+.178,gateY+5.34]],padding:.78,releasePadding:.38})
  if(!ahead())planted(b,blossom)
  boards(b)
  guestPavilion(w)
  lighting(w)
  trails(w)
}
