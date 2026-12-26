import {entryStairs,porchWall,landingBack,landingPost,landingTurn,stairSill} from '../world/layout'
import {doorTrack} from './doorTrack'
import {tatamiDoor} from './tatamiDoor'
import {wallSide} from '../engine/roomSection'
import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {paint,repeat,metal,lit,sticker} from '../engine/art'
import {clamp,damp,smoothstep,half,PI,type V2,type V3} from '../engine/math'
import {glow,dust,beam} from '../engine/effects'
import {pot,bouquet,wreath} from './green'
import type {Brick} from '../engine/sight'
import {books,clock} from './dressing'
import {windowDrapes} from './textiles'
import {drawer,sash} from './homeProps'
import {walkBoard} from './familyDetails'

const maple=paint('ac7a58','wood',.24),trim=paint('644337','wood',.17),dark=paint('48313b','wood',.17)
const milk=paint('f8ebd8','stucco'),aluminium=metal('b5aea1',.29)
const porcelain='fff6e4'

export function slippers(b:Kit,x:number,y:number,z:number,c:string,angle:number,scale=1){
  for(const i of [-1,1])b.at(x+i*.104,y,z+(i+1)*.014,angle-i*.071,()=>{
    b.oval(0,.019,0,.171,.047,.389,'d9c6b4',12)
    b.oval(0,.032,.011,.156,.041,.347,paint(c,'cloth'),11)
    b.oval(0,.076,-.064,.177,.106,.214,paint(c,'cloth'),12)
    b.oval(0,.058,.032,.135,.072,.036,'563e40',10)
    b.wire([[-.083,.051,.025],[-.052,.102,.025],[0,.12,.021],[.063,.103,.025],[.081,.053,.025]],.009,'eedfcb',10,5)
    b.ao(0,.003,0,.361,.633,.62)
  },scale)
}
function card(b:Kit,x:number,y:number,z:number,width:number,h:number,i:number){
  b.box(x,y,z,width,h,.091,trim,.012)
  b.box(x,y,z+.047,width-.054,h-.046,.014,'ffecca')
  b.face(x,y,z+.056,width-.113,h-.12,sticker(i,.083))
  b.box(x,y+h*.49,z+.05,width,.018,.041,maple)
}
function entryProps(w:World){
  const b=w.kit
  // A low two-drawer getabako. Keep the vase by the door and the tray
  // under the eye line of someone stepping off the staircase.
  const cabinet=b.section('Hall: shoe chest and flowers',()=>b.at(4.168,.016,-3.051,-half,()=>{
    drawer(b,0,0,0,.966,.742,.482,2,'795247')
    b.box(0,.765,0,1.008,.051,.514,trim,.015)
    b.flat(-.113,.793,.075,.698,.279,paint('edd3bb','cloth'))
    bouquet(b,.318,.794,-.073,.558,'dccabc')
    card(b,-.039,.936,-.132,.23,.277,1)
    b.oval(.094,.809,.096,.257,.037,.155,porcelain)
    b.ring(.112,.836,.097,.042,.008,aluminium,[half,0,0])
    for(let i=0;i<2;i++)b.box(.077-i*.033,.837,.121-i*.014,.102,.015,.028,metal('bfa977'),0,[0,1.196+i,0])
  }),{permanent:true})
  b.foreground(1.653,.562,-2.839,.742,()=>b.at(1.653,.012,-2.839,0,()=>{
    b.cyl(0,.24,0,.153,.481,paint('5c6571','steel',.42),14,.168)
    b.ring(0,.483,0,.165,.014,metal('c2baba'),[half,0,0])
    for(let i=0;i<3;i++)b.at(i*.083-.092,0,i%2*.079,[.014-.106*i,1.061*i,.224*(1-i)],()=>{
      b.cyl(0,.591,0,.054,.524,paint(['ab7f96','c6c7c3','47405a'][i],'cloth'),9,.081)
      b.cyl(0,.809,0,.012,.361,aluminium)
      b.wire([[0,.932,0],[.009,1.062,0],[.077,1.101,0],[.123,1.055,0],[.118,.976,0]],.019,'746153',12)
    })
  }))
  b.at(2.776,.194,-4.483,.023,()=>{
    b.box(0,0,0,1.407,.012,.699,paint('bb9076','cloth'),.004)
    b.flat(0,.008,0,1.317,.584,repeat('fff0d8','check',1.23,.58,.04))
    for(let i=-7;i<=7;i++)for(let s of [-1,1])b.box(i*.089,.011,s*.359,.054,.007,.05,'f3dec0')
  })
  slippers(b,2.679,.012,-3.378,'b98b7f',-.141,.97)
  slippers(b,3.231,.012,-3.318,'7688a5',.097)
  slippers(b,1.969,.195,-4.051,'edba74',-1.222,.801)
  b.section('Hall: north window and dresser',()=>b.at(3.396,.189,-9.312,0,()=>{
    drawer(b,0,0,0,1.783,.864,.495,3,'94705b')
    pot(b,-.345,.868,.036,.811,'96ab91',2)
    books(b,.274,.869,.036,.626,91,1.074)
    sash(b,0,1.709,-.314,1.789,1.597,.505,trim)
    b.box(0,.998,-.033,1.757,.052,.333,maple)
    b.box(0,1.004,.114,1.74,.057,.16,maple,.009)
    b.box(.054,1.752,.133,.099,.161,.042,trim,.009)
    b.box(0,1.714,.082,.062,1.534,.079,aluminium)
    b.at(0,.922,.121,0,()=>windowDrapes(b,1.911,1.693,true))
  }),{padding:.47,releasePadding:.21,open:()=>Math.cos(w.streetYaw)<-.44})
  return cabinet
}
function glassStars(b:Kit){
  const frame=lit('ffe258',1.62)
  for(const s of [-1,1]){
    const outline:V2[]=Array.from({length:10},(_,i)=>{
      const r=i%2?.097:.177
      return [Math.sin(i*PI*.2)*r,Math.cos(i*PI*.2)*r]
    })
    b.shape(.172*s,0,0,outline,.025,frame,.006)
    b.shape(.172*s,0,.027,outline.map(([x,y])=>[x*.71,y*.71]),.009,'503d66')
    b.box(.163*s,.016,.044,.081,.017,.012,'ffed97',0,[0,0,.235])
    b.wire([[.014*s,-.131,.063],[.086*s,-.157,.061],[.194*s,-.117,.064],[.235*s,-.144,.066]],.028,'4b3139',10,6)
  }
  b.box(0,0,.01,.101,.035,.041,frame)
  for(const s of [-1,1])b.wire([[s*.308,.032,-.018],[s*.318,.058,-.121],[s*.258,-.091,-.293]],.012,'68423c')
}
function surprise(w:World,cabinet:number){
  // When worn the glasses must travel with the actor, even if the chest
  // is behind the camera. The spare on the tray inherits the flowers' cut.
  const stored=w.light.sight.part(cabinet,'shell',()=>w.moving(glassStars))
  stored.scale.setScalar(.63);stored.position.set(4.126,.919,-3.255)
  stored.rotation.set(-.146,-1.22,.014)
  const sign=w.hot('戴上星星眼镜',3.766,-3.154,{kind:'inspect',r:1.08,h:.966,stamp:'一日迎宾部长'})
  const flare=w.light.lamp([4.089,.998,-3.244],'ffcb37',.17,1.027)
  const halo=glow(w,[4.089,.998,-3.244],.951,'ffe23d',.137)
  sign.effect=()=>{
    const now=w.light.common.clock.value
    const a=w.player
    a.favourUntil=a.favourUntil>now?0:now+13
    if(a.favourUntil)for(const [j,n] of [72,78,81,86].entries())w.pluck(n,.36,.118,.061*j)
  }
  w.frames.push((dt,t)=>{
    const a=w.player,worn=a.favourUntil>t
    sign.title=worn?'摘下星星眼镜':'戴上星星眼镜'
    stored.visible=!worn
    if(worn){
      const near=w.active&&(a.dir===0||a.dir===1||a.dir===7)
      halo.position.set(a.x,a.ground+.88,a.z)
      flare.place(a.x,a.ground+1.02,a.z).set(['fff14d','73ff9a','44ceff','ff72d0'][Math.floor(t*3)%4],near?.88:0)
      halo.material.opacity=near?.24:0
    }else{
      const display=w.light.sight.visibility(cabinet)
      flare.place(4.089,.998,-3.244).set('ffcb37',.233*display)
      halo.material.opacity=.137*display*w.visibleMix
      halo.position.copy(stored.position)
    }
  })
}

export function genkan(w:World){
  const b=w.kit
  w.entry={x:2.873,z:-4.369,dir:0}
  // Stop at the inner face of the porch cheeks, plus a shoulder.
  // Only the actual opening can extend onto the tiled sill. Previously a
  // foot could sit *inside* the post and could no longer turn into the door.
  w.bounds=[1.757,4.289,-8.809,-2.672]
  const {x:footX,z:footZ,front,back}=entryStairs
  const north=footZ+back,south=footZ+front
  const wallX=4.224,wallZ=-5.206,wallWidth=.79
  const behind=wallZ-.06-.182,leftPost=wallX-wallWidth/2-.182
  w.restrict=(x,z)=>(z> -4.838||x>2.443)&&(z<behind||x<footX)
  // The plaster return now backs the bottom tread, with a single solid
  // footprint from the corner to the cupboard. No pocket behind a flowerpot.
  w.barriers.push([leftPost,4.72,behind,north],[3.7235,4.6605,south,-2.191])
  w.slide=(x,z,dx,dz)=>{
    // On shoulder contact with either end of the stair trim, slide
    // around the post. Never steer in the open hall or across the wall.
    if(x<leftPost-.055||x>footX||dx<=0||Math.abs(dz)>.45*dx)return
    const edge=clamp(z,north,south),gap=edge-z
    if(!gap||Math.abs(gap)>.283)return
    return [0,Math.sign(gap)*Math.min(dx,Math.abs(gap)+.014)]
  }
  w.block(1.711,-2.836,.367,.362,.116)
  w.height=(_x,z)=>z> -3.789?0:.189
  w.camera([3.045,1.317,-5.139],6.511,21.93,-8.31,{followX:.422,followZ:.769,xMin:2.671,xMax:3.67,zMin:-7.363,zMax:-3.348,fov:29.8})
  w.light.span=12;w.light.center.set(3.152,1.44,-5.72)
  w.tune(m=>{
    const day=m==='day',sun=m==='sunset'
    w.paint({top:day?'8191ab':sun?'8b89a4':'6d7295',bottom:day?'4a4459':'50374b',direction:[2.36,7.17,-6.18],
      sun:sun?'ffbb6d':'ffe8ca',power:m==='night'?.16:day?.483:.377,actor:.817,lights:m==='night'?1:.39,
      fog:'52435b',fogNear:14.57,fogFar:26.36,focus:1.128,blur:1.393,bloom:.262,vignette:.522})
  })
  // The stone doma and the eighteen-centimetre timber step.
  b.box(2.892,-.125,-3.109,2.938,.243,1.619,paint('999493','concrete'))
  b.flat(2.912,0,-3.054,2.932,1.504,repeat('c1b9ae','ceramic',1.336,.689,.11))
  // Butt against the 1.457 m tread in the stair cell. Its back edge
  // crosses this corridor, so the return needs its own piece of flooring.
  // Sample a shared UV frame to keep every seam on the same plank.
  for(const [l,r,n,s]of [[1.439,footX,-4.843,-3.789],[2.136,footX,-9.675,-4.843],[footX,4.645,-9.675,-5.1725]]){
    const x=(l+r)*.5,z=(n+s)*.5,a=r-l,d=s-n
    b.box(x,.021,z,a,.327,d,trim)
    b.flat(x,.189,z,a,d,{...repeat('c48761','floor',a/3.37,d/3.17,.356),rect:[(l-1.439)/3.37,(-3.789-s)/3.17,1,1]})
  }
  b.box(2.681,.159,-3.807,2.518,.094,.082,maple,.014)
  // The indoor returns tuck into the inner face of the jambs. They are
  // already visible through the open door before the roof is sectioned.
  const inner=porchWall.z-porchWall.depth/2,end=inner+.018
  const leftZ=(end-4.9)/2,leftD=4.9+end,rightZ=(end-3.662)/2,rightD=3.662+end
  // Family room is to the left when entering. A real gap on the right opens onto the stairs.
  const alcove=b.sight.register({label:'Shoe alcove: L return',
    boxes:[[1.408,leftZ,.158,leftD,.27,3.42],[1.822,-4.901,.871,.14,.25,3.39],[1.616,-3.79,.264,1.45,.39,2.44]],
    padding:.378,releasePadding:.21,open:()=>Math.sin(w.streetYaw)<-.4||Math.cos(w.streetYaw)>.57})
  b.sight.part(alcove,'shell',()=>{
    b.box(1.408,1.844,leftZ,.158,3.132,leftD,milk)
    b.box(1.822,1.719,-4.901,.871,3.183,.14,milk)
    b.box(1.495,3.17,leftZ,.069,.114,leftD-.04,trim)
    b.box(1.839,3.171,-4.816,.776,.11,.045,trim)
    b.box(1.509,1.715,-4.798,.062,2.857,.067,maple)
    b.box(1.828,.332,-4.814,.672,.103,.046,trim)
    walkBoard(b)
  })
  b.box(1.408,.107,leftZ,.158,.339,leftD,milk)
  b.box(1.501,.208,leftZ,.067,.118,leftD-.04,trim)
  b.box(1.405,.319,leftZ,.185,.052,leftD-.008,maple,.008)
  b.box(1.811,.245,-4.901,.935,.414,.138,milk)
  b.box(1.811,.478,-4.901,.953,.052,.156,maple,.008)
  b.box(2.148,.253,-5.122,.136,.407,.443,milk)
  b.box(2.148,.478,-5.122,.177,.052,.474,maple,.008)
  wallSide(w,'Hall: rear','-z',[3.122,-9.766,3.174,.169,.335,3.45]).part(()=>{
    for(const [x,y,width,h] of [
      [2.028,1.705,.986,3.415],[4.491,1.705,.436,3.415],
      [3.397,.558,1.752,1.12],[3.397,3.045,1.752,.74]
    ])b.box(x,y,-9.766,width,h,.169,milk)
  })
  // Split the return at the door opening. The back wall and everything
  // fixed to it are cut together, independently of the sliding leaf.
  // The leaf slides inside the cavity between x=2.108 (living room)
  // and x=2.226 (corridor), clear of the switch plate and photo backs.
  wallSide(w,'Hall: family photographs','-x',[2.255,-8.4,.12,2.89,.25,3.38],.43,.29).part(()=>{
    b.at(2.298,0,-8.079,half,()=>{
      card(b,.037,2.089,0,.669,.921,6)
      card(b,.676,2.302,0,.381,.475,4)
      card(b,.681,1.769,0,.388,.409,13)
      b.box(-.621,1.487,.013,.251,.388,.047,'ede5cc',.018)
      for(let i=0;i<2;i++)b.box(-.621,1.415+i*.103,.047,.176,.076,.02,'cbc6b7',.01)
    })
    b.box(2.256,1.82,-8.40,.060,3.26,2.90,milk)
    b.box(2.297,.25,-8.366,.032,.12,2.74,trim)
    b.box(2.297,3.28,-8.366,.04,.11,2.74,trim)
    b.box(2.267,1.532,-6.958,.091,2.684,.079,maple,.009)
  })
  // This short return, not the entire west wall, blocks the camera as the
  // player turns left. The sill remains continuous on either side.
  b.section('Hall: sliding door frame',()=>{
    b.box(2.14,1.82,-5.09,.05,3.26,.54,milk)
    b.box(2.18,.25,-5.126,.032,.12,.40,trim)
    b.box(2.18,3.28,-5.126,.04,.11,.40,trim)
    b.box(2.14,3.135,-6.159,.06,.63,1.66,milk)
    b.box(2.18,3.28,-6.159,.04,.11,1.66,trim)
    for(const [z,s] of [[-6.966,1],[-5.352,-1]] as const){
      b.box(2.18,1.522,z,.14,2.68,.11,maple,.012)
      b.box(2.17,1.522,z+s*.055,.09,2.66,.04,trim)
    }
    b.box(2.18,2.87,-6.159,.15,.14,1.84,maple,.012)
    b.box(2.21,2.71,-6.159,.035,.22,1.54,trim)
    b.face(2.23,2.71,-6.159,1.46,.15,lit('ffe6b3',1.15),half)
  },{padding:.382,releasePadding:.169,open:()=>Math.sin(w.streetYaw)<=-.38||Math.cos(w.streetYaw)>.564})
  for(const z of [-6.966,-5.352]){
    b.box(2.139,.534,z,.194,.69,.108,trim,.008)
    b.box(2.139,.871,z,.215,.074,.137,maple,.012)
    b.box(2.139,.72,z,.202,.025,.116,metal('bf9364'))
  }
  b.box(2.138,.198,-6.159,.287,.022,1.64,maple,.006)
  b.box(2.16,.211,-6.159,.024,.006,1.60,dark)
  const panel:Brick=[2.14,-6.159,.124,1.64,.19,2.857]
  const familyLeaf=b.sight.register({label:'Hall: family door leaf',
    boxes:[panel],leaf:true,hold:.066})
  doorTrack(w,'family',2.14,.19,-5.352,0,1.614)
  const livingDoor=w.moving(b=>b.sight.part(familyLeaf,'shell',()=>{
    const cedar=paint('896049','wood',.14),rail=paint('553831','wood',.087)
    b.at(2.14,.189,0,half,()=>{
      b.box(0,1.33,0,1.64,2.66,.064,cedar,.006)
      b.box(-.794,1.327,0,.081,2.65,.158,maple,.009)
      b.box(-.841,1.338,0,.012,2.584,.066,rail)
      b.box(-.852,1.08,0,.02,.355,.098,metal('d7ae77'),.004)
      b.box(-.866,1.08,0,.012,.254,.058,rail)
      b.box(0,2.659,0,1.668,.058,.15,maple,.006)
      for(const side of [-1,1])b.at(0,0,0,side<0?PI:0,()=>{
        for(const i of [-1,1])b.box(.78*i,1.33,.032,.07,2.66,.034,rail,.005)
        for(const y of [.08,2.58])b.box(0,y,.032,1.60,.08,.036,rail)
        for(const s of [-1,1]){
          b.box(.32*s,1.44,.034,.54,1.66,.028,maple,.01)
          b.face(.32*s,1.44,.051,.45,1.55,lit('ffebc2',.95))
          for(const my of [.96,1.44,1.92])b.box(.32*s,my,.053,.46,.022,.014,rail)
        }
        for(let k=-1;k<=1;k++)b.box(k*.38,.36,.032,.016,.38,.008,rail)
        b.box(-.64*side,1.08,.044,.095,.32,.032,metal('c8a982'),.012)
        b.box(-.64*side,1.08,.062,.056,.25,.012,'432f32',.008)
      })
    })
  }))
  livingDoor.name='Living room door'
  livingDoor.position.set(0,0,-6.159)
  w.frames.push(()=>{
    livingDoor.position.z=panel[1]=-6.159-1.579*(w.threshold('family')?.angle??0)
  })
  // Keep the reachable threshold and skirting intact. The east panels
  // and the objects hung on them are one physical section.
  wallSide(w,'Hall: linen cupboard','x',[4.699,-7.462,.219,4.576,.35,3.458],.237).part(()=>{
    b.box(4.699,1.971,-7.462,.16,2.976,4.576,milk)
    b.box(4.606,3.279,-7.493,.12,.122,4.479,trim)
    b.at(4.567,.189,-6.891,-half,()=>{
      b.box(0,1.207,0,1.527,2.414,.128,trim)
      for(const s of [-1,1]){
        const x=s*.366
        b.box(x,1.087,.067,.708,1.651,.056,maple,.009)
        b.box(x,2.141,.067,.708,.398,.056,maple,.009)
        for(const y of [.223,1.881])b.box(x,y,.102,.702,.051,.042,'c79970')
        for(let j=0;j<5;j++)b.box(x,1.432+j*.077,.107,.583,.056,.039,'b7835e',.005)
        b.box(s*.101,.993,.113,.066,.272,.024,trim,.01)
        b.box(s*.101,.993,.139,.028,.204,.049,metal('d6b996'),.008)
        b.disc(s*.105,2.104,.112,.031,.038,metal('d6b996'))
      }
    })
  })
  wallSide(w,'Hall: wall under stair','z',[wallX,wallZ,wallWidth,.12,.39,3.44],.87,.49).part(()=>{
    b.box(wallX,1.962,wallZ,wallWidth,2.958,.12,milk)
    b.box(wallX,2.842,-5.094,wallWidth,.117,.093,trim)
    wreath(b,wallX,2.224,-5.081,.278,41)
  })
  b.box(4.606,.259,-7.463,.12,.162,4.527,trim)
  // The short return in front of the first tread is not part of the
  // cupboard. Section it with the shoe cabinet, leave the far wall intact.
  wallSide(w,'Entry stair: shoe return','z',[4.211,rightZ-.028,.913,rightD+.086,.39,3.456],.692,.394).part(()=>{
    b.box(4.52,1.868,rightZ,.173,2.769,rightD,milk)
    b.box(4.152,1.948,-3.645,.56,2.929,.141,milk)
    b.box(3.912,1.249,-3.671,.074,2.445,.084,trim)
  })
  for(const [x,z,W,D] of [[4.699,-7.462,.16,4.576],[wallX,wallZ,wallWidth,.12],[4.52,rightZ,.173,rightD],[4.152,-3.645,.56,.141]]){
    b.box(x,.266,z,W,.369,D,milk)
    b.box(x,.459,z,W+.021,.046,D+.019,trim)
  }
  surprise(w,entryProps(w))
  // A low return frames the entrance while the main facade is sectioned.
  for(const [x,width] of [[1.696,.434],[3.971,.938]]){
    b.box(x,.119,inner-.019,width,.23,.045,trim)
    b.box(x,.239,inner-.022,width+.017,.044,.059,maple,.007)
  }
  b.box(2.678,.014,-2.377,1.542,.029,.092,metal('a79787'))
  const lamp=w.light.lamp([2.881,2.226,-2.67],'ffc470',1.773,4.41)
  const spill=beam(w,[2.692,2.373,-2.592],[3.119,.139,-5.365],.522,1.646,'ffd48e',.067,true)
  w.frames.push(()=>{
    const u=w.threshold('porch')?.angle??0
    lamp.dim(.71+u*(w.mode==='night'?1.031:2.747));spill.gain.value=u*.096*w.visibleMix
  })
  w.light.lamp([3.943,2.721,-4.41],'ffc58b',1.853,3.24)
  w.light.lamp([3.228,2.642,-8.491],'b8dcff',2.432,4.59)
  w.light.lamp([2.48,1.55,-6.159],'ffd996',1.85,3.75)
  w.inspect('吉米亨的散步表',1.652,-3.483,['星期天，二里的画下面写着两行字。','「姐姐负责牵绳子。」「吉米亨负责把姐姐带出门。」'],'今天轮到谁',.772)
  w.inspect('替客人准备的拖鞋',2.133,-3.752,['标签都还在鞋底。家里昨天专门买了两双。','一双给虹夏，一双给喜多。'],'一对新拖鞋',.975)
  w.inspect('全家福',2.342,-7.963,['照片里，二里举着一把纸做的吉他。爸爸刚好在眨眼。'],undefined,1.164)
  dust(w,[3.26,1.588,-5.373],[3.196,3.018,6.251],110,'ffdfaa',.428)
}

const riser=.19,tread=.292,runStart=-.7285,runEnd=runStart-tread*14
const upper=17*riser
function board(b:Kit,x:number,h:number,z:number,w:number,d:number){
  b.box(x,h-.129,z,w-.004,.138,d-.004,trim)
  b.flat(x,h,z,w,d,repeat('ca8d60','floor',w/2.861,d/2.932,.267))
  b.box(x,h-.031,z,w,.058,d,maple,.006)
}
function baluster(b:Kit,x:number,h:number,z:number,scale=1){
  b.at(x,h,z,0,()=>{
    b.box(0,.493,0,.089,.986,.089,trim,.013)
    b.box(0,.154,0,.117,.318,.117,dark,.012)
    b.box(0,.911,0,.111,.166,.111,trim,.009)
    b.box(0,1.019,0,.147,.064,.147,maple,.017)
    b.ao(0,.003,0,.347,.304,.562)
  },scale)
}
/** A cut through a real staircase reveals the waist, the end of each
 * tread and the storage cupboard, never the sky between a pair of rods. */
function stairCarcass(b:Kit,flight:number){
  const length=14*tread,mid=(runEnd+runStart)*.5
  // The first-floor cupboard next door finishes at x=.853. The plaster
  // reveal on this side dies into the underside of the upper landing.
  b.section('Stairs: inner reveal',()=>{
    b.box(.861,1.654,mid,.031,2.763,length,milk)
    b.box(.893,2.965,mid,.059,.109,length,trim)
    b.box(.893,1.639,runStart-.023,.062,2.799,.061,maple,.007)
  },{padding:.41,releasePadding:.14,below:3.025})

  b.sight.part(flight,'shell',()=>{
    const side:V2[]=[[0,.302],[length,.302]]
    for(let i=13;i>=0;i--){
      const h=(i+4)*riser-.141
      side.push([tread*(i+1),h],[tread*i,h])
    }
    b.shape(1.611,0,runStart,side,1.383,milk,0,[0,half,0])
    b.box(1.616,1.667,-5.545,1.378,2.772,1.46,milk)
    // Stained timber skirt follows the pitch of the stair on both faces.
    const rot:V3=[Math.atan2(riser,tread),0,0]
    const span=Math.hypot(length,riser*14)
    for(const x of [.912,2.307]){
      b.box(x,1.784,mid,.074,.223,span+.038,trim,.007,rot)
      b.box(x,1.712,mid,.088,.034,span,maple,.005,rot)
      b.box(x,.396,-3.486,.091,.119,5.537,trim)
    }
    // Two pairs of recessed doors, stopping below the sloping stringer.
    for(const [z,h] of [[-3.866,1.664],[-5.452,2.286]]){
      b.at(2.317,.469,z,half,()=>{
        b.box(0,h*.5,0,1.33,h,.036,trim)
        for(const s of [-1,1]){
          b.box(.322*s,h*.5,.031,.63,h-.062,.048,paint('b08568','wood',.17),.008)
          b.box(.322*s,h*.5,.057,.526,h-.196,.014,paint('9e725c','wood',.24))
          b.box(.087*s,.762,.075,.035,.237,.049,metal('bc9870'),.006)
        }
      })
    }
  })
}

/** Keep the whole straight guard solid. Right at the rounded end of the
 * post a shoulder can slide along it, in either direction, until it clears.
 * World.move only calls this on contact. Never snap to the stair centre. */
export function landingWalk(w:World){
  const hall=w.id==='upperhall',edge=hall?.682:1.466
  w.bounds=hall?[-1.151,edge,landingBack,1.628]:[0,2.105,landingBack,entryStairs.front]
  if(!hall)w.restrict=(x,z)=>z>=entryStairs.back||z<=landingTurn&&x>=.882||x>=edge&&x<=1.806
  w.slide=(x,z,dx,dz)=>{
    const across=hall?dx:-dx,gap=z-landingTurn
    if(across>0&&Math.abs(dz)<.45*across&&gap>0&&z<=landingPost&&Math.abs(x-edge)<=across+.001){
      return [0,-Math.min(across,gap+.002)]
    }
    if(hall)return
    const turn=dz>0&&z<=landingTurn&&z>landingTurn-.106||dz<0&&z>=entryStairs.back&&z<entryStairs.back+.106
    if(!turn||x<.84||Math.abs(dx)>Math.abs(dz)*.45)return
    const step=Math.hypot(dx,dz)
    return [clamp(1.628-x,-step,step),0]
  }
}
export function upstairs(w:World){
  const b=w.kit
  w.entry={x:1.647,z:-2.632,dir:4}
  landingWalk(w)
  w.height=(x,z)=>{
    if(z<runEnd)return upper
    if(z<runStart)return riser*(3+clamp(Math.ceil((runStart-z)/tread),0,14))
    return riser*clamp(Math.ceil((x-.149)/.244),0,3)
  }
  w.camera([1.343,3.057,-2.939],7.272,37.769,3.856,{fov:28.287,followX:.69,followZ:.8,xMin:.322,xMax:1.849,zMin:-5.271,zMax:.073})
  w.light.span=11;w.light.center.set(1.54,2.461,-2.278)
  w.tune(m=>w.paint({top:m==='night'?'67668c':'afbace',bottom:'784a54',
    sun:m==='sunset'?'ffbe6c':'fff0c9',direction:[-2.93,7.12,-2.933],power:m==='night'?.224:.901,
    actor:.812,bloom:.251,focus:1.47,blur:1.26,fog:'635262',fogNear:13.821,fogFar:23.1,vignette:.544}))
  board(b,.076,0,0,.152,1.457)
  for(let i=0;i<3;i++){
    const x=.149+.244*i,h=riser*(i+1)
    board(b,x+.122,h,0,.244,1.459)
    b.box(x+.017,h-.021,0,.051,.034,1.464,'d59c6d',.006)
  }
  board(b,1.61,.57,0,1.459,1.459)
  b.box(1.597,.182,0,1.415,.38,1.409,trim)
  // Keep the four lowest treads and the turn visible from the entry.
  // Only the ascending run can project over the family room doorway.
  const timber=(b:Kit,i:number)=>{
    const z=runStart-(i+.5)*tread,y=(i+4)*riser
    board(b,1.611,y,z,1.462,tread)
    b.box(1.611,y-.031,z+.137,1.464,.054,.052,'dba16c',.008)
    b.box(1.611,y-.087,z+.144,1.448,.016,.012,dark)
    b.box(1.612,y+.004,z+.097,1.344,.009,.013,'71473e')
  }
  for(let j=0;j<3;j++)b.foreground(1.611,(j+4)*riser-.108,runStart-(j+.5)*tread,.833,()=>timber(b,j))
  // Stringers, newels, rounded handrails and a flight seen through the spindles.
  wallSide(w,'Entry stair: newel and handrail','z',[1.178,.694,2.344,.141,.126,1.633],.72,.373).part(()=>{
    b.rod([.041,.996,.694],[.261,1.101,.694],.056,trim,10)
    b.rod([.26,1.101,.694],[.943,1.565,.694],.058,maple,10)
    b.rod([.94,1.565,.694],[2.287,1.565,.694],.059,maple,10)
    baluster(b,.071,.009,.694);baluster(b,.943,.57,.694)
    for(let i=0;i<5;i++)b.box(1.189+i*.227,1.021,.692,.044,.906,.052,trim,.009)
  })
  for(const x of [.928,2.254])b.section('Stairs: turn post '+x,
    ()=>baluster(b,x,.57,-.706),{padding:.5,releasePadding:.17})
  // A single sloping flight, measured at each tread. A tall bounding box
  // would hide the stairs even when the camera passes over the low steps.
  // Never cut the surface the player is walking on.
  const run:Brick[]=[[1.611,-5.545,1.46,1.46,upper-.207,upper]]
  for(let i=3;i<14;i++){
    const h=(i+4)*riser
    run.push([1.611,runStart-(i+.5)*tread,1.462,tread,h-.207,h])
  }
  // Include the solid storage wall under the stringer. The second,
  // triangle-level test rejects all empty space above the sloped run.
  run.push([1.611,-3.461,1.526,5.632,.276,upper])
  const flight=b.sight.register({label:'Stairs: upper flight',boxes:run,below:.36,
    partition:true,supporting:()=>w.active,padding:.52,releasePadding:.23})
  const openRun=()=>b.sight.slots[flight].hidden
  b.sight.part(flight,'shell',()=>{
    for(let i=3;i<14;i++)timber(b,i)
    // The top riser and the landing already share the upper floor height.
    board(b,1.612,upper,(runEnd-6.275)*.5,1.46,runEnd+6.275)
  })
  for(const x of [.928,2.254])b.section('Stairs: handrail '+x,()=>{
    baluster(b,x,upper,landingPost)
    b.rod([x,.59,-.737],[x,upper+.03,-4.855],.071,trim,8)
    b.rod([x,1.599,-.736],[x,upper+1.028,-4.873],.064,maple,12)
    for(let i=0;i<14;i++){
      const z=runStart-(i+.5)*tread,h=(i+4)*riser
      b.box(x,h+.464,z,.047,.941,.053,trim,.007)
      b.box(x,h+.866,z,.067,.106,.071,maple,.011)
    }
  },{padding:.49,releasePadding:.24,open:openRun})
  b.box(2.415,.206,-2.823,.173,.549,7.128,trim)
  wallSide(w,'Stairs: gallery and lamp','x',[2.415,-2.823,.26,7.128,.482,upper+3.56],.49,.32).part(()=>{
  b.box(2.415,3.636,-2.823,.173,6.308,7.128,milk)
  b.box(2.303,upper+3.087,-2.823,.068,.118,7.105,trim)
  b.at(2.287,0,0,-half,()=>{
    for(let j=0;j<4;j++)card(b,-1.351-.871*j,2.538+j*.543,0,.551,.578,[2,11,4,5][j])
    wreath(b,-.071,2.149,.043,.312,51)
    b.box(-2.753,4.997,.061,.283,.392,.218,lit('ffe5b4',1.783),.041)
    for(let s of [-1,1])b.box(-2.752,4.994+s*.209,.052,.316,.041,.258,trim,.012)
  })
  })
  wallSide(w,'Stairs: lower panelling','-z',[1.61,-6.33,1.652,.278,.367,upper]).part(()=>{
    b.box(1.596,1.511,-6.354,1.681,3.498,.153,paint('866050','wood'))
  })
  stairCarcass(b,flight)
  const skylight=w.light.lamp([1.421,4.947,-5.812],'ffdda9',3.672,5.22).aim(.92,1.61,-.19,32)
  const line=beam(w,[1.446,4.899,-6.081],[1.234,.854,-.345],.279,1.675,'ffd398',.114,true)
  w.light.lamp([2.019,4.975,-2.738],'ffdba8',2.4,4.841)
  w.light.lamp([1.655,1.886,.392],'ffb967',2.58,3.39)
  let lineGain=.091
  w.tune(m=>{
    const hot=m==='sunset',low=m==='night'
    skylight.set(low?'899bef':hot?'ffac55':'fff2cc',low?1.69:hot?5.938:3.549)
    lineGain=low?.032:hot?.173:.091
    line.gain.value=lineGain*w.visibleMix
  })
  w.frames.push(()=>{line.gain.value=lineGain*w.visibleMix})
  dust(w,[1.343,2.641,-3.344],[2.551,4.61,5.131],102,'ffecb6',.633)
  w.frames.push(dt=>{
    const a=w.player,v=w.view
    v.target[1]=damp(v.target[1],3.062+(a.ground-1.9)*.41,6.222,dt)
    v.yaw=damp(v.yaw,-9.841+17.773*smoothstep(-a.z,.042,4.75),4.71,dt)
  })
  w.inspect('墙上的小照片',2.134,-2.659,['刚开始练琴的第一年。因为没人帮忙拍照，镜头里总有半截书架。'],'楼梯上的相框',.935)
}

export function upperhall(w:World){
  const b=w.kit
  w.entry={x:-.236,z:-2.073,dir:0}
  landingWalk(w)
  w.height=()=>0
  w.camera([-.24,1.357,-2.482],6.984,27.61,18.351,{followX:.597,followZ:.869,xMin:-.936,xMax:.343,zMin:-5.466,zMax:1.127,fov:27.721})
  w.light.center.set(-.323,1.664,-1.833)
  w.light.span=12
  w.tune(m=>w.paint({top:m==='night'?'777ba3':'a0b2ca',bottom:'715763',direction:[-4,7,6.714],sun:'ffedcb',power:m==='night'?.236:.796,actor:.841,
    fog:'58485e',fogNear:12.126,fogFar:23.21,bloom:.239,focus:1.25,blur:1.453,falloff:1.11,vignette:.459}))
  board(b,-.293,0,-2.072,2.35,8.41)
  // The photograph wall and the opening over the stair are one plane.
  // Keep the plaster, crown and sill in the same lighting and shadow map
  // across the turn. The stairwell below has its own wooden panelling.
  wallSide(w,'Landing: photographs and stair window','-z',[.453,-6.356,3.916,.168,0,3.56]).part(()=>{
    const left=-1.505,right=2.411,win=1.575,span=1.49
    const jamb=win-span/2,far=win+span/2
    b.box((left+jamb)/2,1.78,-6.356,jamb-left,3.56,.168,milk)
    b.box((right+far)/2,1.78,-6.356,right-far,3.56,.168,milk)
    b.box(win,.41,-6.356,span,.82,.168,milk)
    b.box(win,2.954,-6.356,span,1.212,.168,milk)
    b.box(.453,.099,-6.241,3.916,.162,.108,trim)
    b.box(.453,3.087,-6.229,3.916,.118,.118,trim)
    // Set the plants back in a real bay. The stair turn runs parallel
    // to the window, clear of the leaves even when seen in profile.
    const railZ=stairSill.z-.123
    const recess=-6.44-railZ
    for(const side of [jamb-.039,far+.039])
      b.box(side,1.584,railZ+recess/2,.078,1.528,recess,trim)
    for(const edge of [.781,2.387])
      b.box(win,edge,railZ+recess/2,span+.156,.078,recess,trim)
    sash(b,win,1.584,railZ,span,1.528,.231,trim)
    b.box(win+.052,1.492,railZ+.188,.071,.149,.045,metal('817769'),.009)
    b.box(win+.076,1.512,railZ+.221,.109,.026,.041,'d2c5b0',.005)
    for(const i of [-1,0,1])b.box(win+i*.638,1.554,railZ+.147,.059,1.449,.077,aluminium)
    b.box(win,.836,stairSill.z,1.51,.092,stairSill.depth,maple,.021)
    pot(b,1.104,.897,stairSill.z+.043,.594,'b38771',3)
    pot(b,1.952,.897,stairSill.z+.043,.511,'9da37f',4)
    // A shallow chest on the solid end wall. Its pulls remain behind the
    // plant sill, clear of the turn to the head of the stairs.
    drawer(b,-.614,0,-6.143,1.322,.86,.215,3,'ac7954')
    books(b,-.936,.885,-6.138,.451,93,.795)
    b.at(-.483,.885,-6.126,-.133,()=>card(b,0,.154,0,.399,.304,10))
    b.at(-.193,.885,-6.136,.074,()=>card(b,0,.125,0,.213,.249,6))
    clock(b,-.71,2.106,-6.157,.36,'72483b',false,16.23)
    card(b,.409,1.866,-6.214,.546,.759,15)
  })
  b.box(.956,.232,1.562,.17,.458,1.117,milk)
  b.box(.945,.112,1.57,.194,.114,1.113,trim)
  b.box(.956,.482,1.566,.222,.059,1.124,maple,.011)
  b.section('Landing: plaster return',()=>{
    b.box(.956,2.034,1.562,.17,3.041,1.117,milk)
    b.box(.849,1.347,1.541,.042,.218,.176,'f7f1dd')
    b.at(.845,0,1.588,-half,()=>card(b,0,2.186,0,.539,.694,4))
  },{padding:.34,releasePadding:.18,open:()=>Math.cos(w.streetYaw)>.53||Math.sin(w.streetYaw)>.42})
  // Split the guards at the two landings. Only the near end needs to
  // yield to the sightline along the gallery, including a reversing walk.
  for(let span=0;span<3;span++)b.section('Landing: balustrade '+span,()=>{
    const z=-4.801+span*1.921
    baluster(b,.801,0,z)
    if(span===2)baluster(b,.801,0,z+1.921)
    for(let i=1;i<9;i++)b.box(.81,.469,z+i*1.921/9,.053,.941,.048,maple,.007)
    b.box(.799,.965,z+.961,.147,.131,1.921,trim,.022)
    b.box(.8,.111,z+.961,.121,.158,1.921,trim)
  },{padding:.29,releasePadding:.13})
  // A walk from the stairs can see the back of the room with the door
  // shut. The hallway owns its wall and hanging art even if tatami is absent.
  b.box(-1.478,.229,-3.944,.109,.442,4.789,milk)
  b.box(-1.409,.112,-3.944,.063,.183,4.757,trim)
  b.box(-1.476,.466,-3.944,.176,.042,4.803,maple,.008)
  // Only the part adjoining the bedroom is a cutaway. Beyond the
  // bookcase the wall closes the gap right up to the clock wall.
  const end=-4.674,back=-6.272,front=-1.5495
  wallSide(w,'Landing: stair end return','-x',[-1.478,(back+end)/2,.109,end-back,.487,3.564]).part(()=>{
    b.box(-1.478,2.025,(back+end)/2,.109,3.078,end-back,milk)
    b.box(-1.409,3.087,(back+end)/2,.063,.107,end-back,trim)
    b.box(-1.409,2.025,end,.063,3.078,.071,trim)
  })
  const partition=b.section('Landing: family prints',()=>{
    b.box(-1.478,2.025,(end+front)/2,.109,3.078,front-end,milk)
    b.box(-1.409,3.087,(end+front)/2,.063,.107,front-end,trim)
    b.at(-1.393,0,-3.446,half,()=>{
      card(b,0,1.821,.007,.779,.934,12)
      card(b,-.774,1.628,.019,.479,.522,5)
      wreath(b,.877,1.727,.111,.254,28)
    })
  },{padding:.4,releasePadding:.18,open:()=>Math.abs(Math.sin(w.streetYaw))>.35})
  tatamiDoor(w,partition)
  b.box(-.363,.157,2.021,2.56,.307,.242,trim)
  b.box(-.363,.313,2.021,2.611,.061,.272,maple,.017)
  b.noCast(()=>{
    pot(b,-.817,.349,2.029,.69,'c1746b',3)
    pot(b,.27,.349,2.034,.543,'997875',5)
  })
  const south=wallSide(w,'Landing: south light','z',[-.315,2.152,2.359,.163,.348,3.624],.425,.421)
  south.part(()=>b.at(-.317,0,2.151,PI,()=>{
    for(const s of [-1,1])b.box(s*1.084,1.921,0,.192,3.147,.137,milk)
    b.box(0,.636,0,1.976,.581,.137,milk)
    b.box(0,3.119,0,1.976,.751,.137,milk)
    sash(b,0,1.829,0,2.056,1.921,.161,trim)
    b.box(0,1.831,.089,.047,1.765,.072,aluminium)
    b.box(0,2.351,.107,1.922,.041,.038,aluminium)
    b.box(0,.914,.114,2.1,.069,.251,maple)
    b.box(0,.971,.151,1.921,.041,.085,aluminium)
    b.box(.058,1.751,.144,.041,.148,.037,trim)
    b.at(0,.945,.133,0,()=>windowDrapes(b,2.04,1.867,true))
  }))
  const shaft=beam(w,[.01,2.38,2.106],[-.566,-.038,-2.871],.30,.98,'ffd48c',.137,true)
  w.light.lamp([.124,2.774,-4.114],'fff2ce',2.589,4.532)
  const lit=w.light.lamp([.088,1.844,1.789],'ffba70',4.28,4.463)
  let shaftGain=.112
  w.tune(m=>{
    shaftGain=m==='day'?.112:m==='sunset'?.174:.01
    shaft.gain.value=shaftGain*south.weight
    lit.set(m==='night'?'9dabff':m==='sunset'?'ffab4d':'ffdfad',m==='night'?1.348:4.267)
  })
  w.frames.push(dt=>{
    const v=w.view,a=w.player
    shaft.gain.value=shaftGain*south.weight
    v.yaw=damp(v.yaw,17.6+18.31*smoothstep(a.z,-4.43,-.731),5.313,dt)
    v.pitch=damp(v.pitch,28.503+4.173*smoothstep(-a.z,1.638,5.153),4.48,dt)
  })
  dust(w,[-.514,1.478,-2.029],[2.801,3.021,8.041],112,'ffdcaf',.568)
  w.inspect('楼下的客人',-.162,1.637,['楼下有人问要不要再叫一份披萨。','窗边用来系横幅的绳子，打了两个死结。'],'二楼的南窗',1.184)
}
