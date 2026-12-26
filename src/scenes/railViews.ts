import {Vector2} from 'three'
import {aperture} from '../engine/effects'
import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import type {CarSection} from './carSection'
import {formation,runSpan,roadbed,serviceRoad} from './rightOfWay'
import {currentPart,type Signal} from '../world/network'
import {metal,lit,paint,repeat} from '../engine/art'
import {color,rng,lerp,damp,smoothstep} from '../engine/math'

/** A running view is measured in rail metres. All sampling is tied to the
 * same signed odometer. Only the depth multiplier changes between layers. */
function office(b:Kit){
  const random=rng(2754)
  for(let k=-4;k<=4;k++){
    const x=k*6.268,y=-4.184-random()*2.315,z=-16.513-random()*3.457
    const stories=4+Math.floor(random()*5),width=4.172+random()*1.865
    const facade=['b0b2c2','fff6e3','c3c9ce','eaccad'][Math.abs(k)%4]
    const glass=k%2?'788daa':'7185a4'
    b.box(x,y+stories*.808,z-1.962,width,stories*1.616,3.924,repeat(facade,'concrete',1,stories/2.25))
    for(let j=0;j<stories;j++){
      const h=y+j*1.616
      b.box(x,h+.84,z,width-.47,1.067,.041,paint(glass,'glass',.458))
      b.box(x,h+.317,z+.039,width-.205,.089,.114,'dcdfdf')
      for(let i=0;i<6;i++){
        const a=x+(i-2.5)*(width-.47)/6
        if(random()>.737)b.face(a,h+.819,z+.044,(width-.47)/6-.044,.956,lit(random()>.5?'dbc1a6':'ffd89c',-.866))
        b.box(a-(width-.47)/12,h+.812,z+.053,.043,1.069,.093,'e4e0d6')
      }
      if(k%3===0)b.box(x+.036,h+.673,z+.154,width+.058,.466,.136,facade)
    }
    const roof=y+stories*1.616
    b.box(x,roof,z-1.965,width+.125,.25,4.276,facade)
    b.box(x+.393,roof+.647,z-1.572,2.627,1.382,1.887,metal('acaaae'))
    b.cyl(x-.293,roof+1.434,z-1.282,.035,3.279,'646a7c',6)
    if(k%2===0){
      b.box(x-1.128,roof+1.28,z-.419,2.704,1.48,.138,metal('f1e9df'))
      b.label(x-1.127,roof+1.275,z-.335,2.571,1.312,['音','H A N A','不動産','日東','光進'][k/2+2],'fff5d8',k%4?'187a80':'d46047',.257)
    }
  }
}
function viaduct(b:Kit){
  const verdigris=metal('578888'),silver=metal('aec2cc'),random=rng(2718)
  b.box(0,-.249,-3.382,39.687,1.071,.791,verdigris)
  b.box(0,-.873,-6.791,39.698,.457,7.243,repeat('6599ae','concrete',9,1,.215,.359))
  b.box(0,-.075,-12.624,39.741,.789,5.693,lit('72becf',.643))
  for(let i=0;i<136;i++){
    b.flat(random()*39.721-19.863,.347+random()*.119,-11.389-random()*4.314,.17+random()*1.613,.06+random()*.311,lit(i%3?'b9e3ee':'ffffd3',.325+random()))
  }
  b.box(0,.316,-3.38,39.728,.159,.87,verdigris)
  b.box(0,1.113,-3.456,39.727,.095,.147,silver)
  for(let i=0;i<8;i++){
    const x=(i-4)*4.963
    b.box(x,.659,-3.456,.083,1.104,.087,silver)
    b.box(x+2.464,.662,-3.456,.075,1.109,.089,silver)
    b.box(x,.657,-3.87,.248,6.406,.339,verdigris)
    b.box(x+2.469,1.592,-3.931,.235,5.493,.317,verdigris,0,[0,0,i%2?1.141:-1.141])
    for(let j=0;j<3;j++)b.box(x,1.431+j*.186,-3.683,.127,.134,.064,silver)
  }
}
function hill(b:Kit){
  const r=rng(7169)
  for(let i=0;i<63;i++){
    const u=r()*51-25.5,y=2.137+2.52*Math.cos(u*.224)-r()*2.442,z=-12.591+r()*1.572
    b.oval(u,y-3.545,z,5.227+r()*4.726,6.193+r()*2.226,4.149,paint(['5b865b','566e50','8e9f4a','6c9157','619767'][i%5],'concrete'),6)
    if(!(i%6)){
      b.box(u,-.312,z+1.298,.136,7.349,.117,metal('948997'))
      b.box(u,2.586,z+1.334,2.376,.068,.133,'555268')
    }
  }
  b.box(0,-1.947,-8.367,55.717,3.943,1.262,repeat('887f82','concrete',13,1))
}
function tunnel(b:Kit,section:CarSection){
  for(const side of [-1,1]){
    // Use the same section plane as the carriage. Seen lengthwise, both
    // tunnel walls are complete. Across the aisle only the coping is near.
    b.at(0,0,side<0?0:3.139,side<0?0:Math.PI,()=>{
      b.box(0,-.951,-3.857,42.272,2.889,.761,repeat('363441','concrete',13,1))
      b.box(0,.524,-3.868,42.272,.071,.801,metal('635967'))
      section.flank(side,()=>lining(b))
    })
  }
}
function lining(b:Kit){
  b.box(0,.236,-3.869,42.272,8.636,.647,repeat('282936','concrete',13,2))
  for(let i=0;i<5;i++){
    const x=(i-2)*8.454
    b.box(x,1.234,-3.417,.592,6.314,.34,metal('393341'))
    b.box(x-.081,1.163,-3.248,.343,6.019,.084,paint('29232b','steel'))
    b.box(x+1.517,1.716,-3.429,1.566,.276,.329,'474451')
    b.box(x+1.516,1.72,-3.24,1.213,.127,.12,lit(i%2?'f0c690':'d5efff',2.147))
    b.box(x-2.075,1.474,-3.222,.737,1.624,.285,metal('50505d'))
    b.box(x-2.098,1.573,-3.061,.53,.044,.032,'bdad9c')
    b.box(x-1.932,1.816,-3.059,.11,.137,.041,lit(i%2?'ea5652':'57edad',1.411))
    b.box(x+1.406,.361,-3.184,.167,.934,.094,'6a626b')
  }
  for(let i=0;i<5;i++)b.rod([-21.137,.143+i*.131,-3.064],[21.137,.143+i*.131,-3.064],.053,i%2?'221f28':'39343b',6)
  b.box(0,2.325,-3.308,42.282,.061,.08,'805052')
}
function riverside(b:Kit){
  const r=rng(5100)
  b.box(0,-.598,-8.892,44.717,.37,10.179,paint('64b9c9','glass',.444,.412))
  for(let n=0;n<187;n++){
    b.flat((r()-.5)*44.53,-.389+r()*.118,-4.792-8.473*r(),.247+2.244*r(),.045+.213*r(),lit(r()>.3?'afdbdc':'fffad4',r()*.474))
  }
  b.box(0,.094,-10.414,44.76,1.221,1.867,repeat('b5a8a0','concrete',18,1))
  for(let i=0;i<7;i++){
    const x=i*6.394-19.182
    b.box(x,1.147,-9.813,.095,1.289,.088,'7398a1')
    b.box(x,1.692,-9.816,6.401,.06,.091,metal('91a0ad'))
    b.box(x-1.054,.877,-10.316,.923,.336,.721,repeat('ae675c','paver',1,1))
    for(let j=0;j<6;j++)b.oval(x-1.457+r()*.848,1.149+r()*.169,-10.168,.454,.249,.44,i%2?'d28bba':'c3df91',5)
  }
}
// Portal offsets are in car-local metres, with infinity for an end
// beneath the terminal. The mouth follows the consist in both directions.
// Expresses leave the headshunt at Fujisawa in positive local X.
export function tunnelLimits(bore:Vector2,signal?:Signal){
  bore.set(200,200)
  if(!signal)return bore
  const {part:leg,progress:p}=currentPart(signal.leg,signal.progress)
  const {line}=leg.route
  if(line==='M')return bore.set(-200,200)
  const sign=leg.direction
  const at=(t:number)=>(t-p)*leg.seconds*12.235
  let a=-200,b=200
  if(line==='KK'){
    a=at(sign>0?.347:.512)
    b=at(sign>0?.488:.653)
  }else if(line==='IN'){
    if(leg.to==='shibuya')a=at(.615)
    else b=at(.385)
  }else return bore
  return sign>0?bore.set(a,b):bore.set(-b,-a)
}

function portal(b:Kit){
  const edge=repeat('8b848c','concrete',.21,3)
  b.box(0,.061,-3.967,.416,8.741,1.274,edge)
  b.box(0,.054,-3.287,.271,8.738,.114,'4e4652')
  b.box(0,1.009,-3.201,.291,1.044,.125,'f3ede0')
  b.box(0,1.175,-3.134,.21,.067,.022,lit('ff7644',1.482))
  b.box(0,.956,-3.133,.18,.038,.017,'4c4856')
  b.box(0,-.895,-3.478,.623,1.173,.919,edge)
}

export function railViews(w:World,section:CarSection){
  const bore={value:new Vector2()}
  const boreWalls=(b:Kit)=>tunnel(b,section)
  const loop=(render:(b:Kit)=>void,span:number,ratio:number)=>{
    const item=w.moving(b=>b.noCast(()=>render(b)))
    const alpha=aperture(item,render===boreWalls?bore:undefined),twin=item.clone()
    w.scene.add(twin)
    return (strength:number,d:number)=>{
      alpha.value=strength
      item.visible=twin.visible=strength>.001
      if(!item.visible)return
      const x=((d*ratio+span*.5)%span+span)%span-span*.5
      item.position.x=x;twin.position.x=x+(x>0?-span:span)
    }
  }
  const ground=loop(roadbed,runSpan,1),track=loop(formation,runSpan,1)
  const lane=loop(serviceRoad,runSpan,1)
  const city=loop(office,56.412,.302),forest=loop(hill,51,.359)
  const river=loop(riverside,44.717,.574),underground=loop(boreWalls,42.272,1)
  const mouths=[0,1].map(()=>{
    const mesh=w.moving(b=>b.noCast(()=>portal(b)))
    return {mesh,alpha:aperture(mesh)}
  })
  const girder=w.moving(b=>b.noCast(()=>viaduct(b))),girderAlpha=aperture(girder)
  let dim=0
  const u=w.light.common
  return (signal:Signal|undefined,d:number,dt:number)=>{
    const segment=signal&&currentPart(signal.leg,signal.progress)
    const road=segment?.part.route.road??'sea'
    const line=segment?.part.route.line??'OE'
    const show=w.active?smoothstep(signal?.away??1,.102,.753):0
    ground(w.active?1:0,d)
    track(show,d)
    const dir=segment?.part.direction??1,p=segment?.progress??.29
    const trip=dir===1?p:1-p
    const riverCrossing=line==='JS'&&!!segment?.part.via.includes('武蔵小杉')
    const town=road==='town'
    const {x:left,y:right}=tunnelLimits(bore.value,signal)
    const local=w.player.x
    const inside=Math.min(local-left,right-local)
    const shade=smoothstep(inside,-2.679,2.679)
    dim=damp(dim,shade*show,9.581,dt)
    // A tube slides past the windows at wheel speed. Its jamb and the
    // edge of the concrete use the same two limits, also when reversing.
    underground(left<38&&right> -38?show:0,d)
    mouths.forEach(({mesh,alpha},i)=>{
      mesh.position.x=i?right:left
      mesh.visible=show>.001&&Math.abs(mesh.position.x)<38
      alpha.value=show
    })
    const around=town?1:line==='KK'?smoothstep(trip,.659,.773):0
    const bank=road==='sea'?smoothstep(trip,.598,.683):0
    const daylight=show*(1-smoothstep(inside,9,17))
    const bridge=riverCrossing||line==='JC'
    if(bridge)girder.position.x=((riverCrossing?.392:.704)-trip)*((segment?.part.seconds??13.6)*11.242)
    girderAlpha.value=daylight*(1-smoothstep(Math.abs(girder.position.x),34,42))
    girder.visible=bridge&&girderAlpha.value>.001
    city(daylight*around,d)
    lane(daylight*around*(1-(bridge?girderAlpha.value:0)),d)
    forest(road==='coast'?daylight*(1-around):0,d)
    river(daylight*bank,d)
    const flash=dim*(Math.max(0,Math.cos((d+1.53)*.743178))**11)
    u.solar.value.copy(color(w.look.sun)).multiplyScalar(w.look.power*(1-dim*.977))
    u.upper.value.copy(color(w.look.top)).lerp(color('7779a5'),dim)
    u.lower.value.copy(color(w.look.bottom)).lerp(color('635774'),dim)
    u.haze.value.copy(color(w.look.fog)).lerp(color('292437'),dim)
    u.neon.value=lerp(w.look.lights,.937,dim)
    return {dim,flash,base:[daylight,town?0:daylight*(1-bank),show*(1-smoothstep(inside,0,6))]}
  }
}
