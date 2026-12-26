import type {World} from '../world/world'
import {half,PI} from '../engine/math'
import {lit,metal,paint,repeat} from '../engine/art'
import {baitShop} from '../city/hakkei'
import {outdoor,sunShaft} from './outside'
import {canopyShade} from './green'
import {animal} from './animals'
import {teaCourt} from './teaCourt'
import {passer,groupPortrait} from './extras'

/** These are local cameras, inhabitants and stories; the public street
 * underneath is identical whichever place happens to own the caption. */
function place(w:World,width:number,pitch:number,yaw:number,height=1.62,pan=-.621){
  const m=w.city!.plan.marks.find(m=>m.id===w.id)!
  const [x,z]=m.focus
  w.entry={x,z,dir:0}
  w.camera([x,w.height(x,z)+height,z+pan],width,pitch,yaw,{fov:26.731,followX:.946,followZ:.95,xMin:x-38,xMax:x+38,zMin:z-37,zMax:z+37})
  outdoor(w,{center:[x,2,z],span:32,falloff:1.086,blur:1.402})
}

export function saka(w:World){
  place(w,16.429,24.813,-7.318,1.97,-.74)
  canopyShade(w,-5.42,36.261,6.611,5.34,445)
  w.restSeat('山坡上的长椅',-15.855,37.192,{r:1.271,stamp:'第十三级台阶',
    seat:[-15.861,37.127],exit:[-15.845,36.423],lift:.086,
    lines:['上来时，一共走了十三级。','有一户人家的屋顶上，晾起了一件粉色的运动服。']})
  w.hot('投一枚硬币',-9.638,33.916,{kind:'snap',r:1.342,stamp:'从坡顶看过去',effect:()=>{
    w.playNote(91,.451,.064)
    const a=w.player
    const poses:Parameters<typeof groupPortrait>[1]=[]
    poses[a.who]=[-9.697,34.311,4]
    groupPortrait(w,poses,{target:[-7.011,5.56,26.37],width:19.779,pitch:11.171,yaw:-5.171})
  }})
  w.inspect('地藏堂的围兜',-3.884,36.513,['有人在红布边上缝了一朵歪歪的小花。','绳结藏在后头，一点也淋不到雨。'],undefined,1.387)
  passer(w,13,[[-19.5,34.5],[-14.813,34.932],[-12.206,33.461],[-12.156,22.022,1.181],[-12.156,33.492],[-14.813,34.16,5,4]],1.019,.912)
}
export function canal(w:World){
  place(w,17.881,27.179,-17.343,1.424,-.691)
  w.hot('敲敲栏杆',42.18,1.557,{kind:'listen',stamp:'水门小调',r:1.275,lines:['锈迹斑斑的地方音低一点。','顺着桥往前敲，正好拼成了一小节。'],
    effect:()=>[76,72,69,67,69].forEach((n,i)=>w.pluck(n,.761,.111,i*.176,.806,.088,-.6+i*.299))})
  passer(w,12,[[32.244,2.597],[40.229,2.371,3.918,4],[51.368,2.714],[53.2,3.4,5,2],[43.328,3.93,2,4],[33.303,3.721]],1.115,.945)
  w.inspect('看晾网的结',33.779,-1.426,['缠满浮子的尼龙网上挂着一枚红色的拨片。','它跟着风，一下又一下敲着毛竹。'],'漂来的红拨片',1.44)
}
function tackleShed(w:World){
  const b=w.kit
  const cedar=repeat('987256','wood',2.6,1.4,.18),trim=paint('5b453a','wood',.22)
  const tin=repeat('4d6b7a','siding',3.4,1.8,.28),iron=metal('464d56',.52)
  const cream='f5ebd4',rope='b89464',buoy='e66844'
  // The sill and pilings stay in the deck. Cut the boarded shop, stock,
  // awning, and shopkeeper as one unit when seen from behind the pier.
  const oak=paint('b98d62','wood',.16),marine='345269'
  const [cx,cz]=baitShop
  b.box(cx,.094,cz,4.04,.12,2.44,repeat('8e8880','concrete',2.4,1.5))
  b.ao(cx,.041,cz,4.6,3.2,.51,true)
  const shop=b.section('潮見釣具',()=>b.at(cx,.034,cz,0,()=>{
    b.box(0,.22,0,3.94,.21,2.31,trim)
    b.box(0,1.24,-1.108,3.92,2.08,.104,cedar)
    for(const s of [-1,1]){
      b.box(s*1.91,1.24,0,.1,2.08,2.32,cedar)
      for(const k of [-1,1])b.box(s*1.94,1.22,k*1.14,.12,2.14,.12,trim)
      for(const y of [.35,1.92])b.box(s*1.97,y,0,.06,.072,2.32,trim)
      // Rear storm shutters with a cross brace and a small tide gauge.
      b.box(s*.93,1.344,-1.193,1.267,.67,.088,trim)
      for(let i=0;i<5;i++)b.box(s*.93,1.105+i*.117,-1.26,1.189,.096,.061,oak,0,[.16,0,0])
      b.rod([s*1.84,.36,-1.22],[s*.39,1.967,-1.22],.033,iron,5)
      b.box(s*2.012,1.26,-.66,.044,1.433,.164,cream)
      for(let i=0;i<8;i++)b.box(s*2.039,.668+i*.17,-.66,.015,.077,.159,i%2?buoy:marine)
      b.box(0,2.62,s*.72,4.46,.08,1.62,tin,0,[s*.32,0,0])
      b.box(0,2.34,s*1.462,4.48,.127,.124,trim)
      for(let i=-3;i<=3;i++)b.box(i*.63,2.658,s*.72,.036,.041,1.628,iron,0,[s*.32,0,0])
      for(let k=0;k<7;k++)b.box(s*1.917,2.324+k*.083,0,.106,.085,2.376-k*.362,cedar)
    }
    b.box(0,2.24,0,4.04,.1,2.42,trim)
    b.box(0,2.92,0,4.52,.11,.16,iron)
    // Leave a real 1.94 m service opening between the timber panels.
    for(const [x,y,wid,h] of [[-1.655,1.24,.61,2.08],[1.275,1.24,1.37,2.08],
      [-.38,.535,1.94,.67],[-.38,2.172,1.94,.216]])b.box(x,y,1.1,wid,h,.12,cedar)
    for(const s of [-1,1]){
      b.box(-.38+s*.975,1.445,1.16,.084,1.291,.189,trim)
      b.box(-.38+s*.78,.68,1.3,.07,.38,.26,trim)
    }
    b.box(-.38,.88,1.288,2.137,.08,.473,oak)
    b.box(-.38,2.04,1.156,2.137,.108,.183,trim)
    b.box(-.38,1.978,.927,1.737,.036,.074,lit('fff2c5',.44))
    // Open stock shelf. Two sizes of line spools and hand-painted floats.
    b.box(-.38,1.32,-.436,2.17,1.53,.081,paint('754939','wood',.19))
    for(let j=0;j<3;j++){
      const y=.838+j*.384
      b.box(-.38,y,-.202,2.17,.047,.398,oak)
      for(let i=0;i<10;i++){
        const x=-1.295+i*.204,r=.057+(i*j%3)*.013
        const thread=[cream,'71c6c6',buoy,'edbd59'][(i+j*3)%4]
        b.cyl(x,y+.137,-.118,r,.183,thread,7)
        for(const h of [.073,.205])b.cyl(x,y+h,-.118,r+.013,.024,trim,7)
      }
    }
    for(let i=0;i<4;i++){
      const x=-1.26+i*.117,y=1.421+(i%2)*.174
      b.rod([x,y,1.233],[x,2.04,1.233],.006,trim,4)
      b.oval(x,y,1.233,.073,.199,.073,i%2?'41ada6':buoy,6)
      b.cyl(x,y+.012,1.233,.039,.038,cream,6)
    }
    b.box(.316,.984,1.294,.373,.136,.182,marine)
    b.label(.316,.991,1.397,.347,.111,'青イソメ',cream,marine,.17)
    // Shortened, raised valance keeps the clerk's eyes above the sill
    // at the quay's three-quarter camera elevation.
    b.box(-.38,2.202,1.449,2.16,.051,.713,repeat('3b6f8a','cloth',2,1,.14),0,[.187,0,0])
    for(let i=-4;i<=4;i++){
      const x=-.38+i*.24
      b.box(x,2.071,1.804,.24,.128,.04,i%2?cream:marine)
      if(i%2)b.box(x,2.231,1.449,.239,.009,.713,cream,0,[.187,0,0])
    }
    for(const s of [-1,1])b.box(-.16+s*.74,2.42,1.47,.06,.34,.06,iron)
    b.box(-.16,2.56,1.52,1.98,.44,.07,trim,.015)
    b.label(-.16,2.56,1.565,1.84,.34,'潮 見 釣 具','fdf3d8','294d63',.22)
    b.box(1.18,1.106,1.197,.96,1.86,.08,paint('7e5a41','wood',.22))
    b.box(1.18,1.42,1.244,.66,.68,.03,paint('86a5b5','glass',.45,-.35))
    for(let i=-1;i<=1;i++)b.box(1.18+i*.176,1.42,1.267,.024,.69,.036,trim)
    b.box(.82,1.02,1.261,.05,.24,.05,iron)
    b.box(1.2,1.205,1.314,.438,.174,.038,oak)
    b.label(1.2,1.208,1.338,.414,.151,'営業中',marine,cream,.12)
    b.cyl(1.74,.38,1.28,.21,.68,paint('8c6042','wood',.24),10)
    for(const y of [.2,.54])b.cyl(1.74,y,1.28,.22,.04,iron,10)
    for(let i=0;i<4;i++){
      const rx=1.66+i*.055,rz=1.24+(i%2)*.07
      b.rod([rx,.32,rz],[rx-.16+i*.153,2.12+i*.052,rz+.028],.013,paint(i%2?'c8a165':'a47c48','wood'),5)
    }
    b.box(-1.58,.24,1.32,.56,.44,.44,paint('4a7c99','wood',.18))
    b.box(-1.54,.58,1.3,.46,.28,.38,paint('c29a6b','wood',.2))
    b.oval(-1.26,.146,1.36,.28,.28,.28,buoy,9)
    b.oval(-1.02,.126,1.42,.24,.24,.24,'4ca69e',9)
    b.rod([.811,2.186,1.183],[.811,2.186,1.41],.019,iron,5)
    b.cyl(.811,2.054,1.41,.084,.212,lit('ffdfa6',-1.8),8)
    for(const y of [1.947,2.16])b.cyl(.811,y,1.41,.104,.033,iron,8)
  }),{padding:.507,releasePadding:.186})
  const clerk=w.actor(11,cx-.33,cz+.847,0,1.059)
  clerk.solid=false;clerk.lift=.325;clerk.contact.visible=false
  w.counterSections.push({actor:clerk,slot:shop,owner:shop})
  const lantern=w.light.lamp([cx+.811,2.076,cz+1.56],'ffc97d',1.6,5.2)
  w.tune(m=>lantern.dim(m==='day'?.45:m==='sunset'?2.2:3.4))
  // Coastal mooring bollards & hanging rubber boat fenders along the quay rim.
  for(const [bx,bz] of [[55.16,-3.2],[55.16,.5],[55.16,3.8],[52.6,-5.18]] as [number,number][]){
    b.box(bx,.06,bz,.32,.12,.32,iron)
    b.cyl(bx,.24,bz,.1,.32,iron,9)
    b.cyl(bx,.4,bz,.13,.07,iron,9)
    b.ring(bx,.16,bz,.15,.035,rope,[half,0,0],10)
  }
  for(const fz of [-2.0,-.2,1.6,3.4]){
    b.cyl(55.56,-.22,fz,.14,.46,metal('383c42',.2),9)
    b.rod([55.44,.04,fz],[55.56,-.04,fz],.018,rope,5)
  }
}
export function boatyard(w:World){
  place(w,15.292,23.017,10.946,2.127,-.643)
  tackleShed(w)
  w.hot('给鱼竿找根弦',baitShop[0]-.38,baitShop[1]+1.9,{kind:'listen',r:1.55,h:1.32,stamp:'小屋的鱼钩',
    lines:['「断掉的弦拿来钓鱼？」老板在窗口后陷入了沉思。','「六弦倒是能勾住我的针织衫。」他笑着指指袖口的一根毛线。'],
    effect:()=>[40,47,52].forEach((n,i)=>w.pluck(n,.625,.082,i*.181,.696,0,-.058))})
  w.inspect('红白风向袋',54.6,-3.6,['风把红白条纹撑得鼓鼓的，也沿着我的袖管，一直吹到肩膀上。'])
  w.restSeat('等一艘船',53.6,4.5,{r:1.363,seat:[53.6,4.6],exit:[53.6,3.9],lift:.078,lines:['船底撞在轮胎上，声音又空又圆。']})
  animal(w,2,[[52.2,-1.5],[50.4,-.8],[50.8,2.6],[52.8,1.4]],'给猫闻闻手心',1.11)
  passer(w,12,[[49.2,-1.2,3,3],[49.1,3.4],[52.5,3.1,6.283,0],[49.2,2.4]],.839,.931)
}
export function sento(w:World){
  place(w,17.257,18.961,5.139,2.526,-.654)
  w.hot('弹开汽水瓶珠',-28.902,-1.374,{kind:'rest',r:1.24,stamp:'蓝色玻璃珠',effect:()=>{
    w.playNote(91,.164,.108)
    w.pluck(75,.169,.086,.111,.778,.103)
    w.pluck(79,.276,.059,.256,.473,-.196)
  },lines:['啵。','玻璃珠掉了进去。每喝一口，都要先把它拨开。']})
  w.inspect('鞋柜的木牌',-36.774,-1.462,['有个小学生个子不够高，把写着「69」的木牌挂回了「96」的位置。'],undefined,1.153)
  passer(w,13,[[-27.967,-.112,3.731,4],[-28.638,1.973],[-40.138,2.108],[-40.123,-7.557,1.92],[-41.197,2.923],[-28.245,3.487]],.877,.943)
  sunShaft(w,[-38.767,6.782,-2.496],[-35.687,.112,2.301],1.985,.149)
}

function marketRoof(w:World){
  const b=w.kit,x=-48.906,north=-13.95,run=2.09
  const iron=metal('36565e'),cap=metal('8b9c93'),brass=metal('bc935c')
  // Each shop shades its own crates. The two metre skylight above the
  // aisle keeps the paving, the arcade exits and shoppers in the same
  // view. No row of trusses has to switch off as the player walks.
  for(const side of [-1,1]){
    // The frame stands on its own shoes even when the neighbouring
    // shop's upper storey is cut by a view from the main road.
    const first=side>0?2:0
    for(const j of [0,2,4,5]){
      if(j<first)continue
      const u=x+side*2.297,z=north+j*run+(j===5?-.059:.059)
      b.section('Hirakata · canopy post '+j+'/'+side,()=>{
        b.box(u,1.678,z,.079,3.309,.082,iron)
        b.box(u,.141,z,.164,.284,.168,cap,.011)
        b.box(u,.731,z,.087,.051,.087,brass)
      })
    }
    for(let i=first;i<5;i++){
      const v=north+(i+.5)*run
      const orange=i<3
      const c=orange?'e8a958':'609c94',edge=orange?'a55535':'296366'
      const u=x+side*1.763
      b.section('Hirakata · market awning '+i+'/'+side,()=>{
        // Painted brackets and a roller in the shadow of each canvas.
        for(const j of [-1,1]){
          const z=v+j*(run*.5-.055)
          b.rod([x+side*2.335,2.51,z],[x+side*1.157,2.968,z],.034,iron,7)
          b.rod([x+side*2.335,3.416,z],[x+side*1.114,2.975,z],.04,iron,7)
          b.box(x+side*2.332,2.941,z,.086,1.047,.071,cap)
        }
        b.at(u,3.217,v,[0,0,side*.331],()=>{
          b.box(0,0,0,1.427,.045,run-.013,repeat(c,'cloth',1.166,1.477,.069))
          for(let j=-2;j<=2;j++){
            b.box(0,.021,j*.418,1.412,.017,.118,'ffe6bc')
            b.box(0,.022,j*.418-.093,1.411,.015,.024,edge)
          }
        })
        const lip=x+side*1.098
        b.box(lip,2.986,v,.098,.082,run-.016,iron)
        for(let j=-2;j<=2;j++){
          const z=v+j*.418
          b.box(lip,2.901,z,.028,.167,.402,paint(c,'cloth'),.009)
          b.box(lip,2.826,z,.035,.023,.396,edge)
          b.box(lip-side*.009,2.914,z,.032,.132,.119,'f3e4c6')
        }
        if(i===first||i===4){
          const end=i===first?-1:1,z=v+end*(run*.5+.021)
          b.box(u,2.892,z,1.219,.41,.087,iron,.022)
          b.label(u,2.895,z+end*.051,1.152,.355,side<0?'平 潟 朝 市':'営 業 中','f4e2af','285957',.174,end<0?PI:0)
          for(const r of [-1,1])b.box(u+r*.57,2.894,z,.039,.391,.096,brass)
        }
        if(i%2){
          const a=x+side*1.39
          b.cyl(a,2.825,v,.018,.474,iron,6)
          b.oval(a,2.579,v,.319,.433,.319,lit('ffdaa4',-.782),10)
          for(const y of [2.373,2.781])b.cyl(a,y,v,.087,.046,iron,8)
          for(const y of [2.495,2.663])b.cyl(a,y,v,.153,.012,brass,10)
        }
      },{overhead:true,hold:.44,releasePadding:.35})
      if(i%2){
        const lamp=w.light.lamp([x+side*1.39,2.523,v],'ffbd76',1.01,3.491)
        w.tune(()=>lamp.dim(.273+2.516*w.look.lights))
      }
    }
  }
}
export function market(w:World){
  place(w,12.247,24.744,10.024,1.539,-.451)
  marketRoof(w)
  teaCourt(w)
  w.inspect('面包房的橱窗',-52.842,-.85,['玻璃窗后面刚烤好的菠萝包排成两排，隔着门都能闻到黄油香。'],undefined,1.4)
  w.inspect('摊主的纸牌',-50.387,-9.25,['「一筐三百日元。请自备袋子。」','价格下面又补了一行小字。「挑好看的送朋友，剩下的煮咖喱。」'],'朝市的便签',1.523)
  passer(w,12,[[-48.285,-1.868],[-49.226,-10.572,3.46,6],[-48.776,-15.577],[-48.174,-10.698],[-48.271,-6.234,4.46,2]],.775,.928)
  passer(w,13,[[-50.083,-3.899,6.138,6],[-49.216,1.668],[-43.736,2.272,4.82,4],[-49.117,1.248]],.934,.936)
}
export function minami(w:World){
  place(w,15.748,21.37,-7.143,1.979,-.927)
  w.hot('翻旧乐谱',-87.6,-1.15,{kind:'listen',r:1.45,stamp:'六月十七日',
    lines:['边角被翻得发白的练习曲。有人把一段很难的琶音圈了起来。','下一页有一行小字。六月十七，今天终于过了。'],
    effect:()=>[52,59,64,67,71,76,79].forEach((n,i)=>w.pluck(n,.625,.082,i*.112,.696,0,-.058))})
  w.inspect('浅野茶铺的焙茶香',-77.6,-1.35,['门口竹筐里装着烘焙好的茎茶，一阵温热的香气顺着街角飘过来。'],'松叶茶签',1.45)
  w.hot('公用电话',-84.207,-.754,{kind:'listen',r:1.421,stamp:'十元硬币',lines:['拨了家里的号码，又在接通前挂掉。','硬币噔的一声掉出来了。'],effect:()=>w.playNote(69,.831,.031)})
  passer(w,11,[[-90.2,2.168],[-84.318,2.157],[-76.568,2.193,2.698,4],[-81.36,4.016],[-89.5,4.1],[-89.8,2.328]],1.219,.962)
  passer(w,13,[[-85.907,-.195,4.721,4],[-87.243,1.521],[-90.2,1.862],[-85.611,2.445]],.883,.946)
}
export function ocean(w:World){
  place(w,17.748,17.081,-12.213,1.692,-.779)
  w.hot('把琴弦拨给海听',18.173,-35.931,{kind:'guitar',r:1.332,stamp:'轨道的回音',
    lines:['往海面弹出的声音，又从头顶的桥墩下回来了。'],
    effect:()=>[55,59,62,66,67,74].forEach((n,i)=>{
      w.pluck(n,1.66,.118,.082*i,.41,.026,-.3)
      w.pluck(n,1.85,.032,.082*i+.476,.269,.012,.62)
    })})
  passer(w,12,[[4.533,-34.281],[19.5,-34.5,3.139,4],[20.8,-32.5],[20.2,-29.6],[4.682,-30.224,3.387,4]],1.083,.917)
  passer(w,11,[[10.11,-30.663],[-6.214,-30.697,3,6],[16.526,-30.712],[20.4,-30.1,4.119,2]],1.163,1.014)
}
export function mill(w:World){
  place(w,15.219,23.122,-11.935,1.862,-.724)
  w.inspect('苗圃外的绣球花',3.6,12.2,['三盆蓝色绣球并排摆在窗外，标签上分别写着薄明、五月雨、夏空。'],'一小枝夏空',1.45)
  w.hot('靠窗的杯垫',20.2,-.95,{kind:'listen',r:1.45,stamp:'杯垫上的地图',
    lines:['露天桌上的杯垫底下压着一张演出传单。背面画了从车站出来的路线。','终点是个向下的箭头，旁边标着「地下」。'],
    effect:()=>[62,69,73,79].forEach((n,i)=>w.pluck(n,.625,.082,i*.181,.696,0,-.058))})
  canopyShade(w,17.562,9.636,8.512,5.448,884)
  w.hot('拧开水泵',25.495,8.838,{kind:'listen',r:1.747,h:1.427,stamp:'夏天的水车',
    effect:()=>{
      w.waterOnUntil=w.light.common.clock.value+17.34
      for(const j of [0,1,2,3])w.pluck(82-j*3,.263,.062,.272*j,.591,.034,.243)
    }})
  w.restSeat('公园长凳',18.935,16.926,{r:1.302,seat:[18.935,16.869],exit:[18.941,16.324],lift:.097})
  animal(w,2,[[21.224,14.664],[20.785,11.891],[21.223,10.511],[23.948,10.319],[20.832,11.24]],'和黑白猫对视')
}
