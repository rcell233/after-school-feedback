import {stationVerge} from '../city/flowerApproach'
import {setoPost,setoFootZ} from '../city/seasideCourse'
import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {lit,metal,paint,repeat,sticker} from '../engine/art'
import {half,smoothstep,damp,type V2} from '../engine/math'
import {outdoor,sunShaft,lampPool} from './outside'
import {quayFence} from './marina'
import {hedge,tree} from './green'
import {locator} from './crossings'
import {manhole,lanternPost} from './road'
import {bicycle} from './sidewalk'
import {passer} from './extras'

const grey=metal('82796e'),iron=metal('615162'),white='f2efdd',gold='d5ac4c',concrete=paint('c6bbb2','concrete')
function crossing(w:World){
  const b=w.kit
  b.section('Route 16 signal',()=>b.at(-10.249,0,-2.466,0,()=>{
    for(let s of [-1,1]){
      b.cyl(s*5.725,2.817,0,.076,5.654,grey,12)
      b.cyl(s*5.725,.456,0,.116,.919,iron,12)
      b.rod([s*5.727,5.477,.043],[s*3.88,5.477,.043],.053,iron,8)
      for(const side of [-1,1]){
        // Strap both the signal head and its name board to the gantry.
        const u=s*4.362+side*.563
        b.box(u,5.486,.016,.138,.249,.249,iron,.021)
        b.box(u,5.243,.028,.087,.411,.089,grey)
        b.box(u,4.586,-.024,.073,.354,.069,grey)
        b.box(u,4.264,-.037,.092,.459,.073,grey)
      }
      b.box(s*4.362,4.877,.074,1.741,.542,.354,'393345',.092)
      b.box(s*4.362,4.273,.026,1.733,.463,.061,'eeeeeb',.031)
      b.label(s*4.362,4.273,.068,1.638,.338,'金沢八景駅前','345284','f1f7ec',.034,0,0,'Yu Gothic',36)
      for(let j=0;j<3;j++){
        b.disc(s*4.362+(j-1)*.538,4.871,.258,.201,.077,j===2?lit('ff4336',1.646):j?'845639':'2b8073',12)
        b.box(s*4.362+(j-1)*.538,5.093,.383,.483,.041,.339,iron,.018)
      }
    }
    b.box(0,5.492,.018,11.442,.19,.191,grey)
    for(const x of [-.31,.466]){
      b.box(x,5.478,.164,.109,.147,.426,iron)
      b.box(x,5.017,.247,.086,1.075,.081,grey)
    }
    for(const y of [4.596,5.053])b.box(.078,y,.239,1.419,.079,.089,iron)
    // The extrusion includes its bevel. The old numerals lay inside
    // the metal face. Support the enamel and lettering on the front lip.
    const shield:V2[]=[[-.829,.53],[.831,.53],[.919,.264],[.445,-.411],[0,-.646],[-.504,-.408],[-.935,.241]]
    const centre=.372,depth=.077,bevel=.064,lip=centre+depth/2+bevel
    b.shape(.078,4.636,centre,shield,depth,metal('737784',.211),bevel)
    b.shape(.078,4.636,lip,shield,.013,lit('f5f4ed',-.144))
    b.shape(.078,4.636,lip+.009,shield.map(([x,y])=>[x*.949,y*.932]),.012,lit('18559d',.041))
    const face=lip+.022
    b.label(.078,4.641,face,.888,.532,'16',white,'',.32)
    b.label(.078,5.017,face,.651,.162,'国　道','fcfcf1','',.193)
    b.label(.078,4.274,face,.612,.129,'ROUTE','f3f5ee','',.162)
  }),{minOpacity:.37})
}
export function timeline(b:Kit,x:number,y:number,z:number,yaw:number,n:number,warning=false){
  b.at(x,y,z,yaw,()=>{
    for(let i=0;i<n;i++){
      b.flat(i*.328,.005,0,.318,.329,gold)
      for(let j=0;j<4;j++){
        if(!warning)b.flat(i*.328,.012,(j-1.5)*.073,.277,.04,'edbe53')
        else for(let k=0;k<4;k++)b.cyl(i*.328+(k-1.5)*.07,.011,(j-1.5)*.07,.019,.011,'efc659',6)
      }
    }
  })
}

function quay(w:World){
  const b=w.kit
  // Same datum as the steps to the right. The accessible path is low,
  // the high sea wall tapers at the ginkgo before turning up Route 16.
  b.box(6.364,-.156,-.795,8.232,1.481,3.727,repeat('bda28e','concrete',4,.877))
  b.flat(6.364,.593,-.795,8.232,3.727,repeat('c09b83','paver',3.426,1.635))
  b.box(6.364,.589,-2.585,8.232,.043,.192,'e6d6c4')
  quayFence(b,6.365,.627,-2.563,8.23)
  for(let i=0;i<4;i++){
    const z=1.052+i*.327
    b.box(7.127,.592-(i+1)*.148-.147,z+.162,6.706,.589,.326,repeat('cbaa95','concrete',4.618,.246))
    b.box(7.127,.592-i*.148-.019,z+.323,6.702,.024,.021,'ffe2ba')
  }
  b.box(4.281,-.407,4.905,12.398,.81,5.118,repeat('dcb788','pavement',5.431,2.691,.137))
  b.box(-1.203,-.533,-1.259,7.644,1.049,17.48,repeat('c0ada3','pavement',3.253,7.637,.148))
  b.flat(-1.232,.001,-1.248,7.552,17.465,repeat('cca88e','paver',4.112,9.359))
  b.box(-17.186,-.471,3.167,3.36,.923,40.654,repeat('c6b8b1','paver',1.69,20.363,.122))
  b.flat(-17.184,.002,3.132,3.353,40.64,repeat('dbd5cf','paver',1.739,18.361))
  timeline(b,-18.819,.01,4.079,0,9)
  timeline(b,-15.787,.014,3.094,-half,7,true)
  timeline(b,-4.711,.015,3.093,-half,7,true)
  timeline(b,-4.399,.014,4.079,0,31)
  // One unbroken tactile line on the clear side of the signed pier.
  timeline(b,-.791,.014,3.751,half,40)
  timeline(b,-.791,.014,-9.369,half,2,true)
  manhole(b,.316,.012,2.423,.421)
  manhole(b,-16.939,.012,1.611,.339)
  b.box(2.659,.397,-.962,1.981,1.002,6.843,repeat('988771','brick',1.22,3.84))
  b.box(2.659,.926,-.962,2.063,.089,6.889,'b6aa9d')
  hedge(b,2.659,.962,1.261,1.842,.579,true,352,1.793)
  b.section('Seto · ginkgo',()=>tree(b,2.557,.971,-.572,6.421,82,0,.978,1.804),{minOpacity:.32})
  b.section('Seto · quay tree',()=>tree(b,4.928,.584,-1.681,5.691,742,0,.698))
  b.box(2.463,-.499,-6.944,.558,1.185,6.194,repeat('988671','concrete',1.01,3.41))
  quayFence(b,2.454,.117,-7.052,5.973,1.241,half)
  const paving=metal('735960')
  for(let i=0;i<6;i++){
    const x=-3.199+i*.743
    b.cyl(x,.462,6.842,.067,.906,paving,10)
    b.oval(x,.924,6.842,.181,.187,.176,paving)
    b.cyl(x,.784,6.842,.069,.079,white)
  }
}

function directions(w:World){
  const b=w.kit
  // The post is anchored in the deep tree bed. Keep the two arrows
  // above its low flowers and the full pavement clear to the west.
  b.section('Seto · KK50',()=>locator(b,2.716,.973,2.167,-.159,'← 金沢八景駅   KK50','琵琶島神社  ↑','2c63a1',1.574,2.376))
  const v=stationVerge
  b.section('Seto · station',()=>locator(b,v.x+54,0,v.signZ+34,1.413,'京急線 改札口  ↑','平潟湾  ↓','216799',2.179,2.368))
  b.section('Seto · direction post',()=>b.at(-3.693,0,-6.413,.416,()=>{
    b.cyl(0,1.602,0,.079,3.256,metal('8e7759'))
    for(const [u,y,msg,turn] of [[0,2.991,'琵琶島　↑',0],[.047,2.596,'海の公園',half]] as const){
      b.at(u,y,.102,turn,()=>{
        b.box(0,0,0,1.656,.384,.141,paint('865743','wood',.118),.033)
        b.label(0,0,.078,1.434,.269,msg,'fff2c0','',.156,0,0,'serif')
      })
    }
  }))
  b.section('Seto · information',()=>b.at(-4.138,0,-.842,.457,()=>{
    b.box(0,.274,0,.992,.517,.897,'ac9182',.074)
    b.box(0,.541,0,1.144,.136,1.029,concrete,.044)
    b.box(0,1.47,0,.761,1.769,.43,paint('60727e','steel'),.064)
    b.label(0,2.074,.222,.66,.238,'横 浜 市','f9efc5','39636c',.158)
    b.face(0,1.364,.231,.595,1.092,sticker(13))
    b.box(0,2.362,.022,.883,.116,.596,grey)
  }))
  w.block(-4.138,-.842,1.136,1.04)
  w.block(-3.693,-6.413,.211,.213)
  b.at(-3.667,0,-4.071,half,()=>hedge(b,0,0,0,3.427,.871,true,913))
  w.block(-3.654,-4.009,.511,3.365)
  b.section('Seto · pavement tree',()=>tree(b,-3.679,0,-4.34,5.637,37,0,.763))
  // The adjoining shrine owns the pine and roots at the quay entrance.
  b.ao(-3.702,.011,-4.421,1.414,1.603,.767)
  lampPool(w,[setoPost+54,2.241,setoFootZ+34.827],[setoPost+54,.01,setoFootZ+35.61],'ffd78f',8.37,3.122,2.587)
  lanternPost(w,8.249,5.939,4.539,-.252,'ffd991')
  w.block(8.249,5.939,.346,.356)
  sunShaft(w,[-2.61,6.786,-1.866],[5.158,.028,4.987],2.559,.136)
  b.at(5.106,0,5.997,.038,()=>bicycle(b,0,0,0,-.192,'4a7081'))
  w.block(5.106,5.997,1.955,.583)
  b.at(v.x+54,0,v.z+34,half,()=>{
    b.base(0,0,0,v.len,.173,v.depth,paint('ac9d97','concrete',.074),.024)
    b.flat(0,.176,0,v.len-.137,v.depth-.133,paint('695442','sand'))
    hedge(b,0,.17,0,v.len-.205,.736,false,865,v.depth-.119)
    b.section('Seto · south crossing',()=>tree(b,-1.372,.094,0,4.721,731,0,.743),{minOpacity:.32})
    b.section('Seto · north crossing',()=>tree(b,1.647,.094,0,5.183,931,0,.751),{minOpacity:.32})
  })
}
export function seto(w:World){
  w.entry={x:-1.613,z:4.056,dir:6}
  w.camera([-1.381,1.671,3.236],14.754,23.475,-4.611,{fov:26.831,followX:.963,followZ:.962,xMin:-18.145,xMax:10.146,zMin:-9.91,zMax:5.952})
  outdoor(w,{span:42.13,center:[-4.131,1.114,1.133],sea:true,focus:1.913,falloff:1.267,blur:1.371,fog:[25.867,46.381],horizon:.628})
  crossing(w);quay(w);directions(w)
  w.frames.push(dt=>{
    const v=w.view,p=w.player
    const k=smoothstep(-p.z,.913,7.226),west=smoothstep(-p.x,4.617,13.638)
    v.width=damp(v.width,14.632+2.377*west-2.421*k,6,dt)
    v.pitch=damp(v.pitch,24.851+5.411*k-3.271*west,6,dt)
    v.yaw=damp(v.yaw,-.492-30.192*k+26.458*west,5.815,dt)
  })
  w.inspect('国道十六号',-4.105,-.816,['站前商店街和京急站在马路那头。顺着高架走，先见一间花店。','想去琵琶岛，就沿着这一侧的松树找鸟居。'],'平潟湾的岔路',1.336)
  w.inspect('海岸线桥柱',setoPost+54,setoFootZ+35.169,['头顶上的小列车去海之公园和八景岛。要到学校，还得去对面的京急站。'],undefined,1.356)
  passer(w,12,[[9.717,3.563],[.534,3.433,2.3,5],[-.623,1.456],[-.774,-6.717],[-.53,-8.399,4.612,4],[-.659,-6.732],[-.751,1.46],[.534,3.641]],.918,.927)
}
