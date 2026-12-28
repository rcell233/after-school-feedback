// Where each district is cut out of its surroundings, in metres of the district. North is up on the picture, whatever the compass says.
export const cuts={
  shimokita:[[-82,-31],[-22,-31],[-22,-54],[83,-54],[83,44.4],[-22,44.4],[-22,25],[-82,25]],
  hakkei:[[-166,-86],[70,-86],[70,44],[-134,44],[-134,-14.3],[-166,-14.3]],
  koenji:[[-51,-68],[-9,-68],[-9,-32],[16,-32],[16,59],[0,59],[0,84],[-35,84],[-35,112],[-98,112],[-98,54],[-69,54],[-69,-32],[-51,-32]],
  ochano:[[-37,-91],[62,-91],[62,2],[62.7,2],[62.7,106],[-63.7,106],[-63.7,2],[-37,2]],
  enoshima:[[-108,-264],[45,-264],[45,17],[-42,17],[-42,-10.5],[-108,-10.5]],
}
/** Where the camera stands while a district is built. */
export const start={shimokita:'street',hakkei:'seto',koenji:'ome',ochano:'ochano',enoshima:'island'}
/** Rooms that belong to the picture of the street because they are open to it. */
export const open={shimokita:['platform','westmb','eastin','lachicsteps'],hakkei:['kk50'],koenji:['yard','fair','flight','gallery','foyer','hall','rooftop','school','clinic','festival'],ochano:['jc03','ochagate'],enoshima:['candle','oe16']}
/** The floors, each at a scale (cells per metre) where it fills the map. `mini` is its scale in the corner of the screen.
 * side: quarter turns of the lens, so that a floor is seen the way the game looks at it. pad: metres kept round the rooms [west, east, north, south].
 * asIs: nothing is left out, however thin or small.
 * street: a point of the street that stands around the rooms. top: seen from the upper deck. */
export const floors=[
  {id:'goto2',name:'后藤家 · 2F',at:'hakkei',rooms:['room','upperhall','closet'],ppm:24,mini:6},
  {id:'goto1',name:'后藤家 · 1F',at:'hakkei',rooms:['living','genkan','upstairs'],ppm:20,mini:6},
  {id:'starry',name:'STARRY · B1',at:'shimokita',rooms:['stage','bar','backstage','studio','steps'],ppm:12,mini:4},
  {id:'lachic',name:'下北线街 · 2F',at:'shimokita',rooms:['lachic','lachicsteps'],ppm:20,mini:5},
  {id:'kaomise',name:'居酒屋 · 1F',at:'shimokita',rooms:['kaomise'],ppm:24,mini:6},
  {id:'keio2',name:'京王 · 2F',at:'shimokita',rooms:['platform'],ppm:14,mini:3,pad:[1,1,5,3],street:[-30,2.5]},
  {id:'keio1',name:'京王 · 1F',at:'shimokita',rooms:['eastin'],ppm:24,mini:6,pad:[-3.6,.75,.75,.12]},
  {id:'westgate',name:'西口地下道',at:'shimokita',rooms:['westmb'],ppm:12,mini:4},
  {id:'keikyu',name:'京急月台',at:'hakkei',rooms:['kk50'],ppm:8,mini:3,side:1,pad:[6.4,9,1,1],street:[-121,-43]},
  {id:'roof',name:'秀华 · 天台',at:'koenji',rooms:['rooftop'],ppm:18,mini:5},
  {id:'school2',name:'秀华 · 2F',at:'koenji',rooms:['school','hall','clinic'],ppm:9,mini:4},
  {id:'school1',name:'秀华 · 1F',at:'koenji',rooms:['foyer','flight','fair','gallery','yard','festival'],ppm:8,mini:4},
  {id:'metro',name:'丸之内线 · B1',at:'koenji',rooms:['m03','umeone'],ppm:14,mini:4,pad:[1,1,2.6,.12]},
  {id:'guitar2',name:'乐器店 · 2F',at:'ochano',rooms:['guitars2'],ppm:22,mini:6,side:3},
  {id:'guitar1',name:'乐器街 · 1F',at:'ochano',rooms:['guitars','kurosawa'],ppm:11,mini:5,side:3},
  {id:'jrgate',name:'JR 检票口',at:'ochano',rooms:['ochagate'],ppm:18,mini:5},
  {id:'chuo',name:'中央线月台',at:'ochano',rooms:['jc03'],ppm:14,mini:3,pad:[1,1,6,3.4]},
  {id:'deck',name:'玻璃展望层',at:'enoshima',rooms:['candle'],ppm:20,mini:6,top:true},
  {id:'lobby',name:'灯塔门厅',at:'enoshima',rooms:['candle'],ppm:20,mini:5,asIs:true},
  {id:'odakyu',name:'车站月台',at:'enoshima',rooms:['oe16'],ppm:14,mini:3,pad:[1,1,6,5]},
  {id:'car',name:'车厢',at:'hakkei',rooms:['train'],ppm:24,mini:6},
]
