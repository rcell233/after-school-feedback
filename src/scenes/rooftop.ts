import type {World} from '../world/world'
import {lit,metal,paint,repeat} from '../engine/art'
import {half,PI,TAU,type V2} from '../engine/math'
import {glow} from '../engine/effects'
import {outdoor,sunShaft,lampPool} from './outside'
import {apartments,fence} from './city'
import {tree,pot} from './green'
import {gutter,manhole} from './road'
import {caseStand,guitar} from './instruments'
import {mango,bottle} from './venueProps'
import {notebook,satchel} from './education'
import {scorePaper} from './homeProps'
import {spout} from './architecture'
import {ink} from './schoolTrim'

const deckGrey=repeat('9aa59d','concrete',6.8,6.6,.22)
const parapetCol=repeat('cbc6bc','concrete',5.2,.6,.16)
const stucco=repeat('e6dfd1','stucco',3.4,2.8,.12)
const steel=metal('8c929a',.46)
const darkSteel=metal('4b4f5a',.36)
const frp=metal('ebe7dc',.28)
const teal='3b726d'
const cream='fbf4e2'
const cedar=paint('b27c54','wood',.24)
const jersey=paint('e6789c','cloth',.12)

/** Weathered waterproof rooftop slab, expansion seams, drainage channel, and
 * full 2F school building skirt below the parapet so no angle exposes void. */
function deck(w:World){
  const b=w.kit
  b.box(-6.8,-.21,0,13.6,.42,13.2,'7f8384')
  b.flat(-6.8,.002,0,13.36,12.96,deckGrey)
  for(let x=-12.2;x<=-1.2;x+=2.2)b.flat(x,.005,0,.028,12.86,'7d8882')
  for(let z=-5.5;z<=5.5;z+=2.2)b.flat(-6.8,.005,z,13.24,.028,'7d8882')
  // Weathered waterproof membrane patch strips, recessed drainage channel & subtle chalk doodle.
  b.flat(-5.55,.006,.15,.26,11.6,'74807c')
  for(let z=-4.2;z<=4.2;z+=2.8)b.at(-5.55,.01,z,half,()=>gutter(b,0,0,0,1.24))
  b.flat(-8.6,.004,-1.4,3.2,2.4,repeat('8d9991','concrete',2,1.6,.18))
  b.flat(-3.6,.004,2.4,2.8,2.1,repeat('909c94','concrete',1.8,1.5,.18))
  b.flat(-6.8,.004,-4.4,3.4,1.5,'87928b')
  // Faint white chalk band-name doodle & star sketched by the bench path.
  const chalk=b.art.make('rooftop-chalk',128,96,d=>{
    d.clearRect(0,0,128,96)
    d.strokeStyle='rgba(244,240,224,0.52)';d.lineWidth=3
    d.beginPath();d.moveTo(64,14);d.lineTo(72,38);d.lineTo(96,38);d.lineTo(76,52);d.lineTo(84,76);d.lineTo(64,62);d.lineTo(44,76);d.lineTo(52,52);d.lineTo(32,38);d.lineTo(56,38);d.closePath();d.stroke()
    d.fillStyle='rgba(244,240,224,0.48)';d.font='bold 16px sans-serif';d.textAlign='center';d.fillText('KESSOKU',64,90)
  },.12)
  b.flat(-5.2,.008,-1.55,1.25,.92,{...chalk,blend:true},-.18)
  // Wind-blown dry leaves scattered lightly across the weathered deck.
  for(const [lx,lz,rot,c] of [[-4.8,1.4,.4,'a8844c'],[-6.3,-.8,1.1,'8e9c5a'],[-9.1,2.2,.7,'b48c52'],[-3.2,-1.9,2.1,'95a25f'],[-8.4,-2.2,.3,'b07e4a'],[-5.9,3.1,1.7,'8b9a58']] as const){
    b.oval(lx,.012,lz,.11,.015,.06,c,5,[0,rot,0])
  }
  // Subtle recessed drainage apron along west & north curbs.
  b.flat(-13.06,.004,0,.46,12.6,'808a86')
  b.flat(-6.8,.004,-6.08,12.9,.46,'808a86')
  gutter(b,-13.06,.016,-4.4,1.24)
  gutter(b,-13.06,.016,3.2,1.24)
  manhole(b,-9.6,.014,2.6,.28)
  // School building facade skirt dropping below the rooftop edge.
  b.box(-6.8,-4.15,0,13.5,7.52,13.1,stucco)
  b.box(-6.8,-.46,0,13.78,.28,13.38,'bdb8ae')
  b.box(-6.8,-3.75,0,13.58,.32,13.18,'b4555e')
  // North & West 2F classroom window bands visible when peering over the fence.
  for(let i=0;i<4;i++){
    const u=-11.2+i*3.0
    b.box(u,-2.15,-6.58,2.15,1.55,.09,darkSteel)
    b.face(u,-2.15,-6.63,1.98,1.38,paint('7e9db3','glass',.44,-.24),PI)
    b.box(u,-2.15,6.58,2.15,1.55,.09,darkSteel)
    b.face(u,-2.15,6.63,1.98,1.38,paint('7e9db3','glass',.44,-.24))
  }
  for(let i=0;i<4;i++){
    const z=-4.5+i*3.0
    b.box(-13.58,-2.15,z,.09,1.55,2.15,darkSteel)
    b.face(-13.63,-2.15,z,1.98,1.38,paint('7e9db3','glass',.44,-.24),-half)
  }
  spout(b,-13.58,-6.52,7.6,'8a8f96')
  spout(b,-13.58,6.52,7.6,'8a8f96')

  // North, West, and East flanking parapets (opaque background walls).
  b.box(-6.8,.29,-6.44,13.6,.58,.32,parapetCol)
  b.box(-6.8,.595,-6.44,13.72,.055,.38,steel)
  b.ao(-6.8,.008,-6.12,13.4,.52,.44,true)

  b.box(-13.44,.29,0,.32,.58,13.2,parapetCol)
  b.box(-13.44,.595,0,.38,.055,13.32,steel)
  b.ao(-13.12,.008,0,.52,12.9,.44,true)

  for(const z of [-4.72,4.72])b.section('Roof: return coping '+z,()=>{
    b.box(-.16,.29,z,.32,.58,3.76,parapetCol)
    b.box(-.16,.595,z,.38,.055,3.84,steel)
  },{padding:.562,releasePadding:.222,supporting:()=>w.observer==='rooftop'})

  // Subtle darkened drainage apron dampness during rain (shader handles concrete wet sheen).
  const puddles=w.moving(q=>{
    q.flat(-13.06,.007,0,.44,12.2,paint('7b8a92','concrete',.62,-.06))
    q.flat(-6.8,.007,-6.08,12.5,.44,paint('7b8a92','concrete',.62,-.06))
  })
  w.tune(m=>{puddles.visible=m==='rain'})
}

/** Stairwell bulkhead wall flush at x = 0 (never intruding into hall's x > 0).
 * Leaves the 1.72 m doorway at z in [-.86, .86] open for hall's swinging leaf. */
function bulkhead(w:World){
  const b=w.kit
  // Keep the two returns independent. The notice, ladder and bell
  // travel with their masonry, the lamp and sign with the rain hood.
  for(const s of [-1,1]){
    b.box(-.29,.089,s*1.86,.05,.178,1.98,'7c8484')
    b.section('Roof access · outer jamb '+s,()=>{
      b.box(-.156,1.76,s*1.86,.124,3.52,1.98,stucco)
      b.box(-.251,1.846,s*1.86,.067,3.34,1.98,stucco)
      b.box(-.29,.309,s*1.86,.05,.262,1.98,'7c8484')
      b.box(-.171,1.24,s*.89,.144,2.48,.07,darkSteel)
      b.at(-.29,0,0,-half,()=>{
        if(s>0){
          b.box(1.42,1.56,.02,.64,.48,.024,cream)
          b.label(1.42,1.66,.038,.56,.16,'屋上開放','3e3a48','f2d896',.16)
          b.label(1.42,1.44,.038,.54,.14,'昼休み・放課後','4c5460','',.12)
          b.face(1.62,1.35,.042,.18,.12,'f7b6c8',0,.14)
          b.box(2.15,2.28,.03,.54,.36,.07,steel)
          for(let j=-2;j<=2;j++)b.box(2.15,2.28+j*.058,.07,.46,.018,.025,darkSteel)
          b.disc(2.15,1.48,.045,.085,.045,metal('c63f47',.55),14)
          b.rod([2.15,1.48,.025],[2.15,3.45,.025],.014,darkSteel,6)
        }else{
          for(const u of [-2.18,-1.72])b.rod([u,.35,.14],[u,3.62,.14],.018,steel,6)
          for(let j=0;j<10;j++)b.rod([-2.18,.58+j*.32,.14],[-1.72,.58+j*.32,.14],.012,steel,6)
          b.at(-2.34,3.18,.16,[.14,-.28,0],()=>{
            b.box(0,0,-.1,.08,.12,.16,darkSteel)
            b.lathe(0,0,.04,[[.03,0],[.05,.09],[.11,.22],[.17,.31],[.15,.32],[.09,.21],[.04,.08]],'dcd8cc',14,[half,0,0])
            b.cyl(0,0,.19,.042,.14,darkSteel,10,.03,[half,0,0])
          })
        }
      })
    },.491)
  }
  b.box(-.142,.018,0,.281,.036,1.78,steel)
  const lintel=b.section('Roof access · canopy',()=>{
    b.box(-.19,3,0,.19,1.04,1.78,stucco)
    b.box(-.19,2.49,0,.19,.08,1.84,darkSteel)
    b.box(-.64,2.67,0,.96,.16,2.78,parapetCol,.015)
    b.box(-.64,2.76,0,1.02,.04,2.84,steel)
    for(const s of [-1,1])b.rod([-.28,2.24,s*1.12],[-.96,2.64,s*1.12],.024,darkSteel,6)
    b.box(-.2,3.56,0,.44,.14,5.88,parapetCol)
    b.box(-.2,3.64,0,.48,.05,5.96,steel)
    b.at(-.29,0,0,-half,()=>{
      b.box(0,2.92,.02,1.18,.34,.06,darkSteel,.012)
      b.label(0,2.92,.056,1.08,.26,'屋　上',cream,teal,.18,0,0,'serif',34)
      b.box(0,2.52,.07,.28,.16,.14,darkSteel,.014)
      b.oval(0,2.45,.11,.15,.1,.12,lit('ffebb8',1.9),10)
    })
  },.46)
  b.ao(-.48,.009,0,.86,5.8,.52,true)

  // Warm bulkhead lamp pool & glow for sunset/night/rain.
  lampPool(w,[-.45,2.42,0],[-2.1,.02,0],'ffcf87',5.8,3.6,.95)
  const sconceGlow=glow(w,[-.42,2.44,0],1.15,'ffe1a6',.28)
  w.beforeDraw.push(()=>{sconceGlow.material.opacity=(.12+.44*w.look.lights)*b.sight.visibility(lintel)})
}

/** Iconic Japanese school rooftop tall chain-link safety fences.
 * North & West stay crisp in the background; South smoothly cuts away. */
function fences(w:World){
  const b=w.kit
  b.section('Roof · north mesh',()=>fence(b,-6.8,.58,-6.42,13.4,2.52,'7ca59d',0),.52)
  b.section('Roof · west mesh',()=>fence(b,-13.42,.58,0,12.84,2.52,'7ca59d',half),.52)
  for(const z of [-4.72,4.72])b.section('Roof · east mesh '+z,()=>{
    fence(b,-.16,.58,z,3.42,2.52,'7ca59d',half)
  },.512)
  // Corner diagonal pipe braces & top tie-bar.
  for(const [x,z,dx,dz] of [[-13.38,-6.38,1.1,0],[-13.38,-6.38,0,1.1],[-.2,-6.38,-1.1,0]] as const){
    b.rod([x,3.04,z],[x+dx,.68,z+dz],.024,steel,6)
  }
  b.box(-6.8,.29,6.44,13.6,.58,.32,parapetCol)
  b.box(-6.8,.595,6.44,13.72,.055,.38,steel)
  b.section('Roof · south mesh',()=>fence(b,-6.8,.58,6.42,13.4,2.45,'7ca59d',PI),.52)
}

/** Elevated FRP sectional rooftop water tank on steel trestle + louvered HVAC condensers. */
function utilities(w:World){
  const b=w.kit
  // Elevated sectional FRP water tank tower in NE corner.
  b.section('Roof: water tower',()=>{
    b.at(-2.1,0,-4.65,0,()=>{
      b.ao(0,.01,0,2.85,2.65,.64,true)
      const lx=.82,lz=.76,h=1.68
      for(const sx of [-1,1])for(const sz of [-1,1]){
        b.box(sx*lx,.12,sz*lz,.28,.24,.28,parapetCol)
        b.box(sx*lx,h*.5+.1,sz*lz,.095,h,.095,steel)
        b.box(sx*lx,.26,sz*lz,.16,.04,.16,darkSteel)
      }
      // Cross-bracing & main I-beam cradle on trestle.
      for(const sz of [-1,1]){
        b.rod([-lx,.22,sz*lz],[lx,h,sz*lz],.024,steel,6)
        b.rod([lx,.22,sz*lz],[-lx,h,sz*lz],.024,steel,6)
        b.box(0,h+.04,sz*lz,lx*2+.22,.12,.12,darkSteel)
      }
      for(const sx of [-1,1])b.box(sx*lx,h+.04,0,.12,.12,lz*2+.22,darkSteel)
      // Sectional FRP panelled tank core + 3x3 molded waffle cushions on south & west faces.
      b.box(0,h+.94,0,1.98,1.68,1.84,'c2bdb1',.02)
      for(let r=0;r<3;r++)for(let c=0;c<3;c++){
        const u=(c-1)*.61,v=h+.38+r*.54
        b.box(u,v,.935,.55,.48,.045,frp,.014)
        b.box(-.995,v,(c-1)*.57,.045,.48,.51,frp,.014)
      }
      // Horizontal stainless steel tension bands & corner angle brackets.
      for(const y of [h+.18,h+.94,h+1.68]){
        b.box(0,y,0,2.06,.048,1.92,darkSteel)
      }
      for(const sx of [-1,1])for(const sz of [-1,1]){
        b.box(sx*.99,h+.94,sz*.92,.06,1.72,.06,steel)
      }
      // Top roof cap, manhole inspection hatch, overflow breather & yellow service handrail.
      b.box(0,h+1.82,0,2.08,.09,1.94,'d5d0c4',.02)
      b.cyl(.38,h+1.94,.18,.28,.12,steel,12)
      b.cyl(.38,h+2.01,.18,.31,.03,darkSteel,12)
      b.rod([-.52,h+1.84,-.35],[-.52,h+2.28,-.35],.028,steel,8)
      b.rod([-.52,h+2.28,-.35],[-.38,h+2.28,-.35],.026,steel,8)
      for(const sx of [-.92,0,.92])b.cyl(sx,h+2.14,.86,.016,.56,metal('d9a93c',.45),6)
      b.rod([-.92,h+2.4,.86],[.92,h+2.4,.86],.018,metal('d9a93c',.45),6)
      b.rod([-.92,h+2.15,.86],[.92,h+2.15,.86],.014,metal('d9a93c',.45),6)
      // Industrial blue-and-white water level gauge on the front-south face.
      b.box(.74,h+.94,.97,.12,1.32,.03,'e8edf2')
      b.box(.74,h+.72,.988,.055,.82,.015,'3a86c4')
      b.box(.74,h+1.34,.988,.08,.04,.02,'c8434b')
      // Insulated vertical supply/drain manifold pipes with elbows, flanges & twin red valve wheels.
      b.cyl(-.66,.96,.92,.058,1.92,steel,10)
      b.cyl(-.4,.96,.92,.042,1.92,'5d7c91',8)
      b.cyl(-.18,.68,.92,.032,1.36,'8d949b',8)
      for(const y of [.45,1.25,1.65]){
        b.cyl(-.66,y,.92,.075,.04,darkSteel,10)
        b.cyl(-.4,y,.92,.056,.035,darkSteel,8)
      }
      b.ring(-.66,1.14,1.02,.105,.018,metal('cf3f48',.55),[0,0,0],12)
      b.ring(-.4,.88,1.01,.085,.015,metal('cf3f48',.55),[0,0,0],12)
      // Front-south galvanized service ladder with curved safety hoops catching sunlight.
      for(const u of [.18,.52])b.rod([u,.16,.99],[u,h+2.1,.99],.018,steel,6)
      for(let j=0;j<11;j++)b.rod([.18,.34+j*.31,.99],[.52,.34+j*.31,.99],.012,steel,6)
      for(const y of [1.75,2.35,2.95])b.ring(.35,y,1.14,.26,.012,steel,[half,0,0],10)
    })
  },{padding:.627,releasePadding:.265})
  w.block(-2.1,-4.65,2.25,2.15,.16)

  // Galvanized HVAC duct along north parapet + louvered AC condenser units with wire guards & copper pipes.
  b.box(-4.2,.52,-5.68,2.2,.44,.48,steel,.014)
  for(const x of [-5.1,-4.2,-3.3])b.box(x,.52,-5.68,.06,.5,.54,darkSteel)
  b.box(-5.38,.36,-5.68,.26,.34,.42,steel)
  const fans:ReturnType<World['moving']>[]=[]
  for(const x of [-4.68,-3.62]){
    // Rubber mounting rails & housing with top service panel.
    for(const s of [-1,1])b.box(x+s*.34,.045,-5.32,.12,.09,.48,darkSteel)
    b.box(x,.49,-5.32,.88,.8,.44,frp,.022)
    b.box(x,.91,-5.32,.91,.045,.47,'d2cdc2',.01)
    // Recessed dark fan shroud + concentric steel wire guard rings + side louver vents.
    b.box(x-.08,.49,-5.09,.56,.58,.04,darkSteel)
    b.disc(x-.08,.49,-5.07,.25,.02,'242630',16)
    for(const r of [.11,.19,.25])b.ring(x-.08,.49,-5.045,r,.007,steel,[0,0,0],16)
    for(let j=-3;j<=3;j++)b.box(x-.08,.49+j*.078,-5.042,.52,.012,.012,steel)
    // Right control panel & refrigerant pipe bundle taped in cream vinyl.
    b.box(x+.3,.58,-5.09,.14,.28,.025,'d6d2c8')
    b.box(x+.3,.76,-5.08,.06,.03,.015,'4a7c6f')
    b.wire([[x+.45,.32,-5.32],[x+.52,.22,-5.52],[x+.52,.18,-5.82]],.026,'dfd9cb',10)
    b.ao(x,.01,-5.32,1.08,.72,.48,true)
    const fan=w.moving(q=>{
      for(let k=0;k<3;k++)q.box(0,0,0,.095,.38,.012,'3c404c',0,[0,0,k*TAU/3])
      q.disc(0,0,.01,.06,.02,darkSteel,8)
    })
    fan.position.set(x-.08,.49,-5.06)
    fans.push(fan)
  }
  w.frames.push((_,t)=>{fans.forEach((f,i)=>{f.rotation.z=t*(4.6+i*.85)})})
  w.block(-4.15,-5.45,2.25,.85,.14)
}

/** Iconic Bocchi rooftop storytelling props: slatted bench + cardigan + melon-pan,
 * guitar practice corner with mini amp, secret mango box hideout, planter & vending. */
function props(w:World){
  const b=w.kit
  // 1. Rooftop slatted wood & concrete bench (center-north, facing south).
  b.at(-6.85,0,-4.55,0,()=>{
    b.ao(0,.01,.08,2.55,1.05,.52,true)
    for(const s of [-1,1]){
      b.box(s*.88,.21,0,.14,.42,.56,parapetCol,.014)
      b.box(s*.88,.64,-.26,.1,.48,.1,darkSteel)
    }
    for(let j=0;j<4;j++)b.box(0,.44,-.18+j*.125,2.14,.045,.1,cedar,.008)
    for(let j=0;j<3;j++)b.box(0,.62+j*.13,-.26-.02*j,2.14,.095,.038,cedar,.008,[-.16,0,0])
    // Bocchi's pink tracksuit jacket draped on the east end of the bench.
    b.box(.78,.51,.02,.46,.09,.44,jersey,.032,[0,.14,0])
    b.box(.82,.35,.22,.34,.28,.09,jersey,.024,[.12,0,-.06])
    // Melon-pan & milk tea carton on the west seat edge.
    b.oval(-.64,.51,.06,.16,.09,.15,'e8b566',8)
    b.box(-.44,.55,-.04,.09,.17,.09,'76b59d',.008)
    b.box(-.44,.65,-.04,.09,.04,.04,'fff3da')
    // Open lyric notebook + loose sheet music.
    notebook(b,-.18,.47,.06,.21,'88a9c4',true)
    b.flat(.22,.008,.48,.26,.36,scorePaper(b),-.32)
  })
  // Bocchi's black gig bag & school satchel leaning by the west bench leg.
  caseStand(b,-8.22,.01,-4.68,'242233',.09,1.04)
  satchel(b,-7.85,.01,-4.22,.42,'313552',true)
  w.block(-6.95,-4.58,2.65,.92,.14)

  // 2. West fence guitar practice corner: mini battery amp, Les Paul, crate stool.
  b.at(-12.15,0,.65,half,()=>{
    b.ao(0,.01,.1,1.3,1.8,.55,true)
    // Compact practice amp.
    b.box(0,.24,-.14,.52,.44,.28,paint('232232','cloth'),.02)
    b.face(0,.24,.005,.44,.34,repeat('373348','speaker',5,4,.15))
    b.box(0,.41,-.01,.44,.07,.03,metal('d9a157'))
    b.box(-.16,.41,.01,.026,.026,.012,lit('ff4540',2.8))
    b.label(0,.3,.01,.26,.07,'MINI','f8eed4','',.2,0,0,'Georgia')
    b.box(0,.48,-.14,.18,.035,.04,ink,.01)
    // Coiled instrument cable on the concrete.
    b.wire([[.18,.41,.02],[.32,.18,.12],[.28,.02,.32],[.02,.018,.46],[-.36,.018,.34],[-.66,.02,.08]],.01,'22202d',20)
    // Wooden milk-crate stool beside the amp.
    b.box(-.68,.18,.08,.42,.36,.42,'4d7698',.012)
    b.box(-.68,.37,.08,.44,.03,.44,'3a5c79')
  })
  // Bocchi's black Les Paul resting against the west fence parapet.
  guitar(b,-12.58,.04,-.18,'242030',0,-.15,.98)
  w.block(-12.22,.28,1.1,1.72,.14)

  // 3. NW Skipping-class secret cardboard hideout (完熟マンゴー + gym mat roll).
  mango(b,-11.55,0,-4.65,.42,.92)
  b.at(-12.35,0,-3.95,.25,()=>{
    b.cyl(0,.19,0,.18,1.26,paint('5d83a8','cloth'),12,.18,[half,0,0])
    b.ao(0,.01,0,.55,1.4,.45,true)
  })
  bottle(b,-10.85,0,-4.95,'94c9bc','fff6d4',1.05)
  bottle(b,-10.65,0,-4.78,'e8a07a','fff6d4',.95)
  w.block(-11.75,-4.42,1.75,1.65,.14)

  // 4. SW Sunny planter box with morning glories.
  b.at(-11.05,0,4.55,0,()=>{
    b.box(0,.24,0,1.68,.46,.58,paint('a86c4e','wood',.2),.015)
    b.box(0,.46,0,1.58,.04,.48,'4d3b32')
    for(const u of [-.55,0,.55]){
      pot(b,u,.44,0,.78,'c77858',5)
      b.rod([u,.45,-.12],[u,1.55,-.18],.014,'8c9c64',5)
    }
    b.rod([-.65,1.05,-.15],[.65,1.05,-.15],.012,'8c9c64',5)
    b.rod([-.65,1.48,-.18],[.65,1.48,-.18],.012,'8c9c64',5)
    for(let i=0;i<7;i++){
      const u=-.58+i*.19,v=.85+Math.sin(i*1.9)*.34
      b.oval(u,v,-.13,.09,.09,.05,i%2?'6ea4e8':'f08eb6',7)
    }
    b.ao(0,.01,0,1.95,.85,.48,true)
  })
  w.block(-11.05,4.55,1.82,.72,.14)

  // 5. SE School drink vending machine & recycling bin.
  b.section('Roof: drinks machine',()=>{
    b.at(-1.25,0,4.65,-half,()=>{
      b.ao(0,.01,.18,1.65,1.15,.55,true)
      b.box(0,.96,0,1.18,1.92,.72,frp,.028)
      b.box(0,.96,.37,1.08,1.82,.03,'5285b2')
      b.face(0,1.26,.395,.96,.78,lit('eef8ff',.75))
      for(let r=0;r<3;r++)for(let c=0;c<6;c++){
        b.cyl(-.36+c*.144,1.03+r*.23,.39,.036,.12,['e25c64','67b98f','f1c04c','5997d6','f4ede0','d9824c'][(r*3+c)%6],8)
      }
      b.box(0,.42,.385,.84,.28,.04,'2a2e38')
      b.label(0,1.76,.395,.84,.16,'SHUKA  DRINK',cream,'356b96',.22)
      // Adjacent slim bottle bin.
      b.box(.88,.42,.08,.44,.84,.44,steel,.018)
      b.disc(.88,.62,.31,.09,.02,'2c3240',10)
    })
  },.626)
  const vendLight=w.light.lamp([-1.72,1.28,4.65],'c8ecff',1.4,4.2)
  w.tune(()=>{vendLight.dim(.25+1.85*w.look.lights)})
  w.block(-1.236,4.893,1.081,1.743,.158)

  // 6. Midground rooftop hangout cluster (slatted folding chairs + upturned crate table)
  // breaking up the central concrete deck while keeping all walkways wide open.
  b.at(-7.75,0,1.75,.18,()=>{
    b.ao(0,.01,0,1.85,1.35,.52,true)
    // Upturned blue school crate table with open sketchbook & two drink cans.
    b.box(0,.22,0,.52,.44,.42,'476f92',.014)
    b.box(0,.445,0,.54,.03,.44,'385a78')
    notebook(b,-.05,.46,.02,-.24,'d89a78',true)
    b.cyl(.18,.52,-.08,.034,.11,'5bb58a',8)
    b.cyl(.14,.52,.1,.034,.11,'e87382',8)
    // Two angled wooden school chairs flanking the crate.
    for(const [cx,cz,rot] of [[-.64,.08,.48],[.66,-.06,-.56]] as const){
      b.at(cx,0,cz,rot,()=>{
        for(const s of [-1,1])for(const d of [-1,1])b.cyl(s*.18,.22,d*.18,.015,.44,darkSteel,6)
        b.box(0,.44,0,.44,.038,.42,cedar,.008)
        for(const s of [-1,1])b.cyl(s*.18,.68,-.19,.015,.48,darkSteel,6)
        b.box(0,.8,-.19,.44,.18,.032,cedar,.008)
      })
    }
  })
  w.block(-7.75,1.75,1.68,.95,.14)

  // 7. Foreground SE school planter & watering can beside vending nook.
  pot(b,-2.55,0,4.85,.92,'b97458',4)
  b.at(-3.12,0,4.68,.55,()=>{
    b.cyl(0,.14,0,.11,.26,'4a8fa3',10)
    b.rod([.09,.12,0],[.26,.28,0],.016,'4a8fa3',6)
    b.ring(-.11,.15,0,.07,.012,'4a8fa3',[0,0,0],10)
    b.ao(0,.01,0,.44,.32,.4)
  })
  w.block(-2.75,4.8,.95,.55,.12)
}

/** 360-degree Shin-Koenji rooftops, campus treetops & atmospheric ground skirt
 * below the school parapet — zero raw black voids at any camera pitch. */
function skyline(w:World){
  const b=w.kit
  // Deep urban ground haze plane far below the roof slab.
  b.noCast(()=>b.flat(-14,-13.5,0,165,165,'8c959b'))
  // Wind-swaying campus zelkova & ginkgo treetops peeking just past the fences.
  const trees:[number,number,number,number,number][]=[
    [-16.4,-4.4,-8.2,7.6,21],[-16.8,-3.9,1.8,7.2,34],[-15.8,-4.5,8.6,6.8,47],
    [-9.2,-4.6,-10.2,7.4,52],[-2.4,-4.2,-10.8,7.1,63],[5.8,-4.6,-9.4,7.8,75],
    [-8.6,-4.8,10.6,6.9,88],[-1.8,-4.6,11.2,7.2,91]
  ]
  for(const [x,y,z,h,seed] of trees)tree(b,x,y,z,h,seed,seed%2,.96)

  // Surrounding Shin-Koenji neighborhood mid-rise apartments & school gym roof.
  const blocks:[number,number,number,number,number,number,string][]=[
    [-28,-19,14,4,101,0,'dcd2c8'],[-12,-24,13,3,109,0,'d4cabd'],
    [4,-23,12,4,117,0,'cbc8cf'],[-36,-2,15,4,125,half,'dfd6cc'],
    [-35,14,13,3,133,half,'d2cfc8'],[-25,24,14,3,141,PI,'d8c9bc'],
    [-6,26,15,4,149,PI,'cccad1'],[-48,-16,18,5,157,.12,'c8ccd4'],
    [-46,20,16,5,163,-.1,'d4cec8'],[-22,-36,19,5,171,0,'c4cad6']
  ]
  for(const [x,z,width,floors,seed,yaw,col] of blocks){
    b.at(x,-12.6,z,yaw,()=>apartments(b,0,0,width,floors,seed,0,col,floors<=4))
  }
  // Distant school gymnasium barrel roof to the southwest.
  b.at(-22.5,-8.8,11.8,.12,()=>{
    b.box(0,2.8,0,11.5,5.6,8.8,'d8d1c4')
    b.cyl(0,5.6,0,4.4,11.8,'697e8d',14,4.4,[0,0,half])
  })
}

export function rooftop(w:World){
  w.entry={x:-3.95,z:.35,dir:6}
  // Only the open threshold reaches the hall. Elsewhere the ladder,
  // bulkhead and parapet project up to 45 cm onto the deck.
  w.bounds=[-12.75,-.55,-5.85,5.85]
  w.block(-.421,-1.95,.047,.509,.167)
  w.camera([-6.9,1.42,-.5],14.5,21.0,-14.5,{
    followX:.76,followZ:.66,fov:25.5,
    xMin:-10.4,xMax:-5.7,zMin:-3.1,zMax:2.6
  })
  outdoor(w,{
    center:[-6.6,2.1,0],span:28,horizon:.54,fog:[26,64],
    focus:1.72,blur:1.24,falloff:1.02,
    sun:[-6.715,9.318,4.277],evening:[-7.447,5.118,-4.987]
  })
  deck(w)
  bulkhead(w)
  fences(w)
  utilities(w)
  props(w)
  skyline(w)
  sunShaft(w,[-13.2,6.4,-4.2],[-5.2,.1,1.2],2.3,.18)
  const benchGlow=w.light.lamp([-7.1,2.35,-3.9],'ffd9a4',1.2,5.4)
  w.tune(()=>{benchGlow.dim(.12+1.25*w.look.lights)})

  // Rounds owns the trip here from the practice bench, including the
  // door. Register the same role so she cannot appear on both sides.
  w.friend(3,-8.05,-3.35,2,[
      '啊！后藤同学，我就知道午休教室里找不到你，肯定躲到天台来了！',
      '门锁不是坏了，是刚才风把插销吹开了啦……而且这里视野超好，远远能望见下北泽的方向呢！',
      '对了，下次学园祭之前，要不要也在天台合练一次？……诶？太晒了会融化掉？那、那我帮你打伞！'
  ]).solid=false

  // Bench sit — skipping lunch crowds.
  const benchExit:V2=[-6.85,-3.48]
  w.restSeat('坐在长椅上躲会儿午休',-6.85,-3.55,{
    r:1.35,stamp:'逃避现充的避难所',
    lines:[
      '啃一口菠萝包，听着楼下操场传来的口哨声。',
      '教室里聊周末计划的声音太耀眼了……还是长椅和铁丝网最让人安心。'
    ],
    seat:[-6.85,-4.42],exit:benchExit,lift:.22
  })

  // Guitar practice by the chain-link fence.
  w.hot('靠在栏杆边练一段即兴',-11.2,.65,{
    kind:'guitar',r:1.45,stamp:'天台的风与和弦',
    lines:[
      '打开便携小音箱的电源。风吹过铁丝网，和弦的尾音一下子飘到了新高圆寺的屋顶上。',
      '……刚才是不是弹得稍微有点帅？希望楼下没人听见，又好像有点希望有人听见。'
    ],
    effect:()=>{
      const riff=[64,67,71,74,76,74,71,79]
      riff.forEach((n,i)=>w.pluck(n,.68,.075,i*.145,.88,i===7?.08:0,(i-3.5)*.14))
    }
  })

  // Scenic wide-angle rooftop lookout photo mode.
  w.hot('看向新高圆寺的天空',-12.15,-1.65,{
    kind:'snap',r:1.5,stamp:'秀华天台的晴空',
    lines:['穿过淡绿色的铁丝网，树梢、住宅屋顶和云层一路铺到天边。'],
    effect:()=>{
      const v=w.view
      w.view={...v,target:[-11.8,1.85,-2.2],width:9.4,pitch:10.5,yaw:-36,fov:30,followX:0,followZ:0,xMin:-100,xMax:100,zMin:-100,zMax:100}
      w.endPhoto=()=>{w.view=v;w.endPhoto=undefined}
    }
  })

  // Water tank & HVAC hum inspect.
  w.inspect('高置水箱与轰鸣的风管',-3.45,-4.25,[
    '空调外机和风管一直在低低地嗡嗡响。',
    '仔细听的话，刚好接近降 E 调的根音……拿来当节拍器和调音参考好像意外地好用。'
  ],'天台的背景音',1.45)

  // Cardboard box emergency hideout.
  w.hot('墙角藏着的纸箱',-10.35,-4.25,{
    kind:'box',r:1.35,stamp:'天台纸箱秘密基地',
    lines:[
      '「完熟マンゴー」——万一有现充同学突然推门上来，三秒内就可以缩进去伪装成体育仓库的杂物。',
      '（纸箱内侧用铅笔写着：今日社恐安全指数 98%）'
    ]
  })

  // Vending machine / school chime inspect.
  w.hot('天台角落的自动贩卖机',-2.35,4.45,{
    kind:'rest',r:1.35,
    lines:[
      '按下一罐冰镇哈密瓜汽水。头顶广播喇叭传来熟悉的下课预备铃声。',
      '「……再吹一分钟风，就回一年二班吧。」'
    ],
    effect:()=>{
      const chime=[69,65,67,60,60,67,69,65]
      chime.forEach((n,i)=>w.playNote(n,.42,.065*(i<4?1:.85)))
    }
  })
}
