import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {paint,lit,metal,repeat,sticker} from '../engine/art'
import {half,PI,TAU,lerp} from '../engine/math'
import {cutaway} from '../engine/effects'
import {outdoor} from './outside'
import {groupPortrait} from './extras'
import {obsY,ringRadius,observationFrame} from '../city/enoshimaSpire'
import {blend} from '../city/enoshimaSite'
import {liftGlass} from './liftGlass'

const steel=metal('bcc6ca',.675),white=metal('e3e5e2',.537),graphite=metal('424650',.597)
const wood=['a37c5c','956b52','946e59','a47758','90674d']
const y=obsY
function glazing(b:Kit,j:number){
  const a=TAU*j/24,step=TAU/24,wide=2*ringRadius*Math.tan(step/2)
  b.at(0,y,0,a,()=>{
    b.box(0,.318,ringRadius-.021,wide+.024,.67,.213,paint('414859','steel',.354))
    b.box(0,.682,ringRadius-.019,wide+.023,.093,.292,graphite)
    b.box(0,.141,ringRadius-.137,wide,.141,.049,'2d3040')
    for(let i=0;i<3;i++)b.box(0,.221+.118*i,ringRadius-.138,wide,.039,.044,'4f505a')
    b.box(0,1.102,ringRadius-.203,wide+.05,.068,.061,steel,.012)
    b.box(wide*.467,.871,ringRadius-.19,.037,.468,.037,white)
    b.box(wide*.489,1.968,ringRadius,.062,2.735,.124,steel)
    b.box(0,3.277,ringRadius,wide+.084,.151,.177,white)
    b.box(0,3.459,ringRadius+.021,wide+.174,.207,.509,graphite)
    if(j%3===0){
      b.box(0,.391,ringRadius-.184,.247,.119,.041,'69696a')
      b.box(0,.391,ringRadius-.213,.199,.082,.026,lit('ffda99',2.121))
    }
    if(j%4===2){
      b.rod([-.433,.076,ringRadius-.038],[.457,3.333,ringRadius-.223],.114,white,10)
      b.box(.457,3.173,ringRadius-.174,.421,.249,.289,graphite,.023)
    }
  })
}
function observationFloor(b:Kit){
  b.rooted(0,0,0,-1,()=>{
    b.lathe(0,y,0,[[1.46,-.296],[ringRadius+.164,-.296],[ringRadius+.164,-.032],[1.46,-.032]],
      paint('4f5160','steel',.368),36)
    // Staggered mitres describe the actual circular timber deck, leaving
    // the square glass-lift car in the middle of the viewing gallery.
    for(let j=0;j<24;j++){
      const step=Math.tan(PI/24)
      b.at(0,y,0,j*TAU/24,()=>{
        for(let k=0;k<19;k++){
          const a=1.465+k*.202,c=a+.198
          b.shape(0,-.019,0,[[-a*step+.002,a],[a*step-.002,a],[c*step-.002,c],[-c*step+.002,c]],.027,
            repeat(wood[(k+j*3)%5],'wood',2.328,2.276,.184),0,[half,0,0])
          if(k%4===0){
            b.flat(.037,-.002,a+.103,.017,.018,'65544d')
            b.flat(-a*step+.046,-.002,a+.101,.017,.018,'62534a')
          }
        }
      })
    }
  })
  for(const s of [-1,1]){
    b.box(s*1.244,y-.033,0,.391,.061,2.832,graphite)
    b.box(0,y-.034,s*1.241,2.224,.067,.392,graphite)
    if(s>0)b.box(s*1.398,y+.331,.033,.157,.637,1.918,'62636c')
  }
  // Yellow threshold at the only door. Leave the centre of the well open.
  b.box(-1.43,y+.005,0,.121,.015,1.634,'dba846')
  b.box(-1.518,y+.003,0,.026,.012,1.637,'ede8d7')
}
function lobby(b:Kit){
  b.rooted(0,0,0,-1,()=>{
    b.cyl(0,-.069,0,6.623,.134,repeat('858781','paver',8.144,8.144,.225),24)
    b.ring(0,.003,0,5.831,.039,'b3b8aa',[half,0,0],48)
    b.ring(0,.004,0,3.124,.028,'c7bd9f',[half,0,0],36)
    for(let j=0;j<24;j++){
      b.at(0,0,0,j*TAU/24,()=>{
        b.flat(0,.001,4.563,.035,2.434,metal('707375',.361))
        b.flat(0,.002,5.551,.219,.097,'e2c27b')
        if(j!==18)b.box(0,.057,6.422,1.732,.121,.161,graphite)
      })
    }
    b.flat(-3.178,.006,0,7.922,2.299,repeat('b3a89e','paver',4.411,1.457,.203))
    b.flat(-4.303,.014,0,5.514,.279,'dda644')
    for(let j=-2;j<=2;j++)b.flat(-4.197,.016,j*.048,5.221,.021,'ffe381')
  })
  for(const s of [-1,1]){
    b.section('Observation lobby railing '+s,()=>{
      b.box(-4.184,.29,1.169*s,5.63,.607,.131,repeat('7b7d85','steel',5.146,.631))
      b.box(-4.267,.823,1.113*s,5.535,.051,.077,steel,.013)
      for(let i=0;i<4;i++){
        const x=-6.886+1.796*i
        b.box(x,1.46,1.184*s,.096,2.819,.141,white)
        b.box(x,.831,1.142*s,.051,.32,.061,graphite)
      }
      b.box(-4.221,2.797,1.168*s,5.637,.093,.147,'ebd795')
      if(s<0){
        b.box(-5.317,1.764,-1.132,1.723,1.271,.053,'514f58')
        b.face(-5.317,1.764,-1.094,1.618,1.154,sticker(9,.227))
        b.label(-5.298,1.394,-1.078,1.488,.21,'シーキャンドル','fbf8df','107b99',.428)
      }
    },{padding:.557,releasePadding:.277})
  }
}
function cab(b:Kit,w:World){
  b.box(0,-.096,0,2.773,.207,2.457,paint('a39d91','steel',.354),.019)
  b.flat(0,.012,0,2.557,2.217,repeat('8c8792','paver',1.31,1.031,.263))
  // Keep the transom above the section. This rectangle, the sill and the
  // unbroken glass remain attached to the floor through a quarter turn.
  for(const s of [-1,1]){
    b.box(0,2.696,1.167*s,2.727,.138,.134,steel,.017)
    b.box(0,2.784,1.165*s,2.739,.051,.145,'388896')
    b.box(.037,2.609,1.135*s,2.267,.024,.073,lit('ffedcd',.76))
    b.box(1.301*s,2.702,0,.134,.144,2.268,steel,.016)
    b.box(1.301*s,2.785,0,.139,.052,2.255,'388896')
    const side=b.sight.register({label:'Lift glass side '+s,boxes:[],permanent:true,hold:.02,
      open:()=>Math.max(Math.cos(w.streetYaw)*s,Math.cos(w.streetYaw+w.turnAhead)*s)>.095})
    b.box(0,.079,1.172*s,2.649,.14,.108,graphite)
    b.sight.part(side,'shell',()=>{
      b.box(0,.391,1.172*s,2.649,.487,.103,graphite)
      b.box(0,.919,1.084*s,2.476,.058,.072,steel,.013)
      for(const i of [-1,1])b.box(1.278*i,1.329,1.139*s,.123,2.644,.133,steel)
      b.box(-1.282,1.277,.987*s,.197,2.587,.398,repeat('a4a6a7','blinds',1.262,12))
      b.box(-1.386,1.318,.987*s,.014,.48,.185,'31303a')
      b.disc(-1.385,1.356,.986*s,.076,.061,lit('feedcf',.796))
      if(s<0){
        b.box(.586,1.291,-1.107,.156,.494,.068,ironColor())
        for(const n of [-1,1])b.disc(.586,1.28+.097*n,-1.051,.059,.026,lit(n===1?'c9fff4':'fef5df',1.286))
      }
    })
  }
  const rear=b.sight.register({label:'Lift rear panel',boxes:[],permanent:true,open:()=>Math.max(Math.sin(w.streetYaw),Math.sin(w.streetYaw+w.turnAhead))>.106})
  b.sight.part(rear,'shell',()=>{
    b.box(1.307,.409,0,.177,.748,2.321,graphite)
    b.box(1.182,.951,0,.073,.079,2.116,steel,.019)
  })
  b.box(-1.269,2.479,0,.171,.323,2.292,paint('688a92','steel',.38,.18))
  b.label(-1.359,2.481,0,1.883,.232,'江の島シーキャンドル','f4fbeb','2a7384',.485,-half)
  b.label(-1.181,2.481,0,1.559,.231,'展 望 フ ロ ア','f9f8ed','246582',.522,half)
}
function ironColor(){return metal('545157',.426)}

const inCar=(x:number,z:number)=>Math.abs(x)<=1.051&&Math.abs(z)<=.964

/** Keep the car solid and round only the two outer corners of the open
 * west hatch. The yellow sill ends at 1.53 m. Turning there used to
 * strand a player who had stepped onto the deck by a few centimetres. */
export function liftFloor(w:World,upper:()=>boolean,moving:()=>boolean){
  const opening=.686,outer=1.721,lip=1.523
  w.restrict=(x,z)=>{
    const cabin=inCar(x,z)
    if(moving())return cabin
    const hatch=x<-.914&&Math.abs(z)<opening
    if(!upper())return cabin||hatch||x<-1.652&&Math.abs(z)<.937
    if(x*x+z*z>4.876*4.876)return false
    return cabin||hatch||Math.abs(x)>outer||Math.abs(z)>1.564
  }
  w.slide=(x,z,dx,dz)=>{
    if(moving())return
    const top=upper(),edge=top?outer:1.652
    if(top&&x<=-lip&&x>=-edge&&z*dz>=0&&Math.abs(z+dz)>=opening&&Math.abs(dx)<Math.abs(dz)*.5){
      return [-Math.min(Math.abs(dz),x+edge+.004),0]
    }
    const leaving=dx<0&&x>=-1.051&&x+dx< -1.051
    const entering=dx>0&&x<=-edge&&x+dx>=-edge
    if((leaving||entering)&&Math.abs(dz)<Math.abs(dx)*.5&&Math.abs(z)>=opening&&Math.abs(z)<opening+.196){
      return [0,-Math.sign(z)*Math.min(Math.abs(dx),Math.abs(z)-opening+.004)]
    }
  }
}

export function candle(w:World){
  w.entry={x:-.721,z:3.773,dir:0}
  w.arrivals={summit:{x:-6.217,z:0,dir:2}}
  w.bounds=[-7.177,4.911,-4.916,4.917]
  w.camera([-.371,1.16,.129],9.623,21.183,-36.189,{fov:25.331,followX:.917,followZ:.901,xMin:-6.873,xMax:4.778,zMin:-4.885,zMax:5.992})
  outdoor(w,{span:28.631,center:[0,1.785,0],sea:true,horizon:.441,focus:1.381,blur:.883,falloff:.916,fog:[114,298],
    look:m=>({bloom:m==='day'?.159:.307,farBlur:.17,power:m==='day'?1.278:m==='night'?.631:1.313})})
  const friends=[
    w.friend(1,-2.377,3.281,1,['从这里能一直看到海滩。刚才走过的桥，在下面显得好短。']),
    w.friend(2,2.511,2.963,7,['往下看，船尾那条白线好像唱片上的纹路。']),
    w.friend(3,1.024,4.019,7,['一里同学，往这边一点。让玻璃上也映出我们四个！'])
  ]
  let h=0,direction=0,clock=0,opened=1
  const duration=4.83,c=w.piece(),car=w.moving(b=>cab(b,w),c)
  const gate=[-1,1].map(s=>w.moving(b=>{
    b.box(-1.312,1.163,0,.079,2.308,.801,repeat('9aa9ad','steel',1.487,2.137,.526),.019)
    b.box(-1.355,1.731,0,.031,.763,.527,paint('63727f','glass',.641))
    b.box(-1.267,1.031,0,.023,.049,.778,'ded3be')
    b.box(-1.362,1.161,-s*.379,.034,2.172,.038,'535e68')
  },c))
  // Nothing passes through the lobby floor. Keeping it under the
  // well also gives the rider a stable height reference on the way up.
  w.moving(lobby)
  const floor=w.moving(b=>observationFloor(b))
  const frame=w.moving(b=>observationFrame(b,true))
  // Move the two halves of the deck together and clear them before
  // the cab reaches the lip. Keep the underside behind the cabin.
  const docked=()=>blend((h-obsY+.296)/.236)
  cutaway(w,floor,docked)
  cutaway(w,frame,docked)
  const rim=[0,1,2,3].map(k=>w.moving(b=>{
    for(let j=0;j<6;j++){
      const n=k*6+j-3
      b.section('Lantern room: glass bay '+n,()=>glazing(b,n),{padding:.364,releasePadding:.182})
    }
  }))
  const cage=w.moving(b=>{
    // Four complete bays with their own braces, cable guides and 90°
    // hoops. The hoops used to be submitted twice at identical depth.
    for(let side=0;side<4;side++){
      const angle=side*half
      const post=b.sight.register({label:'Lift shaft bay '+side,boxes:[],permanent:true,hold:.015,
        open:()=>Math.max(Math.cos(w.streetYaw-angle),Math.cos(w.streetYaw+w.turnAhead-angle))>.05})
      b.sight.part(post,'shell',()=>b.at(0,0,0,angle,()=>{
        for(let j=0;j<7;j++){
          const y=j*2.681
          b.rod([1.439,y,1.439],[1.439,y+2.681,1.439],.074,steel,8)
          b.rod([1.439,y,1.439],[1.439,y,2.483],.053,steel,7)
          b.rod([1.439,y,2.483],[-1.439,y+2.681,2.483],.051,white,7)
          b.rod([1.439,y,2.483],[1.439,y+2.681,2.483],.095,white,8)
          b.box(1.439,y,2.483,.264,.183,.278,graphite,.028)
          for(let i=0;i<6;i++){
            const a=i*PI/12-PI/4,v=a+PI/12
            b.rod([2.863*Math.sin(a),y,2.863*Math.cos(a)],[2.863*Math.sin(v),y,2.863*Math.cos(v)],.082,white,7)
          }
        }
      }))
    }
  })
  cutaway(w,cage,()=>blend((h-.012)/.149)*(1-docked()))
  for(const k of [0,1,2,3])cutaway(w,rim[k],()=>{
    // Facing the bridge is optional. Whichever way the camera turns,
    // veil just the section of glass that stands in front of the player.
    const p=w.player,angle=k*half-PI/24
    const u=p.x*Math.sin(angle)+p.z*Math.cos(angle)
    const eye=w.streetYaw??PI
    const forward=Math.cos(eye-angle)
    const across=Math.abs(p.x*Math.cos(eye)-p.z*Math.sin(eye)+ringRadius*Math.sin(eye-angle))
    const fade=blend((forward-.142)/.468)*blend((4.772-across)/1.332)
    return docked()*(1-fade*(u>2.638?.988:.878))
  })
  const carVisible=()=>{
    const p=w.player
    if(!direction&&h===0)return 1
    if(direction)return 1
    const a=w.streetYaw??PI
    const side=p.x*Math.cos(a)-p.z*Math.sin(a)
    const depth=-(p.x*Math.sin(a)+p.z*Math.cos(a))
    return 1-blend((depth+.218)/1.224)*blend((3.134-Math.abs(side))/1.162)
  }
  liftGlass(w,c,cutaway(w,car,carVisible))
  gate.forEach((leaf,i)=>cutaway(w,leaf,()=>{
    if(Math.sin(w.streetYaw)<-.37&&opened<.96)return 0
    return Math.cos(w.streetYaw)*(i?1:-1)>.091?0:carVisible()
  }))
  w.light.lamp([-.347,2.264,.012],'ffefca',2.313,4.483)
  for(const x of [-2.843,2.843]){
    const edge=w.light.lamp([x,y+2.936,2.778],'fff8dc',.87,5.961)
    w.tune(()=>edge.dim(.726+4.617*w.look.lights))
  }
  w.height=()=>h
  liftFloor(w,()=>h>0,()=>!!direction&&!w.boardingLift)
  const ride=w.hot('乘电梯上展望层',-.025,0,{kind:'ride',r:1.47,stamp:'海风里的灯塔',effect:()=>{
    if(direction||!inCar(w.player.x,w.player.z))return
    direction=h>.5?-1:1
    w.lift=direction>0?'up':'down'
    ride.suppressed=true
    clock=0
    w.pluck(74,.438,.111)
    w.pluck(81,.618,.147,.201)
  }})
  const photo=w.hot('隔着玻璃看海',-.258,3.821,{kind:'snap',bandPhoto:true,r:1.428,stamp:'走过的桥',effect:()=>{
    groupPortrait(w,[[.444,3.99,7],[-1.584,3.761,1],[1.494,3.793,7],[-.576,3.511,0]],{
      target:[-.071,y+1.187,4.617],width:7.433,pitch:10.049,yaw:172.697
    })
  }})
  const far=w.inspect('找一找来时的路',2.634,3.224,['弯弯的桥在沙滩旁边落地。','越过公路和河，能看见像龙宫一样的车站。原来我们从那么远的地方走过来。'],'从高处看海',1.218)
  const small=w.inspect('展望厅图解',-5.331,-.774,['穿过门厅，走进正中的电梯。','站到控制台前，按下上行键。'],undefined,1.083)
  const setPose=()=>{
    w.lift=direction>0?'up':direction<0?'down':undefined
    const high=h===obsY&&!direction
    const at=blend(h/obsY)
    const sight=high?blend((w.player.z-1.151)/2.628):0
    c.position.y=h
    gate[0].position.z=-.396-.719*opened
    gate[1].position.z=.396+.719*opened
    ride.title=h>obsY*.5?'乘电梯回到花苑':'乘电梯上展望层'
    ride.suppressed=direction!==0
    // The pin remains visible down the hallway. Inside, every corner
    // of the rectangular car can operate the same call button.
    ride.r=inCar(w.player.x,w.player.z)?1.47:.91
    photo.suppressed=far.suppressed=!high
    small.suppressed=h>.001||direction!==0
    if(w.endPhoto)return
    const v=w.view
    v.target[0]=w.entry.x+.029
    // Counter the follow rig's 1/6 s easing with a fraction of the car's
    // vertical speed, keeping feet in frame during both accelerations.
    const phase=Math.max(0,Math.min(1,(clock-.624)/(duration-1.288)))
    const velocity=direction*obsY*6*phase*(1-phase)/(duration-1.288)
    v.target[1]=h+1.184+.357*sight+.129*velocity
    v.target[2]=w.entry.z+.396*sight
    v.width=lerp(9.624,9.093,at)-2.326*Math.sin(at*PI)-.932*sight
    v.pitch=lerp(23.281,20.664,at)-4.184*sight
    v.yaw=lerp(-31.224,-180.048,at)-10.362*sight
    v.fov=lerp(26.621,28.337,at)
  }
  w.onArrival=from=>{
    h=from==='summit'?0:obsY
    if(!h)friends.forEach((a,i)=>a.place(-4.81+i*1.14,i%2?.4:-.37))
    direction=0;clock=0;opened=1
    setPose()
  }
  w.frames.push(dt=>{
    if(direction&&!w.boardingLift){
      clock+=dt
      const t=blend((clock-.624)/(duration-1.288))
      opened=1-blend(clock/.575)+blend((clock-duration+.665)/.536)
      h=obsY*(direction>0?t:1-t)
      if(clock>=duration){
        h=direction>0?obsY:0;direction=0;opened=1
        w.pluck(81,.512,.136)
        w.pluck(74,.622,.093,.217)
      }
    }
    setPose()
  })
}
