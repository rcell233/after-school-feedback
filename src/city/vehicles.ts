import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {PI} from '../engine/math'
import {lit,metal,repeat} from '../engine/art'
import {compact} from '../scenes/city'
import {northWorks,roads,signalPosts,southWorks} from './hakkeiRoads'
import {RoadTraffic,carBlocks} from './roadTraffic'

const charcoal=metal('3d394c'),silver=metal('8b8a96'),red='9e2439'
function footLight(w:World,x:number,z:number,yaw:number){
  const b=w.kit
  const slot=b.sight.register({label:'Crossing signal '+x+'/'+z,
    boxes:[[x,z,.82,.796,.018,3.732,yaw]],partition:true,minOpacity:.38,hold:.135})
  b.sight.part(slot,'shell',()=>b.at(x,0,z,yaw,()=>{
    b.cyl(0,1.854,0,.067,3.727,silver,10)
    b.cyl(0,.181,0,.136,.371,charcoal,9)
    b.box(.146,2.776,0,.451,1.019,.217,'454455',.024)
    for(const y of [2.799,3.296]){
      b.box(.146,y,.147,.464,.052,.339,charcoal)
      b.box(.146,y-.261,.126,.388,.384,.043,'182934')
    }
    b.box(.021,1.096,.061,.207,.372,.168,'db9433',.024)
    b.disc(.022,1.091,.149,.062,.041,red,10)
    b.ao(0,.018,0,.723,.776,.767)
  }))
  b.sight.part(slot,'cap',()=>b.cyl(x,.181,z,.136,.371,charcoal,9))
  const lights=[false,true].map(go=>{
    return w.moving(g=>g.sight.part(slot,'shell',()=>{
      g.at(x,0,z,yaw,()=>g.at(.148,go?2.523:3.015,.159,0,()=>{
        const p=lit(go?'49ed98':'fe6c47',2.566)
        g.disc(0,.106,0,.048,.018,p,8)
        g.rod([0,.06,0],[.011,-.051,0],.027,p,6)
        for(const s of [-1,1]){
          const d=go?.081:.038
          g.rod([.011,-.016,0],[d*s,-.117,0],.019,p,5)
          g.rod([0,.048,0],[d*s,go?.01*s:-.031,0],.015,p,5)
        }
      }))
    }))
  })
  return (go:boolean)=>{lights[0].visible=!go;lights[1].visible=go}
}
/** Dividers at the end of the currently pedestrianised section. The street
 * continues into the distance, the signs block only the walking strip. */
export function works(b:Kit,x:number,z:number,turn:number,y=-.083){
  b.at(x,y,z,turn,()=>{
    for(let j=-2;j<=2;j++){
      const u=j*2.057
      b.box(u,.396,0,2.064,.784,.129,repeat('866656','steel',1.279,.731))
      for(let i=0;i<9;i++)b.box(u+(i-4)*.221,.421,.079,.142,.716,.016,i%2?'2e313c':'f1bd48',0,[0,0,-.32])
      b.box(u,.807,0,2.081,.119,.221,silver)
      for(const s of [-1,1])b.box(u+.844*s,.134,0,.118,.267,.558,charcoal)
      if(j%2===0){
        b.box(u,1.104,0,.102,.647,.139,silver)
        b.disc(u,1.493,0,.217,.078,lit('ff613d',-.94),12)
        b.box(u,1.497,.047,.316,.086,.033,'fff0c4')
      }else b.label(u,.948,.134,1.661,.442,'歩行者迂回','3f5074','ffecd2',.181)
    }
  })
}
/** Through traffic shares a longitudinal queue on each lane. The call is made
 * for the crossing in front of the walker, not every junction at once. */
export function traffic(w:World){
  const b=w.kit
  works(b,-64.247,southWorks,PI);works(b,-64.247,northWorks,0)
  const queues=roads.map(road=>{
    const q=new RoadTraffic(road)
    const lights=road.crossings.map(a=>signalPosts(road,a).map(({x,z,yaw})=>footLight(w,x,z,yaw)))
    const models=q.cars.map((_,j)=>{
      const tone=road.vertical?['a7444d','d6c993','316484','e3e3d7','7f8185'][j]:['e6dfd5','568499','815972'][j]
      const car=w.moving(b=>compact(b,0,0,0,tone,'0'+(3+j)+'-1'+j))
      car.name=(road.vertical?'Route 16 ':'Coast road ')+j
      const lamp=w.moving(b=>{
        for(const s of [-1,1])b.disc(.527*s,.636,-1.756,.119,.056,lit('ff332a',2.991),8)
      })
      car.add(lamp)
      return {car,lamp}
    })
    const draw=(dt:number,t:number)=>{
      q.update(dt,t,w.player.x,w.player.z)
      for(let i=0;i<models.length;i++){
        const {car,lamp}=models[i],c=q.cars[i]
        car.position.set(c.x,road.y,c.z)
        car.rotation.y=c.yaw
        lamp.visible=c.brake
      }
      for(let i=0;i<lights.length;i++)for(const light of lights[i])light(q.lights[i].green)
    }
    w.frames.push(draw)
    return q
  })
  w.roadBlock=(x,z,u,v)=>{
    for(const q of queues)for(const car of q.cars)if(carBlocks(car,x,z,u,v))return true
    return false
  }
}
