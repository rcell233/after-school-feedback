import type {Kit} from '../engine/geometry'
import {repeat,lit} from '../engine/art'
import {along} from './blueprint.ts'
import {neighborhood} from './koenjiSurvey.ts'
import {koenjiY} from './koenjiTerrain.ts'

/** Far blocks sit across the private boundary. Their complete side roofs
 * continue the ridge line past the ends of the two arterial streets. */
export function distantBlocks(b:Kit){
  let seq=338932
  const roll=()=>((seq=Math.imul(seq,1664525)+1013904223|0)>>>0)/4294967296
  const plaster=['eadcc9','d5b8a7','d5cbbe','a69ca0','c5b9ac','ead7d9','c4c4b9']
  const roofs=['6e7588','77717a','596b76','8a6868','877273']
  const choose=(p:string[])=>p[Math.floor(roll()*p.length)]
  const occupied:number[][]=[]
  const count=neighborhood.length
  for(let band=0;band<2;band++)for(let i=0;i<count;i++){
    const a=neighborhood[i],q=neighborhood[(i+1)%count],yaw=along(a,q)
    const dx=Math.cos(yaw),dz=-Math.sin(yaw),l=Math.hypot(q[0]-a[0],q[1]-a[1])
    for(let t=3.879;t<l;t+=9.051+roll()*2.124){
      const width=5.263+roll()*3.394,depth=5.879+roll()*2.236
      const h=7.342+band*11.43+roll()*1.096
      const x=a[0]+t*dx+h*dz,z=a[1]+t*dz-h*dx
      if(Math.abs(z+6.5)<11.818||x< -128&&Math.abs(z-49.145+(x+131)*.366)<10.987)continue
      if(occupied.some(([u,v])=>Math.hypot(x-u,z-v)<9.826))continue
      occupied.push([x,z])
      const floors=2+Math.floor(roll()*(Math.abs(z+6.5)<32||band?5:2))
      const height=floors*2.706+.246,wall=choose(plaster),roof=choose(roofs)
      b.at(x,koenjiY(x,z)-.438,z,yaw,()=>{
        b.base(0,-.476,0,width,height+.476,depth,repeat(wall,'stucco',3.321,3.617))
        for(let side=0;side<4;side++){
          const w=side%2?depth:width,d=side%2?width:depth
          const n=side===0?3:2
          b.at(0,0,0,side*Math.PI/2,()=>{
            for(let j=0;j<floors;j++)for(let k=0;k<n;k++){
              const u=w*((k+.5)/n-.5)
              b.face(u,j*2.706+1.988,d/2+.015,w*(side===0?.253:.196),1.183,lit(roll()<.3?'897978':'625d6a',roll()*.319-.239))
            }
            if(!band&&side===0)for(let j=1;j<floors;j++)b.box(0,j*2.706+.532,d/2+.178,w*.844,.337,.454,wall)
          })
        }
        if(floors>2){
          b.box(0,height+.067,0,width+.417,.226,depth+.323,roof)
          b.box(width*.232,height+.678,-depth*.214,1.776,1.114,1.924,'e2d9ba')
        }else{
          for(const k of [-1,1])b.box(k*width*.25,height+.512,0,Math.hypot(width/2,1.283)+.419,.189,depth+.628,roof,0,[0,0,-k*Math.atan2(1.283,width/2)])
          b.box(0,height+.362,0,width*.677,.806,depth-.012,wall)
          b.box(0,height+.978,0,width*.294,.513,depth-.032,wall)
        }
      })
    }
  }
}
