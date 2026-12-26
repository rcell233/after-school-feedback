import type {Builder,Rect} from './blueprint.ts'
import type {V3} from '../engine/math'

/** The florist frame runs east along local Z. Register the curbside strip
 * once so the sidewalk mesh, rail, tree wells and collision stay together. */
export const floralFrame=[-82.842,0,-29.921,90] as const
export const floristDepth=2.638
export const floristPlot:Rect=[floralFrame[0]+.443-6.3715,floralFrame[0]+.443+6.3715,
  floralFrame[2]-3.293-floristDepth-.044,floralFrame[2]-3.293]
export const floralRails=[[-2.536,1.962,8.583],[-2.536,-6.136,-2.396]] as const
export const floralTrees=[
  [-1.929,-4.888,5.591,0,382],
  [-1.929,6.786,5.326,1,92]
] as const
export const floralMasts:V3[]=[
  [-2.166,6.438,-5.739],[-2.166,6.671,2.337],[-2.166,6.555,8.327]
]
// Route 16. Leave one continuous pavement from the crossing to the
// underpass. The sign and the narrow planted verge share a kerb line.
export const stationVerge={x:-70.512,z:-37.071,len:5.729,depth:.784,signZ:-33.537}
export function floristCurb(d:Builder){
  const v=stationVerge
  d.mask('station verge',[v.x-v.depth/2,v.x+v.depth/2,v.z-v.len/2,v.z+v.len/2])
  d.mask('station arrow',[v.x-.156,v.x+.156,v.signZ-.143,v.signZ+.143])
  const x=(z:number)=>floralFrame[0]+z,z=(x:number)=>floralFrame[2]-x
  const foot=([u,v,s,t]:Rect):Rect=>[x(s),x(t),z(v),z(u)]
  for(const [u,a,b] of floralRails)d.wall('rail',.781,.103,[x(a),z(u)],[x(b),z(u)],'flowers')
  // The alley continues into the plaza. The directional plate mounts on
  // the existing kerb rail, leaving the entire approach open.
  for(const [u,,v] of floralMasts)d.mask('mast',foot([u-.196,u+.196,v-.196,v+.196]))
  for(const [u,v] of floralTrees)d.mask('tree bed',foot([u-.466,u+.466,v-.497,v+.497]))
}
