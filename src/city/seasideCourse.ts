/** District metres. Abscissae run east, heights are to the bearing
 * line of the elevated beams. Keep the station throat level. The crest
 * spans the inlet with no piles between the launches and the island. */
export const seasideZ=-41.112
// At Route 16 use the curb-side footing and a cantilever cap. A
// mid-channel column would sit in front of the shrine landing.
export const setoPost=-56.148,setoFootZ=-37.837
// The terminal spans two live Keikyu tracks. Take the load through
// the centre of the island canopy, clear of the overhead lines.
export const seasideBed=7.425,coastLevel=5.711
export const islandCentre=-110.749,islandOrigin=-45.29,islandPitch=4.336
export const seasideFirst=-113.331,throat=-95.244,seasideLast=136.922
export const routeBearings=[
  [seasideFirst,seasideBed],[-105.224,seasideBed],[throat,seasideBed],
  [-84.431,8.05],[-74.611,8.86],[setoPost,10.233],
  [-34.853,10.573],[-19.217,9.57],[-6.301,8.463],[6.993,7.352],
  [20.193,6.371],[33.393,coastLevel],[46.89,coastLevel],[61.281,coastLevel],
  [75.235,coastLevel],[89.673,coastLevel],[104.761,coastLevel],
  [119.133,coastLevel],[133.747,coastLevel],[seasideLast,coastLevel]
] as const
// The platform sits on its own crossbeams. Start the first street pier
// behind the cargo office. Keep a clear east-west line down the underpass.
export const seasidePiers=[
  [islandCentre,seasideBed],[-105.224,seasideBed],[-98.332,seasideBed],
  ...routeBearings.slice(3,-1)
].map(([x,h])=>{
  const signed=x===setoPost,street=x>throat&&x<setoPost,station=x<=throat
  const transfer=x===islandCentre
  const z=transfer?islandOrigin+islandPitch:signed?setoFootZ:street?-39.772:seasideZ
  const width=street||signed?1.146:station?1.079:1.619
  const depth=street?1.068:signed?1.271:1.578
  const dx=signed?.813:width*.5,dz=signed?.899:depth*.5
  const obstacle:[number,number,number,number]=[x-dx,x+dx,z-dz,z+dz]
  return {x,z,h,width,depth,signed,street,station,transfer,obstacle}
})
export const trackPitch=5.921,tyreOffset=1.717,railHead=.551
export const parked=(seasideFirst+throat)*.5
export const buffers=parked-seasideFirst
export function beamAt(x:number){
  for(let i=1;i<routeBearings.length;i++){
    const [b,h]=routeBearings[i]
    if(x>b)continue
    const [a,g]=routeBearings[i-1]
    return g+(h-g)*(x-a)/(b-a)
  }
  return coastLevel
}
export function carPose(x:number){
  const a=beamAt(x-tyreOffset),b=beamAt(x+tyreOffset)
  return {y:(a+b)*.5+railHead+.012,tilt:Math.atan2(b-a,2*tyreOffset)}
}
