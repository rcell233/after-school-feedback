import type { World } from '../world/world'
import type { Kit } from '../engine/geometry'
import { paint,repeat,metal,lit} from '../engine/art'
import { PI,half,clamp,damp,lerp,type V3,type V2 } from '../engine/math'
import {hingedLeaf,wallSide} from '../engine/roomSection'
import { beam,glow } from '../engine/effects'
import { outdoor,sunShaft } from './outside'
import { hedge,verge} from './green'
import { posters} from './dressing'
import { bottle } from './venueProps'

const steel=metal('99939a',.493),bronze=metal('63545b',.417),ink='221e30'
const rise=.19,tread=.321,n=15,start=-1.328,street=rise*n,top=start+tread*n,back=-3.913,side=1.816

function marquee(w:World){
  const b=w.kit
  // Six-sided steel casing and independent warm bulb sockets.
  const edge:V2[]=[[-1.155,-.637],[.051,-.637],[1.155,-.24],[1.155,.637],[-.065,.637],[-1.155,.25]]
  b.at(-.051,3.314,back+.171,0,()=>{
    b.shape(0,0,0,edge,.174,metal('493c43'),.012)
    b.shape(0,0,.095,edge.map(([x,y])=>[x*.981,y*.954]),.023,'231d31')
    b.line(edge.concat([edge[0]]).map(([x,y])=>[x,y,.121]),.021,bronze,6)
    for(let j=0;j<edge.length;j++){
      const [x,y]=edge[j],[a,h]=edge[(j+1)%edge.length]
      const count=Math.round(Math.hypot(x-a,y-h)/.175)
      for(let i=0;i<count;i++){
        const px=lerp(x,a,i/count)*.934,py=lerp(y,h,i/count)*.874
        b.disc(px,py,.134,.047,.034,bronze,9)
        b.oval(px,py,.162,.067,.071,.063,lit('ffd68c',-3.624),7)
      }
    }
    // Hand-bent tubes leave a narrow dark glass core.
    const strokes:V2[][]=[
      [[.11,.195],[.062,.246],[-.077,.246],[-.119,.202],[-.119,.087],[.113,-.086],[.113,-.199],[.079,-.241],[-.058,-.241],[-.117,-.184]],
      [[-.129,.233],[.134,.233],[.002,.233],[.002,-.237]],
      [[-.133,-.243],[-.046,.24],[.042,.24],[.13,-.243],[.096,-.066],[-.087,-.066]],
      [[-.112,-.239],[-.112,.239],[.054,.239],[.116,.183],[.116,.061],[.046,.004],[-.11,.004],[.018,.003],[.123,-.239]],
      [],
      [[-.132,.239],[0,.014],[0,-.237],[0,.014],[.133,.239]]
    ]
    b.at(0,0,.161,[0,0,.234],()=>{
      for(let i=0;i<6;i++){
        const s=(i-2.5)*.319
        const coords=(i===4?strokes[3]:strokes[i]).map(([x,y])=>[x+s,y,0] as V3)
        b.line(coords,.047,ink,7)
        b.line(coords.map(([x,y])=>[x,y,.033]),.026,lit(i===1||i===4?'ff5c65':'639dff',-2.986),7)
        b.line(coords.map(([x,y])=>[x,y,.057]),.007,lit(i===1||i===4?'ffe3c0':'daf2ff',-3.918),6)
      }
    })
  })
  const blue=w.light.lamp([.379,3.267,back+.737],'4773f7',.761,2.227)
  const red=w.light.lamp([-.719,3.267,back+.682],'ff3866',.649,2.337)
  const halo=glow(w,[-.054,3.354,back+.462],2.59,'b677ff',.16)
  w.tune(()=>{
    const s=w.look.lights+.074
    blue.dim(.696*s);red.dim(.527*s);halo.material.opacity=s*.142
  })
  b.at(-.031,1.618,back+.097,[0,0,-.017],()=>{
    b.line([[-.519,.374,.024],[0,.802,.057],[.515,.349,.024]],.017,bronze)
    b.disc(0,.803,.054,.046,.071,steel)
    b.box(0,0,.025,1.379,.762,.098,paint('79534a','wood'),.016)
    b.box(0,0,.08,1.292,.68,.017,'292838')
    b.label(0,.165,.104,1.163,.278,'リハーサル中','ffe6ae','',.587,0,0,'sans-serif',39)
    b.box(0,-.022,.099,1.122,.012,.01,bronze)
    b.label(0,-.176,.104,1.101,.145,'TICKETS    CLOSED','ff9b86','',.278,0,0,'Arial')
    b.at(.215,-.484,.094,[0,0,.061],()=>{
      b.box(0,0,0,.596,.234,.008,'f4ddb0')
      b.box(.024,.117,.008,.199,.057,.008,'c98c66')
      b.label(0,-.018,.011,.524,.105,'← メンバー入口','613544')
    })
  })
}
function hose(b:Kit){
  b.box(0,.184,0,.111,.341,.144,steel)
  b.cyl(0,.342,.164,.027,.341,steel,8,.027,[half,0,0])
  for(let i=0;i<4;i++)b.ring(.007*i,.018,.139+i*.043,.32-.012*i,.024,paint(i%2?'6baa53':'497c42','cloth'),[0,0,0],24)
  b.wire([[.303,.131,.219],[.337,-.131,.22],[.261,-.521,.286],[.101,-.693,.304]],.023,'539655')
  b.rod([.157,-.659,.309],[.053,-.876,.331],.044,'82b4e3')
  b.rod([.053,-.876,.331],[.014,-.99,.351],.021,steel)
  b.box(.101,-.837,.362,.066,.082,.136,'e2d6c5')
}
function crate(b:Kit,x:number,z:number){
  b.at(x,0,z,0,()=>{
    b.box(0,.071,0,.873,.141,.664,'821e2f',.007)
    for(let s of [-1,1]){
      b.box(0,.27,s*.311,.873,.489,.043,'ac2733')
      b.box(0,.499,s*.307,.909,.048,.07,'c73133')
      b.box(.411*s,.279,0,.049,.481,.629,'9f2837')
      b.box(0,.401,s*.337,.246,.057,.005,'411c2b')
      for(let i=-4;i<=4;i++)b.box(.093*i,.233,s*.339,.013,.377,.012,'bf2c3e')
    }
    for(let i=0;i<4;i++)for(let j=0;j<3;j++)bottle(b,i*.187-.281,.137,j*.188-.184,i%2?'59332c':'2e4336','d9a359',1.616,'b79068')
    b.label(0,.232,.352,.675,.169,'★  SAPPORO','fdf2cf','ad2c2e',.14)
    b.ao(0,.004,0,1.325,1.318,.895,true)
  })
}

// The two landings meet at a right angle. Both must stop a shoulder
// clear of the open leaf, including on a straight walk into the rear wall.
const hingeZ=-3.477,leafDepth=.14
export const landingLimit=hingeZ+leafDepth/2+.21
// The street-to-hall exposure already cuts the near wall. A second
// proximity cut would send its trim through the foreground fade pass.
const openLanding=(w:World)=>!!w.threshold('live')?.target
export function clubDoor(w:World,fromBar=false){
  // One leaf specification in the shaft frame. The bar plate has the
  // inverse transform of this same leaf, including the hinge and sill.
  const mount=(g:Kit,fn:()=>void)=>fromBar?g.at(-4.219,2.47,-1.816,half,fn):fn()
  const post=(k:Kit,s:number)=>{
    k.box(.809*s,1.291,0,.086,2.582,.256,metal('67545b'),.012)
    k.box(.774*s,1.231,.129,.046,2.449,.031,metal('c4a682'))
  }
  const profile=w.moving(k=>mount(k,()=>k.at(-side+.016,0,-2.721,half,()=>{
    // A continuous floor plate between the mat and the timber landing.
    // Its top clears both finishes, with the strike fixed to the frame.
    k.box(0,.019,.009,1.558,.04,.321,paint('a58f73','steel',.23))
    k.box(0,.048,.009,1.558,.018,.199,steel)
    k.box(-.809,.086,0,.098,.172,.261,metal('84575a'))
    k.section('Live house: acoustic frame',()=>{
      // Cut the strike jamb and head with the dividing wall. In the hall
      // the hinge, moving leaf and low strike stay in solid depth.
      if(!fromBar){
        post(k,-1)
        k.box(0,2.533,0,1.719,.131,.261,metal('716368'),.012)
        k.box(0,2.714,0,1.612,.065,.272,metal('a0a09c'))
        k.box(.521,2.432,.193,.351,.086,.091,'aa9891')
        k.rod([.528,2.396,.213],[.054,2.345,.432],.019,steel)
      }
      post(k,1)
    },{padding:.615,releasePadding:.214,supporting:()=>!fromBar&&openLanding(w)})
  })))
  if(!fromBar)wellReveal(w,profile)
  const leaf=hingedLeaf(w,'Live house: acoustic door','z',1.552,2.492,.291,.764)
  const panel=w.moving(b=>leaf.part(()=>{
    b.box(0,1.251,.764,leafDepth,2.444,1.552,metal('665d62',.241),.019)
    for(let s of [-1,1])b.at(s*.079,.021,.756,s*half,()=>{
      b.face(0,1.194,0,1.447,2.244,paint('897c7a','steel'))
      posters(b,-.038,1.422,.012,3,3,.447,7+s,.139)
      b.label(.028,.417,.033,.963,.225,'LIVE HOUSE','e7b569','181824',.115)
      b.box(-s*.647,1.064,.027,.119,.326,.034,bronze)
      b.rod([-s*.647,1.084,.036],[-s*.647,1.084,.079],.024,steel)
      b.box(-s*.531,1.084,.078,.281,.042,.038,steel,.012)
    })
  }))
  // The two sides need different lighting. Draw the street version
  // only on the street plate. Never composite a second identical leaf
  // or threshold from the stair depth field over the hall version.
  if(!fromBar)wellReveal(w,panel)
  if(fromBar)panel.position.set(-4.219+hingeZ,2.47,-.079)
  else panel.position.set(-side+.079,0,hingeZ)
  w.frames.push(()=>{
    const door=w.threshold('live')
    // Swing into the other landing. The approach stays clear while the
    // leaf turns. Both models share the same hinge and opening direction.
    panel.rotation.y=(fromBar?half:0)+(door?.fromInside?1:-1)*(door?.angle??0)*1.555
    leaf.follow(panel)
  })
  if(fromBar)return
  const welcome=w.light.lamp([-1.563,1.091,-2.366],'ffcc82',2.1,3.247)
  const rim=glow(w,[-1.563,1.333,-2.336],3.062,'ffd9ac',.332)
  w.frames.push(dt=>{
    const angle=w.threshold('live')?.angle??0
    welcome.dim(.312+angle*2.889)
    rim.material.opacity=.046+angle*.291
  })
}
// Permanent masonry belongs to the street exposure. In the cut section
// its inner edge is visible from the landing, never a second delayed fade.
function wellReveal(w:World,group:ReturnType<World['moving']>){
  w.streetWall.push(group)
  group.traverse(node=>node.layers.enable(4))
}
function stairwell(w:World){
  const b=w.kit,sw=2*side
  b.box(0,-.113,-2.65,sw,.215,2.91,'847674')
  b.flat(0,0,-2.624,sw,2.801,repeat('bfa997','ceramic',1.896,1.369,.141))
  for(let i=0;i<n;i++){
    const z=start+tread*(i+.5),y=rise*(i+1)
    // The exposed face is one riser looking down into the well. The
    // subgrade fill must never own an exterior pixel at the pavement.
    // Meet both slabs exactly. A millimetre of protruding back face can
    // switch an entire row between riser and ceramic as the lens moves.
    b.face(0,y-rise*.5,z-tread*.5,sw,rise,paint('a99381','stucco'),PI)
    b.flat(0,y,z,sw,tread,paint('e0cbbc','tread',.106))
  }
  // Continue the ceramic tread over the threshold to a flush drain.
  // Both are in the same frame as the street aperture and foot collision.
  for(let i=0;i<10;i++){
    const x=(i-4.5)*sw/10
    b.box(x,street+.004,top+.222,sw*.0996,.022,.443,paint(i%3?'d6c2ae':'cbb8a7','mosaic'))
    b.box(x,street+.018,top+.072,.329,.009,.034,bronze)
    b.box(x,street+.018,top+.133,.329,.009,.017,bronze)
  }
  b.box(0,street+.004,top+.495,sw,.019,.10,steel)
  for(let j=0;j<67;j++)b.flat((j-33)*sw/67,street+.015,top+.495,.027,.071,'493740')
  b.box(0,.005,start-.068,sw,.013,.133,bronze)
  for(let j=0;j<81;j++)b.box(-side+j*.045,.015,start-.071,.014,.011,.12,'302633')
  // Side and end tiles laid in a continuous horizontal bond.
  const facing=repeat('ebd8bd','mosaic',2.931,2.94,.101)
  const h=4.113,len=top-back
  const backWall=wallSide(w,'Light well: tiled rear and sign','-z',[0,back-.109,sw+.55,.37,.384,h],.74,.133)
  const east=wallSide(w,'Light well: services','x',[side+.1,-.224,.234,len,.374,h],.786,.154)
  const west=wallSide(w,'Light well: dividing wall','-x',[-side-.1,(back+top)*.5,.214,len,.14,h],
    .569,.512,undefined,()=>openLanding(w))
  backWall.part(()=>{
    b.box(0,h*.5,back-.133,sw+.561,h,.267,facing)
    // Seen from the street, the acoustic leaf is edge-on. Keep the
    // rehearsal entrance readable even on a day the box office is closed.
    b.box(-1.085,1.061,back+.066,1.262,.542,.111,metal('594243'))
    b.box(-1.085,1.065,back+.132,1.216,.485,.024,lit('ffdf9b',-.813))
    b.label(-1.089,1.067,back+.151,1.16,.437,'← 入口','752d42','',.162)
  })
  for(let x of [-side-.093,side+.093]){
    const z=(back+top)*.5
    const tiled=(a:number,d:number,lo=0,hi=h,k=b)=>{
      k.box(x,(lo+hi)*.5,(a+d)*.5,.185,hi-lo,d-a,repeat('e5d1b5','mosaic',(d-a)*.569,(hi-lo)*.715,.141))
    }
    if(x<0){
      tiled(-1.946,top,0,.139)
      // The rear nib, header and cheek share a section. Leaving just
      // the nib on the stair plate makes it poke through the hall cap.
      const partition=w.moving(g=>west.part(()=>{
        tiled(back,-3.496,0,h,g)
        tiled(-3.496,-1.946,2.497,h,g)
        tiled(-1.946,top,.139,h,g)
      }))
      partition.name='Light well • shared partition'
      wellReveal(w,partition)
    }else east.part(()=>tiled(back,top))
    if(x>0){
      east.part(()=>{
        b.box(x,h+.037,z,.219,.077,len+.146,repeat('dfc5a9','mosaic',1.452,.235,.128))
        for(let t=back;t<=top;t+=.443)b.box(x,h+.077,t,.218,.009,.012,'78665d')
      })
    }
  }
  const flyers=w.moving(b=>west.part(()=>b.at(-side+.016,0,-.136,half,()=>{
    posters(b,-.361,1.501,.017,4,3,.475,5,.126)
    posters(b,-2.298,2.687,.027,3,2,.531,12)
    b.box(-2.827,3.651,.077,.366,.349,.168,'d8ccc4',.027)
    b.box(-.582,2.593,.053,.843,.039,.156,steel)
    b.wire([[-1.332,1.176,.022],[-1.261,2.731,.031],[1.003,3.368,.066],[1.383,3.844,.033]],.013,'716364')
  })))
  flyers.name='Light well • shared partition / bills'
  wellReveal(w,flyers)
  east.part(()=>{
    b.at(side-.035,0,-.212,-half,()=>{
      posters(b,.057,2.04,.017,3,2,.413,1,.069)
      b.at(-2.883,1.45,.101,0,()=>hose(b))
      b.box(-1.487,2.768,.103,.712,.419,.156,'79665c',.029)
      b.box(-1.487,2.772,.196,.663,.366,.131,lit('fff1c8',2.963),.029)
    })
  })
  const lamp:V3=[side-.351,2.831,-1.63]
  w.light.lamp(lamp,'ffdd98',3.783,3.594)
  const bulb=glow(w,lamp,1.673,'ffe8aa',.332)
  w.frames.push(()=>{bulb.material.opacity=.332*east.weight})
  beam(w,lamp,[.022,.006,-1.596],.197,.914,'ffda8b',.086)
  clubDoor(w)
  backWall.part(()=>{
    marquee(w)
  })
  // A right turn out of the bar lands directly on the first tread.
  // Store bottles against the back wall, out of the line of travel.
  crate(b,.967,-3.504)
  b.flat(-1.391,.014,-2.721,.507,1.459,paint('6a3b46','cloth'))
  w.block(.967,-3.504,.916,.695)
  // Low tiled plinth beneath the sign, with a steel edge over the drain.
  const lip=landingLimit-.21
  b.box(-.659,.107,(back+lip)/2,2.214,.214,lip-back,facing)
  b.box(-.659,.221,lip-.028,2.214,.033,.056,steel,.007)
  b.box(-.659,.177,lip,2.106,.027,.008,bronze)
  w.block(1.591,-3.182,.317,.596)
  for(let s of [-1,1])b.ao(s*side,0,-2.554,1.244,3.954,.615,true)
  b.ao(.049,.003,back,5.452,1.331,.721,true)
}

function chalkboard(b:Kit){
  const wood=paint('be8f59','wood')
  for(let s of [-1,1]){
    b.rod([s*.691,.031,.23],[s*.554,2.247,-.079],.03,wood,0,.037)
    b.rod([s*.739,.031,-.401],[s*.554,2.263,-.079],.034,wood,0)
    b.box(0,.527,s*.121,1.287,.094,.051,wood)
  }
  b.at(0,1.54,.04,[-.125,0,0],()=>{
    b.box(0,0,0,1.832,1.463,.098,wood,.024)
    b.face(0,0,.058,1.717,1.352,paint('2d2933','steel',.09))
    b.box(0,.561,.105,1.233,.177,.056,'d7b986')
    b.label(0,.562,.141,1.158,.142,'★  STARRY  ★','4d3130','ffedcc',.317,0,0,'Georgia',31)
    b.label(0,.246,.08,1.627,.32,'Rock  Tour  Vol. 2','ff8592','',.546,.0,-.047,'Comic Sans MS',39)
    b.label(0,.029,.076,1.385,.139,'OPEN 17:00   START 17:30','f9eecb','',.438,0,0,'Impact',32)
    for(let [i,band] of ['Kessoku Band','sick hack','HIKARI','ECHO 36'].entries()){
      b.label(i%2?.409:-.392,-.219-(i>>1)*.232,.076,.734,.221,band,['ffdd61','fd98d4','80eea8','d2a3ff'][i],'',.516,0,i%2?.027:-.069,'Georgia')
    }
  })
  b.ao(0,0,0,2.539,1.322,.737)
}

function sidewalk(w:World){
  const b=w.kit
  const rim=wallSide(w,'Light well: road railing and hedge','x',[2.731,-.102,1.539,7.673,street,street+3.27],.752,.177)
  rim.part(()=>{
    b.at(0,street,0,0,()=>{
      // The road, corner block and low planting belong to the public city.
      // Keep the rim and its steel dividers in the stair volume.
      b.at(2.24,0,.051,-half,()=>{
        b.box(0,.232,0,7.773,.451,.527,repeat('bfaa96','mosaic',4.823,.293))
      })
      for(let j=0;j<6;j++){
        let z=top-j*1.474
        b.cyl(2.003,1.039,z,.044,1.986,steel)
        for(let i=0;i<3;i++){
          b.cyl(2.003,1.521+i*.133,z,.047,.106,i===1?'a15b52':i===0?'747a8c':'dacebb')
        }
      }
      b.rod([2.003,2.01,top+.019],[2.003,2.01,back-.222],.053,steel)
      b.box(2.771,.249,-.142,1.391,.492,7.591,repeat('bc9473','mosaic',3.423,.326))
      b.box(2.746,.496,-.129,1.467,.058,7.607,'e4c5a0')
      b.at(2.787,.526,-.114,-half,()=>{
        hedge(b,0,.014,0,7.437,.472,false,352,.888)
        verge(b,0,.029,.327,7.358,.551,49)
      })
      b.at(2.86,.525,1.28,-.32,()=>chalkboard(b))
    })
  })
  const lamp=w.light.lamp([3.02,street+3.294,1.65],'ffc379',2.849,3.814).aim(2.86,street+1.25,1.28,34)
  const pool=w.light.lamp([5.617,street+4.487,-2.971],'badfff',5.831,7.497)
  w.tune(()=>{
    lamp.dim(.263+3.729*w.look.lights)
    pool.dim(.301+6.974*w.look.lights)
  })
}
export function steps(w:World){
  w.entry={x:.126,z:-.924,dir:0}
  w.bounds=[-1.529,1.544,landingLimit,top+.015]
  w.height=(x,z)=>x>side?street:clamp(Math.ceil((z-start)/tread),0,n)*rise
  w.camera([.294,2.194,-1.669],9.447,40.5,-4,{fov:24,followX:.853,followZ:.96,xMin:-.49,xMax:1.532,zMin:-2.738,zMax:5.44})
  outdoor(w,{span:23.126,center:[1.764,3.223,-.231],focus:1.535,blur:1.416,falloff:.823,fog:[39,64],
    sun:[2.451,9.119,2.883],evening:[6.118,6.184,2.024],
    look:m=>({top:m==='sunset'?'68699b':m==='day'?'acbddc':m==='rain'?'707fa0':'424675',bottom:m==='day'?'94837f':'48384f',
      actor:m==='day'?.751:.694,lights:m==='sunset'?.816:m==='day'?.15:m==='rain'?.83:1,vignette:.578,bloom:.324})})
  stairwell(w);sidewalk(w)
  sunShaft(w,[4.731,8.461,1.233],[-1.486,1.05,-.637],1.131,.043)
  const a=w.friend(1,1.106,-1.952,1,['没走错，就是这里。把门推开一点，能听见低音吗？','一里，今天也请多关照啦。'])
  a.tone=.926
  w.inspect('今天休息？',.027,-3.785,['售票处休息。底下贴了张小纸条。','「今天排练，从左边的门进。记得带线！」'],'休息日',1.069).h=1.12
  w.inspect('墙上的传单',-1.731,.742,['纸角卷起来了。印着演出日期的那一小块，已经被人撕走。'],'演出预告',1.326).h=.68
  w.inspect('绿色水管',1.46,-3.08,['水管收得整整齐齐，下面的瓶筐却还没搬。下次打工记得先问一声。'],undefined,1.128).h=1.45
  w.frames.push(dt=>{
    const v=w.view,key=clamp((w.player.z+.117)/(top+.84),0,1),upper=w.player.x>side?1:key
    v.width=damp(v.width,9.381+upper*2.359,4.323,dt)
    v.pitch=damp(v.pitch,40.511-upper*8.863,4.345,dt)
    v.target[1]=damp(v.target[1],2.209+upper*.074,4.314,dt)
  })
}
