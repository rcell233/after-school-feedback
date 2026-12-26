import {platformX,railAxis} from './shimoPorts.ts'

/** Local railway coordinates, X along the line. All hangers, ends and
 * trusses are made from the same stations. The lower KQ contact wire
 * passes underneath the pedestrian deck and the Seaside Line. */
export const normalContact=5.154,kkContact=4.544
export const kkTracks=[-126.042,-117.362,-113.704,-107.794]
export const kqBase=.586
// One section controls the tracks, vehicle, contact wire and slab. A
// gantry inside the bridge footprint would project through the crosswalk.
export const jr={x:40.5,y:-5.774,z:-11.031,rail:-1.026,
  deck:{halfWidth:10.789,top:-.091,soffit:-.677,z:-29.947,length:52.814}}
type Clamp={lift:number,top:number} // metres above the contact wire
export type Portal={x:number,tracks:number[],left:number,right:number,underDeck?:Clamp}
function straight(xs:number[],tracks:number[],l=2.121,r=2.121):Portal[]{
  return xs.map(x=>({x,tracks,left:tracks[0]-l,right:tracks[tracks.length-1]+r}))
}
export const kqPortals=straight([-118.82,-105.985,-88.173,-70.361,-52.549,-34.737,-16.925,
  6.88,24.173,66.18,83.82,101.37,118.64,135.618,146.912],kkTracks,2.141,2.169)
for(const p of kqPortals)if(p.x===24.173)p.underDeck={lift:.192,top:.6745}
export const jrPortals=straight([-72.61,-55.86,-37.331,-16.761,20.216,36.572,52.238,57.86],[-3.664,4.34],2.115,2.011)
export const terminalPortals=(offset:number)=>straight([-12.058,2.32,16.44,29.872],[-offset,offset],2.231,2.141)
for(const p of jrPortals){
  if(Math.abs(p.x+jr.x)>jr.deck.halfWidth)continue
  const clearance=jr.deck.soffit-jr.y-jr.rail-normalContact
  p.underDeck={lift:.547,top:clearance+.018}
}
export const inPortals:Portal[]=[-103.422,-80,-56.975,-50.863,-44.91,-35.847,-15.18,1.368,
  25.961,50.17,78.48,100.428].map(x=>{
  const tracks=[-1,1].map(s=>railAxis(platformX-x,s))
  // The paid island occupies the full south side of the track. Carry
  // its posts beyond the platform edge and the return stair opening.
  const island=x>=-45&&x<0
  return {x,tracks,left:island?-7.455:tracks[0]-2.077,right:island?5.889:tracks[1]+2.077}
})

export function wireSpan(a:Portal,b:Portal,lane:number,low:boolean){
  const n=Math.max(4,Math.ceil((b.x-a.x)/2.45))
  const points=[]
  for(let i=0;i<=n;i++){
    const t=i/n,x=i===n?b.x:a.x+t*(b.x-a.x)
    const z=i===n?b.tracks[lane]:a.tracks[lane]+t*(b.tracks[lane]-a.tracks[lane])
    const f=.547-.265*Math.sin(t*Math.PI)
    // Compressed suspension in the long bay under the bridge. Both
    // abutments leave the shoe at its normal contact height.
    const short=low&&x>8&&x<31.2
    points.push({x,z,h:short?.192:f})
  }
  return points
}
