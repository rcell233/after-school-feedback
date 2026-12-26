import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {lit,metal,paint,repeat} from '../engine/art'
import {half,PI,rng} from '../engine/math'
import {ahead} from '../engine/packet'
import {water,reflect} from '../engine/water'
import {glow} from '../engine/effects'
import {compact} from '../scenes/city'
import {foliage,tree} from '../scenes/green'
import {lamps,signals,redHydrants,busStops,roadCars,ochaDatum,waterLevel,riverStart,riverEnd,riverPits,type OchaName} from './ochanoPlan'

const stone=paint('aca699','concrete',.163),alloy=metal('857b72',.359),iron=metal('504549',.444)
const oldBronze=metal('56706e',.463)
function birdLamp(b:Kit){
  b.cyl(0,.161,0,.146,.322,alloy,8,.119)
  b.cyl(0,2.461,0,.068,4.862,iron,9,.055)
  b.cyl(0,4.851,0,.124,.173,iron,8,.103)
  for(let s of [-1,1])b.rod([0,4.786,0],[s*.441,5.567,0],.031,iron,6)
  b.cyl(0,5.562,0,.5,.103,iron,12,.461)
  b.cyl(0,5.508,0,.451,.039,lit('ffd99b',-2.316),12)
  b.box(0,4.781,0,.338,.056,.186,iron)
  b.ao(0,.003,0,.707,.696,.599)
}
function cistern(b:Kit){
  const red=metal('b33129',.412)
  b.cyl(0,1.613,0,.043,3.227,red,7)
  b.line([[0,3.126,0],[0,3.54,.114],[0,3.651,.296],[0,3.653,.678]],.046,red,6)
  b.box(0,3.535,.576,.048,.271,.033,red)
  b.at(0,3.041,.627,half,()=>{
    b.disc(0,0,0,.417,.108,red,16)
    for(let s of [-1,1]){
      b.ring(0,0,s*.057,.379,.016,'f5e1cc',[0,0,0],18)
      b.label(0,-.039,.061*s,.692,.278,'消火栓','fff4d6','',-.477,s<0?PI:0,0,'sans-serif',30)
      b.label(0,.158,.061*s,.566,.116,'FIRE HYDRANT','ffefd2','',-.438,s<0?PI:0,0,'sans-serif',16)
    }
  })
  b.ao(0,0,0,.367,.397)
}
function booth(b:Kit,side:number){
  b.at(0,0,0,side*half,()=>{
    b.box(0,.056,0,2.82,.11,.971,stone)
    b.box(0,1.166,-.328,2.726,2.217,.077,paint('97949a','steel',.553))
    b.face(0,1.191,-.282,2.604,1.711,paint('91a2ac','glass',.582,-.176))
    for(let i of [-1,0,1])b.box(i*1.351,1.206,-.247,.071,2.412,.062,alloy)
    b.box(0,2.421,.114,2.967,.098,1.181,alloy)
    b.box(0,2.297,.661,2.946,.247,.077,iron)
    b.label(.034,2.299,.706,2.73,.231,'御 茶 ノ 水 駅 前　バ ス 停','f6e5c8','466956',-.571,0,0,'sans-serif',22)
    b.box(.723,1.123,-.183,.976,1.686,.061,iron)
    b.face(.723,1.172,-.147,.919,1.541,'eae3d8')
    for(let i=0;i<12;i++)b.face(.721,1.668-i*.086,-.141,.76,.051,i%2?'8ba0b5':'ba7c6a')
    b.label(.738,1.812,-.132,.793,.131,'時 刻 表','293241','',.216,0,0,'sans-serif',18)
    for(let i of [-1,1])b.box(-.716+i*.418,.312,.057,.117,.427,.596,alloy)
    b.box(-.716,.538,.043,1.273,.084,.518,paint('8c6150','wood',.171))
    b.ao(0,.006,0,3.641,1.636,.696,true)
  })
}
function bridge(b:Kit){
  for(const side of [-1,1]){
    const south=side===1?-9.161:-3.563,north=-56.414
    const x=side*10.661,length=south-north,n=Math.round(length/2.4)
    b.at(x,0,(south+north)/2,half,()=>{
      b.box(0,.149,0,length,.289,.259,stone)
      b.box(0,1.153,0,length,.091,.146,oldBronze)
      b.box(0,.971,0,length,.074,.095,oldBronze)
      b.box(0,.394,0,length,.057,.072,oldBronze)
      for(let j=0;j<=n;j++){
        const u=(j/n-.5)*length
        b.box(u,.668,0,.109,1.023,.128,oldBronze)
        if(j<n){
          for(let i=1;i<7;i++)b.box(u+i/7*length/n,.672,0,.034,.561,.042,oldBronze)
          b.box(u+.5*length/n,.784,0,length/n,.031,.058,'526b63')
        }
      }
      for(let s of [-1,1]){
        const u=s*(length/2-.22)
        b.box(u,.766,0,.546,1.524,.358,stone)
        b.box(u,1.553,0,.561,.156,.421,oldBronze)
        b.box(u,.839,-side*.179,.387,.656,.044,oldBronze)
        for(let j=0;j<5;j++)b.label(u,1.058-j*.112,-side*.207,.133,.111,
          '御茶ノ水橋'[j],'ecd7ac','',.144,side===1?PI:0,0,'serif',21)
      }
    })
  }
  const r=rng(94)
  for(const edge of [riverEnd,riverStart]){
    const sign=edge===riverEnd?1:-1
    for(const x of [-46.327,46.327]){
      b.box(x,waterLevel+.719,edge,74.659,2.491,.453,repeat('776b67','sandstone',29,1.043))
      b.box(x,waterLevel+.338,edge,74.646,.193,.561,'6b695b')
      b.box(x,waterLevel+2.113,edge-sign*.461,74.649,.338,1.292,stone)
      b.box(x,waterLevel+2.221,edge-sign*1.112,74.63,2.032,.983,repeat('748464','grass',19,1.011))
      for(let j=0;j<31;j++){
        const u=x+(j-15)*2.381
        b.face(u,waterLevel+3.2,edge-sign*.228,3.769,2.7+r()*2.01,
          foliage(j%3,j%3?'a8c18c':'c5d191',.061),r()*.359)
        b.face(u+.53,waterLevel+1.842,edge+sign*.254,1.881,2.012,foliage(5,'879966',.028))
      }
    }
  }
  // The opposite-bank retaining structure terminates below street level.
  // To the south the railway and its piers own the entire band above -8 m.
  b.box(0,-4.591,-56.812,167.638,9.006,.822,repeat('9d9281','sandstone',67,4.512))
  // Retaining fill between the JR parapet and the river coping. Both
  // edges stay below the opposite island's track-bed.
  b.box(0,-10.209,-30.93,148.578,3.938,2.091,repeat('6d745c','grass',63,1.034))
  b.box(0,-10.609,-55.813,167.64,3.996,1.363,repeat('8b826c','sandstone',71,1.812))
  for(const side of [-1,1])riverRow(b,side)
  for(const x of riverPits){
    const z=-56.856
    b.rooted(0,0,0,-1,()=>{
      b.box(x,.041,z,.802,.095,.617,stone)
      b.box(x,.09,z,.731,.014,.534,paint('594543','sandstone',.14))
      for(const s of [-1,1]){
        b.box(x+.381*s,.077,z,.05,.079,.619,alloy)
        b.box(x,.077,z+.287*s,.712,.078,.045,alloy)
        for(let j=-1;j<=1;j++)b.box(x+.281*s,.1,z+.137*j,.132,.013,.032,oldBronze)
      }
    })
    b.rooted(x,.087,z,.831,()=>tree(b,x,.083,z,4.192+Math.abs(Math.sin(x))*.611,Math.round(x*13),0,.819))
  }
}
/** The eastern return and the western return clear the two hoardings by
 * the plaza. They are seen end-on as well as across the Kanda river. */
function riverRow(b:Kit,side:number){
  const random=rng(626+side*53)
  let lot=side<0?27.846:24.308
  for(let j=0;j<7;j++){
    const w=6.686+random()*2.813,d=13.073+random()*3.206
    const stories=Math.floor(3.941+random()*4.276),h=stories*3.215+.143
    const x=side*(lot+w/2),z=-57.238-random()*.298
    lot+=w+.229+random()*.518
    const plaster=repeat(['bfa89b','b3bdc1','beaca3','ded2c6','978f91'][(j+(side<0?1:3))%5],'stucco',3.16,3.87)
    const tint=j%3===1?'92acb7':'93a3b8',glass=repeat(tint,'glass',4,1,.341,-.881)
    b.at(x,0,z,0,()=>{
      b.rooted(0,0,0,-1,()=>b.box(0,-4.761,-d/2,w,9.638,d,stone))
      b.box(0,h*.5,-d/2,w,h,d,plaster)
      b.box(0,h+.068,-d/2,w+.129,.154,d+.122,alloy)
      b.box((random()-.5)*w*.437,h+1.036,-d*.61,w*.46,1.851,d*.338,stone)
      for(let i=0;i<stories;i++){
        const y=i*3.215+1.782
        b.box(0,y,.039,w-.731,1.884,.082,iron)
        b.face(0,y,.083,w-.846,1.728,glass)
        for(const t of [-1,0,1])b.box(t*(w-.855)*.248,y,.1,.062,1.801,.067,alloy)
        b.box(0,y-.953,.113,w-.49,.087,.348,stone)
        if(j===0)b.at(-side*w*.5,0,-d*.5,-side*half,()=>{
          for(const dx of [-.276,0,.276]){
            b.box(dx*d,y,.041,2.51,1.617,.094,iron)
            b.face(dx*d,y,.09,2.363,1.479,glass)
            b.box(dx*d,y,.108,.061,1.573,.061,alloy)
            b.box(dx*d,y-.839,.082,2.671,.089,.241,stone)
          }
        })
      }
      for(const sign of [-1,1]){
        b.box(0,h+.318,-d*.5+sign*(d*.5-.021),w+.052,.411,.104,plaster)
        b.box(sign*(w*.5-.031),h+.316,-d*.5,.115,.412,d,plaster)
        b.cyl(sign*(w*.5-.192),h*.494,.087,.047,h*.994,alloy,6)
      }
    })
  }
}
function cross(w:World,x:number,z:number,s:number){
  const b=w.kit,y=ochaDatum(z)
  const x1=x+s*2.001
  const signal=b.sight.register({label:'Meidai signal '+x+'/'+z,padding:.43,releasePadding:.31,
    boxes:[[x,z,.429,.406,y,y+4.51],[(x+x1)*.5,z,3.179,.536,y+3.38,y+4.38]]})
  b.sight.part(signal,'shell',()=>{
    if(ahead())return
    b.cyl(x,y+2.212,z,.071,4.416,iron,7)
    b.cyl(x,y+.219,z,.133,.437,alloy,7)
    b.rod([x,y+4.038,z],[x1,y+4.042,z],.066,iron,6)
    b.rod([x,y+3.417,z],[x1,y+4.05,z],.027,iron,6)
    b.box(x1,y+4.041,z,1.086,.434,.244,iron)
    for(let j=-1;j<=1;j++){
      b.disc(x1+j*.322,y+4.027,z,.147,.269,'272b32',10)
      b.box(x1+j*.322,y+4.191,z,.281,.035,.518,alloy)
    }
    b.box(x,y+2.578,z,.411,.916,.264,iron)
    b.label(x,y+2.627,z+.139,.316,.683,'歩','9ee7b4','26303a',-1.136)
  })
  const dots=[0,1,2].map((j)=>w.moving(q=>q.sight.part(signal,'shell',()=>{
    if(ahead())return
    q.disc(x1+(j-1)*.322,y+4.027,z,.107,.284,lit(['73fbcd','ffb13b','fe5944'][j],2.427),9)
  })))
  w.frames.push((_,t)=>{
    const green=(t+(z<0?.46:8.3))%17.3
    for(let i=0;i<3;i++)dots[i].visible=i===(green<8?0:green<9.57?1:2)
  })
}
export function ochanoCivic(w:World,key:OchaName){
  const b=w.kit
  const owner=(z:number)=>z< -10?'kandagawa':z<27?'ochano':z<76?'meidai':'suruga'
  if(key==='kandagawa'){
    const bank=w.moving(b=>{if(!ahead())bridge(b)})
    reflect(bank)
    // water() takes the south bank, not the centre of the reach.
    const surface=water(w,waterLevel,riverStart+.063,'river',[181,riverStart-riverEnd+.194])
    w.tune(mode=>{
      const u=surface.material.uniforms
      if(mode==='day'){
        u.sky.value.set('#76b6b8');u.deep.value.set('#315961')
        u.gain.value=.463
      }else if(mode==='sunset'){
        u.sky.value.set('#e8ac80');u.deep.value.set('#684f60')
        u.gain.value=.523
      }
    })
  }
  for(const [x,z,s] of signals)if(owner(z)===key)cross(w,x,z,s)
  for(const [x,z] of lamps){
    if(owner(z)!==key)continue
    const y=ochaDatum(z)
    const slot=b.section('Meidai · lamp '+x+'/'+z,()=>{
      if(!ahead())b.at(x,y,z,0,()=>birdLamp(b))
    },{padding:.427,releasePadding:.24})
    const shape=glow(w,[x,y+5.419,z],2.992,'ffd284')
    w.beforeDraw.push(()=>{shape.material.opacity=w.look.lights*.296*b.sight.visibility(slot)})
    if(w.light.lamps.length<16){
      const l=w.light.lamp([x,y+5.274,z],'ffd7a3',3.618,8.728)
      w.tune(()=>l.dim(.156+5.38*w.look.lights))
    }
  }
  for(const [x,z] of redHydrants)if(owner(z)===key)b.section('Meidai · hydrant '+z,()=>{
    if(!ahead())b.at(x,0,z,0,()=>cistern(b))
  },.37)
  for(const [x,z] of busStops)if(owner(z)===key)b.section('Meidai · bus shelter '+z,()=>{
    if(!ahead())b.at(x,0,z,0,()=>booth(b,x<0?1:-1))
  },.505)
  for(const [x,z,yaw,c] of roadCars)if(owner(z)===key)b.section('Meidai · parked car '+z,()=>{
    if(!ahead())b.at(x,-.074,z,yaw,()=>compact(b,0,0,0,c,'28-07'))
  },.414)
  if(key==='nichidai')for(const z of [33.765,41.553]){
    b.section('Surugadai · street exhibition '+z,()=>{
      if(!ahead())b.at(39.841,0,z,-half,()=>streetExhibition(b,z<37))
    },.486)
  }
}

// The antiquarians beyond the east rail change one plate every week.
// Both cases are clamped to the rail, inside its existing footprint.
function streetExhibition(b:Kit,map:boolean){
  const pine=paint('704633','wood',.297),parchment='efd098',pen='593734'
  for(const x of [-.563,.563]){
    b.box(x,.868,0,.074,1.694,.061,iron)
    b.box(x,.884,.023,.152,.061,.086,alloy)
  }
  b.box(0,1.337,.026,1.446,.926,.07,pine)
  b.face(0,1.341,.066,1.343,.831,parchment)
  b.box(0,1.809,.029,1.507,.067,.178,metal('2d5555'))
  b.box(0,1.769,.091,1.301,.012,.038,lit('ffdd96',-.814))
  if(map){
    const r=rng(729)
    for(let i=-3;i<=3;i++)for(let j=-1;j<=1;j++){
      const x=i*.177,y=1.247+j*.189
      b.face(x,y,.071,.13+r()*.032,.05+r()*.109,(j+i)%2?'cd8e68':'deb36b')
    }
    b.line([[-.66,1.177,.077],[-.441,1.269,.077],[-.108,1.266,.077],[.203,1.156,.077],[.663,1.115,.077]],.037,metal('5c98a1'),7)
    for(const x of [-.371,.087,.511])b.box(x,1.19-x*.134,.118,.063,.201,.013,pine)
    b.label(0,1.636,.083,1.294,.155,'神田川  ・  御茶ノ水橋',pen,parchment,.108,0,0,'serif',23)
    b.label(.376,1.363,.083,.368,.093,'御茶ノ水駅',pen,'f7e2b9',.104,0,0,'serif',23)
  }else{
    for(const s of [-1,1]){
      b.box(s*.291,1.343,.087,.589,.686,.024,'994c38')
      b.box(s*.282,1.353,.108,.559,.639,.022,'fff0cd')
    }
    b.label(0,1.527,.128,.888,.143,'朝一番の電車が',pen,'',.076,0,0,'serif')
    b.label(0,1.378,.128,.881,.143,'鉄橋をゆらす',pen,'',.076,0,0,'serif')
    b.box(.331,1.141,.139,.403,.164,.019,'dfb180',0,[0,0,-.181])
    b.label(.338,1.156,.153,.282,.086,'神　田',pen,'',.082,0,-.181,'serif')
    for(let i=0;i<4;i++){
      const x=-.429+i*.084,y=1.106+Math.sin(i)*.061
      b.disc(x,y,.137,.026,.008,pen,7)
      b.box(x+.019,y+.049,.139,.011,.102,.009,pen)
    }
  }
}
