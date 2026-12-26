import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {lit,metal,paint,repeat} from '../engine/art'
import {half,PI,rng,sample} from '../engine/math'
import type {Rect} from '../city/blueprint'
import {gardenY,shrineY} from '../city/enoshimaSite'
import {benchSquare,forkTemple,memorial,monument,parkBed,sunsetBench,sunsetCafe,wildflower} from '../city/enoshimaEastPlan'
import {basin,gardenLantern,hydrangea,rock} from '../city/terraceGarden'
import {blackPine,evergreen,foliage,hedge,tree,verge} from './green'
import {woodBench} from './recreation'
import {stoneGate} from './enoshimaEast'

const sawn=paint('967047','wood',.164),elm=paint('644b3e','wood',.144)
const zinc=metal('9aa8a8',.426),dark=metal('4d585a',.361),barrel=paint('726662','wood')
const granite=paint('a79e91','sandstone',.151),limestone=paint('d0cabc','sandstone',.117)
const center=([l,r,n,s]:Rect):[number,number]=>[(l+r)*.5,(n+s)*.5]
const forkY=6.521
/** Hilltop beds use the exact footprint of each retaining course. The
 * square by the old cemetery has native woodland planting rather than
 * the terraces of annuals near the western lookout. */
function bed(b:Kit,r:Rect,y:number,seed:number,flower:boolean){
  const [x,z]=center(r),W=r[1]-r[0],D=r[3]-r[2],rand=rng(seed*67+74)
  const h=flower?.29:.146
  b.at(x,y,z,0,()=>{
    b.box(0,h*.43,0,W,h*1.12,D,repeat(flower?'987864':'a39578',flower?'wood':'sandstone',W*1.026,.342,.142),.017)
    b.box(0,h,0,W-.128,.042,D-.128,repeat(flower?'4f463c':'758453',flower?'sandstone':'grass',W*.913,D*.862,.084))
    b.ao(0,.012,0,W+.667,D+.743,.547,true)
    for(const s of [-1,1]){
      b.box(0,h+.023,(D-.095)*s*.5,W,.057,.095,flower?sawn:limestone,.012)
      b.box((W-.084)*s*.5,h+.023,0,.084,.057,D-.178,flower?sawn:limestone,.012)
      for(const j of [-1,1])b.cyl((W-.138)*s*.5,h+.052,(D-.116)*j*.5,.024,.009,dark,6)
    }
    verge(b,0,h+.022,0,W-.417,D-.362,Math.floor(W*D*3.41),seed)
    if(flower){
      // Offset rows of marigolds and verbena. Add only foliage planes at
      // the back, leaving enough negative space for low angled views.
      const shades=['ffb959','f77b59','e97490','f6ed9c','ffeddc','bea0f0']
      const m=Math.ceil((W-.28)/.573),n=Math.ceil((D-.23)/.519)
      const base=seed%shades.length
      for(let i=0;i<m;i++)for(let j=0;j<n;j++){
        const u=(W-.417)*((i+.5+.31*(rand()-.5))/m-.5)
        const v=(D-.423)*((j+.5+.3*(rand()-.5))/n-.5)
        const slope=rand()*.259
        const tone=shades[(base+j+Math.floor(2*rand()))%shades.length]
        const ht=.214+.257*rand()
        b.face(u,h+.439*ht,v,.568,.983*ht,foliage(1,'becb8d',.021,.038),rand()-.5,slope,-.169)
        b.face(u,h+.437*ht,v,.544,.959*ht,foliage(1,'b9d199',.02,.057),half+rand()-.5,-slope,.116)
        if(rand()>.38){
          b.oval(u,h+.824*ht,v,.166,.138,.154,lit(tone,.104),5)
          b.oval(u+.115,h+.952*ht,v+.115,.111,.093,.143,lit(tone,.13),5)
        }
      }
      if(seed===3){
        // Four stacked dark timber trays in a diamond.
        for(let i=0;i<3;i++){
          const w=1.43-.316*i,level=h+.412+.264*i
          b.box(0,level-.181,0,w,.342,w,barrel,.014,[0,.779,0])
          for(let j=0;j<4;j++){
            const a=.857+j*half,r=w*.444
            const u=r*Math.cos(a),v=r*Math.sin(a)
            b.face(u,level+.033,v,.642,.347,foliage(4,'fbe3a6',.025),-a,.083,-.27)
            b.oval(u,level+.045,v,.182,.194,.181,shades[(i+j+2)%6],5)
          }
        }
      }
      if(seed===2)b.rooted(x+.031,y+h,z+.327,.792,()=>blackPine(b,.031,h+.018,.327,4.131,333,-.113))
      if(seed===5)b.rooted(x+.149,y+h,z+.019,.741,()=>tree(b,.149,h+.015,.019,3.866,329,1,.725))
    }else{
      const m=Math.ceil((W-.24)/.873),n=Math.ceil((D-.38)/.938)
      for(let j=0;j<n;j++)for(let i=0;i<m;i++){
        const u=(W-.521)*((i+.5)/m-.5)+(rand()-.5)*.21
        const v=(D-.479)*((j+.5)/n-.5)+(rand()-.5)*.22
        if((i+j+seed)%5===2)rock(b,u,h+.017,v,.74,.332+.286*rand(),.686,i*9+j+17)
        else if((i+j)%2===0)hydrangea(b,u,h+.022,v,.846+.194*rand(),(j+seed)%4,17*i+21*j+67)
        else b.face(u,h+.228,v,1.129,.834,foliage(3,'b6cd92',.046),rand()*half,.13,-.18)
      }
      if(seed===1)b.rooted(x-1.266,y+h,z-.074,.874,()=>tree(b,-1.266,h+.013,-.074,4.168,783,0,.891))
      if(seed===2)b.rooted(x+2.026,y+h,z+.379,.98,()=>blackPine(b,2.026,h+.017,.379,4.969,697,.087))
      if(seed===3)b.rooted(x+.018,y+h,z+1.161,.67,()=>evergreen(b,.018,h+.017,1.161,4.862,223))
    }
  })
}
function trailMarker(b:Kit,x:number,y:number,z:number,angle:number,t1:string,t2:string){
  b.at(x,y,z,angle,()=>{
    b.box(0,.866,0,.139,1.805,.112,elm,.012)
    b.box(0,.078,0,.199,.213,.16,granite,.012)
    b.box(0,1.794,0,.151,.104,.127,dark,.012)
    for(let i=0;i<2;i++){
      const s=i?1:-1,h=1.563-i*.254
      b.box(.181*s,h,.079,1.179,.228,.082,paint(i?'386052':'6c5146','wood'),.011)
      b.label(.181*s,h,.123,1.092,.161,i?t2:t1,'f5edda','',.183)
      b.label(.181*s,h,.033,1.097,.155,(i?t2:t1).replace('→','←').replace(/^←/,'→'),'fff1d1','',.154,PI)
      for(const j of [-1,1])b.disc(.181*s+.54*j,h,.121,.012,.008,zinc,6)
    }
    b.ao(0,.004,0,.612,.488,.612)
  })
}

/** The uphill route in early summer 2022 passes a construction frontage,
 * with no public passage into Kodama Shrine. A visible mesh gate meets
 * the setback of the collision wall. */
function mountainJunction(w:World){
  const b=w.kit,y=forkY
  const [u,v]=center(forkTemple)
  b.at(u,y,v,0,()=>{
    b.box(0,.179,0,4.701,.417,1.79,repeat('878379','sandstone',3.117,.527),.015)
    for(let j=0;j<3;j++)b.box(0,.078+.129*j,.783-.236*j,2.459,.169,.253,limestone,.016)
    b.at(0,.385,.102,0,()=>stoneGate(b,2.623,3.032,'c6c5bf'))
    for(const s of [-1,1]){
      b.cyl(s*1.968,1.212,-.119,.089,1.749,granite,9)
      b.cyl(s*1.968,2.106,-.119,.117,.087,dark,9)
      b.box(s*1.709,.74,-.013,.667,.055,.177,sawn,.012)
      b.box(s*1.763,1.345,-.018,.547,1.196,.065,paint('dbe3da','wood'),.009)
      b.label(s*1.763,1.756,.022,.448,.106,'工事中','753c36')
      b.label(s*1.763,1.509,.022,.456,.082,'ご協力のお願い','264765')
      for(let j=0;j<7;j++)b.box(s*1.763,1.372-.055*j,.024,.413-.092*(j%3),.012,.007,'647474')
      b.at(s*1.187,.371,.731,0,()=>{
        b.box(0,.027,0,.314,.069,.307,'414048',.007)
        b.cyl(0,.301,0,.127,.529,paint('df4b37','steel',.231),8,.034)
        b.cyl(0,.379,0,.079,.109,'fff4da',8,.063)
      })
    }
    b.box(0,1.332,-.343,4.675,1.943,.068,paint('438399','steel',.279))
    for(let i=-7;i<=7;i++){
      b.box(i*.307,1.34,-.291,.033,1.936,.061,metal('5e9eac',.396))
      b.box(i*.307,1.34,-.399,.033,1.936,.061,metal('507280',.245))
    }
    b.box(0,1.848,.383,1.584,.514,.095,elm,.014)
    b.label(0,1.857,.435,1.462,.361,'児 玉 神 社','ffedc0','',.091,0,0,'serif')
    for(const x of [-.556,.556])b.rod([x,2.105,.377],[x,2.777,.102],.013,dark,5)
    b.box(0,.956,.517,2.342,.123,.11,'ddac4d',.007)
    for(let i=-5;i<=5;i++)b.box(i*.218,.957,.574,.071,.128,.009,'433e47',0,[0,0,-.287])
    for(const s of [-1,1])b.rod([s*1.117,.408,.487],[s*1.117,.993,.506],.023,zinc,6)
    b.label(0,1.083,.588,.981,.223,'立 入 禁 止','a33e2c','fff7e7',.172)
    b.ao(0,.006,0,5.234,2.428,.641,true)
  })
  const [cx,cz]=center(memorial)
  b.at(cx,y,cz,half,()=>{
    // The cemetery edge is behind a low cut granite wall and cypress.
    const d=memorial[1]-memorial[0],W=memorial[3]-memorial[2]
    b.box(0,.368,0,W,.782,d,repeat('7c786d','brick',W*.431,.706),.026)
    b.box(0,.823,0,W,.142,d,granite,.015)
    b.box(0,.943,0,W-.239,.16,d-.224,paint('687449','grass'))
    for(let j=0;j<3;j++){
      const u=(j-1)*1.089
      b.box(u,1.104,.103,.896,.213,.739,'77716a',.011)
      b.box(u,1.282,.103,.691,.156,.537,limestone,.023)
      b.box(u,1.781,.102,.459,.914,.306,granite,.029)
      b.box(u,2.293,.104,.53,.133,.397,limestone,.015)
      b.box(u,2.384,.103,.472,.089,.337,granite,.011)
      b.box(u,1.034,.677,.912,.111,.149,granite)
    }
    for(let s of [-1,1])b.rooted(cx-.698,y+.98,cz-1.066*s,.597,()=>evergreen(b,1.066*s,.98,-.698,3.511+s*.538,32+s))
    hedge(b,0,1.016,.822,3.451,.622,true,74,.432)
    b.ao(0,.007,0,W+.829,d+.565,.596,true)
  })
  trailMarker(b,-70.185,y,-179.076,.079,'← 中津宮広場','参道・東町 →')
  w.inspect('林间岔道',-69.894,-178.795,['往山上走是中津宫广场。往东町的石阶，从墓园这一侧下去。','如果想回到红鸟居，沿神社围栏往前走，再沿第二段台阶下山。'],'坡上的三岔路',1.426)
}
function forestCourt(w:World){
  const b=w.kit,y=shrineY
  wildflower.forEach((r,i)=>bed(b,r,y,i+1,false))
  const [sx,sz]=center(benchSquare)
  b.at(sx,y,sz,PI,()=>woodBench(b,0,0,0,0,1.822,'446558'),[1,1,.693])
  const [x,z]=center(monument)
  b.at(x,y,z,0,()=>{
    b.box(0,.109,0,.769,.242,.727,granite,.023)
    b.box(0,.296,0,.641,.173,.617,limestone,.012)
    b.lathe(0,.391,0,[[.296,0],[.266,.148],[.233,1.078],[.114,1.182],[0,1.223]],paint('817c75','sandstone',.124),7)
    for(const [i,ch]of [...'江之島'].entries())b.label(0,1.256-i*.209,.275,.157,.164,ch,'41404c','',.043,0,0,'serif')
    b.ao(0,.003,0,1.434,1.427,.661)
  })
  const u=-76.269,v=-193.483
  b.at(u,y,v,0,()=>{
    b.box(0,.058,0,2.467,.173,2.963,repeat('979688','sandstone',1.633,1.891),.017)
    b.box(0,.164,0,2.316,.042,2.795,paint('727c55','grass'))
    basin(b,.163,.184,.287)
    gardenLantern(b,-.779,.181,-.63,.737)
    verge(b,0,.184,0,2.047,2.496,22,498)
    rock(b,-.742,.193,.547,.699,.326,.781,745)
    hydrangea(b,.768,.173,-.869,.924,3,376)
    b.ao(0,.006,0,3.087,3.652,.588,true)
  })
  w.inspect('灌木中的水钵',-74.632,-192.396,['没有蝉声的间隙，能听见一滴水接着下一滴。','好慢的节拍器。再过一会儿，也许就能跟上。'],'林间的慢拍',1.427)
}

/** The counter opens to the paved terrace. At the back there is a service
 * door, a narrow light and a compressor below the rainwater gutter. */
function kiosk(b:Kit){
  const W=sunsetCafe[1]-sunsetCafe[0],D=sunsetCafe[3]-sunsetCafe[2]
  const [x,z]=center(sunsetCafe)
  const plaster=paint('e8d49d','stucco',.137),timber=paint('7d4d33','wood',.124)
  const glass=paint('53717a','glass',.547,-.181),roof=paint('565665','shingle',.298)
  const pitch=.277
  b.at(x,gardenY,z,0,()=>{
    b.box(0,.077,0,W,.202,D,repeat('928a81','concrete',3.889,2.046,.098),.021)
    b.box(0,1.376,-.491,W,2.434,D-.982,plaster)
    b.box(0,.623,1.334,W,.932,1.036,repeat('d9c998','stucco',6.41,1.316,.134))
    b.box(0,2.422,1.334,W,.541,1.036,plaster)
    b.box(0,1.099,1.464,W+.033,.114,.886,sawn,.019)
    b.box(0,1.084,1.906,W+.033,.121,.037,limestone,.006)
    b.box(0,1.643,.877,W-.281,1.101,.057,paint('453533','wood'))
    for(const s of [-1,1]){
      const u=s*W*.212
      b.box(u,1.604,1.045,2.788,.078,.368,timber)
      for(let i=0;i<10;i++){
        const x=u+(i-4.5)*.244,col=sample(['ffdaa4','8a6147','b65734','e99324','ebe4cb'],(i*7%13)/13)
        b.cyl(x,1.749,.997,.079,.197,col,7,.062)
        b.cyl(x,1.848,.997,.072,.043,metal('a8a18d'),7)
        b.cyl(x,1.771,.997,.082,.073,i%3?'d6ceaf':'7fa697',7)
      }
      b.box(u,1.18,1.34,2.624,.07,.421,zinc)
      for(let j=0;j<4;j++){
        const x=u+(j-1.5)*.511
        b.box(x,1.237,1.338,.448,.062,.263,'ffefd4',.012)
        for(let i=0;i<3;i++)b.oval(x+(i-1)*.114,1.328,1.333,.119,.134,.151,['f6c667','e7a459','d3783c','f9e9c4'][j],5)
      }
      for(let j=0;j<3;j++)b.box(s*(.139+j*1.563),1.729,1.78,.089,1.248,.117,timber)
      b.box(s*(W*.5-.066),1.601,1.354,.139,1.103,1.019,plaster)
      b.box(s*W*.494,1.463,-.058,.146,2.644,.139,timber)
      b.box(s*W*.5,1.748,-.809,.068,.757,1.102,timber)
      b.box(s*(W*.5+.036),1.752,-.808,.041,.658,.991,glass)
      b.box(s*(W*.5+.064),1.747,-.803,.047,.688,.051,sawn)
      b.box(s*(W*.5+.036),1.339,-.812,.166,.074,1.275,limestone)
      b.box(s*W*.493,1.459,-D*.482,.142,2.707,.156,timber)
      b.box(s*W*.493,1.514,D*.482,.159,2.816,.149,timber)
      b.box(s*W*.473,1.328,-D*.5-.032,.088,2.464,.11,metal('57505b',.38))
      for(let j=0;j<3;j++)b.box(s*W*.473,.413+.816*j,-D*.5-.042,.138,.048,.156,zinc)
      for(let j=0;j<=6;j++)b.box(s*(W*.5-.118),.287+.115*j,1.133,.012,.054,1.243,'9e774d')
      b.box(s*1.581,2.474,1.891,2.927,.529,.128,s<0?elm:paint('48342d','wood',.202),.012)
      b.label(s*1.581,2.475,1.969,2.65,.371,s<0?'ゆうひ茶屋':'丸焼き　たこせん','fff5dc','',.231,0,0,'serif')
      for(let j=0;j<3;j++){
        const u=s*(.59+j*.969)
        b.rod([u,.888,1.845],[u,1.062,1.934],.025,timber,5)
      }
      for(const u of [s*.797,s*2.126]){
        const h=3.412-.278*Math.abs(u)
        b.cyl(u,(h+2.824)*.5,2.08,.015,h-2.794,zinc,6)
        b.cyl(u,2.783,2.081,.076,.131,limestone,7,.048)
        b.cyl(u,2.691,2.081,.088,.078,lit('fff8d6',-1.113),7)
      }
      b.box(s*1.616,2.149,1.992,2.833,.042,.046,lit('ffedbd',-1.499))
      b.box(s*2.829,1.609,1.891,.588,.838,.092,limestone,.023)
      b.label(s*2.829,1.911,1.943,.523,.186,s===1?'大判焼':'ソフト','fff5dd',s===1?'4a978a':'94342b',.149)
      for(let j=0;j<4;j++){
        b.box(s*2.829,1.726-j*.121,1.943,.41,.025,.008,j===3?'d36e38':'826043')
        b.disc(s*2.829-.185,1.726-j*.121,1.951,.038,.012,j%2?'dcaf43':'b55444',7)
      }
    }
    b.box(0,1.459,1.813,.252,2.757,.199,elm)
    b.label(.022,2,1.935,.411,.196,'注文','ffffff','844134',.144)
    b.shape(0,2.652,0,[[-W*.5,-.063],[0,.954],[W*.5,-.063]],D,plaster)
    for(const s of [-1,1]){
      // Fascia visible on both gable ends. Water channels run down each eave.
      b.box(s*1.884,3.114,.111,4.021,.148,D+.916,roof,0,[0,0,-s*pitch])
      b.box(s*3.772,2.546,.129,.141,.159,D+.989,elm,.012)
      for(const j of [-1,1])b.box(s*1.889,3.084,.114+j*(D+.91)*.5,4.021,.18,.133,timber,0,[0,0,-s*pitch])
      b.rod([s*3.771,2.408,-2.118],[s*3.771,2.408,2.316],.067,zinc,7)
      b.rod([s*3.771,2.408,-1.887],[s*W*.473,2.384,-1.887],.066,zinc,7)
      for(let j=0;j<5;j++)b.box(s*3.521,2.48,(j-2)*.849,.394,.128,.124,timber,.009)
    }
    b.box(0,3.711,.121,.189,.114,D+1.038,'454350',.025)
    // A small television aerial and the service side of the roof are
    // especially visible from the old descent and the observation floor.
    b.cyl(.132,4.093,-1.003,.027,1.174,zinc,7)
    b.rod([-.279,4.648,-1.119],[.579,4.648,-.882],.014,zinc,6)
    for(let i=-2;i<=2;i++){
      const x=.132+.148*i,v=-1+.041*i,d=.197+i*.026
      b.rod([x+.048,4.657,v-d],[x-.048,4.657,v+d],.012,dark,5)
    }
    b.wire([[.156,4.609,-1.049],[.189,4.414,-1.081],[.283,3.621,-1.369],[.334,3.515,-1.855],[.385,3.397,-1.966],[.602,2.463,-1.911]],.014,dark,16,5)
    b.box(-2.359,1.214,1.771,.219,.141,.184,'cc8a44',.012)
    b.cyl(-2.359,1.358,1.773,.051,.236,paint('dd9b4c','wood'),9,.124)
    for(let i=0;i<5;i++)b.oval(-2.359+.017*Math.sin(i*2.48),1.491+i*.057,1.777,.316-.047*i,.119,.291-.043*i,'fff8db',7)
    for(let j=-2;j<=2;j++)b.box(j*.934,3.259-Math.abs(j)*.264,1.912,.112,.404,.187,timber)
    b.box(1.306,1.212,-D*.5,.979,2.133,.093,elm)
    b.box(1.304,1.215,-D*.5-.049,.854,2.049,.062,paint('83776c','wood'))
    b.box(1.304,1.719,-D*.5-.088,.679,.611,.036,glass)
    b.box(.957,1.117,-D*.5-.126,.073,.194,.068,zinc)
    b.box(-1.22,.526,-D*.5+.028,1.185,.711,.329,limestone,.023)
    for(let i=0;i<10;i++)b.box(-1.22,.239+i*.061,-D*.5-.141,1.066,.022,.021,metal('7d858a'))
    b.box(-1.166,1.86,-D*.5,1.439,.571,.137,elm)
    b.box(-1.165,1.861,-D*.5-.076,1.313,.447,.021,glass)
    b.box(-1.165,1.861,-D*.5-.099,.043,.467,.041,sawn)
    b.ao(0,.006,0,W+1.467,D+1.548,.692,true)
  })
}
function lookout(w:World){
  const b=w.kit,y=gardenY
  parkBed.forEach((r,i)=>bed(b,r,y,i+1,true))
  kiosk(b)
  for(const [x,z]of sunsetBench)b.at(x,y,z,PI,()=>woodBench(b,0,0,0,0,1.827,'4c595c'),[1,1,.668])
  trailMarker(b,-38.451,y,-236.619,0,'← 江の島展望台','夕日茶屋 →')
  b.at(-39.355,y,-239.028,0,()=>{
    b.rooted(0,0,0,-1,()=>{
      b.box(0,-.029,0,6.454,.055,3.544,paint('715749','wood'))
      for(let i=-8;i<=8;i++){
        const v=i*.207
        b.box(0,.001,v,6.293,.027,.201,repeat(i%4?'ad8968':'a17b59','wood',4.792,.236,.116))
        for(const s of [-1,1]){
          b.cyl(s*3.065,.014,v,.016,.012,zinc,6)
          b.cyl(s*1.179,.014,v,.016,.012,zinc,6)
        }
      }
    })
    for(const s of [-1,1]){
      b.box(s*3.192,.028,0,.109,.093,3.557,elm)
      b.box(s*3.192,1.083,0,.113,.113,3.562,sawn,.014)
    }
    b.box(0,1.081,-1.782,6.43,.119,.127,sawn,.014)
    b.box(0,.669,-1.737,1.491,.429,.083,dark,.012)
    b.label(0,.684,-1.691,1.388,.255,'亀ヶ岡広場　展望台','f8edd6','',.177)
  })
  w.inspect('夕日茶屋',-28.597,-229.956,['现烤章鱼仙贝。软冰淇淋。乌龙茶。','菜单的角上用红笔画了一只正在俯冲的鸢。'],'一份冰淇淋的距离',1.498)
  w.inspect('龟之冈展望台',-39.457,-240.236,['来的时候，海风从背后吹。走到岛的另一面，才发现迎面而来的也是风。','沿花坛回去，能看见海之烛的白色塔身。'],'岛的另一面',1.514)
}
export function summitTerrace(w:World){
  mountainJunction(w)
  forestCourt(w)
  lookout(w)
}
