import {hingedLeaf,wallSide} from '../engine/roomSection'
import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {lit,paint,repeat} from '../engine/art'
import {half,PI,clamp,smoothstep,lerp} from '../engine/math'
import {ahead} from '../engine/packet'
import {glow} from '../engine/effects'
import {flightX as X,landingX as L,landingZ as Z,rise} from '../city/shimoDining'
import {blackTea,brass,cream,flowerStand,ink,oak,steel,plant} from './diningCraft'
import {outdoor} from './outside'
import {pane,spout} from './architecture'
import {sunshade} from './shops'
import {aBoard} from './sidewalk'
import {shelf} from '../engine/art'

const step=rise/18,flight=2.52,platform=.548,first=.352,second=first+flight+platform,top=second+flight
const glaze=paint('978c96','tile',.116),side=repeat('d0c5c1','brick',5.2,3.616),leaf=paint('373142','wood',.212)
function flightLevel(z:number){
  const t=-z
  return step*(clamp(1+Math.floor((t-first)/.28+.024),0,9)+clamp(1+Math.floor((t-second)/.28+.024),0,9))
}
type StairWalls={upperRail:number,arch:number,jamb:number,rails:number[],flowers:number,east:ReturnType<typeof wallSide>,north:ReturnType<typeof wallSide>,west:ReturnType<typeof wallSide>}
function stairs(b:Kit,walls:StairWalls){
  b.rooted(0,0,0,-1,()=>b.box(X,.001-.075,-first*.5,1.946,.152,first,glaze))
  const mid=first+flight+platform*.5
  b.rooted(0,0,0,-1,()=>{
    b.box(X,rise/2-.118,-mid,1.954,.236,platform,glaze)
    b.box(-5.287,rise-.129,-(9.997+top)*.5,2.273,.258,9.997-top,repeat('8c7c83','tile',1,1.78,.169))
  })
  b.ao(X,rise,-9.887,2.714,.839,.576,true)
  for(const [start,base] of [[first,0],[second,rise*.5]]){
    for(let j=0;j<9;j++){
      const z=-start-.14-j*.28,y=base+step*(j+1)
      b.rooted(0,0,0,-1,()=>{
        b.box(X,y-.103,z,1.943,.205,.281,paint(j%2?'9b9399':'a0969b','concrete',.168))
        b.box(X,y-.009,z+.125,1.927,.021,.034,steel)
        b.box(X,y-.128,z+.143,1.916,.026,.007,'726875')
      })
      b.ao(X,y-.007,z-.114,1.895,.152,.427,true)
    }
    for(const side of [-1,1]){
      const x=X+side*.931
      b.rod([x,base-.111,-start],[x,base+step*9-.111,-start-flight],.101,ink,0,.069)
      b.sight.part(walls.rails[+(side>0)],'shell',()=>{
        b.rod([x,base+.943,-start],[x,base+step*9+.943,-start-flight],.032,steel,10)
        b.rod([x,base+.476,-start],[x,base+step*9+.476,-start-flight],.016,ink,8)
        for(let j=0;j<=9;j++){
          const y=base+j*step,z=-start-.28*j
          b.cyl(x,y+.459,z,j%3?.012:.023,.928,ink,7)
        }
      })
      for(let j=0;j<=9;j+=3)b.cyl(x,base+j*step+.072,-start-.28*j,.041,.096,steel,8)
    }
    if(!base)for(const s of [-1,1])b.sight.part(walls.rails[+(s>0)],'shell',()=>{
      b.rod([X+s*.931,rise*.5+.943,-first-flight],[X+s*.931,rise*.5+.943,-second],.032,steel,10)
      b.cyl(X+s*.931,rise*.5+.467,-mid,.021,.947,ink)
    })
  }
  walls.north.part(()=>{
    b.box(X,1.728,-9.944,2.263,3.456,.106,'827f8a')
  })
  b.box(X,.764,-mid,1.962,1.511,platform*.919,'736e7b')
  b.box(-6.356,rise+.106,-7.901,.149,.236,4.019,side)
  b.sight.part(walls.upperRail,'shell',()=>{
    b.rod([-6.184,rise+.943,-top],[-6.184,rise+.943,-9.915],.036,steel,10)
    for(let i=0;i<16;i++)b.cyl(-6.201,rise+.472,-top-.249*i,i%4?.012:.022,.943,ink,7)
  })
  walls.west.part(()=>{
    b.box(-6.303,1.484,-7.84,.18,3.112,4.265,side)
    for(let i=0;i<3;i++){
      const z=-6.769-i*1.137
      b.box(-6.413,1.374,z,.092,1.352,.894,ink)
      b.box(-6.466,1.401,z,.029,1.276,.811,paint('647282','glass',.439))
      b.box(-6.48,1.414,z,.043,1.314,.032,steel)
    }
  })
  // Grounded low brick wing parapet along west edge of lower stair flight so stairs anchor to street.
  const brickBase=repeat('c89a84','brick',3.2,1.4,.08)
  b.box(-6.31,.42,-2.95,.18,.84,5.88,brickBase)
  b.box(-6.31,.86,-2.95,.24,.06,5.94,'8e7f7c')
  // Anchor each post on the brick cheek. The bridge, lettering and
  // lamps can leave together without dissolving the treads below.
  for(const s of [-1,1])b.box(X+s*1.02,.123,-.08,.143,.246,.148,ink)
  b.sight.part(walls.arch,'shell',()=>{
    for(const s of [-1,1])b.box(X+s*1.02,1.635,-.08,.11,2.81,.12,ink)
    for(const s of [-1,1])b.oval(X+s*.92,2.42,-.04,.11,.13,.11,lit('ffe3a6',1.8),8)
    b.box(X,2.98,-.08,2.18,.12,.14,ink)
    b.box(X,2.70,-.06,1.64,.36,.06,'485e46',.012)
    b.label(X,2.71,-.02,1.50,.24,'↑ 2F  La chic','f6ecd3','',.28,0,0,'Georgia, serif',34)
  })
}
function entrance(b:Kit,walls:StairWalls){
  // Facing the door, the OPEN plaque and sconce are on the left. The
  // first-day flower stands continue to the right under the wooden name.
  b.at(L,rise,Z,-half,()=>{
    const wall=repeat('d2c7bd','brick',2.988,2.43,.052)
    walls.east.part(()=>{
      b.box(-1.67,1.581,-.081,1.78,3.162,.163,wall)
      b.box(1.47,1.581,-.081,1.38,3.162,.163,wall)
      b.box(0,2.764,-.081,1.60,.808,.163,wall)
      b.box(1.46,2.109,.032,1.301,.694,.079,'684135',.018)
      b.face(1.465,2.109,.074,1.223,.61,leaf)
      b.label(1.44,2.131,.078,1.176,.406,'La chic',cream,'',.229,0,.057,'Georgia, serif',52)
      b.face(1.49,1.952,.08,.81,.016,'d1a17b',0,.116)
      b.box(-1.26,.966,.051,.548,.251,.037,'865446',.014,[0,0,.117])
      b.label(-1.261,.971,.071,.462,.144,'OPEN',cream,'',.373,0,.117,'serif',30)
      for(const s of [-1,1])b.rod([-1.26,1.381,.063],[-1.26+s*.194,1.052+s*.027,.064],.006,brass)
      b.wire([[-1.26,1.914,.014],[-1.26,2.045,.173],[-1.26,1.917,.277]],.026,ink,12,6)
      b.cyl(-1.26,1.883,.277,.149,.081,ink,12,.042)
      b.oval(-1.26,1.773,.277,.157,.189,.157,lit('ffedba',2.56),10)
      // Compact weather hood above the 2F doorway.
      b.box(0,2.62,.24,1.88,.07,.48,ink)
    })
    b.sight.part(walls.jamb,'shell',()=>{
      for(const s of [-1,1])b.box(s*.78,1.201,.028,.057,2.404,.112,ink)
      b.box(0,2.376,.028,1.62,.051,.112,ink)
    })
    b.rooted(0,0,0,-1,()=>b.box(0,.012,-.012,1.54,.025,.134,steel))
    b.sight.part(walls.flowers,'shell',()=>{
      flowerStand(b,1.22,0,.38,53,.88)
      flowerStand(b,1.78,0,.36,19,.70,false)
    })
    flowerStand(b,-1.74,0,.31,28,.80)
    b.box(-2.087,.441,.675,.623,.032,.398,blackTea)
    for(const s of [-1,1])for(const d of [-1,1])b.box(-2.087+.274*s,.221,.672+.161*d,.018,.438,.018,ink)
    plant(b,-2.031,.454,.683,76,.697)
  })
  walls.north.part(()=>{
    b.box(-5.296,rise+1.497,-9.936,2.274,3.021,.148,side)
  })
  b.ao(-4.259,rise,-7.944,.81,4.213,.612,true)
  walls.east.part(()=>{
    b.box(-4.169,1.618,-4.985,.182,3.237,10,side)
    b.box(-4.22,rise+1.538,-2.65,.155,3.126,5.321,side)
    b.at(-4.302,rise,-3.76,-half,()=>{
      b.box(0,1.414,.023,1.269,1.806,.034,ink)
      b.face(0,1.419,.044,1.221,1.714,repeat('bdac91','blinds',.887,1.138,.243,.268))
      b.box(0,1.407,.071,.039,1.771,.038,steel)
      b.box(0,.543,.091,1.391,.076,.146,steel)
    })
  })
}
/** Two-story Shimokitazawa brick & cream-plaster cafe building shell wrapping
 * 1F roastery/shopfront + 2F La chic cafe & roof. Cuts away cleanly when inside lachic. */
function cafeBuilding(b:Kit,groundSlot:number,upperSlot:number){
  const brick=repeat('c8967f','brick',4.2,2.2,.08)
  const stucco=repeat('ebe0ce','stucco',3.6,1.8)
  const roofSlate=repeat('534d5b','shingle',4.8,2.4,.16)
  const greenTrim=paint('4b6043','wood',.18)
  const stone=repeat('8a8385','concrete',4.2,.5,.12)
  const warmGlass=lit('ffe1aa',.78)
  // --- 1F Building Base (x in [-4.15, 6.48], z in [-10.0, 0], y in [0, rise - 0.14]) ---
  // Keep top 14cm below 2F lachic wood floor so belt course NEVER pokes through upstairs!
  b.sight.part(groundSlot,'shell',()=>{
    const cx=1.165,w=10.63,cz=-5.0,d=10.0,h1=rise-.14
    b.base(cx,0,cz,w,h1,d,brick)
    b.box(cx,.18,cz,w+.08,.36,d+.08,stone)
    // Perimeter stone belt course framing 1F/2F seam (strictly on outer walls, hollow inside!)
    b.box(cx,rise-.08,.05,w+.22,.16,.16,'d8cdbe')
    b.box(cx,rise-.08,-10.04,w+.22,.16,.16,'d8cdbe')
    b.box(6.51,rise-.08,cz,.16,.16,d+.22,'d8cdbe')
    // 1F South Street Storefront (z = +0.02)
    b.at(cx,0,.02,0,()=>{
      // Forest-green storefront mullions & recessed warm display bays
      for(const bx of [-3.35,-.65,2.15]){
        b.box(bx,1.48,.03,2.34,2.18,.09,greenTrim)
        b.face(bx,1.52,.082,2.14,1.92,shelf(bx<0?1:0,.72))
        b.box(bx,.46,.09,2.38,.36,.12,'7d6355')
        b.box(bx,2.12,.09,2.24,.05,.07,greenTrim)
        b.box(bx,1.52,.09,.045,1.96,.06,greenTrim)
      }
      // 1F Recessed boutique side door (east bay)
      b.box(4.28,1.22,.03,1.18,2.36,.10,greenTrim)
      b.face(4.28,1.54,.085,.92,1.38,paint('5d5863','glass',.38,-.25))
      b.box(3.94,1.08,.12,.04,.44,.06,brass)
      // Brick pilasters framing bays
      for(const px of [-5.18,-2.00,.75,3.52,5.18])b.box(px,1.62,.05,.24,3.20,.14,brick)
      // Striped forest-green & cream canvas cafe awning across 1F windows
      sunshade(b,-.65,2.74,.14,7.85,1.12,'4a6244','f2e6cb',.40)
      // Warm storefront wall sconces
      for(const lx of [-2.00,.75,3.52]){
        b.box(lx,2.52,.14,.10,.14,.14,ink)
        b.oval(lx,2.42,.18,.14,.16,.14,lit('ffe2a6',1.65),8)
      }
      b.ao(0,.01,.28,w+1.2,1.45,.56,true)
    })
    // East & North 1F service elevations (360-degree EV-2 completeness)
    b.at(6.48,0,cz,half,()=>{
      for(const u of [-2.6,2.4])pane(b,u,1.72,0,1.54,1.18,2,'6b625c',.32,true)
      spout(b,4.62,.08,rise+3.1,'6b666d')
    })
    b.at(cx,0,-10.02,PI,()=>{
      for(const u of [-3.0,2.8])pane(b,u,1.72,0,1.42,1.06,2,'6b625c',.22,true)
      spout(b,-4.85,.08,rise+3.1,'6b666d')
    })
    // Street-side props aligned inside shimoWings.ts masks!
    // 1) '咖啡厅导牌' [-4.031, -3.39] x [0, .744]: La chic wooden A-frame menu board
    aBoard(b,-3.71,0,.38,.16,'La chic','2F · 珈琲とカレー','385241','¥ 750')
    // 2) '花盆' [-2.516, -1.313] x [0, .629]: Brick sidewalk flower planter box
    b.at(-1.91,0,.31,0,()=>{
      b.box(0,.22,0,1.08,.44,.48,brick,.012)
      b.box(0,.45,0,1.14,.06,.54,'d9cebf')
      plant(b,-.28,.46,0,41,.66)
      plant(b,.28,.46,0,59,.62)
      b.ao(0,.008,0,1.28,.72,.48,true)
    })
    // 3) '座椅' [3.076, 4.68] x [0, .597]: Wooden cafe waiting bench under awning
    b.at(3.88,0,.30,0,()=>{
      b.box(0,.44,0,1.42,.06,.42,oak,.01)
      b.box(0,.78,-.17,1.42,.34,.05,oak,.01,[-.14,0,0])
      for(const sx of [-1,1]){
        b.box(sx*.60,.22,0,.07,.44,.40,ink)
        b.box(sx*.60,.58,-.17,.06,.46,.06,ink)
      }
      b.ao(0,.008,0,1.62,.76,.48,true)
    })
    // 4) '绿植' [5.593, 6.28] x [0, .64]: Tall potted cafe olive tree
    plant(b,5.94,0,.34,88,1.28)
  })

  // --- 2F Cafe Exterior Shell & Roof (cuts away cleanly when inside lachic) ---
  b.sight.part(upperSlot,'shell',()=>{
    const y0=rise,h2=3.18,ym=y0+h2*.5,roofY=y0+h2
    // 2F South facade (z = +0.05, clear of lachic interior south sill at z = -0.113)
    b.box(1.165,ym,.05,10.66,h2,.14,stucco)
    // Brick corner quoins & pilasters
    for(const px of [-4.04,6.36])b.box(px,ym,.07,.28,h2,.18,brick)
    for(const px of [-.42,3.18])b.box(px,ym,.06,.16,h2,.14,'d7cab8')
    // 3 large warm-lit cafe bay windows matching lachic's interior window booths!
    for(const wx of [-2.18,1.56,4.78]){
      const ww=wx>3?2.18:2.46,wh=1.74,wy=y0+1.52
      b.box(wx,wy,.11,ww+.14,wh+.14,.10,greenTrim,.012)
      b.face(wx,wy,.165,ww-.08,wh-.10,warmGlass)
      // Cross mullions
      b.box(wx,wy,.17,.04,wh-.04,.04,greenTrim)
      b.box(wx,wy+.26,.17,ww-.04,.04,.04,greenTrim)
      // Sill & iron window flower box with greenery
      b.box(wx,wy-wh*.5-.06,.18,ww+.22,.08,.24,'d6cbbd')
      b.box(wx,wy-wh*.5+.04,.26,ww*.76,.18,.18,'594238')
      for(let k=-2;k<=2;k++)b.oval(wx+k*ww*.14,wy-wh*.5+.18,.26,.18,.14,.16,k%2?'5e8048':'7e9c58',6)
    }
    // Classic wooden "La chic" 2F fascia signboard + brass goose-neck lamps
    b.box(1.165,roofY-.34,.18,4.28,.56,.08,'573a32',.014)
    b.face(1.165,roofY-.34,.225,4.10,.44,leaf)
    b.label(1.165,roofY-.33,.238,3.62,.34,'La chic   ·   CAFE & CURRY',cream,'',.32,0,0,'Georgia, serif',44)
    for(const sx of [-1.45,0,1.45]){
      b.rod([1.165+sx,roofY-.02,.12],[1.165+sx,roofY+.02,.46],.015,ink,6)
      b.cyl(1.165+sx,roofY-.04,.46,.07,.07,ink,8,.03)
      b.oval(1.165+sx,roofY-.09,.46,.08,.06,.08,lit('ffe3a6',1.7),8)
    }
    // 2F East exterior wall (x = +6.48, outside lachic east wall at x = 6.301)
    b.box(6.48,ym,-4.98,.14,h2,10.08,stucco)
    b.at(6.55,y0,-4.98,half,()=>{
      for(const u of [-2.4,2.4])pane(b,u,1.52,0,1.56,1.34,2,'5a6852',.48,true)
    })
    // 2F North exterior wall (z = -10.02, outside lachic north wall at z = -9.869)
    b.box(1.165,ym,-10.02,10.66,h2,.14,stucco)
    b.at(1.165,y0,-10.09,PI,()=>{
      for(const u of [-2.8,2.6])pane(b,u,1.56,0,1.38,1.12,2,'6b625c',.28,true)
    })
    // Sloped mansard slate cornice + concrete parapet roof (y = roofY -> roofY + 0.92)
    b.box(1.165,roofY+.08,-4.98,10.88,.16,10.26,'655d68')
    b.flat(1.165,roofY+.17,-4.98,10.42,9.80,repeat('8d8586','concrete',3.6,3.4))
    // Perimeter pitched mansard trim along South, East, North eaves
    b.at(1.165,roofY+.34,.22,[.38,0,0],()=>{
      b.box(0,0,0,11.12,.64,.16,'4a4552')
      b.flat(0,.02,.09,11.14,.62,roofSlate)
    })
    for(const sx of [-1,1]){
      const rx=sx<0?-4.20:6.54
      b.box(rx,roofY+.34,-4.98,.18,.56,10.28,'59525e')
      b.box(rx,roofY+.64,-4.98,.24,.06,10.34,steel)
    }
    b.box(1.165,roofY+.34,-10.06,10.90,.56,.18,'59525e')
    b.box(1.165,roofY+.64,-10.06,10.96,.06,.24,steel)
    // Rooftop skylight monitor & twin AC units for believable HD-2D silhouette
    b.box(1.15,roofY+.36,-4.85,3.20,.38,2.10,'6b6470')
    b.flat(1.15,roofY+.56,-4.85,2.92,1.82,paint('889cab','glass',.46,-.32))
    for(const u of [4.2,5.3]){
      b.box(u,roofY+.48,-8.4,.86,.64,.52,'c2bab0',.02)
      b.face(u,roofY+.48,-8.13,.66,.44,repeat('58545c','mesh',2,2))
    }
  })
}
function hinge(w:World){
  const door=hingedLeaf(w,'La chic: glass door','x',1.5,2.402,.246)
  const gate=w.moving(b=>{
    if(ahead())return
    door.part(()=>{
      const dw=1.50
      b.box(dw*.5,.552,0,dw,1.105,.078,leaf)
      for(let j=0;j<4;j++)b.box(dw*.5,.189+.209*j,.043,dw-.11,.184,.023,paint('403645','wood',.139))
      b.box(dw*.5,1.677,-.002,dw,1.178,.054,paint('8291a0','glass',.671,-.472))
      for(let j=0;j<6;j++)b.box(.045+j*.282,1.672,.012,.039,1.289,.096,leaf)
      for(let j=0;j<5;j++)b.box(dw*.5,1.064+j*.315,.009,dw,.041,.103,leaf)
      b.box(dw*.5,2.322,0,dw,.096,.086,leaf)
      for(const sign of [-1,1]){
        b.rod([dw-.11,.759,sign*.129],[dw-.11,1.022,sign*.129],.018,brass)
        b.rod([dw-.11,.771,sign*.031],[dw-.11,.771,sign*.133],.015,brass)
        b.rod([dw-.11,1.011,sign*.031],[dw-.11,1.011,sign*.133],.015,brass)
      }
    })
  })
  gate.position.set(L,rise+.003,Z-.75)
  w.frames.push(()=>{
    const leaf=w.threshold('coffeelatch')
    gate.rotation.y=-half+(leaf?.fromInside?-1:1)*(leaf?.angle??0)*1.486
    door.follow(gate)
  })
}
export function lachicsteps(w:World){
  w.entry={x:X,z:-.95,dir:4}
  w.bounds=[-6.047,-4.22,-9.635,-.05]
  w.height=(_x,z)=>flightLevel(z)
  w.restrict=(x,z)=>z< -top+.012||x< -4.526
  w.block(-4.52,-6.14,.46,.52,.08)
  w.block(-4.563,-9.22,.68,.84,.12)
  w.camera([X,2.24,-2.645],7.498,25.739,-12,{followX:.657,followZ:.878,fov:25.774,xMin:-5.823,xMax:-4.679,zMin:-8.16,zMax:-1.004})
  outdoor(w,{center:[X,3.941,-5.159],span:14.137,focus:1.689,falloff:.783,blur:1.367})
  const groundSlot=w.light.sight.register({
    label:'La chic: 1F building base',
    boxes:[[1.165,-5.0,10.75,10.15,0,rise-.02]],
    supporting:()=>w.observer==='lachic'||w.observer==='lachicsteps'&&w.player.z< -5.8,
    padding:.45
  })
  const upperSlot=w.light.sight.register({
    label:'La chic: 2F shell & roof',
    boxes:[[1.165,-4.98,10.95,10.35,rise-.02,rise+4.2]],
    entered:()=>w.observer==='lachic'||w.observer==='lachicsteps'&&w.player.z< -5.97,
    padding:.45
  })
  const walls:StairWalls={
    upperRail:w.light.sight.register({label:'La chic: exterior handrail',padding:.538,
      boxes:[[-6.201,-7.932,.092,4.053,rise,rise+1]]}),
    rails:[-1,1].map(s=>w.light.sight.register({
      label:'La chic: stair handrail '+s,padding:.46,releasePadding:.19,
      boxes:[[X+s*.931,-1.732,.076,2.91,.055,2.61],
         [X+s*.931,-4.485,.076,3.09,rise*.5,rise+.99]]
    })),
    flowers:w.light.sight.register({label:'La chic: flower stands',padding:.69,
      boxes:[[-4.497,-5.94,.773,1.13,rise,rise+1.77]]}),
    arch:w.light.sight.register({label:'La chic: stair sign',
      boxes:[[X,-.076,2.23,.23,.244,3.089]],padding:.847,releasePadding:.38}),
    jamb:w.light.sight.register({label:'La chic: door surround',
      boxes:[[L,Z,.174,1.655,rise+.042,rise+2.461]],padding:.547,releasePadding:.21}),
    east:wallSide(w,'LachicSteps: east wall','x',[-4.18,-4.99,.45,10.2,.05,rise+3.2],.32,.32),
    north:wallSide(w,'LachicSteps: north wall','-z',[-5.29,-9.94,2.4,.45,.05,rise+3.2],.35,.32),
    west:wallSide(w,'LachicSteps: west wall','-x',[-6.35,-7.84,.45,4.4,.05,3.2],.38,.32)
  }
  if(!ahead()){stairs(w.kit,walls);entrance(w.kit,walls);cafeBuilding(w.kit,groundSlot,upperSlot)}
  hinge(w)
  const lamp=w.light.lamp([-4.572,5.042,-8.613],'ffd291',2.127,3.271)
  glow(w,[-4.431,5.035,-8.613],1.263,'ffdfbb',.263)
  const low=w.light.lamp([-4.811,2.482,-1.467],'e4f4eb',.87,4.344)
  const streetLamp=w.light.lamp([1.15,2.55,.95],'ffd69c',0,6.2)
  w.tune(()=>{
    lamp.dim(1.618+2.385*w.look.lights)
    low.dim(.181+2.027*w.look.lights)
    streetLamp.dim(.6+2.8*w.look.lights)
  })
  w.frames.push(()=>{
    const p=w.player,v=w.view,u=smoothstep(-p.z,2.729,6.987)
    v.target[0]=X+u*.42
    v.target[1]=1.379+.41*flightLevel(p.z)+.576*(1-u)
    v.target[2]=lerp(-1.132,-.859,u)
    v.pitch=lerp(26.2,19.4,u)
    v.width=lerp(7.6,6.15,u)
    v.yaw=lerp(-12,-26,u)
  })
  w.inspect('新店的花篮',-4.648,-9.12,['从横幅的缝里看见一张窗边的照片。桌上是咖喱，照片下面写着「新店开张」。','已经走到了门口，还是赶紧推门吧。'],'新店开张',1.02)
}
