// OE16 concourse, the river bridge, three-arm R134 underpass and the
// pedestrian sea bridge are distinct pieces of one street. A normal walk
// uses only keys. The only button presses operate the observation lift.
const foot=(...points)=>points.map(([x,z,t])=>t?['ground',x,z,t]:['ground',x,z])
const platform=[
  ['oe16',-9.687,1.173],['oe16',-10.314,.986],['oe16',-11.917,.986],['oe16',-12.038,.012],
  ...foot([11.712,.006],[10.614,.017],[9.441,.007],[6.942,.038],[4.361,.029],[2.184,.052])
]
const katase=foot(
  [-1.234,.041],[-5.642,.031],[-9.148,.048],[-20.131,.069],[-26.771,.072],[-33.939,.021],
  [-34.321,-3.975],[-34.32,-7.526],[-34.32,-11.853],[-34.32,-16.336]
)
const subway=foot([-34.32,-20.724],[-34.32,-24.448])
const benten=foot(
  [-34.32,-31.24],[-34.228,-43.609],[-34.855,-55.977],[-36.029,-68.346],
  [-37.545,-80.714],[-39.152,-93.083],[-40.559,-105.451],[-41.44,-117.82]
)
const nakamise=foot(
  [-41.426,-123.457],[-41.434,-130.707],[-41.417,-137.427],[-40.822,-144.48],
  [-40.304,-151.532],[-40.427,-156.431],[-40.664,-160.761],[-40.421,-164.897]
)
const escar=foot(
  [-41.626,-166.217],[-44.178,-166.227],[-47.807,-166.114],[-50.071,-166.251],[-50.071,-169.826],
  [-50.071,-172.219],[-50.071,-178.968],[-50.071,-180.376],[-50.071,-186.853],
  [-51.621,-189.962],[-52.31,-193.606],[-52.31,-196.264],[-52.31,-204.953],
  [-52.166,-209.985],[-49.22,-211.484],[-48.732,-213.42],[-46.469,-213.42],
  [-38.191,-213.42],[-36.073,-213.42],[-35.984,-209.667],[-30.263,-209.693],
  [-28.46,-210.977],[-22.288,-211],[-21.287,-211]
)
const enter=[['candle',-6.523,.018],['candle',-4.741,.029],['candle',-1.613,.006],['candle',-.071,.022]]
const balcony=[['candle',-1.884,.01],['candle',-2.311,1.792],['candle',-1.894,3.254],['candle',-.136,3.821]]
const ascend=[
  ['wait',.391],['use','乘电梯上展望层'],
  ['expect',"g.w.id==='candle'&&g.w.player.ground>18.716&&!g.w.spots.find(q=>q.kind==='ride').suppressed",16],
  ...balcony,['wait',2.944]
]
const descend=[
  ...balcony.slice(0,-1).reverse(),['candle',-.036,.017],['wait',.392],['use','乘电梯回到花苑'],
  ['expect',"g.w.id==='candle'&&g.w.player.ground<.021&&!g.w.spots.find(q=>q.kind==='ride').suppressed",16],
  ...enter.slice(0,-1).reverse()
]
const stairs=foot(
  [-21.811,-211],[-26.131,-211],[-29.825,-210.353],[-32.593,-209.531],[-36.548,-209.338],
  [-37.213,-207.362],[-40.542,-207.362],[-47.674,-207.362],[-53.45,-207.372],
  [-57.515,-206.044],[-57.515,-203.219],[-57.515,-194.262],[-55.691,-193.775],
  [-50.476,-194.072],[-47.591,-194.073],[-42.184,-194.041],[-41.139,-191.521],
  [-41.104,-183.144],[-40.006,-181.061],[-39.917,-178.273],[-39.576,-173.523],[-39.569,-171.842],
  [-40.001,-170.059],[-40.326,-167.014]
)
const reverse=a=>[...a].reverse()
export const islandOut=[...platform,...katase,...subway,...benten,...nakamise,...escar,...enter,...ascend]
export const islandBack=[...descend,...stairs,...reverse(nakamise),...reverse(benten),...reverse(subway),...reverse(katase),...reverse(platform)]
export const islandWalk=[...islandOut,...islandBack]
export const islandTrip={mode:'day',steps:islandWalk}
export const islandSections={platform,katase,subway,benten,nakamise,escar,enter,ascend,descend,stairs}

// Optional, fully pedestrian loop from the south end of the sea bridge.
// Higashimachi's quiet lanes, cemetery turn and flower square lead to
// the stone steps. The return takes a different line at the fork.
const eastHarbour=foot(
  [-41.44,-117.82],[-41.269,-120.87],[-48.225,-121.19],[-60.871,-121.134],
  [-62.633,-126.66],[-62.664,-134.558],[-62.668,-140.223],[-62.668,-145.279],
  [-69.145,-145.381],[-76.343,-145.199],[-80.228,-146.817],[-80.228,-148.537],
  [-76.611,-149.022],[-76.611,-155.488],[-76.611,-159.632],[-76.611,-162.271]
)
const eastStones=foot(
  [-76.611,-168.427],[-73.681,-168.436],[-73.681,-172.135],[-73.681,-177.391],
  [-71.417,-178.212],[-71.417,-181.071],[-71.417,-187.289],[-71.417,-191.673],
  [-74.332,-191.777],[-74.218,-192.061],[-71.121,-191.781],[-66.184,-191.923],
  [-63.405,-192.038],[-60.382,-192.377],[-57.515,-193.617],[-57.515,-199.283],
  [-57.515,-205.821],[-53.355,-207.369],[-47.389,-207.362],[-40.421,-207.362],
  [-36.701,-207.362],[-36.746,-212.384],[-36.778,-216.381],[-37.394,-221.309]
)
const kamegaoka=foot(
  [-38.037,-222.794],[-38.186,-224.569],[-38.318,-227.184],[-40.077,-227.336],[-42.291,-227.353],[-42.946,-228.627],
  [-42.132,-232.679],[-39.655,-235.454],[-39.337,-239.576]
)
const viaTea=foot(
  [-39.277,-235.437],[-37.627,-231.215],[-33.109,-230.103],[-29.016,-229.296],
  [-29.096,-226.517],[-32.546,-225.972],[-36.237,-224.597],[-37.394,-221.309]
)
const secondFork=foot(
  [-67.594,-177.417],[-62.775,-177.227],[-60.313,-176.895],[-60.313,-171.328],
  [-60.313,-166.198],[-53.137,-165.81],[-48.978,-165.699],[-44.778,-166.227],
  [-41.636,-166.219],[-40.421,-165.298]
)
export const islandEastOut=[...eastHarbour,...eastStones,...kamegaoka]
export const islandEastBack=[...viaTea,...reverse(eastStones.slice(4,-1)),...secondFork,...reverse(nakamise),...reverse(benten.slice(-1))]
export const islandEast=[...islandEastOut,['wait',2.113],...islandEastBack]
export const islandEastTrip={mode:'day',steps:islandEast}
