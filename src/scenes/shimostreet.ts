import {shopWalk} from '../city/shimoCraft'
import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {lit,metal,paint,repeat,shelf,sticker} from '../engine/art'
import {PI,half,rad,rng,type V2,type V3} from '../engine/math'
import {glow} from '../engine/effects'
import {bounds,middle,shape,type Footprint} from '../city/blueprint'
import {gate,lampBays,gateAngle,vintage,vintageAngle,stationers,diner,racks,rockers,hoodieStop,hoodieOffset} from '../city/shimoFronts'
import {platformZ} from '../city/shimoPorts'
import {centralFork} from '../city/shimoSurvey'
import {shimoY} from '../city/shimoTerrain'
import {landmark} from '../city/landmarkShell'
import {floorGuide} from './platformFixtures'
import {outdoor,sunShaft} from './outside'
import {pane,spout,vent} from './architecture'
import {clothing,sunshade} from './shops'
import {shopReturn} from './ichibanCorner'
import {canopyShade} from './green'
import {passer,groupPortrait} from './extras'

const rail=metal('555164',.441),tin=metal('b8ae9e',.594)
const cream='fff0cd',paper='f3ecd9'
function walk(w:World,x:number,z:number,width:number,pitch:number,yaw=0){
  w.entry={x,z,dir:0}
  w.camera([x,1.92,z-.448],width,pitch,yaw,{fov:26.45,followX:.909,followZ:.846,xMin:-255,xMax:255,zMin:-305,zMax:305})
  outdoor(w,{center:[x,2.42,z-1],span:43.57,horizon:.721,fog:[27.78,51.39],focus:2.24,blur:1.138,falloff:1.633})
}
function place(w:World,point:V2,yaw:number,build:(b:Kit)=>void,y=shimoY(...point)){
  const [x,z]=w.frame.local(...point)
  w.kit.at(x,y-w.frame.y,z,rad(yaw)-w.frame.angle,()=>build(w.kit))
}
/** KEIO's pedestrian square is the one front door to both the theatre
 * street and Ichiban. Repeat the sign on the two street faces, keeping
 * the whole axis from the gate across the square free of furniture. */
export function shimoeast(w:World){
  walk(w,...centralFork,15.3,25)
  const b=w.kit,indigo='514983',rose='c83e66',ivory='fff8df'
  for(const s of [-1,1]){
    b.at(-4.846,s>0?-.899:0,s>0?6.249:-7.385,s>0?0:PI,()=>{
      b.section('Central station fascia '+s,()=>{
        b.box(0,2.845,.129,6.92,1.076,.244,metal('504d5f'))
        b.box(0,2.849,.263,6.771,.931,.047,lit(ivory,.257))
        b.box(0,2.438,.293,6.768,.071,.022,indigo)
        b.box(0,2.49,.294,6.768,.03,.022,rose)
        b.label(-2.684,2.902,.298,.844,.502,'IN 05',indigo,'',.218)
        b.label(-.821,3.005,.298,2.295,.48,'下北沢駅','372f44','',.261)
        b.label(-.821,2.684,.298,2.164,.185,'Shimokitazawa','48435a','',.162)
        b.label(1.831,2.897,.298,2.417,.456,s>0?'中央口 →':'← 中央口','393245','ffda60',.215)
        b.box(0,3.444,.274,7.115,.131,.674,rail)
        for(const x of [-2.31,0,2.31])b.box(x,3.362,.491,2.136,.056,.124,lit('fff4d1',1.27))
      })
    })
    w.light.lamp([-4.846,s>0?2.19:3.16,s>0?6.939:-8.027],'ffdc9b',1.661,4.861)
  }
  // The first decision point is visible before the traveller leaves
  // the readers. Both arrows use the same axes as the tactile pavement.
  floorGuide(b,centralFork[0]-1.938,.012,platformZ-.868,'↑ 一番街   /  PARK','2e6460',2.718)
  floorGuide(b,centralFork[0]-1.938,.012,platformZ+.891,'↓ 劇場街   /  STARRY','893d51',2.718)
  // Hand-pinned running order with the band's pink route scrawled on it.
  // The face by the gate is readable even before the player walks outside.
  b.at(.087,0,-1.539,half,()=>{
    b.box(0,1.436,0,1.945,1.739,.117,tin)
    b.box(0,1.436,.061,1.826,1.615,.037,repeat('ab7657','wood',1.45,1.245))
    b.label(0,2.052,.092,1.753,.242,'下北沢  LIVE MAP',cream,indigo,.219)
    b.box(-.209,1.278,.102,1.179,1.136,.023,paper)
    for(const [x,y,a,h] of [[-.54,1.351,.057,.711],[-.264,1.046,.6,.063],[.012,.955,.064,.215],[.128,.859,.284,.067]]){
      b.box(x,y,.119,a,h,.016,rose)
    }
    for(const [x,y] of [[-.54,1.702],[-.54,1.046],[.249,.859]])b.box(x,y,.143,.104,.107,.051,indigo)
    for(let i=0;i<3;i++){
      b.box(.64,1.723-i*.405,.104,.389,.349,.039,sticker(54+i))
      b.box(.64,1.867-i*.405,.142,.046,.046,.041,cream)
    }
  })
  w.inspect('看钉在站口的演出地图',.731,-1.539,[
    '有人用荧光笔，从中央口一直画到了地下演出厅。','「先往南走，到本丸剧场沿街向东。过了串炸店右转，看到花坛就往左。楼梯在花坛旁！」'
  ],'手绘的演出地图',1.42)
}
function plot(w:World,p:Footprint,yaw:number,wid:number,depth:number,crest:number,name:string,draw:(b:Kit,W:number,D:number)=>void){
  const pts=shape(p),center=middle(bounds(p))
  const levels=pts.map(a=>shimoY(...a)),high=Math.max(...levels)+.06,low=Math.min(...levels)-.14
  place(w,center,yaw,b=>{
    b.box(0,-.5*(high-low),0,wid+.022,high-low,depth+.022,repeat('958988','concrete',3.11,1.55))
    landmark(w,b,name,[[0,0,wid,depth,-.055,crest]],()=>draw(b,wid,depth),.548,.237)
  },high)
}
function greenAwning(b:Kit,W:number,D:number,book:boolean){
  const board=book?'26796c':'ad5439',brick=book?'dfd6bb':'e1b687'
  b.box(0,3.447,0,W,6.903,D,repeat(brick,book?'siding':'stucco',W*.449,3.225))
  b.box(0,6.898,0,W+.23,.164,D+.23,'78656a')
  b.box(0,6.981,0,W-.14,.116,D-.14,'baa995')
  for(const s of [-1,1]){
    b.box(0,7.063,s*(D/2-.052),W,.307,.108,brick)
    b.box(s*(W/2-.054),7.063,0,.108,.307,D,brick)
    b.at(s*W/2,0,0,s*half,()=>{
      for(const u of [-.217,.217])pane(b,u*D,4.948,.021,D*.278,1.359,2,'837477',.318,false)
      if(s===(book?1:-1)){
        shopReturn(b,D,book)
        spout(b,(book?1:-1)*D*.483,.096,6.648,'7c716e',book?-.162:.162)
      }else{
        vent(b,D*.236,2.249,.084,.683,.425)
        if(s===1)spout(b,-D*.46,.102,6.657)
      }
    })
    b.at(0,0,s*D/2,s<0?PI:0,()=>{
      for(let j=0;j<3;j++)pane(b,(j-1)*W*.315,4.886,.014,W*.233,1.518,2,'7b706f',.252+j*.118,false,j===1)
      if(s<0){
        spout(b,W*.426,.106,6.946)
        b.box(-.974,1.167,.047,1.171,2.333,.121,'655d64')
        b.face(-.974,1.771,.116,.788,.529,'353645')
        b.label(-.974,1.247,.117,.743,.184,'搬  入  口',cream,'',.109)
        vent(b,.862,1.811,.068,.856,.657)
        return
      }
      for(let j=0;j<4;j++){
        const x=(j-1.5)*W*.226
        b.face(x,1.419,.032,W*.218,2.313,shelf((j+(book?1:2))%4,.431))
        b.box(x-W*.113,1.459,.076,.075,2.748,.087,'56454c')
        b.box(x,1.948,.071,W*.239,.059,.074,'87786d')
        b.box(x,.22,.092,W*.231,.378,.196,'ab9277')
        b.cyl(x,2.596,.327,.097,.086,lit('ffce7c',-2.065),9)
      }
      b.box(0,2.945,.083,W+.129,.753,.258,board)
      const main=book?'文具・雑貨　みどりや':'KITA　BURGER'
      b.label(0,2.959,.226,W*.754,.548,main,cream,'',.334,0,0,book?'serif':'Arial')
      sunshade(b,0,2.682,.162,W*.962,.731,book?'2c8274':'d19549',book?'277468':'fff0cc',.312)
      for(const s of [-1,1])b.box(s*W*.463,1.348,.074,.166,2.703,.174,board)
      b.label(-W*.337,1.372,.106,.494,.753,book?'本日':'本店',cream,board,.139,0,0,'serif')
      b.box(W*.394,3.664,.49,.19,1.393,.971,rail)
      for(const side of [-1,1])b.label(W*.394+side*.103,3.671,.51,.836,1.292,book?'文具':'KITA',paper,board,.411,side*half)
    })
  }
  b.box(-W*.217,7.389,D*.224,1.477,.673,.752,'b7aaa4')
  b.box(-W*.217,7.788,D*.224,1.553,.091,.817,'6c636a')
  vent(b,-W*.217,7.331,D*.224+.384,1.221,.384)
}
function penguin(b:Kit){
  return b.art.make('kita-stamp-bird',60,88,d=>{
    d.fillStyle='#74c8d4';d.fillRect(0,0,60,88)
    d.fillStyle='#4c9fc3';d.fillRect(1,2,58,4)
    d.fillStyle='#d4edf0'
    for(let i=0;i<8;i++)d.fillRect(3+(i*131)%52,11+(i*97)%44,2,2)
    const pixel=(x:number,y:number,w:number,h:number,col:string)=>{d.fillStyle=col;d.fillRect(x,y,w,h)}
    const body='#30384e'
    pixel(19,16,22,43,body);pixel(16,22,28,34,body)
    pixel(14,29,32,21,body)
    for(let j=0;j<5;j++){
      pixel(12-2*j,31+3*j,5,6,body)
      pixel(43+2*j,31+3*j,5,6,body)
    }
    for(const x of [21,35]){
      pixel(x,25,4,5,'#f7f1d7');pixel(x+1,27,2,2,body)
      pixel(x-1,57,7,4,'#eb974b')
    }
    pixel(27,31,6,3,'#f0b950');pixel(29,34,2,2,'#ffce4c')
    pixel(21,41,18,16,'#f1f2dd');pixel(24,38,12,21,'#f5f2ec')
    pixel(22,11,16,7,'#edbd54')
    for(const x of [21,28,35])pixel(x,8,4,6,'#ffc75a')
    d.fillStyle='#ae4560';d.font='bold 11px Arial';d.textAlign='center';d.fillText('Penguin',30,72,57);d.fillText('Stamp Rally',30,83,58)
  },.104)
}
function shopLight(b:Kit,y:number,hook:number){
  b.rod([0,y-.271,0],[hook,y+.08,0],.052,rail,0)
  b.box(hook,y+.104,0,.426,.089,.392,rail)
  b.box(hook,y-.026,0,.369,.201,.337,lit('e2f7d7',-2.171))
}
function archway(w:World){
  const lampY=w.frame.y+4.661
  for(const s of [-1,1])for(const t of lampBays){
    if(s<0&&t===0)continue
    const a=gate(s*2.679,t),y=shimoY(...a)
    place(w,a,gateAngle,b=>b.section('Ichiban standard '+s+'/'+t,()=>{
      const h=lampY-y,hook=-s*.443
      b.box(0,h*.5,0,.162,h,.174,rail,.016)
      b.box(0,.52,0,.211,1.07,.219,'4d4d57',.021)
      b.box(0,1.136,0,.23,.053,.226,tin)
      b.box(0,h-.211,0,.294,.614,.327,'30475a',.02)
      if(t!==0)shopLight(b,h,hook)
      const flag=h-(t===0?.226:0)
      for(const v of [flag-.503,flag-1.683])b.box(-s*.386,v,.061,.897,.039,.059,tin)
      for(const v of [-1,1])b.face(-s*.431,flag-1.097,.066+v*.013,.708,1.129,{...penguin(b),wind:.028},v<0?PI:0)
      b.ao(0,.005,0,.621,.588,.568)
    },.44))
  }
  const foot=gate(-2.679,0)
  place(w,foot,gateAngle,b=>b.section('Ichiban entry post',()=>{
    const h=lampY-shimoY(...foot)
    b.box(0,h*.5,0,.18,h,.176,rail,.017)
    b.box(0,.518,0,.204,1.059,.208,'404453')
    b.box(0,h-.133,.025,.329,.673,.341,'33485c')
  },.48))
  const center=w.frame.local(...gate(0,0))
  const yaw=rad(gateAngle)-w.frame.angle
  // The span is four metres overhead. The measured lintel can occlude a
  // distant walker from a low angle, never the person directly underneath.
  const b=w.kit
  b.section('Ichiban: illuminated arch',()=>b.at(center[0],lampY-w.frame.y,center[1],yaw,()=>{
    b.box(0,-.201,0,5.822,.904,.249,'d9b378',.041)
    b.box(0,-.196,0,5.617,.77,.272,lit('fdf2d9',-.646))
    for(const s of [-1,1]){
      b.box(0,-.201+s*.473,0,5.906,.046,.289,rail)
      // Hang the lamps above the sign. A lamp crossing the lettering
      // obscured the last character of 一番街 in the entrance photograph.
      b.at(s*2.679,.543,0,0,()=>{
        b.box(0,-.25,0,.142,.511,.161,rail)
        shopLight(b,0,-s*.443)
      })
      b.at(0,0,s*.145,s<0?PI:0,()=>{
        b.label(-.084,-.292,0,4.813,.449,'SHIMOKITAZAWA','be753c','',.253,0,0,'Arial',45)
        b.label(1.897,.04,.008,1.122,.252,'一番街','fff5d8','ab493d',.216,0,0,'serif',34)
      })
      for(let j=0;j<3;j++)b.rod([s*2.679,-1.476+j*.171,0],[s*(1.769+j*.176),-.62,0],.023,rail,5)
    }
    for(let j=-6;j<=6;j++)b.oval(j*.404,-.711,0,.069,.05,.056,lit('ffd780',-2.871),6)
  }),{padding:.062,minOpacity:.24})
  const light:V3=[center[0],lampY-w.frame.y-.883,center[1]]
  const glowBall=glow(w,light,4.21,'ffeaaa',.194),lamp=w.light.lamp(light,'ffbc79',1.783,5.611)
  w.tune(()=>{glowBall.material.opacity=w.look.lights*.218;lamp.dim(w.look.lights*2.914)})
}
function vintageStand(w:World){
  // The rear rail is bolted to the existing brick parapet, not the path
  // behind it. A stitched banner leaves the view below open from the park.
  place(w,vintage(.542,-9.512),vintageAngle,b=>{
    for(const s of [-1,1]){
      const x=s*3.226
      b.box(x,2.026,0,.087,2.562,.091,rail)
      b.box(x,.793,0,.181,.099,.151,tin)
      b.box(x,3.346,0,.118,.104,.117,tin)
      b.rod([x,2.671,0],[s*2.586,3.254,0],.026,rail)
    }
    b.box(0,3.235,0,6.531,.073,.093,rail)
    b.box(0,2.717,0,5.168,.894,.049,paint('a44c3e','cloth'))
    for(const s of [-1,1]){
      b.at(0,0,s*.028,s<0?PI:0,()=>{
        b.label(0,2.806,0,3.745,.432,'下 北 沢　古 着 市',cream,'',.138,0,0,'serif')
        b.label(0,2.491,0,2.641,.195,'WEEKEND  MARKET',paper,'',.097)
        for(const k of [-1,1]){
          b.box(0,2.714+k*.398,0,5.132,.022,.009,'e8c891')
          b.box(k*2.149,2.737,0,.316,.316,.011,'f6d599',0,[0,0,PI/4])
        }
      })
      for(const k of [0,1,2])b.box(s*(.544+k*.921),3.197,0,.066,.171,.107,'efe6cb')
    }
  })
  for(let i=0;i<racks.length;i++){
    const [x,z,a,d]=racks[i]
    const yaw=vintageAngle+(d>a?90:0),mid=vintage(x,z)
    place(w,mid,yaw,b=>{
      if(i<3){
        b.at(0,0,0,0,()=>clothing(b,817+i*146,i===0?hoodieOffset:undefined),[Math.max(a,d)*.46,1,.917])
      }else{
        const span=Math.max(a,d),depth=Math.min(a,d)
        for(const s of [-1,1])for(const k of [-1,1])b.box(s*(span*.5-.086),.315,k*(depth*.5-.082),.063,.793,.063,'795441')
        b.box(0,.755,0,span,.095,depth,repeat('b48361','wood',2.16,.7))
        const cols=['67576e','647b95','f4ede5','a0534c','bfb990','c8a16f']
        for(let j=0;j<Math.floor(span/.416);j++){
          const num=1+(i+j)%3
          for(let n=0;n<num;n++)b.box(-span*.5+.243+j*.416,.849+.092*n,-.03,.383,.095,.444,paint(cols[(n+j+i)%cols.length],'cloth'),.021)
        }
        b.label(0,.657,depth*.5+.026,.761,.243,'1 点 ¥500','fce7cb','ab4f42',.105)
        b.ao(0,.015,0,span+.38,depth+.39,.484,true)
      }
    })
  }
}
export function ichiban(w:World){
  shopWalk(w)
  const loc=(p:V2)=>w.frame.local(...p),near=(x:number,z:number)=>loc(gate(x,z))
  const [x,z]=near(.19,3.68)
  walk(w,x,z,13.21,18.34,-5.9)
  archway(w)
  plot(w,stationers,gateAngle-90,8,7.042,7.82,'ichiban stationers',(b,a,d)=>greenAwning(b,a,d,true))
  plot(w,diner,gateAngle+90,4.904,6.425,7.82,'burger diner',(b,a,d)=>greenAwning(b,a,d,false))
  vintageStand(w)
  w.inspect('灰色连帽衫',...loc(hoodieStop),[
    '最外面那件连帽衫上印着一行红色的 DONDON。价签下面还压着一张「试穿请叫店员」。',
    '叫店员……可以用吉他代替我说话吗？'
  ],'旧衣摊的红字',1.582)
  w.inspect('企鹅集章旗',...near(2.127,-6.485),[
    '王冠、小短腿、比脸还大的白肚皮。每过一家小店，这只企鹅就换一个姿势。',
    '文具店留给它的印泥，是一盒刚刚打开的海蓝色。'
  ],'企鹅集章',1.384)
  w.friend(2,...near(-1.127,-6.361),1,['这条街很好逛。','从第一家唱片店到第二家唱片店，足够花掉一天。'])
  w.friend(1,...near(1.329,-9.704),3,['别落下琴包！我们说好先拍照，再逛旧衣摊的吧。'])
  w.friend(3,...near(-.721,-1.217),1,['看镜头的时候就当在跟台下打招呼。','……嗯，对一里同学来说，那个好像更难。'])
  const pose=(x:number,z:number,dir:number):[number,number,number]=>[...near(x,z),dir]
  const a=near(0,1.214)
  w.hot('在一番街合照',...a,{kind:'snap',bandPhoto:true,r:1.434,stamp:'一番街的企鹅旗',effect:()=>groupPortrait(w,[
    pose(-.533,1.908,0),pose(.502,1.78,0),pose(-1.613,1.747,1),pose(1.569,1.84,7)
  ],{target:[a[0],2.136,a[1]],width:12.36,pitch:13.1,fov:31.1,yaw:gateAngle-w.frame.yaw})})
  passer(w,12,[near(-1.853,-.215),near(-1.47,-3.68),near(-1.611,-10.31),near(-.034,-10.87),near(-.558,-5.73),near(-1.671,-2.16)],.945,.944)
  sunShaft(w,[-4.141,8.167,-6.133],[1.74,.011,1.977],1.693,.138)
}

/** A short damped rocker response, anchored at the last spring turn. */
function springToy(w:World,x:number,z:number,snail:boolean){
  const floor=w.height(x,z),b=w.kit
  b.at(x,floor,z,0,()=>{
    b.cyl(0,.038,0,.191,.067,'4f4954',12)
    const points:V3[]=[]
    for(let i=0;i<=44;i++){
      const a=i/44*PI*9
      points.push([.106*Math.cos(a),.049+.289*i/44,.106*Math.sin(a)])
    }
    b.wire(points,.026,'312c35',52,5)
    b.ao(0,.022,0,1.423,.778,.537)
    const rand=rng(snail?301:317)
    for(let i=0;i<24;i++){
      const t=rand()*2*PI,r=.235+rand()*.405
      b.flat(Math.cos(t)*r,.016,.635*Math.sin(t)*r,.067+.078*rand(),.039,rand()>.5?'b89573':'e6ca99',t)
    }
  })
  const g=w.moving(q=>{
    const clr=snail?'e8b838':'996145'
    q.box(0,.096,0,.791,.136,.371,clr,.061)
    q.box(0,.176,0,.508,.114,.349,metal(snail?'efb437':'86513f',.238),.046)
    q.box(0,-.004,0,.243,.091,.181,rail)
    q.rod([.281,.081,0],[.348,.453,0],.031,tin,8)
    q.rod([.348,.447,-.228],[.348,.447,.228],.03,rail,8)
    q.rod([.218,-.032,-.269],[.218,-.032,.269],.027,rail,8)
    if(snail){
      q.shape(0,0,0,[[-.412,.054],[-.534,.087],[-.41,.237],[.229,.237],[.284,.541],[.461,.522],[.454,.061],[.281,.004],[-.105,0]],.271,clr,.021)
      q.disc(-.342,.266,0,.286,.384,'4b7657',18)
      for(const s of [-1,1]){
        q.disc(-.342,.266,.202*s,.25,.029,'83a94e',21)
        const spiral:V3[]=[]
        for(let i=0;i<29;i++){
          const t=i*.401,r=.024+i*.00683
          spiral.push([-.344+Math.cos(t)*r,.265+Math.sin(t)*r,.223*s])
        }
        q.wire(spiral,.016,'456e51',32,5)
        q.rod([.347,.477,.071*s],[.412,.623,.096*s],.024,clr,7)
        q.oval(.413,.621,.096*s,.078,.088,.082,'403e32',8)
      }
    }else{
      q.oval(-.286,.194,0,.467,.358,.399,'925737',11)
      q.oval(.292,.379,0,.29,.456,.322,clr,10,[0,0,-.312])
      q.oval(.398,.563,0,.249,.219,.291,'b26940',10)
      q.oval(.538,.55,0,.103,.103,.13,'453a3b',7)
      for(const s of [-1,1]){
        q.oval(.314,.714,s*.072,.117,.241,.091,'85543d',9,[0,0,.336])
        q.disc(.426,.592,s*.145,.026,.027,'3d3431',8)
        for(let j=0;j<3;j++)q.disc(-.367+j*.093,.215+(j===1?.049:0),s*.192,.024,.018,'e5cf9f',7)
      }
    }
  })
  g.position.set(x,floor+.356,z)
  let wobble=12
  w.frames.push(dt=>{
    wobble=Math.min(wobble+dt,12)
    g.rotation.z=Math.sin(10.54*wobble)*Math.exp(-1.123*wobble)*.29
  })
  w.hot(snail?'推一推蜗牛':'推一推小鹿',x,z,{kind:'inspect',r:1.393,
    lines:snail?['蜗牛向前扑了一下，停在原地。','也许这就叫原地巡演。']:['小鹿的弹簧发出很短的一声。隔壁的蜗牛好像跟着点了点头。'],
    effect:()=>{wobble=0;w.playNote(snail?60:67,.263,.147)}})
}
export function donguri(w:World){
  walk(w,.1,3.426,12.037,19.798,-.511)
  rockers.forEach(([x,z],i)=>springToy(w,...w.frame.local(x,z),i===0))
  w.friend(2,-2.14,2.047,1,['对了，宣传照总得有点反差。','比如摇滚乐队，配蜗牛。'])
  w.friend(1,-0.031,-0.726,0,['定时十秒。跑回来以后，大家一起看这边！'])
  w.friend(3,1.758,0.646,7,['树荫底下的光好柔和。','其实刚才大家都没看镜头的那一张，我也很喜欢。'])
  const a=[0.14,2.918] as V2,m=[0.193,1.251] as V2
  w.hot('架好相机',...a,{kind:'snap',bandPhoto:true,stamp:'摇摇晃晃的宣传照',r:1.322,effect:()=>groupPortrait(w,[
    [-0.379,0.54,0],[0.771,0.606,0],
    [...w.frame.local(...rockers[0]),2,'bench',.138],[...w.frame.local(...rockers[1]),2,'bench',.138]
  ],{target:[m[0],1.149,m[1]],width:8.884,pitch:9.325,yaw:-3.816})})
  const [u,v]=[-0.004,-2.48] as V2
  canopyShade(w,u,v,7.15,5.45,192)
  sunShaft(w,[u-3.226,7.424,v-.246],[u+1.827,.073,v+4.071],1.394,.107)
  w.inspect('读公园告示',11.676,0.297,['周日，早上六点半，广播体操。','招募在场地一角替大家按下快门的人。'],'告示板上的招募',1.27)
  w.inspect('翻看帆布袋里的相册',2.074,-0.804,['封面上用圆珠笔写着「宣传照候选」。','第一张是蜗牛。第二张，是蜗牛的背面。'],'候选一号',.961)
  w.inspect('看树下的长椅',-2.098,5.167,['椅背上有两行浅浅的铅笔字。','「招募鼓手。」「这里也有一个。」'],'树下的留言',1.197)
}
