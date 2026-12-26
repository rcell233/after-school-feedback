import {innFront} from './seasideInn'
import type {Kit} from '../engine/geometry'
import type {Sight} from '../engine/sight'
import {PI} from '../engine/math'
import {lit,metal,paint,repeat,sticker} from '../engine/art'
import {sunshade,projectingSign,lantern} from '../scenes/shops'
import {foliage} from '../scenes/green'
import type {Volume} from './mass'
import {iron,cream,cypress,shade,ink,dark,tin,type Colours} from './housingStyle'
import {stockWall} from './interiorArt'
import {soundWall} from './interiorSound'
import {goods} from './interiorStock'
import {cabinet,reveal,welcome} from './interiorJoinery'
import {bathGate,steamMark,teaEaves} from './roofPortal'
import {doorstep,sill,type Grade} from './housingGrade'

function publicNote(m:Volume){
  if(m.lot.seed===2149)return '料金表'
  if(m.lot.seed===2167)return '録音中'
  switch(m.lot.kind){
    case 'fish':return '売 切 れ'
    case 'mart':return '配達中です'
    case 'clinic':return '本日休診'
    case 'inn':return '本日満室'
    case 'laundry':return '集 配 中'
    case 'food':return m.lot.seed===57?'仕 込 中':'準 備 中'
    default:return '本日休業'
  }
}
function blade(m:Volume){
  // The three laneside workshops face east. Put the blade beyond the
  // sunshade on the far jamb, readable in both directions along the lane.
  if(m.lot.interior&&m.lot.kind!=='records'&&m.access)
    return {x:m.access.end+.32,y:3.42,z:1.29,h:1.412}
  if(m.sides[0].clearance<=2.26||m.width<=3.561)return
  return {x:(m.width*.5-.157)*(m.lot.seed%2?1:-1),y:m.floors>1?4.121:2.819,z:.666,h:1.059}
}
// Register even during packet replay. The wall, shop name, side sign
// and sunshade have separate sightlines and share a physical parent.
export function frontLayers(s:Sight,m:Volume,parent:number){
  if(!m.isShop||m.lot.kind==='bath')return
  const add=(name:string,u:number,d:number,w:number,depth:number,low:number,high:number,overhead=false)=>{
    const [x,z]=m.point(u,d)
    return s.register({label:m.lot.kind+'/'+m.lot.seed+' · '+name,
      boxes:[[x,z,w,depth,m.foundation+low,m.foundation+high,m.yaw]],
      attachedTo:parent,overhead,padding:.113,releasePadding:.22,hold:.34})
  }
  if(m.lot.kind==='inn'&&!m.access){
    // The fascia, rafters and pendants share a physical frame.
    const shade=add('gallery',0,.511,m.width,1.088,m.ceiling-1.382,m.ceiling+.088,true)
    return {shade,name:shade,side:undefined}
  }
  const tag=blade(m)
  const tea=m.lot.kind==='tea'
  return {
    shade:add('eaves',0,tea?.53:.472,m.width-.132,tea?1.073:.992,tea?1.965:2.091,2.833,true),
    name:add('name',0,.196,m.width-.105,.426,m.ceiling-.337,m.ceiling+.425),
    side:tag?add('blade',tag.x,(tag.z+.381)/2,.261,tag.z+.424,tag.y-tag.h*.5,tag.y+tag.h*.5):undefined
  }
}
function lightBox(b:Kit,m:Volume,c:Colours){
  const {width:W,ceiling:h,lot:{kind}}=m
  const {accent,second,name}=c
  const w=Math.min(W-.164,name.length*.549+1.316)
  const wrap=kind==='clinic'||kind==='repair'||kind==='fish'||kind==='mart'||kind==='laundry'
  const sign=Math.min(.691,Math.max(.497,W*.146))
  const x=wrap?-.123:0,y=h+.027
  b.box(0,y,.16,wrap?W-.03:w+.084,sign+.073,.381,c.header,.018)
  b.box(x,y,.361,wrap?W-.041:w,sign,.061,lit(accent,-.694))
  b.label(x,y+.072,.402,w-.257,sign*.811,name,cream,'',.399,0,0,wrap?'Yu Gothic':'serif',48)
  b.label(x,y-sign*.337,.406,w*.773,sign*.29,second,'fff2ce','',.407,0,0,'Georgia',24)
  for(let j=0;j<(W<3.9?2:3);j++){
    const u=(j-(W<3.9?.5:1))*w*.336
    b.rod([u,y+sign*.57,.19],[u,y+sign*.57,.66],.023,iron,6)
    b.cyl(u,y+sign*.55,.66,.089,.086,iron,8)
    b.cyl(u,y+sign*.55-.054,.66,.076,.034,lit('ffe6ad',-2.719),8)
  }
}
function glazing(b:Kit,m:Volume,c:Colours,a:number,d:number,closed:boolean){
  const w=d-a
  if(w<.12)return
  const tall=m.lot.kind==='nursery'||m.lot.kind==='studio'
  b.at((a+d)/2,0,0,0,()=>{
    const sill=tall?.206:.632
    if(closed){
      b.box(0,sill/2,-.064,w,sill,.156,c.header)
      b.box(0,sill,.018,w,.092,.232,cypress)
    }
    const count=Math.max(1,Math.round(w/1.236))
    for(let j=0;j<=count;j++)b.box((j/count-.5)*(w-.049),1.53,.027,.071,2.442,.096,c.header)
    b.box(0,2.538,.024,w,.093,.121,c.header)
    b.box(0,2.196,.022,w,.069,.107,c.header)
    if(closed){
      b.face(0,(sill+2.59)/2,.011,w-.076,2.59-sill,stockWall(b,m,w-.076,2.59-sill))
      for(let j=0;j<count;j++){
        const x=(j-(count-1)/2)*w/count
        if(m.lot.kind==='fish'||m.lot.kind==='food'){
          b.box(x,.901,.086,.381,.381,.108,metal('e1d2b5'))
          b.label(x,.902,.148,.344,.281,m.lot.kind==='fish'?'地魚':j%2?'名物':'自慢','b54137','fff1c3',.163)
        }
      }
    }else if(w>.591){
      // A low display in each lateral window. The middle remains completely
      // clear, with a view across the sales floor from the pavement.
      const h=tall?1.019:.682
      const span=w-.093
      const display=stockWall(b,m,span,h)
      b.box(0,sill+h*.5,-.109,span,h,.109,c.header)
      b.face(0,sill+h*.5,-.034,span,h,display)
      b.box(0,sill+h,-.066,w,.056,.193,cypress)
      b.box(0,sill+h-.042,.028,w-.122,.031,.035,lit('ffe1a1',1.158))
      if(w>1.041&&(m.access!.door[0]>0?a<0:a>0)){
        const s=m.lot.kind==='nursery'?'花の苗':c.tenant==='photo'?'証明写真':c.tenant==='sound'?'予約受付':
          c.tenant==='fishing'?'釣り餌':c.tenant==='marine'?'船具':c.tenant==='luthier'?'弦交換':'営業中'
        const u=w*.369
        b.line([[u-.132,1.451,.052],[u,1.587,.046],[u+.132,1.473,.052]],.007,tin,4)
        b.label(u,1.411,.077,.378,.163,s,cream,c.accent,.291,0,.07,'serif',27)
      }
    }
  })
}
function bath(b:Kit,m:Volume,c:Colours){
  const W=m.width
  b.box(0,1.359,-.023,4.954,2.749,.071,dark)
  for(let i=-1;i<=1;i++){
    const x=i*1.491
    b.box(x,1.213,.031,1.39,2.353,.041,c.header)
    b.face(x,1.391,.057,1.31,1.899,paint('9e8578','glass',.047,-1.251))
    for(let j=-3;j<=3;j++)b.box(x+j*.166,1.388,.079,.037,1.94,.035,dark)
  }
  for(const s of [-1,1]){
    const x=s*W*.362
    b.box(x,1.413,.093,1.278,1.856,.114,c.header)
    b.face(x,1.44,.157,1.097,1.618,sticker(s===1?7:4))
    b.box(s*2.736,1.466,.079,.239,2.933,.198,dark)
    b.box(s*2.736,2.653,.283,.43,.201,.454,cypress)
    lantern(b,s*2.188,2.244,.44,'ゆ','e14a37',.782)
  }
  bathGate(b,c)
  b.box(0,2.574,.137,3.727,.077,.077,cypress)
  for(let j=-2;j<=2;j++){
    const x=j*.693
    b.face(x,2.024,.128,.669,1.042,{...paint(c.accent,'cloth',.083,-.213),wind:.021})
    if(Math.abs(j)===2)b.face(x,2.092,.152,.443,.41,steamMark(b))
    else b.label(x,2.136,.152,.527,.523,c.name[j+1],cream,'',.294,0,0,'serif')
    b.box(x,1.728,.159,.659,.026,.022,'ceb48a')
  }
  b.box(0,1.07,.128,1.084,.264,.053,shade)
  b.label(0,1.077,.161,.986,.224,'準 備 中',cream,'',.288)
}
export function shopFront(b:Kit,m:Volume,c:Colours,front:ReturnType<typeof frontLayers>,grade:Grade=()=>-.058){
  const {width:W,access,lot:{kind,seed},ceiling:E}=m
  if(kind==='bath'){bath(b,m,c);return}
  if(!front)throw Error('Missing storefront '+seed)
  if(kind==='inn'&&!access){innFront(b,m,c,grade,front.shade);return}
  const clear=access??{start:-.53,end:.53}
  if(kind==='warehouse'||kind==='shutter'){
    const h=Math.min(grade(-W*.46),grade(W*.46),grade(0))+.039
    b.box(0,1.371+h*.5,.042,W-.354,2.787-h,.137,iron)
    b.face(0,1.375+h*.5,.117,W-.487,2.684-h,repeat('a5a4a8','blinds',1,1.791,.366))
    b.box(0,h+.083,.133,W-.451,.124,.08,iron)
    b.box(0,2.733,.133,W-.333,.157,.18,metal(c.accent))
    b.label(0,1.401,.129,Math.min(2.553,W-.811),.398,kind==='shutter'?'定 休 日':'関係者以外立入禁止',cream,c.accent,.134)
  }else{
    glazing(b,m,c,-W/2,clear.start,!access)
    glazing(b,m,c,clear.end,W/2,!access)
    if(!access){
      const offset=sill(grade,0,1.097)
      doorstep(b,grade,0,1.104,offset)
      if(offset<-.034){
        b.box(0,2.356+offset*.5,.073,1.088,-offset+.012,.093,c.header)
        if(offset<-.174)b.face(0,2.351+offset*.5,.124,.968,-offset-.08,paint('9e9daf','glass',.337,-.292))
      }
      b.at(0,offset,0,0,()=>{
        b.box(0,1.177,.09,1.097,2.349,.076,c.header)
        b.face(0,1.436,.137,.938,1.617,paint('65727a','glass',.389,-.697))
        b.box(.331,1.018,.147,.046,.629,.067,metal('d9b98a'))
        b.label(0,1.713,.146,.683,.224,publicNote(m),cream,c.accent,.106,0,.041)
      })
    }else{
      for(const x of [clear.start,clear.end])b.box(x,1.352,.047,.103,2.711,.146,c.header)
      b.box(0,(E+2.457)/2,-.024,W,E-2.457,.192,c.header)
      b.box(0,2.531,.041,W,.067,.094,tin)
    }
  }
  b.sight.part(front.shade,'shell',()=>{
    if(kind==='tea'){
      teaEaves(b,m,c)
    }else if(kind!=='warehouse'&&kind!=='shutter'&&kind!=='boathouse'&&kind!=='studio'&&kind!=='clinic'){
      const white=kind==='bakery'||kind==='cafe'||kind==='fish'||kind==='food'||kind==='laundry'
      sunshade(b,0,2.588,.113,W-.216,.851,c.accent,white?'f5deb5':c.accent,.331)
    }else{
      b.box(0,2.718,.332,W-.079,.161,.746,metal(c.trim))
      b.box(0,2.728,.713,W-.052,.162,.063,tin)
      b.box(0,2.622,.553,W*.644,.034,.108,lit('fff9d5',-2.274))
    }
  })
  if(seed===2149||seed===2167){
    const recording=seed===2149
    // The rates are mounted to the recording room door. A grease pencil
    // and an erased slot distinguish the practice room next door.
    b.box(0,.985,.157,.77,.962,.051,dark)
    b.face(0,.985,.192,.707,.894,cream)
    b.label(0,1.301,.201,.667,.179,recording?'学 生 料 金':'本日の予約',cream,c.accent,.138,0,0,'serif',26)
    for(let i=0;i<4;i++){
      const y=1.103-.129*i
      b.face(0,y-.067,.199,.613,.009,c.accent)
      const item=recording?['12:00 — 18:00','1h    ¥ 900','学割 +30min','学生証提示'][i]:
        ['14:00   ×','15:00   ×','16:00   ○','17:00   ×'][i]
      b.label(0,y,.207,.609,.106,item,!recording&&i===2?'a84431':ink,'',.097)
    }
    if(recording){
      b.disc(.786,1.862,.142,.239,.09,iron,14)
      b.disc(.786,1.862,.194,.212,.038,cream,14)
      b.line([[.877,2.017,.226],[.786,1.862,.225],[.677,1.843,.225]],.014,ink,5)
    }else{
      b.box(-.187,.594,.236,.311,.037,.033,'447b74')
      b.box(0,.558,.202,.769,.033,.159,tin)
    }
  }
  b.sight.part(front.name,'shell',()=>lightBox(b,m,c))
  const tag=blade(m)
  if(tag&&front.side!==undefined)b.sight.part(front.side,'shell',()=>
    projectingSign(b,tag.x,tag.y,tag.z,c.badge,c.accent,cream,-1,tag.h))
}

export function salesFloor(b:Kit,m:Volume,c:Colours){
  const {width:W,depth:D,lot:{kind},wall}=m,a=m.access!
  const ww=W-wall*2,q=a.counter,d=a.depth
  const stock=stockWall(b,m,ww-.081,2.358)
  const greenhouse=kind==='nursery'
  b.rooted(0,0,0,-1,()=>welcome(b,m,c))
  // This low part remains visible even when the camera looks over the
  // stock room. Everything on top stays attached to a bench or a bracket.
  const backH=.578
  b.box(0,backH/2,-(D+d)/2,W-.038,backH,D-d+.013,c.header)
  b.box(0,backH-.012,-(D+d)/2,W-.032,.062,D-d+.035,repeat(c.trim,'floor',ww/1.853,(D-d)/1.312))
  if(greenhouse){
    const n=Math.max(3,Math.round(ww/1.052))
    for(let j=0;j<n;j++){
      const x=(j-(n-1)*.5)*ww/n
      b.box(x,backH+.154,-(D+d)/2,ww/n-.037,.279,.587,cypress)
      b.face(x,backH+.382,-(D+d)/2,ww/n-.023,.491,foliage(4,'c4e18a',.011))
    }
  }else{
    // Wrapped deliveries and empty return crates along the packing bench.
    const n=Math.max(2,Math.floor(ww/1.981)),z=-d-Math.min(.611,(D-d)*.5)
    for(let j=0;j<n;j++){
      const x=(j-(n-1)/2)*ww/n,h=.211+(j%3)*.069
      b.box(x,backH+.019+h/2,z,.652,h,.483,j%2?'b68257':'c49867')
      b.box(x,backH+.023+h,z,.121,.009,.481,'e5ba8c')
      b.box(x-.195,backH+.022+h,z+.058,.183,.008,.113,'ecdab7')
      b.box(x+.598,backH+.124,z,.446,.209,.381,metal(c.trim))
      b.box(x+.598,backH+.228,z,.457,.038,.391,metal(c.accent))
    }
  }
  b.box(0,.427,-q-.28,ww,.854,.56,repeat(c.trim,'wood',ww/1.219,.838,.197))
  b.box(0,.874,-q-.233,ww,.113,.605,cypress,.012)
  b.box(0,.756,-q+.036,ww-.04,.061,.037,metal('d79b57'))
  b.at(0,0,-q,0,()=>cabinet(b,m,c,ww))
  b.ao(0,.003,-q,ww*1.21,1.169,.641,true)
  b.at(0,.931,-q-.257,0,()=>goods(b,m,c,ww,stock))
  // Terminate the side returns inside the front case. Running them to
  // z=0 puts their end grain in the same plane as the plaster jambs.
  const run=d-wall+.018
  for(let s of [-1,1]){
    b.box((ww/2+.073)*s,.378,-d+run*.5,.149,.775,run,c.header)
    b.box((ww/2+.073)*s,.795,-d+run*.5,.151,.059,run,cypress)
    b.ao(ww*.5*s,.007,-d*.5,.727,d*1.28,.372,true)
  }
  for(const [left,right] of [[-W/2,a.start],[a.end,W/2]]){
    const x=(left+right)/2,sill=greenhouse||kind==='studio'?.218:.643
    // Front board laps the plaster by 18 mm, under the sill overhang.
    b.box(x,sill/2,(.018-wall)*.5,right-left,sill,wall+.018,c.header)
    b.box(x,sill,-.031,right-left,.079,.217,cypress)
    if(greenhouse){
      const n=Math.max(2,Math.floor((right-left)/.367))
      for(let j=0;j<n;j++){
        const u=left+(j+.5)*(right-left)/n
        b.face(u,.61,.015,.382,.754,foliage(3,'d3d6a3',.027),PI)
      }
    }
  }
  if(kind!=='studio')reveal(b,m,c,stock)
}

export function displayWall(b:Kit,m:Volume,c:Colours){
  const {width:W,depth:D,lot:{kind},wall}=m,a=m.access!
  const ww=W-wall*2,q=a.counter,d=a.depth
  const stock=stockWall(b,m,ww-.081,2.358)
  b.box(0,1.657,-(D+d)/2,W-.038,2.134,D-d+.013,c.header)
  b.box(0,2.712,-(D+d)/2,W-.032,.062,D-d+.035,repeat(c.trim,'floor',ww/1.853,(D-d)/1.312))
  if(c.tenant==='sound'||c.tenant==='luthier')soundWall(b,c,ww,d)
  else b.face(0,1.477,-d+.041,ww-.081,2.358,stock)
  const N=Math.max(1,Math.floor(ww/1.431))
  for(let j=0;j<N;j++){
    const x=(j-(N-1)/2)*ww/N
    b.box(x,2.556,-q-.193,ww/N-.066,.162,.671,c.header)
    b.box(x,2.459,-q-.037,ww/N-.312,.039,.118,lit('ffde98',1.621))
  }
  if(kind!=='repair'&&kind!=='studio'&&kind!=='boathouse')
    b.label(0,2.296,-d+.066,Math.min(ww-.277,1.627),.242,c.second,cream,c.accent,.157)
}

export function photoWall(b:Kit,m:Volume,c:Colours){
  reveal(b,m,c,stockWall(b,m,m.width-2*m.wall-.081,2.358))
}
