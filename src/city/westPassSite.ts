import type {Builder} from './blueprint.ts'
import type {V2} from '../engine/math'

// Public link to Gongen-yama. The east end branches BEFORE the IC gates.
// The two-platform railway is a distinct level below. The bridge is NOT
// an edge with the same X,Z as the paid platform or its stairway.
// Local u,v are metres on the bridge. The short east beam stops at the
// stairs, so it has no outboard column on the return flight. Both the
// concrete and its collision use this survey, including the last bay.
export const bridgeOrigin:V2=[-91.842,-29.921]
export const bridgePosts:V2[]=[-9.836,-14.068,-16.834,-21.421,-24.519,-28.271,-31.719]
  // The east stair header carries the roof at the second bay. A separate
  // outer column here occupied the first four treads of the public stair.
  .flatMap((v,i)=> (i===0?[-8.682]:i===1?[-1.864]:[-8.682,-1.864]).map(u=>[u,v] as V2))
export const baseDeck=6.24,stepRise=.1715,stepGoing=.277
export const climb=-21.87,mid=climb+10*stepGoing,rest=.839,crest=mid+rest+10*stepGoing
export const upperDeck=baseDeck+20*stepRise
export const eastRun:[number,number]=[-107.336,-105.534]
export const westRun:[number,number]=[-126.946,-123.935]
export const deckEdge=-12.597
export const gateX=-108.315
export const turnZ=-25.741
// Centres along the two rails, then the traversable strip between them.
// A character leaning against either handrail must still reach the deck.
export const northAxis=-121.702,northWidth=2.652,northClear=1.055
const near=northAxis+northWidth*.5,far=northAxis-northWidth*.5
export const highEast=(eastRun[0]+eastRun[1])*.5
export const highWest=(westRun[0]+westRun[1])*.5
export const points:V2[]=[
  [-104.262,-26.89],[-104.262,turnZ],[-104.262,-24.326],
  [highEast,-24.326],[highEast,-22.655],[highEast,-18.697],[highEast,-14.072],
  [-116.297,-14.012],[highWest,-14.019],[highWest,-18.657],[highWest,-22.718],
  [highWest,turnZ],[-128,turnZ]
]
function riser(v:number){
  const f=Math.max(0,Math.min(10,v/stepGoing)),i=Math.floor(f),p=Math.min(1,(f-i)/.516)
  return stepRise*(i+p*p*(3-2*p))
}
export function linkY(x:number,z:number){
  if(x< -128.0001||z< -28.3||z>deckEdge+.05)return
  if(x>=-105.52&&!(x<=-103.014&&z>=turnZ&&z< -21.376))return
  if(z<=climb)return baseDeck
  if(z>=crest)return upperDeck
  return baseDeck+riser(z-climb)+riser(z-mid-rest)
}
export function westPassSite(d:Builder){
  const {land,mask,pad,wall,mark,sight,plan}=d
  const fence=(a:V2,b:V2)=>wall('steel',1.226,.097,a,b,'skywalk')
  land([-123.586,-105.498,turnZ,climb],[-105.521,-103.014,turnZ,-21.453],
    [near,-105.327,-27.96,turnZ+.07],[-123.587,far,-27.96,turnZ+.07],[-107.34,-105.534,climb-.03,crest+.04],
    [westRun[0],eastRun[1],crest,deckEdge],[...westRun,-24.03,crest+.051],
    [-128.012,westRun[1],-27.557,-23.925])
  // Edge of the stairs, before the first tread, is on the deck itself.
  // Gate ends have no invisible collision between ticket lanes.
  for(let i=0;i<4;i++){
    const z=-24.423-(i-1.5)*1.46
    mask('IC 検札機',[gateX-.864,gateX+.864,z-.179,z+.179])
  }
  fence([gateX,-26.61],[gateX,-27.964])
  mask('改札脇の手摺',[-113.421,-108.243,-21.873,-21.682])
  mask('有人窓口',[-111.413,-108.631,-27.937,-26.675])
  mask('掲示板',[-115.16,-111.638,-27.957,-27.768])
  mask('運賃表',[-108.149,-106.464,-27.219,-26.96])
  mask('発券機',[-103.075,-101.742,-24.64,-22.056])
  mask('時刻表',[-123.646,-123.336,-27.99,-21.384])
  for(const [u,v] of bridgePosts){
    const x=bridgeOrigin[0]+v,z=bridgeOrigin[1]-u
    mask('駅舎の柱',[x-.162,x+.162,z-.155,z+.155])
  }
  for(const x of [...eastRun,...westRun])fence([x,climb],[x,crest])
  fence([westRun[0],crest],[westRun[0],deckEdge])
  fence([eastRun[1],crest],[eastRun[1],deckEdge])
  fence([westRun[0],deckEdge],[eastRun[1],deckEdge])
  fence([westRun[1],crest],[eastRun[0],crest])
  fence([westRun[1],-27.557],[westRun[1],climb])
  fence([westRun[0],-23.925],[westRun[0],climb])
  fence([-128,-27.557],[westRun[1],-27.557])
  fence([-128,-23.925],[westRun[0],-23.925])
  fence([eastRun[1],climb],[-102.97,climb])
  fence([eastRun[0],climb],[-123.529,climb])
  fence([-103.014,turnZ],[-103.014,climb])
  fence([-105.52,-27.962],[near,-27.962])
  fence([far,-27.962],[-123.586,-27.962])
  fence([near,-27.963],[near,turnZ])
  fence([far,-27.963],[far,turnZ])
  fence([-105.521,-27.962],[-105.521,turnZ])
  pad('gatehouse',[-123.586,-103.014,-27.964,climb],baseDeck)
  pad('west.deck',[westRun[0],eastRun[1],crest,deckEdge],upperDeck)
  pad('west.deck',[-128,westRun[1],-27.557,-23.925],baseDeck)
  for(const [a,c] of [eastRun,westRun])pad('west.steps',[a,c,climb,crest],baseDeck)
  mark('skywalk','京急改札 ・ 东西公共通道',[-106.271,-24.48],[-127.999,-102.99,-28.166,-12.508],1.387)
  plan.nodes.push(...points.slice(1,-1),[-112.661,-24.452],[-121.723,-24.452])
  sight([highEast,-24.363],[highEast,-15.682],'闸前分岔 · 西口')
  sight([-116.332,-14.095],[northAxis,-38.175],'自由通道 · 京急站台')
}
