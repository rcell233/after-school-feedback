import {canalBank,roadEdges,southWorks} from './hakkeiRoads.ts'
import {backstreets} from './backstreets.ts'
import {southLane} from './stationSouth.ts'
import {bayFrame,bentenTread,bentenX,bentenZ,buskingGear} from './hakkeiHarbour.ts'
import {floristCurb,floristPlot} from './flowerApproach.ts'
import {stepValue} from '../engine/stairs.ts'
import {northernPlaza} from './setoTown.ts'
import {setoY} from './setoSite.ts'
import {gongenSite,gongenY,gongenBounds} from './gongenSite.ts'
import {linkY,westPassSite} from './westPassSite.ts'
import {builder,type Builder,type Rect} from './blueprint.ts'
import type {V2} from '../engine/math'
const limit=(x:number)=>Math.max(0,Math.min(1,x))

export const shoreY=-36.562,seaY=-.564,canalLeft=canalBank,canalRight=46.79,harbourEnd=66.24
// Leave a continuous aisle along the western rail, even at the crate
// corner. The counter, its shopkeeper, and its mask share this datum.
export const baitShop:V2=[49.825,-3.85]
// The little hand-thrown pot belongs beneath the front window, on the
// tiled strip beside the step. The inspection point follows the same pot.
export const alleyPot:V2=[-24.645,-.112]
export const boatSpit:V2[]=[[canalRight,-5.5],[55.5,-5.5],[55.5,6.5],[canalRight,6.5]]
export const coastRoad=[-26.54,-19.604]
export const gradeTop=2.184
export function gradient(x:number,z:number){
  if(x< -56.54)return 0
  if(x>=-14.46&&x<=-10.38&&z>22.64){
    return .168*Math.floor(limit((z-24.392)/6.656)*13+1e-6)
  }
  return gradeTop*limit((z-22.64)/10.37)
}
export function hakkeiHeight(x:number,z:number){
  if(x>=-97.5&&x<=-73.15&&z<=-43.4)return setoY(x,z)
  if(x<=-128&&x>=-167&&z>=-62&&z<=6)return gongenY(x,z)
  if(x< -103){const y=linkY(x,z);if(y!==undefined)return y}
  if(x>=1.41&&x<=4.356&&z<-.483&&z> -2.67)return z>-.766?.144:z> -1.053?.304:.443
  if(x> -69.45&&x< -59.051)return -.083
  if(x> -91.84&&x< -72.89&&z> -26.91&&z< -22.673)return -.066
  if(x>=-51.722&&x<=canalLeft&&z>=shoreY-.21&&z<= -31.49){
    if(x< -50.219&&z>-32.949)return 0
    const h=x< -43.52?-32.948:-32.783
    return .592-.148*Math.floor(limit((z-h+.0001)/1.288)*4)
  }
  if(x> -58.95&&x<=canalLeft&&z>coastRoad[0]&&z<coastRoad[1])return -.094
  if(z> -57.21&&z< -56.4&&x> -52&&x< -48)return bentenTread(x,z)
  if(x>=35.9&&x<=48.31&&z>=1.29&&z<=5.105)return .327*Math.sin(Math.PI*limit((x-35.9)/12.41))
  const local=-29.921-z
  if(x<= -100.519&&x> -105.52&&local>=-4.653&&local<=1.316){
    const t=(local+4.18)/5.22
    return x< -102.944?6.24+stepValue(t,18,-3.12):stepValue(t,18,3.12)
  }
  if(x< -100.519&&x> -105.52&&local>1.316&&local<3.804)return 3.12
  return gradient(x,z)
}

function foundation(d:Builder){
  const {plan,mark,land,mask,line,wall,pad,sight}=d
  // The horizon is the bay. The east coast bends into the channel before
  // the landing. Two road culverts and a footbridge cross the low ground.
  land([[-105.52,-34.99],[-92.894,-34.99],[-92.894,-40.005],[-72.93,-40.005],
    [-72.93,-52.12],[-56.931,-52.12],[-56.931,-61.17],[-51.236,-61.17],
    [-51.236,shoreY],[canalLeft,shoreY],
    [canalLeft,38.55],[-56.528,38.55],[-56.528,22.64],
    [-58.947,22.64],[-58.947,southWorks],[-69.547,southWorks],[-69.547,22.64],
    [-100.24,22.64],[-100.24,3.342],[-93,3.342],[-93,-19.224],[-105.52,-19.224]],
    [-51.749,-51.21,-56.303,shoreY+.24],
    [-51.88,-46.701,bentenZ,-52.704],
    [-58.947,-56.91,-61.17,-51.962],
    [-51.49,-38.948,-49.233,-46.607],
    [-42.032,-38.948,-50.297,-45.551],
    [35.901,48.31,1.29,5.105],
    boatSpit)
  // Hard edges have a visible reason, from the bus rail to the quay chain.
  // The slope carries the southern boundary up to the ridge. The curb at
  // the foot only protects the drop to the national road, never a ramp.
  wall('stone',.593,.31,[-56.528,22.64],[-58.947,22.64])
  line('stone',.42,.32,[-56.528,22.64],[-56.528,33.01],[-56.528,38.55])
  wall('stone',.398,.323,[canalLeft,38.55],[-56.528,38.55])
  // The west building closes this side itself, a wall is only needed beside it.
  line('brick',1.22,.294,[-104.053,-19.224],[-105.52,-19.224],[-105.52,-21.012])
  line('brick',1.22,.294,[-105.52,-27.976],[-105.52,-34.99])
  // The north side of the station threads back past Seto's shrine.
  // A small raft landing wraps the eastern tip. The island shrine owns the
  // timber bridge and its rails. The railway is elevated over the coast.
  line('bulkhead',.991,.119,[canalLeft,-19.237],[canalLeft,1.29],[canalRight,1.29],[canalRight,-5.5],[55.5,-5.5],[55.5,6.5],[canalRight,6.5],[canalRight,5.105],[canalLeft,5.105],[canalLeft,22.64],[canalLeft,33.01],[canalLeft,38.55])
  wall('rail',1.194,.15,[-51.236,shoreY],[canalLeft,shoreY],'bay')
  line('bulkhead',1.081,.146,[canalLeft,shoreY],[canalLeft,-32.783],[canalLeft,-31.495],[canalLeft,-19.237])
  wall('rail',1.39,.137,[-51.635,-46.573],[-51.635,shoreY],'shrine')
  wall('rail',1.39,.137,[-51.635,-61.171],[-51.635,-57.241],'shrine')
  wall('rail',1.39,.137,[-51.635,-52.692],[-51.635,-49.233],'shrine')
  // One open edge off the sand. The other three follow the closed
  // service gate and the low ironwork on the actual quay below it.
  wall('built',2.08,.167,[-51.635,bentenZ-.158],[-46.701,bentenZ-.158],'shrine')
  wall('built',.78,.121,[-46.701,bentenZ],[-46.701,-52.704],'shrine')
  wall('built',.78,.121,[-46.701,-52.704],[-51.635,-52.704],'shrine')
  mask('quay footing',[-51.631,-51.12,-46.511,shoreY],[-51.636,-51.12,-61.17,-57.171],[-51.636,-51.12,-52.693,-49.27])
  for(const z of [-49.233,-46.607])wall('built',.21,.137,[-51.494,z],[-42.021,z],'shrine')
  line('curb',.17,.137,[-42.035,-49.241],[-42.035,-50.267],[-38.948,-50.267],[-38.948,-45.566],[-42.035,-45.566],[-42.035,-46.656])
  roadEdges(d)
  pad('national',[-69.55,-58.949,-52.12,southWorks],-.083)
  pad('boulevard',[-58.949,canalLeft,...coastRoad] as Rect,-.094)
  pad('promenade',[-51.729,canalLeft,shoreY,-26.541],0)
  pad('station',[-105.52,-72.841,-34.99,-19.224],0)
  pad('quay',[-58.947,-51.751,-51.851,-26.54],0)
  pad('quay',[-72.93,-69.551,-51.851,22.64],0)
  pad('walk',[-58.943,-55.314,-19.59,22.64],0,'d2c7b5')
  pad('slope',[-56.528,canalLeft,22.64,33.01],0)
  pad('ridge',[-56.528,canalLeft,33.01,38.55],gradeTop)
  pad('bridge',[35.9,48.31,1.29,5.105],.327)
  pad('wharf',boatSpit,0)

  mark('home','后藤家',[.286,2.362],[-9.014,8.577,-13.482,6.176])
  mark('alley','住宅街的反光镜',[-18.896,-.892],[-24.106,-13.413,-21.369,10.631])
  mark('bay','平潟湾海堤',[-30.923,-34.418],[-44.411,-7.174,-40.866,-19.244],1.153)
  mark('shrine','琵琶岛神社',[-52.34,-55.05],[-59.313,-38.414,-61.74,-43.986])
  mark('seto','国道 16 号',[-55.613,-29.944],[-73.124,-42.989,-44.194,-19.112])
  mark('flowers','站前花店',[-81.831,-31.869],[-92.41,-72.741,-40.281,-14.713])
  mark('rotary','京急站前广场',[-96.93,-29.821],[-106.752,-91.286,-35.787,-17.936])
  mark('saka','山手石阶',[-12.397,28.54],[-56.528,canalLeft,22.64,38.55])
  mark('sento','松之汤',[-31.411,3.073],[-43.071,-20.941,-9.124,11.47])
  mark('canal','水门小桥',[40.711,3.303],[26.558,48.76,-6.0,14.0])
  mark('boatyard','渔具小屋',[51.2,1.5],[46.22,56.0,-6.0,7.0])
  mark('market','朝市小径',[-48.789,-9.44],[-56.838,-39.615,-19.616,4.115])
  mark('mill','水车公园',[20.708,12.888],[11.153,30.345,5.61,22.427])
  mark('minami','站南商铺',[-83.573,2.911],[-100.24,-69.312,-14.923,22.64])
  mark('ocean','高架下的步道',[13.82,-30.116],[-7.556,canalLeft,-40.31,-18.426])
  sight([1.716,6.297],[-1.241,-1.2],'欢迎横幅')
  sight([-18.896,-3.117],[-18.896,-35.47],'铁道与海')
  sight([-12.397,34.011],[-12.397,-2.11],'远望双屋顶')
  sight([-87.097,-29.87],[-102.946,-29.87],'车站楼梯')
  sight([-41.113,3.38],[-28.67,-1.77],'澡堂烟囱')
  sight([31.128,3.191],[52.0,3.191],'桥与晾网')
  plan.nodes.push([14.139,3.135],[-18.894,3.174],[-41.104,3.133],[-56.912,3.113],
    [-71.515,3.119],[-83.447,3.102],[-90.5,3.083],[-41.102,-16.096],[-18.909,-16.097],
    [14.147,-16.093],[31.043,-16.1],[31.141,3.132],[-18.92,20.116],[-12.468,20.18],
    [14.146,20.184],[-41.099,20.155],[-56.87,-29.91],[-19.372,-30.901],[13.534,-29.91])
}

/** Setbacks and actual footprints are distinct. An unfenced forecourt is a
 * playable part of the street, including the space under a shop awning. */
function houses(d:Builder){
  const {shop,mask,wall,line,pad,prop}=d
  const h=(seed:number,box:Rect,f:'S'|'N'|'E'|'W',m=0)=>shop('house',f,seed,box,undefined,undefined,m)
  // North of the front door. The low tiled wing faces the salt wind.
  shop('house','S',7,[-8.868,4.998,-14.236,-4.596],'後藤','home')
  shop('house','S',7,[-3.938,1.458,-4.611,-1.326],undefined,'home')
  shop('house','S',7,[1.421,4.703,-4.611,-2.372],undefined,'home')
  shop('house','S',7,[4.454,6.444,-11.213,-3.901],undefined,'home')
  shop('house','S',7,[-5.572,-3.841,-4.611,-2.213],undefined,'home')
  pad('garden',[-8.966,7.83,-14.35,.029],-.013,'81945e')
  pad('stone',[1.412,4.43,-2.428,.811],.025,'bea699')
  pad('stone',[4.33,7.713,-3.638,-1.468],.018,'c4b9a3')
  // Match the projecting jambs and their doorstep. The open passage
  // alone extends through this strip. A person touching a post from the
  // street can walk sideways across the closed leaf without a snag.
  mask('porch frame',[1.823,3.535,-2.414,-2.161])
  mask('planter',[-8.919,1.345,-1.381,.301],[4.504,7.91,-1.227,.296],[3.661,4.371,-2.278,-1.549])
  mask('private yard',[-8.98,-3.84,-4.61,.01],[4.45,7.68,-5.7,.01],[4.99,7.68,-14.44,-5.7],[-10.1,-8.98,-1.9,-1.15])
  wall('brick',.871,.305,[-8.886,.016],[1.384,.016],'home')
  wall('brick',.871,.305,[4.411,.016],[7.801,.016],'home')
  line('hedge',1.211,.349,[-8.986,-.149],[-8.986,-14.439],[7.677,-14.439],[7.677,-.176])
  wall('fence',1.239,.139,[6.434,-5.699],[7.661,-5.699])
  prop('hose',6.826,-3.539,-.27,1,undefined,.549)
  prop('laundry',6.91,-8.983,1.57,1,undefined,[1.024,3.841])
  // At the corner a mechanic keeps his shutters and the back alley open.
  h(773,[-15.969,-9.428,-13.661,-6.151],'W')
  shop('repair','S',256,[-15.318,-9.42,-5.716,-1.783],'白井自転車').host='alley'
  wall('concrete',1.27,.214,[-16.483,-14.117],[-8.928,-14.117])
  wall('fence',1.473,.111,[-16.47,-6.039],[-9.073,-6.039])
  mask('sideyard',[-16.347,-9.091,-14.155,-12.841])
  pad('stone',[-16.494,-8.969,-5.963,.57],.026,'b6afaa')
  prop('bike',-15.248,-.61,.272,1,'496570',[1.826,.779])
  prop('tires',-9.714,-.881,-.219,1,undefined,.693)
  prop('air',-10.351,-1.197,0,1,undefined,.692)
  h(673,[8.167,11.863,-13.888,-6.587],'E')
  shop('studio','E',44,[7.95,11.643,-6.05,-.213],'青井写真館').host='home'
  wall('brick',.872,.226,[7.762,-6.334],[12.126,-6.334])
  wall('hedge',1.211,.356,[8.127,-14.058],[12.327,-14.058])
  prop('tree',10.668,.212,0,1.024,undefined,.452)
  prop('photo',11.997,-1.068,1.247,1,undefined,.41)
  // A shaded cut-through garden opposite the banner keeps the view
  // towards the paired gables clear.
  // Set the tiled bungalow behind its forecourt. The red ridge used to
  // hide both the mechanic and the turn into the next street at eye level.
  h(301,[-15.931,-8.824,11.728,16.802],'N')
  d.plan.lots[d.plan.lots.length-1].singleStorey=true
  pad('garden',[-15.98,-8.706,6.512,11.706],.008,'8c9d63')
  pad('stone',[-13.605,-11.63,6.127,11.768],.026,'d6bf9e')
  pad('gravel',[-11.597,-8.983,6.794,11.706],.018,'bfaf92')
  line('brick',.534,.264,[-15.945,11.626],[-15.945,6.564],[-13.731,6.564])
  line('hedge',.737,.429,[-11.408,6.566],[-9.133,6.566])
  prop('bloom',-14.789,7.133,0,.847,undefined,[1.971,.454])
  prop('pot',-13.958,10.788,-.386,1.048,undefined,.357)
  prop('bike',-10.535,8.083,.194,1,'7797a1',[1.877,.834])
  prop('hose',-9.612,10.779,3.002,.876,undefined,.51)
  shop('nursery','N',23,[.678,5.799,12.953,17.677],'苗の小屋')
  d.plan.lots[d.plan.lots.length-1].entry=false
  pad('garden',[-8.411,6.196,6.009,18.303],.002,'8d9e5b')
  pad('stone',[-2.998,.477,5.929,18.824],.019,'d7ba96')
  pad('gravel',[.311,6.064,8.709,12.906],.017,'c6ac93')
  line('brick',.629,.335,[-8.412,17.736],[-8.412,6.179],[-3.184,6.179])
  line('hedge',.846,.493,[.448,6.331],[6.126,6.331],[6.126,17.313])
  wall('fence',1.168,.148,[-8.306,11.903],[-3.256,11.903])
  wall('bamboo',.963,.134,[-3.279,17.871],[-3.279,12.066])
  wall('hedge',1.094,.451,[7.102,6.362],[12.001,6.362])
  // Shade the bench and the propagation beds from the back. The nursery
  // crowns leave a continuous low skyline across the residential street.
  prop('tree',-7.292,10.388,.07,.731,undefined,.459)
  prop('tree',3.196,10.722,-.07,.654,undefined,.393)
  prop('bench',-5.764,10.812,3.142,1,undefined,[2.091,.651])
  prop('bloom',-5.197,6.921,.161,1.16,undefined,[2.904,.711])
  prop('bloom',2.087,7.221,0,1.116,undefined,[2.731,.931])
  prop('bloom',4.891,10.622,1.571,1.213,undefined,[.777,3.271])
  prop('tap',.908,12.097,0,1,undefined,.56)
  // Across the alley. The bathhouse is set behind a walled service yard.
  h(865,[-27.12,-21.667,-5.622,-.599],'S')
  shop('bath','S',135,[-37.92,-28.023,-11.382,-2.229],'松の湯')
  pad('stone',[-38.712,-27.639,-14.159,.248],.022,'b6acaa')
  pad('stone',[-27.626,-21.118,-6.172,.266],.014,'aaa19c')
  line('hedge',1.149,.393,[-21.893,-13.774],[-27.546,-13.774],[-27.546,-.277])
  wall('concrete',1.711,.224,[-38.049,-14.131],[-27.571,-14.131])
  wall('brick',1.349,.212,[-27.526,-6.066],[-21.28,-6.066])
  wall('brick',.882,.287,[-38.775,-.388],[-36.64,-.388])
  prop('stack',-36.776,-12.335,0,1.031,undefined,1.721)
  prop('lockers',-37.031,-1.817,0,1,undefined,[1.54,.391])
  prop('drink',-28.904,-1.668,.048,1,'ラムネ',[1.211,.778])
  prop('bench',-30.885,-.699,0,1,undefined,[1.931,.639])
  prop('tree',-38.527,-3.472,0,.886,undefined,.46)
  prop('coin',-21.733,.027,.573,1,undefined,.532)
  prop('pot',...alleyPot,.156,.891,undefined,.463)
  // The southern half is staggered. Two passages run through the block.
  // One storey. Its roof used to fill the lower left of every picture from
  // the mirror corner and the right of those from the bath house.
  h(138,[-28.712,-21.931,6.981,14.526],'N')
  d.plan.lots[d.plan.lots.length-1].singleStorey=true
  pad('gravel',[-28.947,-21.266,14.752,18.271],.014,'b4b8a3')
  line('hedge',1.328,.471,[-21.571,6.242],[-21.571,15.152],[-24.369,15.152])
  line('concrete',1.27,.203,[-29.149,6.299],[-29.149,17.98],[-26.667,17.98])
  prop('car',-26.21,16.404,0,1,'d2dcde',[3.91,1.712])
  prop('tree',-22.272,15.997,0,.799,undefined,.447)
  // Compact corner cafe facing the garden opposite Goto house.
  shop('cafe','S',765,[16.599,23.758,-6.317,-1.492],'波待ち')
  d.plan.lots[d.plan.lots.length-1].entry=false
  line('hedge',1.286,.369,[16.379,-6.672],[23.667,-6.672])
  pad('stone',[16.404,24.035,-1.526,.819],.027,'ccb190')
  prop('tea',19.914,-.224,.119,1,undefined,[2.487,.89])
  prop('tea',22.601,-.261,-.084,1,undefined,[2.437,.868])
  prop('tree',16.772,.012,0,.963,undefined,.573)
}

function traders(d:Builder){
  const {shop,prop,pad,wall,mask}=d
  // An actual roofed lane from the back of the greengrocer to the corner
  // by the bridge. Stalls encroach irregularly. Neither end has a door.
  shop('food','E',57,[-54.909,-51.201,-13.921,-7.177],'金沢たまご')
  shop('bakery','S',72,[-54.882,-51.413,-6.987,-1.221],'麦の音')
  Object.assign(d.plan.lots[d.plan.lots.length-1],{entry:false,singleStorey:true})
  // Keep a real street corner outside the tea room. The former two-storey
  // block ran to the kerb and hid the entire north crossing behind its roof.
  shop('tea','W',19,[-46.521,-43.502,-9.813,-5.476],'茶のはな')
  Object.assign(d.plan.lots[d.plan.lots.length-1],{entry:false,singleStorey:true})
  pad('market',[-46.634,-43.494,-14.012,-9.806],.017,'c7b49a')
  mask('tea counter',[-44.541,-43.482,-13.512,-10.681])
  mask('tea bench',[-46.431,-45.939,-13.456,-11.565])
  mask('tea flowers',[-44.377,-43.589,-10.661,-9.873])
  shop('food','S',64,[-46.069,-43.242,-5.324,-.192],'天むす')
  d.plan.lots[d.plan.lots.length-1].singleStorey=true
  pad('market',[-51.176,-46.631,-14.327,.627],.017,'d9b699')
  prop('fruit',-50.654,-8.978,1.571,1,undefined,[.987,3.036])
  prop('fruit',-50.517,-12.666,1.571,.92,undefined,[1.056,2.58])
  prop('tea',-47.351,-6.631,1.571,.981,undefined,[.938,2.451])
  prop('crate',-47.178,-12.016,.34,1.022,undefined,[1.044,1.381])
  prop('sandwich',-50.927,-1.073,.271,1,'焼きたて',.607)
  prop('basket',-47.032,-14.077,.008,1.01,undefined,[1.71,.628])
  prop('tree',-55.049,.223,.008,.994,undefined,.486)
  pad('stone',[-47.818,-43.196,6.233,18.264],.024,'c9c7bf')
  prop('bike',-45.398,6.713,-.075,1,'785946',[1.928,.603])
  prop('tree',-44.85,16.908,0,1.036,undefined,.52)
  // Existing buildings, detached railway piers and the large flower window
  // retain their measured footprints even if their detailed mesh is asleep.
  shop('florist','S',41,floristPlot,'八景生花店','flowers')
  shop('mart','N',33,[-89.537,-74.641,-21.317,-14.538],'ローソン','flowers')
  d.plan.lots[d.plan.lots.length-1].singleStorey=true
  shop('mart','N',71,[-103.888,-93.082,-20.308,-13.811],'ウィング','rotary')
  mask('underdeck',[-105.531,-103.068,-21.853,-19.244])
  mask('kiosk rail',[-92.605,-91.845,-28.421,-20.83],[-92.602,-91.845,-32.987,-31.198],[-92.552,-92.051,-34.781,-33.192])
  mask('clock',[-95.317,-94.989,-33.952,-33.646])
  mask('timetable',[-99.611,-99.129,-34.994,-34.318])
  mask('gate sign',[-100.179,-99.967,-25.588,-25.351])
  mask('pillar',[-102.694,-101.683,-22.543,-21.438])
  // A change in level, not a road. There is no direct access to the upper
  // return flight from the side or from the bus lane.
  wall('steel',1.013,.142,[-102.92,-25.59],[-102.92,-31.091],'rotary')
  wall('steel',1.014,.243,[-100.284,-26.056],[-100.284,-33.551],'rotary')
  wall('steel',1.014,.243,[-100.284,-33.551],[-105.462,-33.551],'rotary')
  floristCurb(d)
  mask('planter',[-85.204,-81.037,-28.232,-27.177])
  mask('cabinet',[-86.983,-85.965,-28.002,-27.509])
  mask('vending',[-97.583,-96.384,-21.912,-20.392],[-95.331,-91.736,-21.895,-20.416])
  mask('flowers',[-87.967,-84.478,-33.27,-31.748],[-84.592,-83.642,-32.66,-31.672],[-78.743,-76.651,-33.223,-32.124])
  mask('mast',[-50.397,-48.174,-28.331,-27.713],[-58.245,-57.236,-39.742,-36.126])
  mask('shrine',[-52.605,-51.198,-61.151,-58.596],[-52.705,-52.271,-51.581,-50.284],
    [bentenX-2.697,bentenX-1.625,bentenZ+.256,bentenZ+1.352],
    [bentenX-1.349,bentenX-.84,bentenZ,bentenZ+.241],
    [bentenX+1.719,-46.713,bentenZ,bentenZ+.772])
  for(const z of [-49.872,-45.992])mask('torii',[-52.416,-51.753,z-.316,z+.316])
  mask('plaque',[-52.696,-52.318,-51.497,-50.358])
  mask('pine',[-52.713,-51.482,-45.627,-42.931],[-57.938,-56.922,-61.11,-58.071],
    [-57.524,-56.653,-56.027,-54.043],[-57.99,-57.026,-46.739,-43.935],[-57.549,-56.833,-43.949,-43.162])
  mask('tree bed',[-52.355,-50.304,-38.345,-31.511],[-50.631,-48.243,-36.478,-34.831])
  for(const x of [-4.882,1.481,19,26,34])mask('planter',[x-1.156,x+1.156,-28.237,-27.015])
  wall('rail',.773,.084,[-17.343,-27.127],[-11.225,-27.127],'bay')
  mask('edge marker',[-58.687,-57.586,-35.363,-34.351],
    [-58.183,-57.858,-40.524,-40.229])
  mask('hedge',[-89.197,-84.183,-23.615,-22.811])
  mask('bicycle',[-79.692,-75.621,-23.624,-22.881])
  for(const [x,z] of [[-25.019,-28.339],[-36.398,-28.339],[-17.28,-30.717],[-43.156,-28.677],[-45.751,-28.061]]){
    mask('lamp',[x-.165,x+.165,z-.165,z+.165])
  }
  mask('elm',[-16.094,-12.953,-33.489,-32.683],[-12.746,-12.164,-35.543,-35.041],
    [-14.874,-14.174,-34.011,-33.382])
  for(let j=0;j<4;j++)for(const s of [-1,1]){
    const x=(.611+j*1.884)*s-30
    mask('bollard',[x-.085,x+.085,-26.989,-26.79])
  }
  for(const [u,v,w,h] of Object.values(buskingGear)){
    const x=u+bayFrame[0],z=v+bayFrame[2]
    mask('gear',[x-w/2,x+w/2,z-h/2,z+h/2])
  }
  for(const [x,z,l,r] of [[-36.712,-27.471,5.682,1.324],[-23.765,-27.471,4.69,1.324],[-21.035,-28.766,2.126,.636],[-23.22,-28.77,1.852,.618]]){
    mask('gear',[x-l/2,x+l/2,z-r/2,z+r/2])
  }
  for(const x of [-7.926,-6.399,-1.27,.784,5.722,7.179])mask('seat',[x-30.427,x-29.573,-36.447,-35.76])
  // Compact south-station corner: old books and tea shop (closed storefronts).
  shop('books','S',118,[-89.749,-86.156,-5.357,-1.756],'古本しおり')
  d.plan.lots[d.plan.lots.length-1].entry=false
  shop('tea','S',431,[-80.328,-74.133,-6.072,-1.953],'浅野茶舗')
  d.plan.lots[d.plan.lots.length-1].entry=false
  pad('walk',[-92.8,-73.087,-.968,5.975],.008,'d2bcae')
  pad('stone',[-90.531,-73.627,-1.94,.399],.024,'bcaca5')
  prop('books',-89.439,-1.279,.134,1,undefined,[1.091,.631])
  prop('books',-85.808,-1.17,-.057,.962,undefined,[1.196,.627])
  prop('basket',-76.052,-1.341,.145,1,undefined,[1.473,.807])
  prop('lamp',-73.436,-.049,0,.972,undefined,.183)
  prop('tree',-80.616,-.274,0,1.002,undefined,.43)
  // Keep the northbound station approach clear from the zebra crossing
  // to the ticket plaza. Recess the telephone, seat and post into the
  // forecourt between the two shops, facing the public pavement.
  pad('stone',[-85.14,-81.21,-3.473,-1.94],.024,'bcaca5')
  wall('brick',.64,.187,[-85.41,-3.527],[-81.161,-3.527])
  prop('phone',-84.258,-1.44,.075,1,undefined,[1.331,1.115])
  prop('bench',-82.267,-2.93,.016,.94,undefined,[1.982,.674])
  prop('pot',-81.66,-1.038,.134,.896,undefined,.422)
}

function terraces(d:Builder){
  const {wall,line,pad,prop,mask}=d
  // The school holidays leave this little water garden to the children.
  pad('garden',[16.27,28.568,6.03,18.301],.034,'99a255')
  pad('gravel',[18.174,26.506,7.302,16.422],.045,'dfc08d')
  wall('rail',.896,.118,[16.267,5.978],[19.722,5.978])
  line('hedge',.941,.438,[22.654,6.271],[28.671,6.271],[28.671,11.317])
  line('brick',.504,.326,[16.274,6.267],[16.274,14.167])
  line('hedge',.821,.504,[26.193,18.214],[28.54,18.214],[28.54,14.04])
  wall('rail',.896,.123,[16.274,18.389],[22.937,18.389])
  // Keep the sight line across the waterwheel and the cafe entrance.
  // Mature crowns shade the bench and the slide, not the road junction.
  prop('tree',17.562,14.592,0,.982,undefined,.543)
  prop('bloom',17.822,6.721,3.142,.973,undefined,[2.242,.749])
  prop('tree',27.441,16.231,0,.841,undefined,.441)
  prop('tree',27.384,9.988,0,.692,undefined,.417)
  prop('wheel',23.667,8.329,0,1,undefined,[4.342,2.125])
  prop('slide',19.022,10.91,.217,1,undefined,[2.194,3.731])
  prop('bench',18.936,17.056,3.142,1.127,undefined,[2.31,.632])
  prop('spring',22.53,14.877,.442,1.034,undefined,[1.214,.721])
  prop('spring',24.669,14.017,-.534,.926,undefined,[1.141,.813])
  // Set back from the visitor lane, past two landings, a path cut into a
  // bank runs above the roofs. The retaining walls flank thirteen steps.
  for(const x of [-14.46,-10.38])wall('steps',1.103,.295,[x,22.867],[x,32.705])
  // Each planted bank follows the incline between real walking lanes.
  // Keep a recessed path at the back of the bath and the waterwheel.
  for(const [a,b,n,s,h] of [
    [-56.362,-43.936,23.636,32.805,.511],
    [-38.349,-32.167,23.824,31.87,.478],[-29.983,-21.918,23.13,32.398,.563],
    [-16.14,-14.432,22.981,32.558,.947],[-10.441,-2.131,22.981,32.558,.947],
    [2.998,11.14,23.516,32.82,.494],[17.395,28.761,23.888,31.837,.627],
    [33.343,37.18,23.227,32.824,.431]
  ]){
    line('stone',h,.319,[a,n],[b,n],[b,s],[a,s],[a,n])
    mask('rock garden',[a,b,n,s])
    pad('planted',[a,b,n,s],.158,'7e9b54')
  }
  // On the upper path the railings frame the water, with low planting on
  // the camera side. Keep the north-facing lookout clear of traffic signs.
  for(const [x,z] of [[-43.711,33.717],[-21.636,32.941],[3.186,33.776],[17.654,32.887],[32.901,33.685]])
    prop('lamp',x,z,Math.PI,.897,undefined,.178)
  prop('tree',-51.423,35.68,0,.934,undefined,.431)
  prop('tree',-27.924,37.36,0,.884,undefined,.431)
  prop('tree',23.892,36.944,0,.897,undefined,.465)
  prop('tap',10.572,33.616,Math.PI,1,undefined,.493)
  prop('bike',9.091,33.698,.028,.952,'79868b',[1.875,.681])
  prop('bloom',-48.964,37.672,0,1.193,undefined,[3.044,.703])
  prop('bloom',-45.789,37.672,0,1.193,undefined,[3.044,.703])
  prop('mirror',28.626,32.077,2.359,.884,undefined,.187)
  d.plan.nodes.push([-41.105,34.641],[-18.896,34.641],[-12.397,34.641],[.316,34.641],[14.143,34.641],[31.05,34.641])
  pad('stair',[-14.457,-10.383,22.717,32.982],.014)
  wall('brick',.492,.395,[-7.552,37.966],[-1.586,37.966])
  prop('tree',-6.674,36.997,0,.967,undefined,.453)
  prop('littleShrine',-3.931,36.891,3.141,1.084,undefined,[1.937,1.317])
  prop('bench',-15.861,37.382,3.14159,1.019,undefined,[2.187,.714])
  prop('glass',-9.638,33.781,3.14,1,undefined,.647)
  // Canal edge & compact harbor lookout deck right off the wooden footbridge.
  prop('net',33.774,-1.631,0,.913,undefined,[2.414,1.361])
  prop('tree',34.437,7.138,0,.826,undefined,.463)
  prop('tree',29.364,-1.338,0,.873,undefined,.39)
  prop('coil',34.273,17.551,.014,.892,undefined,[1.182,1.171])
  pad('wood',[47.6,54.8,-5.11,5.5],.034,'c3a37d')
  const [cx,cz]=baitShop
  mask('tackle shed',[cx-2.05,cx+2.05,cz-1.25,cz+1.25])
  mask('bait counter',[cx-1.875,cx+.72,cz+1.234,cz+1.546])
  mask('rod barrel',[cx+1.538,cx+1.944,cz+1.204,cz+1.487])
  prop('coil',53.5,-2.6,.369,1.113,undefined,[1.457,1.324])
  prop('wind',54.6,-3.6,0,1,undefined,.368)
  prop('bench',53.6,4.8,3.144,1,undefined,[2.081,.611])
}
function utilities(d:Builder){
  const {prop,wall,mask}=d
  for(const [i,[x,z]] of [[-55.376,-.162],[-42.653,.308],[-36.347,.344],[-27.488,.283],[-21.174,.359],
    [-16.698,.391],[-7.743,.719],[8.414,.728],[12.132,.437],[16.25,.313],[28.279,.493],[32.513,.611],
    [-21.288,-13.934],[-21.145,-18.819],[-38.903,-14.276],[-27.267,6.055],[-16.429,6.136],
    [-87.327,6.198],[-81.064,6.091],[-73.519,6.212],[-35.623,18.439],[-21.823,18.529],[6.638,18.453]].entries()){
    prop('pole',x,z,i%2,1,undefined,.227)
  }
  for(const x of [-51.79,-45.031,-27.918,-10.078,3.338,19.139,26.34,34.617]){
    if(x< -16)continue
    prop('twin',x,x>18?-28.409:-28.129,0,1,undefined,.253)
  }
  for(const [x,z,yaw] of [[-16.592,-18.031,-.718],[12.174,-13.773,.783],[-21.311,18.511,-.545],[-43.072,6.284,2.371]]){
    prop('mirror',x,z,yaw,1,undefined,.183)
  }
  for(const [i,[x,z]] of [[-20.99,6.216],[-16.306,18.308],[-38.439,6.291],[-55.163,6.02],[-47.515,18.354],
    [6.157,17.927],[28.967,6.292],[33.218,18.488],[47.55,-.35],[16.376,-13.88],[-55.309,-14.011]].entries()){
    prop('lamp',x,z,i%2?0:3.14159,1,undefined,.166)
  }
  for(const [x,z,yaw,text] of [
    [-22.484,.302,0,'← 京急駅 ・ 松の湯|平潟湾 ↑'],[11.398,.247,0,'平潟湾 ↑|水門橋 →'],
    [-43.496,.377,0,'← 京急 金沢八景駅|朝　市 ↖'],[-75.131,6.389,0,'← 駅南商店会|平潟湾 ↗'],
    [-89.686,.112,0,'京急駅 ↑|松の湯 →'],[-49.934,-17.848,0,'← 京急駅|朝　市 ↓'],
    [-3.182,18.414,0,'山の手階段 ←|水車公園 →'],[31.78,6.651,3.142,'← 水車公園|貸し釣具 →'],
    [11.721,-27.898,.057,'← 琵琶島神社|水門橋 →'],[-55.644,-18.917,.323,'← 京急駅 ↑|松の湯 ↓']
  ] as [number,number,number,string][])prop('guide',x,z,yaw,1,text,.142)
  // Vertical markers of the two district photos.
  mask('road signs',[-70.101,-69.837,-36.599,-36.334],[-58.644,-58.393,-36.597,-36.332])
  mask('lamp',[-5.571,-5.316,.545,.813])
  mask('brick planter',[-.402,.817,.263,.679],[4.428,5.635,.263,.685])
  wall('built',.79,.236,[-57.991,-39.831],[-57.991,-36.444],'seto')
}

const d=builder([-167,67,-83,39],hakkeiHeight)
foundation(d)
houses(d)
traders(d)
terraces(d)
utilities(d)
westPassSite(d)
northernPlaza(d)
gongenSite(d)
d.mark('gongen','权现山公园',[-135.07,-27.423],gongenBounds)
southLane(d)
backstreets(d)
export const coastTown=d.plan
