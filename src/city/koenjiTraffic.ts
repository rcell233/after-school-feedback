import type {World} from '../world/world'
import {damp,half,PI} from '../engine/math'
import {compact} from '../scenes/city'
import {lit,metal} from '../engine/art'
import {middle,type Rect} from './blueprint.ts'
import {omeRoad} from './koenjiSurvey.ts'
import {carBlocks,approachesFoot} from './roadTraffic'
import {koenjiY} from './koenjiTerrain.ts'

/** A continuous low-speed circulation on Ome-kaido. The two turning
 * pockets lie beyond the central dividers, too far out for anyone on foot
 * to see a car go round there. All positions are district
 * metres so a camera change cannot restart the vehicle or traffic lights. */
// The dotted paint separates two lanes. Use the centre of the outer
// one and keep a turning pocket clear of the median and sidewalk rail.
const radius=(omeRoad.shoulder+omeRoad.divider)*.5
const west=-104.61,east=61.879,arc=PI*radius,through=east-west
const length=(through+arc)*2
function sample(t:number){
  t=(t+length)%length
  if(t<through)return {x:west+t,z:-6.5-radius,yaw:half,turn:false}
  t-=through
  if(t<arc){const u=t/radius;return{x:east+radius*Math.sin(u),z:-6.5-radius*Math.cos(u),yaw:half-u,turn:true}}
  t-=arc
  if(t<through)return{x:east-t,z:-6.5+radius,yaw:-half,turn:false}
  const u=(t-through)/radius
  return{x:west-radius*Math.sin(u),z:-6.5+radius*Math.cos(u),yaw:-half-u,turn:true}
}
export function avenueTraffic(w:World){
  const b=w.kit
  const lights=w.city!.plan.paving.filter(p=>p.kind==='zebra').map((q,i)=>{
    const [x]=middle(q.area as Rect),[l,r]=q.area as Rect
    const halfWidth=(r-l)*.5,on:((go:boolean)=>void)[]=[]
    for(const s of [-1,1]){
      const u=x+s*(halfWidth+.586),z=-6.5+6.522*s,y=koenjiY(u,z)
      const yaw=s>0?PI:0
      const light=b.section('Ome · pedestrian signal '+i+'/'+s,()=>b.at(u,y,z,yaw,()=>{
        b.cyl(0,1.877,0,.061,3.811,metal('74747a'),9)
        b.cyl(0,.189,0,.142,.379,metal('676870'),9)
        b.box(0,2.961,0,.522,1.077,.263,'343e45',.041)
        b.box(0,1.22,0,.201,.409,.235,'ebc056',.019)
        b.disc(0,1.228,.127,.062,.024,'da773f')
        for(const h of [3.526,2.988]){
          b.box(0,h,.176,.57,.044,.376,'505d5c')
          b.box(-.252,h-.191,.184,.044,.397,.357,'444e53')
        }
      }),.703)
      for(const row of [0,1]){
        const icon=w.moving(t=>t.sight.part(light,'shell',()=>t.at(u,y+3.192-row*.489,z,yaw,()=>{
          const color=lit(row?'70fbba':'ff5251',2.03)
          t.disc(0,.144,.149,.049,.027,color,8)
          t.rod([0,.097,.153],[.003,-.062,.153],.033,color,6)
          for(const side of [-1,1]){
            t.rod([.003,-.037,.153],[(row?.094:.043)*side,-.159,.153],.019,color,6)
            t.rod([0,.057,.153],[(row?.11:.064)*side,row?.057*side:-.036,.153],.017,color,6)
          }
        })))
        on.push(go=>icon.visible=go===!!row)
      }
    }
    return {x,halfWidth,phase:i*4.631,hold:0,on}
  })
  const cars=['62778f','eee2db','804252','839c8c','c7a45c'].map((color,i)=>{
    const model=w.moving(q=>compact(q,0,0,0,color,['83-12','20-12','05-05','19-62','27-40'][i]))
    const u=33.2+i*length/5
    return {model,u,pose:sample(u),v:3.412}
  })
  w.roadBlock=(x,z,u,v)=>cars.some(c=>carBlocks(c.pose,x,z,u,v))
  w.frames.push((dt,time)=>{
    const {x:actorX,z:actorZ}=w.player
    for(const q of lights){
      const close=Math.abs(q.x-actorX)<8.29+q.halfWidth&&Math.abs(actorZ+6.5)<15.126
      q.hold=close?1.554:Math.max(0,q.hold-dt)
    }
    const red=(q:typeof lights[number])=>q.hold>0||((time+q.phase)%26.4)<8.731
    for(const car of cars){
      let gap=999
      for(const q of lights)if(red(q)){
        const halt=q.halfWidth+2.638
        const a=q.x-west-halt,b=through+arc+east-q.x-halt
        gap=Math.min(gap,(a-car.u+length)%length,(b-car.u+length)%length)
      }
      for(const next of cars)if(next!==car)gap=Math.min(gap,(next.u-car.u+length)%length-6.323)
      const {x,z,yaw,turn}=car.pose
      const dx=actorX-x,dz=actorZ-z
      const longitudinal=dx*Math.sin(yaw)+dz*Math.cos(yaw)
      const lateral=Math.abs(dx*Math.cos(yaw)-dz*Math.sin(yaw))
      // Reserve the crossing before a running pedestrian reaches either
      // lane. Once the rear axle is abreast, let the car clear the road.
      if(longitudinal>0&&lateral<1.55)gap=Math.min(gap,longitudinal-4.326)
      car.v=damp(car.v,Math.min(turn?2.136:5.371,Math.max(0,gap*1.287)),5.7,dt)
      const u=(car.u+Math.max(0,Math.min(gap,dt*car.v)))%length
      const pose=sample(u)
      if(approachesFoot(car.pose,pose,actorX,actorZ))car.v=0
      else {car.u=u;car.pose=pose}
      const next=car.pose
      car.model.position.set(next.x,koenjiY(next.x,next.z)+.009,next.z)
      car.model.rotation.y=next.yaw
    }
    for(const q of lights){
      const walk=red(q)&&!cars.some(c=>Math.abs(sample(c.u).x-q.x)<q.halfWidth+2.111)
      for(const set of q.on)set(walk)
    }
  })
}
