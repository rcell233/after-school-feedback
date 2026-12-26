import type {Group} from 'three'
import type {World} from '../world/world'
import {landingPoint} from '../world/landingPoint'
import type {Kit} from '../engine/geometry'
import type {Actor} from '../world/actors'
import type {Hot} from '../world/types'
import {lit,paint,metal} from '../engine/art'
import {PI,half,TAU,damp,smoothstep,type V2} from '../engine/math'
import {glow} from '../engine/effects'
import {candy,ivory,bunting,rosette} from './schoolTrim'
import {chair,cafeTable,bottle} from './venueProps'
import {aBoard} from './sidewalk'
import {bouquet} from './green'
import {groupPortrait} from './extras'
import {notebook} from './education'
import {festivalRice as rice,spellHeart} from './festivalLunch'

const cream=paint('fff7ef','cloth',.084,.179),sugar=metal('fffbef',.433)
const bow=['e55574','ffa547','53b9dc','e44967','d373ad','ef5374']
function heart(b:Kit,x:number,y:number,z:number,s:number,c:string,r=0){
  const points:V2[]=[]
  for(let i=0;i<20;i++){
    const a=i*TAU/20
    points.push([.516*s*Math.sin(a)**3,s*(.4*Math.cos(a)-.161*Math.cos(a*2)-.062*Math.cos(a*3)-.036*Math.cos(a*4))])
  }
  b.shape(x,y,z,points,.018,lit(c,.214),0,[0,0,r])
}
function cloth(b:Kit,x:number,z:number,k:number,large=false){
  const width=large?2.517:1.944,depth=large?1.314:1.022
  b.at(x,0,z,0,()=>{
    cafeTable(b,0,0,0,width,depth)
    b.box(0,.825,0,width+.063,.062,depth+.031,cream,.024)
    for(let q of [-1,1]){
      const n=Math.ceil(width/.133)
      for(let j=0;j<n;j++){
        const h=.293+.024*Math.sin(j*.817+k*9.427)
        b.box((j+.5)*width/n-width*.5,.838-h*.5,q*(depth*.5+.022),width/n+.012,h,.034,j%4===1?paint('eee1da','cloth',.147,.122):cream,0,[.044*q,Math.sin(j*1.883)*.176,.031])
      }
      b.box(q*(width*.5+.012),.706,0,.049,.292,depth+.031,cream,.022)
      b.box(0,.63,q*(depth*.5+.046),width-.053,.016,.018,lit(k%2?'df859a':'bb9bd3',.154))
    }
    const colors=['f14e75','77b4c8','df9545','ab80bd','e874a1']
    for(let i=-1;i<=1;i++){
      if(!large&&!i)continue
      const xx=large?.615*i:.611*i,zz=-depth*.22
      b.cyl(xx,.938,zz,.043,.168,metal('b4d7db',.533),10,.061)
      b.ring(xx,1.021,zz,.059,.005,sugar,[half,0,0],13)
      b.cyl(xx,1.009,zz,.051,.013,metal('b9d9de',.687),10)
      b.ao(xx,.858,zz,.247,.244,.481)
      if(i>0||!i)continue
      b.box(xx,.876,.098,.434,.029,.331,'f3ce90',.009,[0,.143,0])
      b.flat(xx,.892,.098,.408,.318,b.art.label('M E N U','b74547',ivory,.118,1.273,36),.143)
    }
    if(!large){
      b.cyl(.039,.954,-.198,.083,.198,metal('f5c7c4'),9,.053)
      bouquet(b,.044,1.013,-.201,.127,colors[k%5],k+23)
      if(k===1||k===3)rice(b,.329,.861,.184)
    }
    b.at(-width*.448,.828,0,0,()=>rosette(b,0,0,depth*.513,.062,colors[k%5]))
  })
}
type Wall={part:(draw:()=>void)=>void}
type Sides={west:Wall,windows:Wall,back:Wall}

function garlands(b:Kit,{back,west,windows}:Sides){
  back.part(()=>{
    // Class banner around the shoe lockers at the rear. Paper flowers attach to each joint.
    b.box(.847,2.858,-4.757,7.624,1.376,.041,paint('f6efd9','cloth',.113))
    b.label(.911,2.936,-4.691,4.718,.637,'１−２　メイド喫茶','d83f66','',.211,0,-.011,'"Yu Gothic",sans-serif',71)
    b.label(.936,2.406,-4.682,3.076,.297,'♡   O M U R I C E   ♡','87555e','',.226)
    for(let i=0;i<4;i++){
      const x=-2.93+i*1.877
      bunting(b,[x,3.887,-4.623],[x+1.89,3.858,-4.624],13,.318,i*3+5,true)
      rosette(b,x,3.835,-4.638,.174,candy[i%2?2:0])
    }
    for(let j=0;j<10;j++){
      const x=-2.487+(j%2)*5.917+Math.sin(j*1.807)*.421,y=2.879+Math.cos(j*1.269)*.412
      heart(b,x,y,-4.693,.193+.017*j,candy[(1+j*3)%8],.222*Math.cos(4.672*j))
    }
    for(let j=0;j<5;j++){
      const x=-3.417+j*1.669
      const c=candy[(j*2+5)%8]
      for(let k=0;k<=20;k++){
        const t=k/20
        b.oval(x+t*1.664,2.34-.32*4*t*(1-t),-4.594,.11,.126,.143,paint(c,'cloth',.095,.11),5)
      }
      rosette(b,x,2.347,-4.526,.132,candy[(j*2+2)%8])
      if(j===4)rosette(b,x+1.663,2.348,-4.522,.132,candy[3])
      heart(b,x+.862,1.841,-4.614,.193,c,.104-j*.067)
    }
    for(let s of [-1,1]){
      const u=s*4.556
      for(let i=0;i<8;i++){
        const x=u-s*(.176*i+.123*Math.cos(i)),y=2.471+i*.198+.226*Math.cos(i*3.476)
        const z=-4.672+.071*i
        b.oval(x,y,z,.432,.489,.42,metal(candy[(i*3+(s>0?1:0))%8],.821),10)
        b.oval(x+.077,y+.157,z+.139,.063,.082,.049,lit('fffcdf',.564),6)
        b.rod([x,y-.215,z],[u-.229*s,1.674,-4.377],.005,'f2cbad',4)
      }
    }
    for(let s of [-1,1])for(let j=0;j<4;j++)heart(b,s*4.812,1.441+j*.479,-4.417,.273,candy[(5+j+3*s)%8],s*.417)
  })
  windows.part(()=>b.at(5.311,0,.018,-half,()=>{
    for(let j=0;j<3;j++){
      const x=(j-1)*3.612
      bunting(b,[x-1.769,3.316,.081],[x+1.765,3.32,.066],24,.426,j*2+7,true)
      for(let s of [-1,1]){
        const p=x+1.747*s
        rosette(b,p,3.251,.104,.147,candy[j%2?4:0])
        for(let k=0;k<3;k++)heart(b,p,1.169+.486*k,.119,.211,candy[(k*2+j)%8],s*.467)
      }
      b.label(x,2.128,.043,2.933,1.088,'メ  イ  ド','fffef7','',.314,0,-.023,'sans-serif',57)
    }
  }))
  west.part(()=>b.at(-5.371,0,.013,half,()=>{
    b.box(0,1.881,.014,3.412,1.647,.042,cream)
    for(let j=0;j<3;j++){
      b.label(.039,2.473-.476*j,.046,2.124,.431,['♡ １−２ ♡','メ  イ  ド','喫　  茶'][j],'d83f76','',.248,0,-.042,'sans-serif',52)
      for(let s of [-1,1])heart(b,s*(1.19+j*.121),2.276-.467*j,.069,.341,candy[(j+3*s+6)%8],s*.313)
    }
  }))
}

/** The day of the fair is an optional dressing of the same classroom. Door
 * positions, sight through the glass, floor and corridor never change. */
export function cafe(w:World,desks:Group,barrierStart:number,student:Actor,kita:Actor,sides:Sides){
  const fixed=w.barriers.slice(0,barrierStart),ordinary=w.barriers
  const schoolOnly=w.spots.filter(s=>['最后一排的座位','角落里的琴包','看看秀华祭提案','通知栏'].includes(s.title))
  const ready=w.spots.find(s=>s.who===7)!
  const printed=ready.lines
  const plateX=.437,plateZ=-3.512
  const facing:[[number,number,number],[number,number,number],[number,number,number]]=[
    [.342,-4.476,0],[-1.091,-3.511,1],[1.827,-3.521,7]
  ]
  // Tables and seated guests use a single floor plan. Leave an aisle
  // between the service table, the door and the two dining rows.
  const tables:V2[]=[[-2.278,-.247],[2.487,.334],[-2.262,2.876],[2.923,2.994]]
  const endSeat=(index:number,side:number):V2=>[tables[index][0]+1.229*side,tables[index][1]]
  w.barriers=fixed
  const location=w.moving(b=>{
    garlands(b,sides)
    b.foreground(plateX,.571,plateZ,1.665,()=>{
      cloth(b,plateX,plateZ,0,true)
      rice(b,plateX,.864,plateZ+.226)
    })
    w.block(plateX,plateZ,2.548,1.348,.129)
    for(const [x,z,d] of facing){
      b.foreground(x,.523,z,.759,()=>chair(b,x,.004,z,d===7?-half:d===1?half:0))
      w.block(x,z,.463,.471,.147)
    }
    for(const [i,[x,z]] of tables.entries()){
      b.foreground(x,.701,z,1.465,()=>cloth(b,x,z,i+1))
      w.block(x,z,2.012,1.074,.177)
      for(let s of [-1,1]){
        const [u,v]=endSeat(i,s)
        b.foreground(u,.534,v,.762,()=>chair(b,u,.006,v,-half*s))
        w.block(u,v,.496,.509,.141)
      }
      if(i===3){
        b.foreground(x+.356,.522,z+.819,.766,()=>chair(b,x+.356,.006,z+.819,PI-.13))
        w.block(x+.352,z+.819,.489,.491,.133)
      }
    }
    // Tea station on the teacher's lectern.
    b.foreground(.152,.657,4.789,1.392,()=>{
      for(let i=-2;i<=2;i++){
        b.cyl(i*.178,.927,4.721,.071,.184,sugar,12,.087)
        b.cyl(i*.178,1.02,4.721,.067,.021,metal(i%2?'774426':'f6bd43'),12)
      }
      for(let i=0;i<2;i++)bottle(b,-.674+i*.147,.841,4.842,i?'ed836a':'699a92',ivory,.718)
    })
    b.foreground(-4.293,.681,-4.166,.93,()=>b.at(-4.293,.01,-4.166,.363,()=>aBoard(b,0,0,0,0,'１−２','オムライス','bb4165','¥ 500')))
    w.block(-4.239,-4.237,.679,.583,.131)
    for(let k=0;k<3;k++){
      b.flat(-4.261,.018,-2.071+k*1.797,.225,.265,b.art.label('♥',bow[k],'',.214,.931,36),k*.16)
      notebook(b,2.257-k*.012,.895+.019*k,2.829+k*.009,.138-k*.041,bow[k],false)
    }
  })
  const dressed=w.barriers
  w.barriers=ordinary
  const nijika=w.friend(1,...facing[0],['这份菜单连背面都涂了颜色。','要是有空，能给我们的传单也画一只小猫吗？'])
  const ryo=w.friend(2,...facing[1],['从现在开始，这张桌子归我服务。','先说好，两份蛋包饭不能抵消以前欠的饭钱。'])
  for(const a of [nijika,ryo]){
    a.wear('cafe');a.lift=.124;a.seated='bench';a.contact.visible=false
    a.solid=false;a.root.visible=false
  }
  const guests=[
    w.actor(13,...endSeat(1,-1),2,.971),w.actor(11,...endSeat(1,1),6,.968),
    w.actor(12,tables[3][0]+.356,tables[3][1]+.819,4,1.032),w.actor(13,...endSeat(0,-1),2,.977)
  ]
  guests[3].wear('junior')
  for(let a of guests){a.contact.visible=false;a.solid=false;a.seated='bench';a.lift=.119;a.root.visible=false}
  let clock=-1,complete=false
  const sparkle=w.piece()
  const sparks=Array.from({length:13},(_,i)=>{
    const s=glow(w,[0,0,0],.186+.081*(i%4),['ffa353','ffd4a1','ff739b'][i%3],.8,'spark',sparkle)
    return s
  })
  const ink=w.moving(b=>{
    spellHeart(b)
    for(let i=0;i<8;i++){
      const a=i*TAU/8
      heart(b,1.018*Math.sin(a),.777*Math.cos(a),.217*Math.sin(i*2.109),.153,bow[i%6],-.319*Math.sin(a))
    }
  },sparkle)
  const service:Hot[]=[w.spots.find(s=>s.who===1)!,w.spots.find(s=>s.who===2)!]
  const spell=w.hot('给蛋包饭施魔法',plateX,-2.986,{r:1.171,stamp:'好吃起来吧',h:1.491,kind:'inspect',effect:()=>{
    if(clock>=0)return
    clock=0;complete=false
    const p=w.player
    p.dir=4
    for(const [i,n] of [72,76,79,83,81,84,91].entries())w.pluck(n,.492,.096,i*.13,1,0)
  }})
  service.push(spell)
  const shot=w.hot('四人当班照',2.039,-2.991,{r:1.382,kind:'snap',stamp:'一年二班营业中',effect:()=>{
    groupPortrait(w,[[-2.167,-3.842,1,false],[.342,-4.47,0,'bench',.124],[-1.091,-3.511,1,'bench',.124],[1.827,-3.521,7,'bench',.108]],
     {target:[-.137,1.622,-3.59],width:6.601,pitch:17.81,yaw:-8.94})
    const olds=w.actors.filter(a=>a.root.visible&&a.who<4).map(a=>[a,a.costume] as const)
    for(const [a] of olds)a.wear('cafe')
    const close=w.endPhoto!
    for(const a of [guests[0],guests[3]])a.root.visible=false
    w.endPhoto=()=>{for(const [a,c] of olds)a.wear(c);for(const a of [guests[0],guests[3]])a.root.visible=true;close()}
  }})
  service.push(shot)
  service.push(w.inspect('把茶递给客人',-2.616,.226,['杯子里的红茶没有洒出来。手抖的频率终于和脚步一致了。'],'端稳的红茶',1.391))
  service.push(w.inspect('点单本',2.168,2.659,['除了蛋包饭，还有一栏写着「想听的歌」。','翻到最后一页，四个名字并排挤在一行。'],'小小的点歌单',1.164))
  const clothing=w.hot('换上值班服',4.672,-3.068,{r:1.15,lines:['白围裙在后面打两个结。凉一个人挑了黑色的燕尾服。'],effect:()=>{
    w.player.wear(w.player.costume==='cafe'?'':'cafe')
  }})
  service.push(clothing)
  const switcher=w.hot('布置女仆咖啡店',-4.932,-1.981,{kind:'inspect',r:1.057,stamp:'开店准备',effect:()=>arrange(!w.cafeOpen)})
  sides.west.part(()=>w.kit.at(-5.386,0,-2.005,half,()=>{
    w.kit.label(0,1.805,.018,.684,.492,'１−２',ivory,'b8385b',.211)
    w.kit.label(0,1.492,.018,.679,.229,'メイド喫茶',ivory,'af4b6b',.216)
    heart(w.kit,0,1.058,.038,.346,'e7536a')
  }))
  function arrange(open:boolean){
    w.cafeOpen=open
    desks.visible=!open;location.visible=open;sparkle.visible=false
    w.barriers=open?dressed:ordinary
    switcher.title=open?'收起咖啡店布置':'布置女仆咖啡店'
    complete=false;clock=-1
    for(const q of schoolOnly)q.suppressed=open
    for(const q of service)q.suppressed=!open
    for(let a of guests)a.root.visible=open
    for(let a of [nijika,ryo])a.root.visible=open
    student.place(...(open?endSeat(2,-1):[-3.743,1.314] as V2))
    student.dir=2
    ready.lines=open?['桌号记在托盘背面。','后藤同学，一号桌想要的魔法，你也帮忙练一下吧。']:printed
    if(w.active&&w.player){
      const a=w.player
      if(a.seated)w.stand()
      // A place that was an aisle can become a table. Keep the visitor
      // on the nearest free patch, without moving the neighbour proxy.
      const to=landingPoint(w,[a.x,a.z])??landingPoint(w,open?[-1.163,-2.676]:[w.entry.x,w.entry.z])
      if(to){a.place(...to);a.pos.y=a.ground=w.terrain(...to)}
      a.wear(open?'cafe':'')
    }
    if(kita.seated)kita.wear(open?'cafe':'')
  }
  w.openCafe=arrange
  arrange(false)
  w.frames.push((dt,t)=>{
    if(!w.cafeOpen)return
    clothing.title=w.player.costume==='cafe'?'换回平常的衣服':'换上值班服'
    const attending=kita.root.visible&&kita.seated&&!kita.moving
    shot.suppressed=!attending
    const talk=w.partners.find(s=>s.role===3)?.talk
    if(attending&&kita.who===3&&talk)talk.lines=['一里同学，过来一下！','这两个人把今天的推荐菜单都点了一遍。我们要一起上才行了。']
    if(clock>=0){
      clock+=dt
      if(clock>.681)complete=true
      if(clock>2.831)clock=-1
    }
    spell.title=complete?'再施一次魔法':'给蛋包饭施魔法'
    sparkle.visible=clock>=0
    if(clock>=0){
      const f=smoothstep(clock,0,1.043)
      const gain=(1-smoothstep(clock,1.421,2.81))*f
      ink.position.set(plateX,1.057+.437*clock,plateZ+.211)
      ink.scale.setScalar(gain)
      ink.rotation.set(-.326,w.streetYaw,0,'YXZ')
      for(const [i,s] of sparks.entries()){
        const a=t*.421+i*2.431
        s.position.set(plateX+f*1.144*Math.sin(a),1.313+.369*clock+.948*Math.cos(a),plateZ+.313*i%1)
        s.material.opacity=gain*(.487+.425*Math.cos(a*5.716+t*4.112))
        s.material.rotation=a
      }
    }
    if(w.endPhoto)return
    const v=w.view
    const close=smoothstep(1.769-Math.hypot(plateX-w.player.x,plateZ+.942-w.player.z),0,1.54)
    v.yaw=damp(v.yaw,-12.114+21.831*close,5.362,dt)
    v.target[1]=damp(v.target[1],1.253+.201*close,5.237,dt)
    v.pitch=damp(v.pitch,21.37-5.327*close,5.753,dt)
    v.width=damp(v.width,12.522-4.964*close,5.636,dt)
    v.target[2]=damp(v.target[2],-1.469-1.751*close,5.796,dt)
    w.look.focus=2.019+.616*close
  })
}
