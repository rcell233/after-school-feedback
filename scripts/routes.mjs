import {southDoor} from '../src/city/shimoDining.ts'
import {spot as shimoSpot} from '../src/city/shimoSurvey.ts'
import {places as koenjiPin} from '../src/city/koenjiSurvey.ts'
import {boardingSide} from '../src/world/itinerary.ts'
// Diagnostic waypoint circuits. Also walk these paths by hand to check wayfinding.
const blockWalk=(keys,lookup=shimoSpot)=>keys.split(' ').map(k=>['via',...lookup(k)])
const streetToCorner=[['street',.147,-.184],...blockWalk('A AM Corner C')]
const clubStair=[...blockWalk('U'),['ground',58.156,30.132],['steps',-.045,2.591],['steps',-.04,-2.684],
  ['steps',-.864,-2.718],['bar',-6.938,1.546],['bar',-1.833,1.548],['bar',-1.824,3.374],
  ['bar',-4.981,3.377],['bar',-4.98,4.731],['stage',5.038,3.017],
  ['stage',.019,2.138],['stage',.023,-.43],['stage',2.512,-1.278]]
const out=[...streetToCorner,...clubStair]
export const returnTrip=(stops,hold=1.85)=>[...stops,['wait',hold],...stops.slice(0,-1).reverse()]
const house=[
  ['home',.286,2.362],['home',2.787,2.414],['home',2.676,-1.71],
  ['genkan',2.672,-3.346],['genkan',3.043,-4.419],['genkan',3.03,-6.189],
  ['living',4.688,3.115],['living',2.427,2.795],['living',1.687,1.104],
  ['living',2.352,2.913],['living',4.74,3.104],['genkan',3.084,-6.147],
  ['genkan',3.071,-4.418],['upstairs',1.623,.007],['upstairs',1.618,-5.568],
  ['upperhall',-.214,-5.484],['upperhall',-.247,-.741],
  ['room',-.034,2.827],['room',-.133,.183],['room',-.705,-1.616],['room',-.746,-2.699],
  ['closet',-.756,1.307],['closet',-.486,-.081]
]
const coast=[
  ['home',.286,2.362],['home',-2.756,3.277],['home',-7.647,3.211],['alley',8.91,11.557],
  ['alley',.412,11.614],['alley',-.289,4.746],['alley',.188,-3.639],['alley',-.142,-9.786],
  ['bay',11.093,12.866],['bay',11.079,7.685],['bay',10.963,4.021],['bay',7.266,3.464],
  ['bay',4.612,3.512],['bay',4.588,-1.024],['bay',1.263,-1.058],['bay',.125,-1.012],['bay',-.864,-.391]
]
export const routes={
  coast:{mode:'day',steps:returnTrip(coast)},
  guests:{mode:'sunset',steps:[
    house[0],['home',1.078,1.119],['use','按门铃'],['talk'],['home',2.667,.999],
    ...house.slice(2,5),['genkan',3.047,-3.344],['use','戴上星星眼镜'],['talk'],['genkan',2.501,-3.421],['wait',1.35],
    ...house.slice(5,18),['room',-1.938,1.956],['wait',4.107],['check',"g.area.mains.get(3)==='room'"],
    ['check',"g.area.visit.members.every(m=>m.a.seated)"],['room',1.48,1.151],
    ['room',1.491,-1.327],['room',.641,-2.042],['room',-.732,-2.597],
    ...house.slice(21),['closet',-.244,-.109],['use','录一段吉他'],['talk'],['wait',6.72],
    ['closet',-.283,-1.061],['closet',.123,-1.098],['use','关掉工作灯'],['talk'],['wait',.69],
    ['closet',-.511,-.852],['closet',-.685,1.21],['room',-.691,-2.452],
    ['check',"g.w.spots.some(q=>q.title==='收起派对装饰')"],['room',-.036,-1.81],
    ['room',-.724,-2.531],['closet',-.707,.351],
    ['check',"g.w.spots.some(q=>q.title==='打开工作灯')"],['wait',1.08],
    ['room',-.683,-2.185],['room',1.588,-1.232],['room',1.559,.383],['wait',1.452]
  ]},
  house:{mode:'day',steps:returnTrip(house,2.176)},
  // Stop inside every reveal band, retrace both thresholds and turn back
  // through the front door while the exterior is still visible.
  firstWalk:{mode:'sunset',boot:true,steps:[
    ['wait',.68],...house.slice(19,21),['closet',-.747,1.54],['wait',.75],
    ['closet',-.74,.63],['wait',.77],house[22],['wait',1.13],
    ['closet',-.701,1.22],['room',-.71,-2.723],['wait',.68],...house.slice(16,20).reverse(),
    ['wait',.9],house[15],house[14],['upstairs',1.6,-2.54],['wait',.85],
    ['upstairs',1.59,-2.16],['wait',.7],['upstairs',1.6,-2.82],['wait',.7],house[13],house[12],
    ['wait',.78],...house.slice(7,12).reverse(),house[6],house[5],house[4],house[3],
    ['home',2.68,-2.04],['wait',.73],['genkan',2.68,-2.57],['wait',.86],
    ['home',2.68,-1.922],['wait',.7],house[1],house[0],['wait',.6],
    ...coast.slice(1,4)
  ]},
  southLoop:{mode:'day',steps:[
    ['shimoeast',1.815,2.509],...blockWalk('E S O T A AM Corner C Kado Tea Lane Garden O S E Central')
  ]},
  westLoop:{mode:'day',steps:[
    ['station',0,11.88],...blockWalk('WPS WRS SW VinylBack S E N NW WRN WPN WN X WS')
  ]},
  hillLoop:{mode:'sunset',steps:[
    ['ichiban',0,0],...blockWalk('Gate Post Vintage ParkTurn ParkG Park'),
    ['wait',1.47],...blockWalk('ParkG ParkTurn Nook NorthEdge NW N Gate')
  ]},
  lookLoop:{mode:'day',steps:[
    ['ome',.133,-15.857],...blockWalk('Gate Look Mint Bend Mint Look Gate Junction WA WC Junction Stop EA EB Stop Junction Gate',k=>koenjiPin[k]),
    ['ome',.133,-15.857]
  ]},
  marketSquare:{mode:'day',steps:[
    ['ichiban',0,0],...blockWalk('Gate StudioSouth BendS AzumaN Azuma Pier Lower NookE End U C Corner AM A T O S E N Gate')
  ]},
  vintageLoop:{mode:'day',steps:[
    ['ichiban',0,0],...blockWalk('Gate Post Vintage StudioTurn StudioCross Mural BendN Cafe NE AzumaN BendS StudioSouth Gate')
  ]},
  venue:{mode:'sunset',steps:returnTrip(out,3.15)},
  // Approach, hold the leaf open from either side, and turn back
  // through it before the delayed closer has caught up.
  soundcheck:{mode:'sunset',steps:[
    ['steps',-.74,-2.756],['wait',.826],['use','隔音门'],['wait',1.164],
    ['bar',-6.957,1.114],['wait',.947],['bar',-1.958,1.012],['wait',4.228],
    ['bar',-6.957,1.133],['bar',-6.949,.517],['wait',.97],['use','街'],['wait',1.106],
    ['steps',-.85,-2.71],['steps',-.094,-1.383],['steps',-.544,-2.774],
    ['bar',-6.939,1.23],['steps',-.468,-2.661],['steps',.165,2.582],['wait',4.38]
  ]},
  wing:{mode:'night',steps:returnTrip([
    ['stage',1.892,-1.24],['stage',3.132,-1.817],['stage',5.659,-1.836],
    ['backstage',-3.919,.744],['backstage',-.634,.84],['backstage',2.817,1.772],
    ['studio',-3.398,1.878],['studio',-1.445,1.841],['studio',-.291,.841]
  ])}
}

const quayside=[
  ['bay',-1.124,1.013],['bay',-4.667,1.086],['bay',-8.779,1.069],
  ['bay',-10.419,2.756],['bay',-11.698,4.074],['bay',-13.236,4.079],['seto',9.727,4.079],
  ['seto',4.097,4.019],['seto',-.546,4.105],['seto',-2.159,2.843]
]
const biwa=[
  ['seto',-2.096,-.619],['seto',-2.221,-4.626],['seto',-1.718,-6.759],['seto',-.939,-9.666],
  ['shrine',7.836,.955],['shrine',6.312,1.879],['shrine',2.406,1.832],
  ['shrine',-.781,.528],['shrine',-2.737,.212],['shrine',-2.734,-1.574],
  ['shrine',-2.16,1.417],['shrine',3.179,1.843],['shrine',4.234,-.636],
  ['shrine',4.312,-4.547],['shrine',4.374,-12.79],['shrine',4.412,-14.021]
]
routes.biwa={mode:'sunset',steps:returnTrip([...quayside,...biwa])}

const toKK50=[
  ['flowers',1.948,1.011],['flowers',.306,.611],['flowers',-.097,-2.789],['flowers',.027,-8.126],
  ['rotary',.086,-1.968],['rotary',-.182,-3.371],['rotary',-5.395,-3.278],
  ['rotary',-5.527,-7.198],['rotary',-5.583,-9.735],['rotary',-3.694,-9.838],
  ['rotary',.433,-9.808],['rotary',2.491,-9.75],['rotary',2.487,-12.379],['rotary',-2.57,-12.4],
  ['skywalk',-5.528,-12.404],['skywalk',-5.472,-15.722],['skywalk',-5.482,-18.166],
  ['skywalk',-5.637,-22.178],['skywalk',-5.472,-29.81],['kk50',-21.086,-.076],
  ['kk50',-17.398,.011],['kk50',-13.394,.007],['kk50',-12.147,-.007],
  ['kk50',-12.149,-1.166],['kk50',-9.608,-1.11]
]
routes.plaza={mode:'night',steps:returnTrip(toKK50,2.724)}


// A route is a through ticket. The player boards once and leaves the
// same carriage at the playable destination, even on a multi-line trip.
function trip(from,to,x=-9.624){
  return [[from,x,boardingSide[from]*1.152],['rail',from,'board'],['train',x,.042],
    ['ticket',to],['rail',to,'alight',55],[to,x,boardingSide[to]*1.15]]
}
routes.rail={mode:'day',steps:[...trip('kk50','platform'),['wait',1.428],...trip('platform','kk50')]}
const emerge=[
 ['m03',-9.629,-1.19],['m03',-9.618,.276],['m03',-5.612,.178],['m03',-5.628,2.124],
 ['umeone',-5.634,3.474],['umeone',-5.652,5.701],['umeone',-5.641,7.426],['umeone',-5.671,9.412],['umeone',-6.678,9.476],
 ['umeone',-11.342,9.461],['umeone',-15.564,9.466],['ome',5.137,15.971],['ome',3.714,15.973]
]
const across=[
  ['ome',.242,15.143],['ome',.113,7.173],['ome',.124,.37],['ome',.108,-7.185],['ome',.106,-15.85]
]
routes.avenue={mode:'day',steps:returnTrip([...emerge,...across],1.551)}
routes.surface={mode:'day',steps:[...trip('platform','m03'),...returnTrip(emerge,1.663),...trip('m03','platform')]}

const toLane=[
 ['ome',3.442,15.913],['ome',.526,15.388],['ome',-2.796,16.268],['ome',-4.991,19.136],
 ['itsuka',-.315,.458],['itsuka',-3.48,4.18],['itsuka',-6.864,8.793],['itsuka',-7.343,10.676],['itsuka',-7.409,14.715],
 ['matsu',.046,.911],['matsu',.101,6.147],['matsu',-.443,11.934],['matsu',-.723,14.623]
]
const swings=[
 ['matsu',-2.761,14.612],['park',7.923,4.027],['park',5.561,3.893],['park',2.896,4.591],['park',1.017,4.611],
 ['park',-.077,3.889],['park',.129,2.327]
]
const fromSwings=[
 ['park',.127,4.196],['park',1.082,4.64],['park',2.781,4.636],['park',2.791,5.988],
 ['matsu',-8.637,17.547],['matsu',-8.711,19.234],['matsu',-.846,19.201]
]
routes.invite={mode:'sunset',steps:[...toLane,...swings,['wait',3.19],...fromSwings,...toLane.slice().reverse()]}
routes.playground={mode:'sunset',steps:returnTrip([...toLane,...swings,['park',.089,1.779]])}

const enterSchool=[
 ['matsu',-.664,19.226],['matsu',-.652,26.312],['shuka',-.598,.621],['shuka',-.614,5.888],['shuka',-4.558,5.888],
 ['shuka',-9.279,5.817],['shuka',-13.643,5.925],['foyer',-.863,-.028],['foyer',-5.734,-.091],
 ['foyer',-8.652,-1.425],['foyer',-10.751,-.052],['foyer',-10.744,3.984],
 ['flight',-.038,.336],['flight',-.039,4.974],['flight',-.012,9.982],['hall',1.934,-17.163],['hall',1.927,-13.849]
]
const rearClass=[
 ['hall',3.583,-13.842],['school',-4.792,-3.859],['school',-4.791,-2.406,.048],['school',-2.992,-2.406],['school',-1.818,-2.404]
]
const frontClass=[
 ['school',-2.994,-2.406],['school',-4.786,-2.404],['school',-4.775,1.243],['school',-4.821,3.867],
 ['hall',3.531,-6.179],['hall',1.96,-6.19],['hall',1.93,-13.837]
]
routes.class={mode:'day',steps:[['matsu',-.553,14.671],...enterSchool,...rearClass,['wait',2.72],...frontClass,...enterSchool.slice(0,-1).reverse(),['matsu',-.563,14.557]]}
routes.school={mode:'sunset',steps:[...toLane,...enterSchool,...rearClass,['wait',2.486],...frontClass,...enterSchool.slice(0,-1).reverse(),...toLane.slice().reverse()]}

const toLesson=[
 ['hall',1.761,-6.31],['hall',1.781,-1.251],['hall',1.411,1.537],['hall',-.738,1.517],
 ['hall',-3.679,1.549],['hall',-5.561,1.662],['hall',-5.971,1.564]
]
const nurse=[
 ['hall',-5.657,1.61],['hall',-3.722,1.558],['hall',-.713,1.504],['hall',1.695,1.741],
 ['hall',1.643,6.143],['hall',.191,6.164],['clinic',-.694,.002],['clinic',-.729,1.947],['clinic',-1.86,2.321],
 ['clinic',-4.511,2.371],['clinic',-5.941,1.91]
]
const onSeat=i=>['expect','g.area.rounds?.at==='+i,25]
routes.ward={mode:'sunset',steps:[
 ['hall',1.811,4.163],...toLesson.slice(2),onSeat(1),['use','两个人'],['wait',7.12],...nurse,
 onSeat(2),['wait',1.867],['use','帘子缝'],['wait',2.792],['tap','Escape'],['wait',.416],
 ...nurse.slice(0,-1).reverse(),onSeat(1),['wait',1.732],...toLesson.slice(2,5).reverse(),['hall',1.797,4.139]
]}

const inFair=[
 ['shuka',-9.481,9.878],['fair',4.186,.696],['fair',3.726,3.545],['fair',.136,5.431],
 ['fair',-2.621,8.118],['fair',-7.976,8.203],['gallery',-.883,.046],['gallery',-6.927,.259],
 ['gallery',-9.268,.203],['gallery',-12.992,.116],['gallery',-14.861,.136],
 ['festival',9.063,11.481],['festival',7.236,11.172],['festival',7.312,7.216],['festival',6.871,4.341],
 ['festival',6.857,2.265],['festival',6.861,.063],['festival',5.744,.064],['festival',5.014,-.544],['festival',4.297,-1.274],['festival',2.53,-1.279]
]
const recess=[
 ['foyer',-3.137,-.434],['foyer',-2.944,3.916],['fair',-3.929,.544],['fair',-3.635,3.321],['fair',-2.941,6.335],
 ...inFair.slice(4,9)
]
routes.gym={mode:'day',steps:returnTrip([['shuka',-8.894,5.673],...inFair],4.124)}
routes.circuit={mode:'sunset',steps:[...enterSchool.slice(5,8),...recess,...inFair.slice(9),['wait',4.729],...inFair.slice(0,-1).reverse(),...enterSchool.slice(5,6),['shuka',-8.581,5.424]]}

const toYard=[['gallery',-9.242,1.435],['yard',.035,.469],['yard',.069,1.836],['yard',-.169,3.563],['yard',-.327,2.372]]
routes.hideout={mode:'day',steps:[
 ...recess,...toYard,['use','午休'],['wait',2.676],['tap','Escape'],['wait',.279],['yard',.115,.961],['use','台阶上'],['wait',2.181],
 ['yard',.036,.221],...toYard.slice(0,1),...recess.slice().reverse()
]}

const homeToHakkei=[
 ...coast.slice(0,13),['bay',3.833,1.82],['bay',.643,1.417],...quayside.slice(0,9),
 ['seto',-4.806,4.119],['seto',-9.534,4.014],['seto',-15.977,4.033],['seto',-18.444,4.061],
 ['flowers',.058,9.138],['flowers',.021,5.532],['flowers',.179,2.053],...toKK50.slice(1)
]
const outbound=[...homeToHakkei,...trip('kk50','m03'),...emerge,...toLane,...enterSchool,...rearClass]
const homebound=[...frontClass,...enterSchool.slice(0,-1).reverse(),...toLane.slice().reverse(),
 ...emerge.slice().reverse(),...trip('m03','kk50'),...homeToHakkei.slice().reverse()]
routes.dash={mode:'day',steps:returnTrip(homeToHakkei)}
routes.commute={mode:'day',steps:[...outbound,['wait',5.683],...homebound]}

const classroomRear=[['hall',1.911,-13.841],['hall',3.667,-13.825],['school',-4.961,-3.846],['school',-4.727,-2.389],['school',-4.842,-1.925]]
const service=[['school',-4.459,-2.239],['school',-2.581,-2.216],['school',-.796,-2.181],['school',.455,-2.281]]
const closer=[['school',1.784,-2.197],['school',2.082,-2.469]]
const walkOut=[['school',.122,-1.743],['school',-.007,.994],['school',-1.637,.984],['school',-4.729,.892],['school',-4.913,3.854],['hall',3.773,-6.146],['hall',2.915,-7.878],['hall',3.514,-10.201]]
routes.cafe={mode:'day',steps:[
 ...classroomRear,['use','布置女仆'],['check','g.w.cafeOpen'],['wait',1.667],...service,
 ['use','蛋包饭'],['wait',3.159],...closer,onSeat(0),['wait',.972],['use','当班照'],['wait',2.361],['tap','Escape'],
 ['wait',.416],...walkOut,['use','收起一年'],['check',"!g.area.cells.get('school').cafeOpen"],['wait',.688],
 ['hall',1.719,-10.112],['hall',1.914,-13.865]
]}

// Use the normal first launch position rather than a debug address. The
// destination of every outdoor control sample is independent of its label.
export const points=(...arr)=>arr.map(([x,z,d])=>['ground',x,z,d])
const upstairsStart=[['room',-.695,-1.336],...house.slice(0,19).reverse().slice(0,-1)]
const nearGate=points([2.696,2.998])
const loopEast=points([13.998,3.012],[14.147,-6.04],[14.151,-16.197],[2.051,-16.251],[-18.827,-16.138],[-18.943,3.169],[2.611,3.124])
const homeFront=[...nearGate,...loopEast]
const inland=points([-13.427,3.337],[-19.112,3.13],[-32.465,2.801],[-41.137,3.051],[-56.241,3.117],[-70.676,3.119],[-83.397,3.142],[-91.639,3.13],[-91.648,-11.169],[-91.368,-19.099],[-91.374,-26.63],[-91.371,-29.853],[-95.267,-29.847])
const coastline=points([-88.192,-29.932],[-83.426,-31.139],[-79.173,-31.131],[-74.311,-29.922],[-70.748,-29.924],[-57.31,-29.931],[-53.877,-29.856],[-49.427,-30.371],[-42.462,-30.234],[-38.26,-30.267],[-36.249,-31.792],[-36.372,-34.373],[-32.689,-34.95],[-30.942,-34.958],[-28.535,-35.003],[-26.682,-34.966],[-19.164,-34.199],[-18.931,-30.989],[-18.946,-27.585],[-18.872,-17.876],[-18.891,-16.178],[-18.899,3.194],[-8.867,3.131],[2.698,3.052])
routes.firstDoor={mode:'day',boot:true,steps:[...upstairsStart,...nearGate,['wait',2.176]]}
routes.hometown={mode:'day',boot:true,steps:[...upstairsStart,...homeFront,['wait',1.463],...inland,['wait',2.123],...coastline,['wait',1.853],...upstairsStart.slice().reverse()]}
routes.crossTown={mode:'sunset',steps:[['home',.286,2.362],...inland,['wait',2.731],...coastline]}
routes.local={mode:'day',steps:[['home',.286,2.362],...homeFront]}
routes.eastBank={mode:'day',steps:[['home',.286,2.362],...points([14.21,3.017],[21.329,3.064],[21.189,6.399],[21.171,10.157],[25.281,10.094]),['use','拧开水泵'],['wait',3.714],...points([26.284,12.878],[29.037,12.511],[30.867,12.482],[31.024,3.222],[43.712,3.178],[50.727,2.618],[49.688,-1.606]),['use','给鱼竿找根弦'],['talk'],...points([52.422,-1.039],[54.519,-.963],[54.395,-1.326],[54.318,-.732]),['wait',3.016],...points([54.32,2.624],[51.612,3.152],[36.926,3.24],[20.91,3.184],[2.664,3.13])]}

// East plaza to the public bridge. The park is on the opposite side
// of the Keikyu line, reached before the ticket barriers.
const westGo=[...toKK50.slice(0,15),...points([-106.449,-24.471],[-106.44,-22.65],[-106.43,-18.689],[-106.437,-14.089],[-116.27,-14.01],[-125.424,-14.034],[-125.44,-18.651],[-125.44,-22.79],[-125.44,-25.749],[-127.667,-25.741])]
routes.bridge={mode:'day',steps:returnTrip(westGo,2.273)}
const via=(...arr)=>arr.map(([x,z])=>['via',x,z])
// Keep the shrine office, basin, prayer stair, tea terrace and the town
// side of the shrine. The removed western rectangle is private hillside.
const goNorth=via([-92.11,-30.218],[-91.031,-31.223],[-91.017,-41.64],[-95.541,-41.622],[-83.714,-41.605],[-74.021,-41.601],[-71.348,-51.517],[-77.221,-51.577],[-77.977,-55.806],[-84.305,-51.53],[-79.653,-48.213],[-77.221,-51.577],[-71.481,-72.524],[-79.961,-73.806],[-71.481,-72.524],[-71.323,-51.509],[-56.867,-51.569],[-55.414,-48.501],[-55.85,-41.044],[-56.174,-29.751],[-71.371,-29.894],[-73.722,-29.912],[-74.156,-40.21],[-76.918,-41.54],[-91.017,-41.64])
routes.setoLoop={mode:'sunset',steps:[['flowers',1.947,1.011],['flowers',-.097,-2.79],...goNorth,...goNorth.slice().reverse(),['flowers',-.097,-2.79],['flowers',1.947,1.011]]}

const parkway=[...westGo,...points([-133.972,-25.856],[-133.975,-27.169],[-133.976,-31.11],[-135.039,-31.632],[-135.039,-34.57],[-135.039,-31.411],[-133.973,-30.131],[-133.971,-27.27],[-140.823,-27.5]),...via([-142.526,-29.442],[-142.652,-40.234],[-138.648,-42.131],[-136.432,-42.906],[-130.992,-38.983],[-130.846,-30.58],[-133.955,-26.325],[-138.958,-26.834],[-139.954,-23.941])]
routes.gongen={mode:'day',steps:returnTrip(parkway,3.513)}

const bookstore=[
  ['jc03',-9.624,1.257],['jc03',-9.621,-.932],['jc03',-11.973,-.956],['jc03',-12.105,-.114],
  ['ochagate',15.335,-4.231],['ochagate',5.063,-4.231],['ochagate',5.1,-.016],['ochagate',.574,.013],['ochano',8.413,-6.804],
  ['ground',8.06,-2.535],['ground',8.167,6.387],['ground',8.134,17.616],['ground',9.261,29.785],['ground',9.277,38.39],
  ['ground',9.199,51.877],['ground',9.55,51.88],['guitars',.062,-1.416],['guitars',.027,-4.281],['guitars',2.984,-4.278],['guitars',2.992,-7.981],
  ['guitars2',2.99,-9.827],['guitars2',2.99,-11.927],['guitars2',.248,-11.92],['guitars2',.345,-9.981],['guitars2',.266,-5.246],['guitars2',-1.311,-5.149]
]
routes.ocha={mode:'day',steps:returnTrip(bookstore,2.61)}
const intoK=[['ground',9.576,38.407],['kurosawa',0,-1.21],['kurosawa',-.072,-4.696],['kurosawa',0,-7.633],['kurosawa',0,-8.811],['kurosawa',0,-10.232],['kurosawa',-.097,-11.847]]
const fromShop=[...bookstore.slice(13,-1).reverse(),...intoK,['wait',1.77],...intoK.slice(0,-1).reverse(),
 ...bookstore.slice(0,13).reverse()]
routes.toGuitar={mode:'day',steps:[...trip('platform','jc03'),...bookstore,['wait',1.184],...fromShop,...trip('jc03','platform')]}

import {islandTrip,islandSections} from './island-walk.mjs'
routes.island=islandTrip
routes.islandRail={mode:'day',steps:[...trip('platform','oe16'),...islandTrip.steps,...trip('oe16','platform')]}
routes.lift={mode:'day',steps:[['summit',-21.811,-211],...islandSections.enter,...islandSections.ascend,
  ...islandSections.descend,['summit',-21.811,-211],['wait',.94]]}

const westStation=[['platform',-8.54,.01],['platform',-14.958,0],['westmb',26.36,0],
 ['westmb',34.76,0],['westmb',37,0],['westmb',37,10.371],['station',5.597,-10.726]]
routes.westStation={mode:'sunset',steps:returnTrip(westStation,.914)}
routes.westPass={mode:'day',steps:returnTrip([['station',5.597,11.826],['westmb',37,-6.71],['westmb',37,0],
 ['westmb',37,10.371],['station',5.597,-10.726]],.716)}
routes.eastLanding={mode:'day',steps:returnTrip([['platform',3.207,.015],['platform',12.598,.067],
  ['eastin',13.39,.017],['eastin',25.74,.016],['eastin',28.67,.016],['shimoeast',1.81,2.509],...blockWalk('E S O')],1.517)}

routes.homeReview={...routes.firstWalk,steps:[...routes.firstWalk.steps,...coast.slice(4,7),['wait',.93]],
  through:'room closet room upperhall upstairs genkan living genkan home genkan home alley'}
const dinner=blockWalk('Kado Tea')
const intoDinner=[['ground',27.69,southDoor[2]+.556],['kaomise',.249,-.656],['kaomise',.255,-2.317]]
const eat=returnTrip([...dinner,...intoDinner],1.27)
routes.clubReview={mode:'sunset',steps:[...streetToCorner,...eat,...blockWalk('C'),...clubStair,['wait',1.28]],
  through:'street bend kaomise bend steps bar stage'}
const westStair=[['hall',1.858,-2.329],['hall',-.41,-2.329],['hall',-3.59,-2.329],
  ['hall',-6.64,-2.329],['rooftop',-1.038,.02],['rooftop',-3.47,.032]]
routes.campusReview={mode:'day',steps:[['matsu',-.553,14.671],...enterSchool,...rearClass,['wait',1.15],
  ...frontClass.slice(0,-1),...returnTrip(westStair,1.592),...frontClass.slice(-1),...enterSchool.slice(0,-1).reverse()],
  through:'shuka foyer flight hall school hall rooftop hall'}
routes.skyDoor={mode:'day',steps:[['hall',1.833,.31],...returnTrip(westStair,1.82)]}

routes.roofVisit={mode:'day',steps:[['hall',1.833,.31],...westStair,['rooftop',-5.708,-2.36],['wait',13.3],
  ['check','g.area.rounds.at===3'],...westStair.slice().reverse(),['hall',1.347,.576],['wait',15.2],
  ['check','g.area.rounds.at===1']],through:'hall rooftop hall'}
routes.tableReview={mode:'sunset',steps:[...streetToCorner,...dinner,...intoDinner,['wait',9.44],
  ['check','g.w.partners.filter(({actor:a})=>a.root.visible&&a.seated).length===3'],
  ...intoDinner.slice(0,-1).reverse(),...dinner.slice().reverse(),['wait',2.1]],through:'street bend kaomise bend'}

const coffeeLane=blockWalk('Mural BendN Cafe')
const cafeSteps=[['ground',40.82,-21.627],['lachicsteps',-5.28,-.41],['lachicsteps',-5.28,-7.41],
  ['lachic',-3.01,-7.419],['lachic',-2.654,-4.726],['lachic',-1.021,-4.26],['lachic',.727,-4.263]]
routes.coffeeReview={mode:'sunset',steps:[['mural',-1.531,-.197],...coffeeLane,...cafeSteps,['wait',7.88],
  ['check','g.w.partners.some(({role,actor:a})=>role===2&&a.root.visible&&a.seated)'],
  ...cafeSteps.slice(0,-1).reverse(),...coffeeLane.slice().reverse(),['wait',1.62]],
  through:'mural lachicsteps lachic lachicsteps mural'}


// Through an authored street entrance, run from one side of the fixtures
// to the other and immediately retrace the threshold. No teleports.
routes.folios={mode:'sunset',steps:[
  ['suruga',-31.2,35],['via',-40.081,37.65],['via',-35.06,21.606],
  ['via',-39.526,21.606],['via',-39.52,19.743],['via',-36.231,19.74],
  ['via',-36.248,25.072],['via',-39.487,25.042],['via',-34.931,21.607],
  ['via',-36.393,21.604],['via',-34.001,21.61],
  ['via',-34.438,14.491],['via',-39.223,14.491],['via',-39.204,16.58],
  ['via',-35.373,16.531],['via',-35.392,8.546],['via',-39.218,8.542],
  ['via',-34.671,14.494],['via',-37.283,14.5],['via',-33.723,14.54],
  ['via',-31.19,34.911]
]}
routes.luthier={mode:'day',steps:[
  ['nichidai',35.19,58.2],['via',32.223,57.071],['via',28.164,57.071],
  ['via',28.191,60.475],['via',31.368,60.442],['via',31.345,55.116],
  ['via',28.225,55.091],['via',32.132,57.067],['via',30.121,57.072],
  ['via',32.982,57.064],['via',32.611,47.647],['via',39.085,41.531],
  ['via',39.071,33.726],['via',35.162,58.214]
]}


const inspectFrom=(x,z,title)=>[['via',x,z],['use',title],['check',"g.panel==='talk'"],['wait',.617],['talk']]
routes.bSides={mode:'sunset',steps:[
  ['suruga',-31.21,34.98],...inspectFrom(-39.53,37.896,'录音室的价目表'),
  ...inspectFrom(-39.175,21.547,'翻一翻旧谱'),['via',-34.39,21.66],
  ...inspectFrom(-39.057,14.457,'今日的深焙咖啡'),...inspectFrom(-39.04,9.218,'听唱片的 B 面'),
  ['via',-33.333,14.487],['via',-31.052,19.445]
]}
routes.orders={mode:'day',steps:[
  ['nichidai',35.2,58.193],...inspectFrom(28.434,57.076,'修琴师的工作台'),
  ...inspectFrom(32.813,47.664,'空出来的一小时'),...inspectFrom(38.742,41.534,'橱窗外的一页诗'),
  ...inspectFrom(38.793,33.732,'看旧城图'),['via',35.496,45.341]
]}


for(const [tag,delay] of [['Dusk',.723],['Rain',1.778],['Night',2.998]]){
  routes['pet'+tag]={mode:tag==='Dusk'?'sunset':tag.toLowerCase(),steps:[
    routes.luthier.steps[0],['wait',delay],...routes.luthier.steps.slice(1)
  ]}
}


routes.mural={mode:'day',steps:[['mural',-1.531,-.197],['mural',-1.45,.759],
 ['mural',3.654,.718],['mural',4.183,.384],['use','车位旁的猫'],['talk'],['wait',1.681],
 ['mural',4.168,-.748],['mural',3.445,.745],['mural',-.851,.814]]}


const pierWalk=[
  ['canal',40.711,3.303],...points([37.937,1.745],[46.528,1.731],[47.576,3.179],
    [46.293,4.671],[38.046,4.663],[36.817,4.049],[36.834,8.627],[36.827,12.321],
    [36.761,2.272],[45.829,4.573],[47.398,3.672],[47.131,.906]),
]
routes.quays={mode:'sunset',steps:returnTrip([
  ...pierWalk,['via',47.137,.152],['via',47.137,-1.009],['ground',47.139,-4.818]
],.846)}
routes.quayKeys={mode:'day',steps:returnTrip([...pierWalk,['ground',47.139,-4.818]],.846)}


const orderAt=(x,z,title)=>[['bar',x,z],['use',title],['check',"g.panel==='talk'"],['wait',.422],['talk']]
routes.firstShift={mode:'sunset',steps:[
  ['steps',-.058,1.463],['steps',-.424,-2.727],['bar',-6.93,1.101],['bar',-1.482,1.153],
  ...orderAt(-1.238,-.514,'饮料券'),['bar',.324,-.444],...orderAt(.374,-1.261,'和店长说话'),
  ['bar',1.744,-1.278],['bar',2.811,-1.395],...orderAt(3.712,-1.849,'冰柜'),
  ...orderAt(4.879,-2.532,'交班表'),['bar',3.771,-1.634],['bar',1.761,-1.329],['bar',.838,-.956],
  ['bar',.537,.746],['bar',1.629,2.312],...orderAt(3.615,2.045,'选曲单'),['bar',-1.443,2.38]
]}


const schoolStop=(room,x,z,title)=>[[room,x,z],['use',title],['check',"g.panel==='talk'"],['wait',.61],['talk']]
routes.festivalRun={mode:'day',steps:[
  ['flight',-.363,.96],...schoolStop('flight',-1.04,2.471,'手写海报'),
  ['flight',-.631,4.812],...schoolStop('flight',1.238,5.153,'午后的窗子'),
  ['flight',.014,6.718],['flight',.02,9.914],['hall',1.922,-16.571],
  ...schoolStop('hall',1.232,-13.892,'投递演出申请表'),['hall',1.565,-9.792],['hall',1.688,-4.652],
  ['hall',1.793,1.78],['hall',1.841,6.455],...schoolStop('hall',1.109,7.983,'垃圾桶'),
  ...schoolStop('hall',.979,9.951,'摄影部'),...schoolStop('hall',1.821,10.884,'走廊尽头'),['wait',4.612],['hall',2.937,5.821],['hall',2.594,-2.537],
  ['hall',1.97,-11.413],['hall',1.941,-17.229],['flight',.045,9.917],['flight',-.123,4.821],['flight',.025,.425]
]}


routes.rehearsal={mode:'sunset',steps:[
  ['hall',1.727,1.579],['hall',-.839,1.566],['hall',-3.168,1.582],
  ['hall',-4.367,1.574],['hall',-5.762,1.559],['use','两个人的练习'],
  ['wait',.463],['check','g.w.player.seated&&g.w.player.play'],
  ['wait',6.689],['check','!g.w.player.play'],['hall',-4.033,1.568],['check','!g.w.player.seated'],
  ['hall',-.751,1.564],['hall',1.528,1.612],['hall',1.913,4.121]
]}
routes.familyEvening={mode:'night',steps:[
  ['living',1.713,.779],['living',3.939,.516],['use','打开电视'],['talk'],
  ['living',1.364,.372],['living',1.483,-.713],['living',-.889,-.712],
  ['living',-.909,1.809],['use','沙发上'],['talk'],['check','!!g.w.player.seated'],['wait',2.607],
  ['living',-.917,.154],['check','!g.w.player.seated'],['living',-.897,-.741,.071],
  ['living',-3.343,-.738,.064],['living',-3.429,1.172],['living',-4.284,1.89],['use','留言板'],['talk'],
  ['living',-3.273,1.238],['living',-3.279,-.742,.061],['living',-.893,-.737,.064],
  ['living',1.356,-.673],['living',1.342,.712],['living',3.857,.553],['use','关掉电视'],['talk']
]}



// Branches beside the highway. Unlike the straight crossing to Benten,
// these test the two side flights in both directions and at a standstill.
const underT=[['katase',.013,-2.162],...islandSections.katase]
const dryWalk=(...points)=>points.map(([x,z])=>['ground',x,z])
routes.r134={mode:'day',steps:[...underT,
  ...dryWalk([-36.08,-16.327],[-39.741,-16.327]),['wait',.837],
  // The centre stops a shoe short of the rail at x=-47.124. The
  // hard limit, accounting for the railing and body, is x=-46.885.
  ...dryWalk([-44.819,-16.341],[-46.874,-16.361]),['wait',.68],
  ...dryWalk([-43.66,-16.305],[-37.244,-16.309],[-34.314,-16.346],
    [-32.161,-16.346],[-28.467,-16.346],[-26.419,-16.344]),['wait',1.143],
  ...dryWalk([-30.317,-16.321],[-34.321,-16.331]),...returnTrip(islandSections.subway,.978),
  ...underT.slice().reverse()]}
