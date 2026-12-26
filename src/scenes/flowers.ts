import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {lit,metal,paint,repeat,sticker} from '../engine/art'
import {half,smoothstep,damp,sample} from '../engine/math'
import {closure} from '../city/closure'
import {windowGlass} from '../engine/window'
import {canopyShade,tree,hedge,pot,bouquet,evergreen,wreath} from './green'
import {outdoor,lampPool,sunShaft} from './outside'
import {asphalt,manhole,gutter,rail,serviceRun} from './road'
import {floralMasts,floralRails,floralTrees,floristDepth} from '../city/flowerApproach'
import {pane,spout} from './architecture'
import {bicycle} from './sidewalk'
import {projectingSign} from './shops'
import {leadPortrait,passer} from './extras'
import {timeline} from './seto'
import {orchid,bucket,dailySlate,congrats,shopSign} from './floristry'

const iron=metal('393848'),casing=metal('595666'),aluminium=metal('b2bab9')
const oak=paint('8a6047','wood',.292)
import {shopReturns} from '../city/landmarks'
function florist(w:World){
  const b=w.kit
  const s=b.sight,d=floristDepth
  const store=s.register({label:'Florist shop window',boxes:[[2.721+d/2,.443,d+1.984,13.024,0,3.69]],partition:true})
  const upper=s.register({label:'Florist upper floor',boxes:[[3.293+d/2,.443,d+.818,13.027,3.29,7.92]],attachedTo:store,partition:true})
  const backing=w.moving(b=>s.part(store,'shell',()=>b.at(3.293,0,.443,-half,()=>{
    shopReturns(b,12.743,d,6.582,41,upper)
    s.part(upper,'shell',()=>{
      b.box(0,4.934,.061-d/2,12.743,3.296,d+.271,repeat('b8b6ae','siding',7.461,2.25))
      for(let i=0;i<6;i++)pane(b,(i-2.5)*2.088,5.054,.213,1.986,2.182,2,'918a7e',.313*i,true)
    })
    b.box(0,1.49,.266-d,12.682,3.067,.238,repeat('8e7268','wood',6.882,1.817))
    b.box(0,.258,.083-d/2,12.816,.052,d-.159,repeat('b6a485','wood',5.637,2.085))
    b.box(0,3.286,-.016,12.989,.342,1.682,metal('c3bfb2'))
    for(let j=0;j<=6;j++){
      const x=(j-3)*2.088
      b.box(x,1.622,.017,.091,3.27,.128,iron)
      b.box(x,1.634,.082,.024,3.247,.014,aluminium)
      if(j===6)continue
      for(let y of [.104,2.717,3.067])b.box(x+1.044,y,.029,2.09,.062,.1,casing)
      b.box(x+1.044,2.99,-1.341,1.632,.039,.3,lit('ffedbd',1.998))
      for(let y of [.764,1.702])b.box(x+1.01,y,-1.812,2.121,.083,.462,oak)
      b.face(x+1.064,1.538,-2.081,1.994,2.715,paint('cca082','blinds',.124,.117))
    }
    for(let i=0;i<6;i++){
      const x=(i-2.5)*1.286
      b.box(x,.463,-1.115,1.281,.857,.693,repeat('836452','wood',1.435,1.117))
      b.box(x,.902,-1.112,1.276,.102,.774,'cd9a68')
      if(i%2)orchid(b,x,.967,-1.115,1+.162*(i%3))
      else bouquet(b,x,.976,-1.105,1.153,'ebe3c4',811+i)
      pot(b,x+.28,1.744,-1.816,.562,'99674b',4)
      if(i%2===0)wreath(b,x,2.207,-2.059,.279,931+i)
    }
  })))
  s.part(store,'shell',()=>b.at(3.293,0,.443,-half,()=>{
    shopSign(b)
    for(let j=0;j<4;j++){
      const x=-3.674+j*.641
      b.rod([x,3.042,-.712],[x,2.469+.192*(j%3),-.712],.018,iron,7)
      b.cyl(x,2.382+.192*(j%3),-.712,.149,.252,'745649',11,.067)
      b.oval(x,2.241+.192*(j%3),-.712,.198,.181,.199,lit('ffd394',2.912),8)
    }
    b.at(-3.858,.019,.452,0,()=>{
      for(let i=0;i<3;i++){
        const y=i*.442
        b.box(0,.235+y,-i*.26,2.986,.47,.359,paint('78553d','wood'))
        b.box(0,.473+y,-i*.26,3.124,.077,.549,oak,.013)
        for(let j=0;j<4;j++){
          const x=(j-1.5)*.702
          if(i===2)orchid(b,x,.525+y,-i*.26,.794+(j%2)*.125,j%2?'fff9e6':'ffe7e0')
          else if(i===1)pot(b,x,.545+y,-i*.26,.702,'d1b48f',3)
          else bucket(b,x,.527+y,-i*.26,.81,j+3)
        }
      }
      for(let i=0;i<4;i++)bucket(b,(i-1.5)*.827,.01,.59,1.122,527+i)
      congrats(b,-.394,1.582,.042)
      for(const [x,price] of [[-1.163,550],[1.061,620]]){
        b.rod([x,.442,.647],[x,.896,.764],.012,'b18b5d',4)
        b.label(x,.901,.781,.359,.124,'¥ '+price,'783e4d','fff2c8',.109,0,-.057,'Georgia',32)
      }
      b.at(-.296,.847,.455,[-.265,0,0],()=>{
        b.box(0,0,0,.513,.301,.047,'755747')
        b.label(0,0,.034,.486,.283,' ¥  780 ','392b38','fff6dd',.102,0,0,'Georgia')
      })
    })
    evergreen(b,4.996,0,.649,2.172,822)
    pot(b,4.166,.014,.292,1.163,'b48967',4)
    pot(b,3.501,.016,.261,.81,'ddc4a4',5)
    b.at(-1.747,.021,1.023,-.566,()=>dailySlate(b))
    projectingSign(b,-5.541,3.112,.67,'生花店','304c4f','f8deb7',1,1.879)
    for(let u of [-1,1])b.box(-.995+u*.166,1.169,.126,.056,.752,.096,aluminium,.016)
    b.label(-.993,1.851,.103,.621,.222,'O P E N','fff1d6','75564e',.283)
    b.box(-6.249,1.681,.022-d/2,.291,3.277,d-.014,repeat('bbbbac','siding',1,1.841))
    b.box(6.24,1.681,.022-d/2,.293,3.277,d-.014,repeat('aeada1','siding',1,1.768))
    b.label(6.214,2.341,.151,.575,.844,'SHOP','f5ebcf','215453',.27)
  }))
  s.part(store,'cap',()=>closure(b,[3.293+d/2,.443,d+.115,12.867,0,3.32],'70636b',14,.539))
  windowGlass(w,3.282,1.601,.445,3.091,12.435,()=>s.slots[store].weight,backing)
  lampPool(w,[2.752,2.751,-3.443],[2.317,.028,-3.146],'ffbe78',5.324,4.266,2.547)
  lampPool(w,[3.016,2.891,2.393],[2.879,.268,2.696],'ffe4a7',4.829,3.714,1.99)
  w.block(2.487,-3.328,1.376,3.381)
  w.block(2.237,-1.281,.952,.957)
  w.block(2.657,5.144,.949,2.015)
}

function convenience(b:Kit){
  b.at(-8.622,0,.718,half,()=>{
    // Low shopfront opposite the station. The roof fittings sit well
    // behind the fascia, outside the view from the florist pavement.
    const top=3.751
    b.section('Convenience store',()=>{
      shopReturns(b,14.862,6.782,top,33)
      b.base(0,0,-3.391,14.862,top,6.783,repeat('d1d2cd','siding',9.737,2.575))
      for(let i=0;i<7;i++){
        const x=1.751*(i-3)
        b.box(x,1.515,.051,1.764,2.804,.116,aluminium)
        b.face(x,1.551,.121,1.677,2.645,paint('8293a2','glass',.735,-.662))
        b.box(x,.937,.145,1.712,.068,.028,'4b8ad0')
        if(i===1||i===4||i===6)b.face(x,1.398,.164,.566,.884,sticker(i+2))
      }
      b.box(0,3.283,.216,14.923,.812,.541,lit('eeeadd',-.911))
      b.box(0,3.579,.507,14.824,.213,.058,'4476bc')
      b.box(0,3.089,.508,14.823,.227,.056,'377fd1')
      b.box(0,3.326,.536,3.969,.671,.034,lit('f6f6ec',-.714))
      b.label(0,3.261,.561,3.353,.547,'LAWSON','254b99','',.21,0,0,'Georgia',51)
      // A recessed pair of automatic doors, track and entrance mat.
      for(const s of [-1,1]){
        b.box(s*.413,1.491,.162,.803,2.681,.039,aluminium)
        b.face(s*.413,1.486,.186,.746,2.561,paint('50718a','glass',.591,-.425))
        b.box(s*.413,.941,.196,.754,.071,.012,'3c82c1')
        b.box(s*.413,.271,.196,.754,.221,.02,'868c91')
        b.face(s*.413,1.531,.201,.212,.158,sticker(4))
      }
      b.box(0,2.792,.188,1.746,.178,.155,'656674')
      b.box(0,2.768,.268,.266,.068,.052,'3b3742')
      b.label(-5.917,1.381,.187,1.194,.773,'飲食スペース','fff8d6','18397c',.122)
      spout(b,6.983,.103,top-.313)
    },{minOpacity:.22})
    b.box(0,.011,.683,2.064,.039,.925,repeat('46657d','blinds',2,1))
    // The parked bikes used to run lengthwise through the curb planter.
    b.base(4.566,0,1.914,4.982,.404,.757,concrete())
    b.box(4.566,.407,1.914,5.014,.091,.803,'c4b9ab')
    hedge(b,4.566,.419,1.914,4.884,.493,false,336,.674)
    for(let k=0;k<2;k++){
      const x=-3.379-k*2.155
      bicycle(b,x,.016,1.95,k?.042:-.033,k?'9e5359':'746244')
      for(const s of [-1,1])b.cyl(x+s*.462,.31,2.352,.024,.62,aluminium,8)
      b.box(x,.615,2.352,.968,.052,.052,aluminium)
    }
  })
}
function concrete(){return paint('afa89f','concrete',.122)}
function paving(w:World){
  const b=w.kit
  b.box(.544,-.403,.417,7.346,.788,19.166,repeat('c2beb1','paver',4.873,11.186,.12))
  for(let j=0;j<9;j++){
    const n=17+(j%2)
    for(let i=0;i<n;i++){
      const x=(j-3.879)*.769,z=(i-(n-1)*.5)*1.113+.495
      b.box(x,-.018,z,.761,.039,1.103,paint(sample(['c3bcc0','c5bcbc','c7bebc','c9c1c0','c5bdba'],w.rng()),'pavement',.133))
    }
  }
  b.box(-2.793,-.046,.479,.264,.104,18.971,aluminium)
  b.box(1.471,-.027,.514,.042,.066,18.963,'877e86')
  timeline(b,-.103,.009,9.934,half,58)
  b.at(-5.155,-.066,0,half,()=>{
    asphalt(b,0,0,0,21.81,4.466,913,'b5b2b0')
    gutter(b,-.324,.004,1.933,20.271)
    b.flat(0,.013,1.511,18.963,.073,'e3dccc')
    b.box(0,-.031,-3.042,19.648,.18,1.707,repeat('aaa2a7','pavement',11,1.017))
  })
  for(const [x,a,z] of floralRails)rail(b,x,.022,(a+z)/2,z-a,'545161',4,.779,half)
  b.box(-2.208,.176,-.311,1.031,.364,3.917,repeat('9c8172','brick',.799,2.178))
  b.section('Station planter',()=>b.at(-2.231,.323,-.303,half,()=>hedge(b,0,0,0,3.927,.702,false,66,.961)),.368)
  b.box(-3.537,-.017,-7.607,12.253,.038,4.786,repeat('c8c9ca','paver',7.265,2.457))
  manhole(b,-1.113,.018,2.224,.316)
  // The narrow service cabinet sits on the railing side of the tactile strip.
  b.section('Florist cutout box',()=>b.at(-2.166,.021,-3.632,half,()=>{
    const casework=metal('8f9fa3')
    b.base(0,0,0,1.018,.131,.493,paint('a19991','concrete'))
    b.base(0,.131,0,.958,1.379,.428,casework,.019)
    b.box(0,1.511,0,1.019,.048,.48,'637683')
    for(const d of [-1,1]){
      b.box(d*.234,.841,.226,.452,1.314,.023,metal('a0acac'))
      b.box(d*.069,.825,.251,.027,.105,.031,'454f59')
      for(let i=0;i<7;i++)b.box(d*.222,.286+.038*i,.241,.237,.015,.014,'59666b')
    }
    b.label(-.176,1.259,.243,.229,.083,'KE  03','37516a','e3ebd8',.091)
    b.ao(0,.006,0,1.51,.937,.5)
  }),.39)
  serviceRun(b,floralMasts,100,.432)
  b.section('Florist planter tree',()=>tree(b,-2.234,.337,-.617,5.27,161,0,.737),{minOpacity:.32})
  for(const [x,z,h,type,seed] of floralTrees){
    // Recessed tree grates on the pavement side of the rail. The iron
    // frame and the roots are fixed even when a crown crosses a face.
    const frame=metal('6a625f',.31)
    b.box(x,.028,z,.932,.049,.994,frame)
    b.box(x,.055,z,.866,.013,.927,paint('64503e','sand',.053))
    for(const s of [-1,1]){
      b.box(x+s*.442,.063,z,.05,.041,.986,aluminium)
      b.box(x,.063,z+s*.467,.869,.04,.053,aluminium)
      for(let j=-6;j<=6;j++)b.box(x+j*.065,.065,z+s*.353,.034,.024,.181,frame)
    }
    b.section('Florist street tree '+seed,()=>tree(b,x,.063,z,h,seed,type,.667),{minOpacity:.32})
  }
  convenience(b)
  b.box(-7.166,-.121,.564,3.135,.211,19.069,repeat('aba6a6','paver',2,9))
  // Wayfinding for the approach from the residential alley. Bolt the
  // plate to the two existing posts, clear of the walkway and the mast.
  const [u,west,east]=floralRails[1],post=(east-west)/4
  b.at(u,.022,west+post,-half,()=>{
    for(const s of [-1,1]){
      b.box(s*post,1.092,0,.049,.725,.053,casing)
      b.box(s*post,.813,0,.078,.084,.081,aluminium)
    }
    b.box(0,1.414,.038,2.113,.687,.08,aluminium,.024)
    b.face(0,1.414,.081,2.049,.622,paint('265177','steel',.194))
    b.label(-.704,1.432,.086,.511,.444,'←','ffedaf','',.27)
    b.label(.261,1.499,.086,1.17,.322,'京急駅','fffbed','',.32)
    b.label(.247,1.251,.086,1.234,.113,'KEIKYU STATION','e3f2ff','',.204)
  })
  canopyShade(w,-.469,-1.537,7.543,8.735,61)
  canopyShade(w,-.942,5.847,8.233,5.664,66)
}
export function flowers(w:World){
  w.entry={x:1.948,z:1.011,dir:2}
  w.camera([.736,1.526,.846],10.776,16.875,-28.359,{fov:23.482,followX:.418,followZ:.961,xMin:-.831,xMax:1.99,zMin:-8.849,zMax:9.542})
  outdoor(w,{span:31.73,center:[-.3,1.862,1.311],focus:1.616,falloff:.924,blur:1.441,fog:[22.41,47.011],horizon:.667})
  paving(w);florist(w)
  sunShaft(w,[-7.637,7.219,-2.921],[1.068,.089,2.181],1.918,.111)
  w.hot('在橱窗前留影',2.728,1.167,{kind:'snap',r:1.583,stamp:'橱窗里的吉他手',effect:()=>{
    w.endPhoto?.()
    const outfit=w.player.costume
    w.player.wear('pins')
    const together=w.actors.some(a=>a!==w.player&&a.who<4&&a.root.visible)
    leadPortrait(w,together?[1.341,.352,3]:[1.664,.269,3],[[1.473,2.048,3],[.761,-1.363,2],[1.676,3.371,3]],
      {target:[2.296,1.144,-.332],width:6.429,pitch:6.841,yaw:-35.184},
      {target:[2.831,1.396,.707],width:9.658,pitch:10.08,yaw:-45.5})
    const end=w.endPhoto!
    w.endPhoto=()=>{end();w.player.wear(outfit)}
  }})
  w.inspect('蝴蝶兰',1.764,-3.813,['一整排白兰花在玻璃后面。小小的价签旁边，还有一张给开业乐队的贺卡。'],'玻璃后面的花',1.328)
  w.inspect('花店的小黑板',2.315,-1.236,['「今天到货，满天星。」花很小，名字却和那家地下演出场差不多。'],undefined,1.347)
  w.frames.push(dt=>{
    if(w.endPhoto)return
    const v=w.view,p=w.player,k=smoothstep(Math.abs(p.z-.91),1.416,6.88)
    v.yaw=damp(v.yaw,-28.359+18.232*k,5.479,dt)
    v.width=damp(v.width,10.776+3.812*k,5.89,dt)
    v.pitch=damp(v.pitch,16.875+6.273*k,4.611,dt)
  })
  passer(w,7,[[-.841,-7.212],[-1.114,-.81],[-1.185,1.634],[-.541,4.673,1.282,1],[-.855,9.265],[-1.135,.832]],.846,.937)
  passer(w,13,[[-1.308,8.918],[-1.167,2.681],[-.832,-6.873,3.785,6]],1.032,1.005)
}
