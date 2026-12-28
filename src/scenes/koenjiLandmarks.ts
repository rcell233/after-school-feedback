import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import type {V2} from '../engine/math'
import {half,PI,damp,smoothstep} from '../engine/math'
import {metal,lit,paint,repeat} from '../engine/art'
import {cutaway} from '../engine/effects'
import {outdoor,sunShaft,lampPool} from './outside'
import {entrancePosts,studyHall} from '../city/koenjiSites'
import {middle} from '../city/blueprint'
import {passer} from './extras'
import {animal} from './animals'

const bronze=metal('46605a',.373),clay=metal('6c7077'),plinth=paint('a79b92','sandstone')
const walnut=paint('674337','wood'),cedar=paint('ac7250','wood'),rice='f8e3bb'
const fit={followX:.921,followZ:.937,xMin:-153,xMax:153,zMin:-173,zMax:209,fov:25.575}
function local(w:World,p:V2):V2{return w.frame.local(...p)}

export function lookstreet(w:World){
  const b=w.kit
  w.entry={x:.057,z:3.347,dir:4}
  w.camera([-.022,1.869,2.159],13.977,22.482,-9.384,fit)
  outdoor(w,{span:53.132,center:[.2,2.013,6.928],focus:2.308,blur:1.352,falloff:1.158,fog:[26.377,49.211],horizon:.737})
  const [a,c]=entrancePosts.map(p=>local(w,p))
  const x=(a[0]+c[0])/2,z=(a[1]+c[1])/2,W=c[0]-a[0],H=w.height(x,z)
  for(const [u,v]of [a,c])b.at(u,w.height(u,v),v,0,()=>{
    b.box(0,2.673,0,.26,5.452,.251,walnut)
    b.box(0,.211,0,.324,.428,.326,plinth,.028)
    for(let i=0;i<4;i++)b.box(0,.483+i*1.206,0,.307,.092,.305,bronze)
    b.box(0,2.03,.15,.156,.879,.067,bronze)
    b.label(0,2.046,.191,.125,.712,'LOOK',rice,'',.379,0,half,'Arial',32)
  })
  const q=b
  b.section('Look · shopping gate',()=>q.at(x,H,z,0,()=>{
    for(const y of [4.29,5.384]){
      q.box(0,y,0,W+.768,.127,.484,cedar)
      q.box(0,y+.084,0,W+.856,.051,.507,bronze)
    }
    for(let i=0;i<24;i++)q.box((i-11.5)*W/24,4.819,0,W/24-.019,.973,.297,i%2?'895139':'9a6249')
    for(const side of [-1,1]){
      q.at(0,4.806,0,side<0?PI:0,()=>{
        q.label(-.4,.028,.168,W*.761,.692,'高円寺ルック',rice,'',.727,0,0,'serif',47)
        q.label(2.017,.021,.171,.48,.699,'商店街',rice,'',.418,0,0,'serif')
        for(let j=-2;j<=2;j++){
          q.rod([1.019*j,.614,.071],[1.019*j,.724,.627],.032,bronze,6)
          q.cyl(1.019*j,.617,.627,.149,.141,bronze,8,.077)
          q.cyl(1.019*j,.546,.627,.119,.026,lit('ffda90',1.023),8)
        }
      })
      q.rod([side*W*.48,3.467,0],[side*W*.356,4.279,0],.067,walnut,6)
    }
  }),.717)
  lampPool(w,[x,H+4.167,z],[x,H+.087,z+.642],'ffd7a0',5.228,3.91,.117)
  for(const [i,v]of [-2.421,5.412,12.761,20.158].entries()){
    const h=5.221-.061*i,t=-.112-.037*i
    b.section('Look · paper lantern row '+i,()=>{
      b.wire([[t-4.175,h,v],[t,h-.436,v+.123],[t+4.175,h,v]],.021,'41343c',9,3)
      for(let j=-2;j<=2;j++){
        const y=h-.427+.329*Math.pow(j*.42,2),u=t+j*1.334
        b.cyl(u,y-.151,v+.084,.015,.345,'41343c',5)
        b.oval(u,y-.439,v+.084,.386,.551,.388,lit((j+i)%3?'ffe4ad':'e66356',.491),9)
        for(const side of [-1,1])b.cyl(u,y-.435+.264*side,v+.084,.144,.067,bronze,8)
      }
    },0.556)
  }
  const [sx,sz]=local(w,[-30.991,-44.15])
  w.inspect('唱片店试听架',sx,sz,['封套里夹着一张手写曲目表。','B 面的最后一首结束后，还有三秒钟没剪掉的笑声。'],'唱针落下',1.66)
  w.inspect('商店街的木牌',a[0],a[1],['北边是布店和旧唱片。回地铁站的话，就从这块木牌下走过去。'],'街口',1.546)
  passer(w,13,[[.06,25.761],[-.781,9.423],[-.161,-4.816,4.37],[.624,10.219],[.266,25.311]],1.201,.992)
  passer(w,12,[[-1.621,-9.022],[-1.037,8.132],[-1.111,13.73,4.13],[-1.31,7.524]],1.137,.967)
  w.frames.push(dt=>{
    if(w.endPhoto)return
    const k=1-smoothstep(Math.abs(w.player.z-z),.144,8.287)
    w.view.pitch=damp(w.view.pitch,22.482-3.276*k,7.177,dt)
    w.view.yaw=damp(w.view.yaw,-9.384-7.044*k,7.177,dt)
  })
}

function roof(b:Kit,x:number,y:number,z:number,width:number,depth:number,rise:number){
  const angle=Math.atan2(rise,depth*.5),length=Math.hypot(depth*.5,rise)
  b.at(x,y,z,0,()=>{
    b.box(0,-.119,0,width-.148,.177,depth-.092,walnut)
    const n=Math.ceil(width/.254)
    for(const side of [-1,1]){
      b.at(0,rise*.5,side*depth*.25,[side*angle,0,0],()=>{
        b.box(0,0,0,width,.151,length+.059,repeat('616b7c','siding',width*.516,1.18))
        for(let i=0;i<=n;i++)b.box(width*(i/n-.5),.089,0,.051,.064,length+.084,clay)
        b.box(0,.018,side*length*.497,width+.11,.183,.163,metal('758996'))
        for(let j=-2;j<=2;j++)b.box(j*width*.19,-.156,0,.123,.156,length-.06,cedar)
      })
    }
    for(const s of [-1,1])b.at(s*(width*.5-.174),0,0,s*half,()=>{
      b.shape(0,-.016,0,[[-depth*.498,0],[depth*.498,0],[0,rise]],.184,walnut)
      b.box(0,rise*.128,.118,depth*.789,.096,.095,cedar)
      b.box(0,rise*.429,.119,.121,rise*.713,.096,cedar)
    })
    b.box(0,rise+.131,0,width+.353,.227,.29,clay)
    b.box(0,rise+.283,0,width+.428,.087,.152,bronze)
  })
}
function mainHall(b:Kit,w:number,d:number){
  b.base(0,-.311,0,w,.688,d,repeat('958984','sandstone',4,2))
  b.box(0,.392,0,w+.096,.137,d+.127,'b6a995')
  b.base(0,.438,0,w-.133,3.294,d-.237,repeat('825744','wood',6.924,4.124))
  for(let side=0;side<4;side++){
    const W=side%2?d:w,D=side%2?w:d
    b.at(0,0,0,side*half,()=>b.at(0,0,D*.5-.071,0,()=>{
      for(let j=0;j<4;j++)b.at((j-1.5)*W/4,0,0,0,()=>{
        const open=side===0&&(j===1||j===2)
        b.box(0,1.656,.032,W*.216,open?2.447:1.645,.092,open?'ceb07d':'d1c4ac')
        for(let k=-3;k<=3;k++)b.box(k*W*.029,1.664,.098,.052,open?2.34:1.558,.072,walnut)
        for(const h of [1.142,2.162])b.box(0,h,.126,W*.228,.075,.089,cedar)
        b.box(0,2.918,.047,W*.235,.269,.159,walnut)
      })
      for(let j=0;j<=4;j++)b.box((j-2)*W/4,2.066,.107,.184,3.347,.242,cedar)
      b.box(0,.616,.184,W+.22,.111,.324,walnut)
      b.box(0,3.287,.171,W+.338,.179,.289,cedar)
    }))
  }
  for(let j=0;j<3;j++)b.box(0,.093+j*.126,d*.5+.986-j*.313,w+.569-j*.381,.175,.341,plinth)
  roof(b,0,3.829,0,w+1.021,d+1.054,1.612)
  b.box(0,3.284,d*.5+.451,1.932,.735,.113,walnut)
  b.label(0,3.275,d*.5+.517,1.749,.567,'梅　林　堂','ecca83','',.168,0,0,'serif')
}
export function umehill(w:World){
  const b=w.kit,[x,z]=local(w,middle(studyHall)),[u,v]=local(w,[-6.672,38.141])
  w.entry={x:u,z:v,dir:4}
  w.camera([u+.337,2.071,v-1.052],14.484,23.872,-12.617,fit)
  outdoor(w,{span:48.121,center:[u,2.322,v],focus:2.49,blur:1.211,horizon:.694,falloff:1.127,fog:[27.173,49.532]})
  b.section('Umesato: study hall',()=>b.at(x,w.height(x,z),z,0,()=>{
    mainHall(b,studyHall[1]-studyHall[0],studyHall[3]-studyHall[2])
  }),.523)
  const [gx,gz]=local(w,[-6.637,40.079])
  for(let side of [-1,1]){
    const a=gx+side*1.561,h=w.height(a,gz)
    b.section('Umesato: gate pillar '+side,()=>{
      b.box(a,h+.132,gz,.518,.438,.492,plinth,.03)
      b.box(a,h+1.082,gz,.292,1.774,.296,walnut)
      b.box(a,h+1.984,gz,.317,.037,.321,cedar)
      b.box(a,h+1.456,gz+.181,.181,.886,.147,'96724e')
      b.label(a,h+1.458,gz+.262,.152,.744,side>0?'梅  林':'静  寂','ffe5b1','',.223,0,half,'serif')
    },.584)
  }
  const cap=w.moving(q=>q.section('Umesato: gate roof',()=>{
    // The brackets go with the roof they carry. Left on their own they are
    // two posts holding up their arms.
    for(const side of [-1,1]){
      const a=gx+side*1.561,h=w.height(a,gz)
      q.box(a,h+2.463,gz,.292,.988,.296,walnut)
      q.box(a,h+2.224,gz,.446,.211,.444,cedar)
      q.rod([a,h+1.991,gz],[a-side*.683,h+2.573,gz],.069,cedar,7)
    }
    q.box(gx,2.584,gz,4.171,.277,.389,walnut)
    roof(q,gx,2.926,gz,4.926,1.946,.584)
  },.461))
  cutaway(w,cap,()=>1-smoothstep(gz-w.player.z,1.1,2.773)*(1-smoothstep(gz-w.player.z,7.816,10.111)))
  const [bx,bz]=local(w,[-8.486,35.024])
  b.section('Umesato: bell tower',()=>b.at(bx,w.height(bx,bz),bz,0,()=>{
    b.box(0,.159,0,2.147,.395,1.934,plinth,.03)
    for(const s of [-1,1])for(const v of [-1,1])b.box(.873*s,1.412,.794*v,.174,2.437,.179,walnut)
    b.cyl(0,1.863,0,.492,1.067,bronze,14,.337)
    for(let i=0;i<5;i++)b.cyl(0,1.324+i*.191,0,.529-i*.031,.048,bronze,14)
    b.oval(0,2.389,0,.691,.536,.691,bronze,13)
    b.rod([-.637,1.47,0],[-.811,1.47,0],.094,cedar,7)
    roof(b,0,2.729,0,2.721,2.467,.619)
  }),.512)
  w.inspect('寺院的钟楼',bx,bz,['大钟没有动。隔壁传来的叮当声越来越近。','原来是铃铛系在猫的项圈上。'],'梅里小路',1.928)
  w.inspect('门边的石阶',x,w.frame.local(0,32.917)[1],['石沿磨出两处浅浅的凹面。','走过山门，左转是大路。沿西边的围墙能回到学校。'],'山门下',1.296)
  animal(w,1,[[u,v-.111],[u+.592,v-2.019],[u+2.013,v-2.141],[u+2.378,v-.216],[u,v+.488]],'钟楼下的猫',.908)
  sunShaft(w,[x+3.716,7.776,z+6.52],[u-.012,.138,v-.411],1.832,.197)
  const [px,pz]=local(w,[4.915,23.312])
  passer(w,12,[[px-.41,pz],[px-.362,pz+7.366],[px-.31,pz+17.471],[px+4.854,pz+19.668,1.61],[px+.147,pz+20.713],[px-.507,pz+4.518]],1.138,.991)
}
