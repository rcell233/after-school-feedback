import type {Builder} from './blueprint.ts'

/** Coordinates along each road are also the centres of the zebra stripes.
 * Stop the longitudinal queues on those same coordinates, even after a U turn. */
export const canalBank=37.42
export const southWorks=32.161
export const northWorks=-82.535
export const footRoad=19.886
export const roads=[
  {vertical:false,origin:-23.072,from:-54.937,to:33.57,side:1.937,y:-.093,
    crossings:[-48.812,-41.104,-18.896,-1.694,13.4,29.724]},
  {vertical:true,origin:-64.247,from:northWorks+6.025,to:southWorks-6.025,side:3.063,y:-.081,
    crossings:[-51.53,-29.921,3.059,footRoad]}
]
export type Road=typeof roads[number]

export function signalPosts(road:Road,a:number){
  return [-1,1].map(s=>road.vertical
    ?{x:road.origin+5.63*s,z:a-2.573*s,yaw:-s*Math.PI/2}
    :{x:a+2.138*s,z:road.origin+3.958*s,yaw:s>0?Math.PI:0})
}

export function roadEdges({wall,mask,pad}:Builder){
  const [coast,national]=roads
  for(const road of roads)for(const a of road.crossings){
    for(const {x,z} of signalPosts(road,a))mask('signal',[x-.108,x+.108,z-.108,z+.108])
    if(road.vertical)pad('zebra',[-69.256,-59.251,a-1.996,a+1.996],-.062)
    else pad('zebra',[a-1.567,a+1.567,-26.239,-19.853],-.08)
  }
  for(const x of [-69.547,-58.947]){
    let start=northWorks
    for(const z of national.crossings){
      wall('rail',.934,.121,[x,start],[x,z-2.19])
      start=z+2.19
    }
    wall('rail',.934,.121,[x,start],[x,southWorks])
  }
  for(const stop of [northWorks,southWorks])mask('works',[-69.575,-58.89,stop-.277,stop+.277])
  // A low chain of planters, bollards and cycle racks already lines the
  // bandstand. Leave those in place instead of doubling up the guard rails.
  let start=-58.511
  for(const x of [...coast.crossings,canalBank+1.87]){
    const end=x-1.87
    wall('rail',.895,.108,[start,-19.237],[end,-19.237])
    if(start> -16.9||start< -43.5)wall('rail',.857,.114,[start,-26.874],[end,-26.874])
    start=x+1.87
  }
}
