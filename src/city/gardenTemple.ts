import type {Kit} from '../engine/geometry'
import type {World} from '../world/world'
import {ahead} from '../engine/packet'
import {cutaway} from '../engine/effects'
import {lit,metal,paint,repeat,type Dye} from '../engine/art'
import {half,TAU,lerp,rng,sample,smoothstep,type V3} from '../engine/math'
import {patch} from '../scenes/textiles'
import {foliage,pot} from '../scenes/green'
import {gardenTree} from './gardenTrees'
import {gardenLantern,basin,rock,hydrangea} from './terraceGarden'
import {distance,middle} from './blueprint'
import {galleryWalls,garden,gateY,hall,porch,porchY,porchSteps,going,rise,vestibule} from './gongenSite'

const cedar=paint('936047','wood',.187),sill=paint('624237','wood',.229)
const dark=paint('523c39','wood'),gold=metal('cb9857',.657)
const stucco=paint('eddfb9','stucco',.02,.158)
const granite=paint('968375','sandstone',.098)
const reed=paint('af7b55','wood')
const crest=(b:Kit)=>b.art.make('gongen/leaf',96,96,d=>{
  d.fillStyle='#4f342d'
  d.strokeStyle='#dba45d';d.lineWidth=4
  d.beginPath();d.arc(48,48,42,0,TAU);d.fill();d.stroke()
  d.translate(48,48)
  for(let i=0;i<3;i++){
    d.fillStyle='#e4ba69'
    d.beginPath()
    d.moveTo(0,-3)
    d.bezierCurveTo(-7,-11,-29,-29,-13,-34)
    d.bezierCurveTo(-5,-38,-3,-29,0,-32)
    d.bezierCurveTo(11,-42,28,-30,10,-15);d.fill()
    d.strokeStyle='#845335';d.lineWidth=1.9
    d.beginPath();d.moveTo(0,-1);d.lineTo(0,-32)
    for(const v of [-1,1])for(let k=0;k<3;k++){
      d.moveTo(0,-9-k*6)
      d.lineTo(v*(7+2*k),-18-k*6)
    }
    d.stroke();d.rotate(TAU/3)
  }
},.211)

/** A fresh cut fringe lies under a weathered, silver-grey weather face.
 * All marks are generated at texture-pixel scale. The patch UV narrows
 * towards the ridge, preserving the direction of the combed bundles. */
function bundles(b:Kit,cut=false){
  const w=320,h=cut?48:176
  return {...b.art.make('gongen/thatch-'+cut,w,h,d=>{
    const r=rng(cut?1201:1437)
    const tones=cut?['#9c7b5e','#b49170','#93735b','#d3af7a','#c2a077']:['#4b4040','#574946','#655852','#756757','#82766e','#948374']
    d.fillStyle=cut?'#977359':'#6f6258';d.fillRect(0,0,w,h)
    for(let i=0;i<w*2.36;i++){
      d.globalAlpha=.23+r()*.521
      d.fillStyle=sample(tones,r())
      d.fillRect(r()*w|0,r()*h|0,1+(r()*2|0),2+(r()*16|0))
    }
    for(let j=0;j<(cut?4:16);j++){
      const y=j*(h/(cut?4:16))|0
      d.fillStyle='#332438';d.globalAlpha=.066;d.fillRect(0,y,w,2)
      for(let x=1;x<w;x+=2){
        const a=y+(r()*6|0)
        d.fillStyle=sample(tones,r())
        d.globalAlpha=.354+r()*.437
        d.fillRect(x,a,2,2+(r()*9|0))
        if(r()>.62){
          d.fillStyle=r()>.34?'#fff3bb':'#2b2831';d.globalAlpha=.216
          d.fillRect(x+1,a,1,1+(r()*8|0))
        }
      }
    }
    for(let i=0;i<w*1.6;i++){
      const x=r()*w|0,y=r()*h|0
      d.fillStyle=r()>.6?'#fff1a4':'#483830';d.globalAlpha=.341
      d.fillRect(x,y,1+(r()*2|0),1)
    }
    d.globalAlpha=.21;d.fillStyle='#3f302a'
    d.fillRect(0,h-3,w,3);d.fillRect(0,0,w,4)
  }),noShadow:false}
}
function thatch(b:Kit,entry:boolean){
  const [x,z]=entry?[-133.975,-31.057]:middle(hall)
  const rx=entry?2.667:5.316,rz=entry?3.114:5.322
  const tipX=entry?.181:.429,tipZ=entry?2.216:.582
  const y=entry?2.221:2.48,peak=entry?4.299:6.194,cut=entry?.423:.563
  const straw=bundles(b),edge=bundles(b,true)
  b.at(x,porchY,z,0,()=>{
    for(let i=0;i<4;i++){
      const u=i%2?rz:rx,v=i%2?rx:rz,a=i%2?tipZ:tipX,c=i%2?tipX:tipZ
      const width=u*2
      b.at(0,0,0,half*i,()=>{
        const surface=(s:number,t:number):V3=>[
          (s*2-1)*lerp(u,a,t),
          lerp(y+cut,peak,t)-.172*t*(1-t)+(.062+.021*Number(entry))*Math.abs(2*s-1)**3*(1-t),
          lerp(v,c,t)
        ]
        patch(b,14,7,surface,straw)
        patch(b,14,2,(s,t)=>{
          const [px,py,pz]=surface(s,0)
          return [px*(.993+.007*t),py-cut+cut*t,pz-.131*(1-t)]
        },edge)
        // Dark soffit, wall plate and individual rafter ends.
        b.box(0,y-.051,v-.493,width-.211,.093,.864,repeat('764e3b','floor',width*.418,.438))
        b.box(0,y-.164,v-.763,width-.752,.144,.119,sill)
        for(let j=0,n=Math.round(width/.379);j<n;j++){
          const sx=width*((j+.5)/n-.5)
          b.box(sx*.941,y-.127,v-.543,.073,.087,.769,cedar,0,[.119,0,0])
          b.box(sx*.941,y-.157,v-.163,.066,.063,.019,'b48c66')
        }
        for(let j=0,n=Math.round(width/.117);j<n;j++){
          const t=(j+.5)/n,[sx,sy,sz]=surface(t,0)
          const H=.017+.031*Math.abs(Math.sin(2.713*j+i))
          b.face(sx,sy-cut+.036,sz-.116,.121,H,j%2?'b28a60':'b99871')
        }
      })
    }
    b.box(0,y+.042,0,rx*2-1.247,.154,rz*2-1.245,repeat('5d4438','floor',3,3))
    b.box(0,peak-.037,0,tipX*2+.311,.169,tipZ*2+.21,metal('514b51',.339))
    b.box(0,peak+.046,0,tipX*2+.147,.131,tipZ*2+.014,repeat('67606a','shingle',.926,2.304,.341))
    for(let i=-1;i<=1;i++){
      const t=.161-Math.abs(i)*.031
      b.rod([i*tipX*.811,peak+t,-tipZ-.079],[i*tipX*.811,peak+t,tipZ+.079],.069,metal('766e72',.419),7)
    }
    for(let i=0,n=entry?15:5;i<=n;i++){
      b.box(0,peak+.209,lerp(-tipZ,tipZ,i/n),tipX*2+.185,.049,.048,metal('544d52'))
    }
  })
}
function shade(b:Kit){
  thatch(b,false);thatch(b,true)
  // The full-height cross beams and transoms come off with the roof.
  for(const [x,z,w,d] of [[-136.58,-33.22,9.334,.131],[-136.58,-37.053,9.334,.173],[-136.58,-39.791,9.098,.134],
    [-137.99,-35.09,.132,3.948],[-134.79,-35.09,.127,3.948],[-133.975,-32.214,4.016,.132],[-133.975,-28.879,4.411,.144]]){
    const h=z>-33?2.028:2.143
    b.box(x,porchY+h,z,w,.147,d,sill)
    b.box(x,porchY+h+.148,z,w,.092,d,cedar)
    if(w>d)b.face(x,porchY+h,z+d*.51,.122,.122,crest(b))
  }
  b.box(-133.975,porchY+2.11,-28.741,1.13,.286,.082,dark)
  b.label(-133.975,porchY+2.11,-28.698,1.086,.231,'旧 円 通 寺 客 殿','f8dd9a','',.26,0,0,'serif',36)
}
function shoji(b:Kit,w:number,h:number,glass:boolean,opening=false){
  const panel=glass?paint('779291','glass',.341,-.251):paint('efe7c8','cloth',.037,-.551)
  if(!opening)b.box(0,.24+h*.5,0,w,h,.047,panel)
  for(const s of [-1,1])b.box(w*.5*s,.24+h*.5,0,.041,h,.071,cedar)
  const N=glass?3:7
  if(!opening){
    for(let i=1;i<N;i++)b.box(0,.24+h*i/N,0,w,.018,.061,sill)
    for(let i=1;i<(glass?1:3);i++)b.box((i/3-.5)*w,.24+h*.5,0,.016,h,.063,sill)
  }
  for(const v of [0,h])b.box(0,.24+v,0,w,.033,.077,sill)
}
function joinery(b:Kit,front:boolean){
  // Every physical partition keeps its own jambs, crest and rails. The
  // north side used to remain opaque across the entire rear footpath.
  const slots:number[]=[]
  for(let i=0;i<galleryWalls.length;i++){
    const [l,r,n,s]=galleryWalls[i]
    if(i===9||i===10||front!==([3,4,5,6,13,14].includes(i)))continue
    if(!front){
      slots[i]=b.sight.register({label:'Pavilion: screen '+i,boxes:[[(l+r)/2,(n+s)/2,
        Math.max(.21,r-l),Math.max(.21,s-n),porchY,porchY+2.55]],padding:.8,releasePadding:.28})
      if(ahead())continue
    }
    const width=Math.max(r-l,s-n)
    const outer=i<7,sliding=!outer||[3,4,5,6].includes(i),glass=[0,2,3,4].includes(i)
    const tall=i===1?2.425:outer?2.294:2.102
    const build=()=>b.at((l+r)*.5,porchY,(n+s)*.5,s-n>r-l?half:0,()=>{
      b.box(0,.114,0,width,.236,.146,cedar)
      b.box(0,.198,0,width,.047,.161,dark)
      b.box(0,tall-.112,0,width,.224,.136,stucco)
      b.box(0,tall-.211,0,width,.06,.148,sill)
      const count=Math.max(1,Math.round(width/(glass?1.316:1.037)))
      for(let j=0;j<count;j++){
        const m=width/count
        b.at((j-(count-1)*.5)*m,0,0,0,()=>{
          if(sliding||glass&&j%4<2){
            shoji(b,m,tall-.461,glass&&i!==3,i===3&&(j===1||j===2))
          }else{
            b.box(0,tall*.5,0,m,tall,.114,stucco)
            if(i!==1){
              b.box(0,.574,.059,m,.711,.026,repeat('a16b4e','siding',1,1,.166))
              b.box(0,.574,-.059,m,.711,.026,repeat('91624a','siding',1,1,.166))
            }
          }
        })
      }
      for(let j=0;j<=Math.ceil(width/1.72);j++)b.box(width*(j/Math.ceil(width/1.72)-.5),tall*.5,0,.093,tall+.139,.146,sill)
    })
    if(front)build()
    else b.sight.part(slots[i],'shell',build)
  }
  if(front)return
  // Fixed partition ends remain visible indoors and correspond to the
  // physical jambs, so the rear alcove reads as a separate room.
  for(const [i,r] of galleryWalls.entries()){
    if(![0,1,2,7,8,11,12].includes(i))continue
    const [x,z]=middle(r),wide=r[1]-r[0],deep=r[3]-r[2]
    b.ao(x,porchY+.014,z,wide+.792,deep+.811,.469,true)
    b.ao(x,porchY+.014,z,wide+.224,deep+.284,.586,true)
    if(i===7||i===8)b.sight.part(slots[i],'shell',()=>{
      b.box(x,porchY+2.113,z,wide+.038,.124,.166,dark)
      b.face(x,porchY+1.973,z+.079,.136,.136,crest(b))
      b.box(x,porchY+.211,z+.071,wide,.012,.014,gold)
    })
  }
  // Tokonoma and storage in the north bay. A boxed-out store matches the
  // opaque walls in the survey. A recessed frame holds a small ink scroll.
  const x=-139.674,z=-39.638
  b.ao(x,porchY+.011,z,3.316,4.076,.676,true)
  b.section('Pavilion: north cupboard',()=>{
  b.box(x,porchY+1.168,z,2.329,2.336,3.176,repeat('825749','wood',2.54,2.894))
  for(let i=0;i<3;i++){
    const xx=x+(i-1)*.724
    b.box(xx,porchY+1.122,-38.048,.686,1.972,.063,paint('d9b680','wood'))
    for(let k=0;k<7;k++)b.box(xx,porchY+.261+.268*k,-38.011,.627,.022,.035,sill)
    b.disc(xx+.194,porchY+.941,-37.981,.049,.041,capMetal,8)
  }
  },.84)
  b.section('Pavilion: scroll alcove',()=>{
  b.ao(-134.185,porchY+.018,-40.533,3.743,1.424,.679,true)
  b.box(-134.185,porchY+.092,-40.533,3.124,.184,.872,cedar)
  for(const d of [-135.689,-132.681])b.cyl(d,porchY+1.197,-40.174,.069,2.384,sill,8)
  b.box(-134.186,porchY+1.16,-41.037,.797,1.745,.047,paint('87713f','cloth'))
  b.box(-134.186,porchY+1.178,-41.006,.628,1.304,.025,paint('fff0ce','cloth'))
  for(const [i,t] of ['山','水','清','音'].entries())
    b.label(-134.19,porchY+1.603-.281*i,-40.986,.254,.243,t,'3f372d','',.156,0,(i%2-.5)*.076,'serif',46)
  b.box(-134.363,porchY+.639,-40.986,.053,.051,.012,'b04c3a')
  for(const y of [.27,2.043])b.rod([-134.647,porchY+y,-41.002],[-133.722,porchY+y,-41.002],.028,dark,7)
  pot(b,-135.239,porchY+.183,-40.519,.997,'516f7c',4)
  b.box(-133.165,porchY+.211,-40.451,.593,.051,.316,sill)
  b.box(-133.169,porchY+.324,-40.457,.486,.173,.281,paint('ae734b','wood'))
  b.box(-133.169,porchY+.317,-40.311,.055,.079,.024,gold)
  },.81)
}
const capMetal=metal('695045',.684)
function lathed(b:Kit,x:number,z:number){
  b.at(x,porchY,z,0,()=>{
    b.cyl(0,.058,0,.116,.133,granite,8)
    b.box(0,1.162,0,.143,2.213,.149,sill)
    b.box(0,.152,0,.161,.093,.164,capMetal)
    b.box(0,1.928,0,.198,.228,.189,cedar)
    b.box(0,2.052,0,.416,.136,.341,sill)
    b.box(0,2.131,0,.559,.087,.474,reed)
    b.disc(0,2.059,.177,.034,.022,gold,9)
  })
}
function floors(b:Kit){
  b.rooted(0,0,0,-1,()=>{
    for(const a of [hall,vestibule]){
      const [l,r,n,s]=a,[x,z]=middle(a)
      b.box(x,gateY+.063,z,r-l-.037,.208,s-n-.052,repeat('998879','sandstone',3,2))
      b.box(x,porchY-.194,z,r-l,.281,s-n,repeat('704737','wood',4,1))
      b.box(x,porchY-.037,z,r-l+.063,.069,s-n+.025,repeat('bd895f','floor',(r-l)*.641,(s-n)*.61,.272))
      b.ao(x,gateY+.01,z,r-l+1.64,s-n+1.431,.86,true)
      for(let i=0;i<2;i++)for(const xx of [l,r])
        b.box(xx===l?l+.082:r-.082,gateY+.211,i?s-.079:n+.079,.196,.433,.19,sill)
    }
  })
  const [l,r,n,s]=porch
  b.rooted(0,0,0,-1,()=>{
    for(let i=0;i<porchSteps;i++){
      const z=s-(i+.5)*going,h=(i+1)*rise
      b.box((l+r)*.5,gateY+h*.5,z,r-l,h,going,paint('b9ad9d','concrete',.168))
      b.box((l+r)*.5,gateY+h-.021,z+going*.5-.018,r-l-.044,.044,.052,'dfcaa3')
    }
  })
  for(const x of [l,r]){
    b.box(x,gateY+.133,(s+n)*.5,.148,.129,s-n+.056,granite,0,[.459,0,0])
    for(let i=0;i<porchSteps;i++)b.box(x,gateY+.065+i*rise*.5,s-(i+.5)*going,.144,.13+i*rise,going-.014,granite)
  }
  // The goza run in alternating directions inside each rectangle. Dark
  // brocade hems and a narrow cedar rail distinguish the three tatami rooms.
  const tatami=(x0:number,x1:number,z0:number,z1:number,cols:number,rows:number,turn=false)=>{
    const w=(x1-x0)/cols,d=(z1-z0)/rows
    b.flat((x0+x1)*.5,porchY+.004,(z0+z1)*.5,x1-x0,z1-z0,sill)
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const tone=['e2d398','ccca93','d7ce9d','e7d7a1'][(j*3+i)%4]
      b.at(x0+(i+.5)*w,porchY+.012,z0+(j+.5)*d,turn?half:0,()=>{
        const W=turn?d:w,H=turn?w:d
        b.flat(0,0,0,W-.017,H-.017,paint(tone,'tatami',.073,.095))
        for(const s of [-1,1]){
          b.flat((W*.5-.023)*s,.003,0,.032,H-.024,paint('47524d','cloth'))
          b.flat((W*.5-.043)*s,.004,0,.006,H-.026,'d1b06b')
        }
      })
    }
  }
  b.rooted(0,0,0,-1,()=>{
    tatami(-140.994,-138.044,-36.944,-33.289,3,2)
    tatami(-137.923,-134.851,-36.944,-33.289,2,4,true)
    tatami(-134.731,-132.176,-36.944,-33.289,3,2)
    tatami(-135.814,-132.174,-32.121,-30.056,4,1)
    tatami(-135.752,-132.224,-39.874,-37.174,2,3,true)
    for(const z of [-33.217,-37.054,-32.232]){
      const r=-132.04,l=z>-33?-135.917:-141.12
      b.box((l+r)*.5,porchY+.012,z,r-l,.039,.071,sill)
    }
    for(const x of [-137.99,-134.79])b.box(x,porchY+.012,-35.096,.063,.039,3.732,sill)
  })
  for(const z of [-33.086,-30.539])b.ao(-133.942,porchY+.015,z,1.922,.614,.361)
  for(const s of [-1,1]){
    const x=-133.971+1.472*s
    b.box(x,porchY+.054,-29.275,.441,.108,.264,paint('564235','wood'))
    b.box(x,porchY+.109,-29.275,.421,.017,.218,paint('b4825b','wood'))
    for(const j of [-1,1]){
      b.oval(x+j*.093,porchY+.134,-29.275,.123,.051,.219,paint('aa5554','cloth'),7)
      b.box(x+j*.093,porchY+.164,-29.611,.111,.019,.068,paint('d98c74','cloth'))
    }
  }
}

function planting(b:Kit){
  b.shape(0,gateY+.047,0,garden,.107,repeat('cfdf87','grass',.601,.681,.086),0,[half,0,0])
  for(const [i,[x,z,w,h,d]] of [
    [-140.652,-31.309,.466,.307,.627],[-140.257,-30.806,.514,.238,.44],
    [-139.706,-30.835,.467,.192,.291],[-139.077,-31.038,.493,.267,.492],
    [-138.411,-31.551,.711,.359,.621],[-137.403,-31.327,.31,.241,.414]
  ].entries())rock(b,x,gateY+.083,z,w,h,d,i+731)
  gardenLantern(b,-139.281,gateY+.099,-31.544,.783)
  gardenTree(b,-137.47,gateY+.079,-31.368,2.196,529,'pine',.149,1.031)
  gardenTree(b,-140.691,gateY+.089,-31.581,2.384,122,'maple',.091,.763)
  hydrangea(b,-136.564,gateY+.085,-31.407,.713,3,276)
  for(let i=0;i<13;i++)b.face(-140.96+i*.364,gateY+.159,-31.775,.561,.372,foliage(1,'bcd58c',.018),i*.371)
  b.at(-142.214,gateY,-35.055,half,()=>basin(b,0,0,0),.729)
}
function furing(w:World){
  const x=-137.938,y=porchY+1.977,z=-32.059
  const bell=w.moving(b=>{
    if(ahead())return
    b.cyl(0,-.129,0,.004,.261,reed,5)
    b.lathe(0,-.368,0,[[.098,0],[.107,.059],[.081,.097],[.042,.119],[.021,.128]],metal('71adbc',.82),10)
    b.ring(0,-.372,0,.096,.008,'b1dbd8',[half,0,0],10)
    b.cyl(0,-.381,0,.009,.157,capMetal,6)
    const strip:Dye={...paint('faf1cc','cloth',.08,.217),wind:.019}
    b.face(0,-.583,0,.067,.271,strip)
    for(let j=0;j<3;j++)b.face(0,-.536-j*.049,.002,.041,.027,['53789c','bc5d3e','758f98'][j])
  })
  bell.position.set(x,y,z)
  let impulse=0
  w.frames.push((dt,t)=>{
    impulse=Math.max(0,impulse-dt*.459)
    const gain=.028+.046*Math.sin(t*1.52)**6+impulse*.343
    bell.rotation.set(Math.sin(t*6.59)*gain*.5,Math.sin(t*2.845)*gain*4,Math.sin(t*9.21)*gain)
  })
  w.hot('听檐下的风铃',x,-32.746,{r:1.031,kind:'listen',stamp:'风的延音',lines:[
    '一声，停一拍。隔着障子门，电车经过的震动恰好落在下一拍上。'
  ],effect:()=>{
    impulse=1
    for(const [i,p] of [92,99,104,92].entries())w.pluck(p,.894,.031/(1+.437*i),i*.226,.21,.006,.19)
  }})
}
function doorwayGlow(w:World){
  for(const [x,z,h,t,r] of [[-133.951,-29.074,1.744,1.28,4.783],[-136.293,-35.608,1.943,1.68,6.147],[-133.881,-39.221,1.745,1.231,4.407],[-139.312,-31.644,1.013,.756,2.941]]){
    const l=w.light.lamp([x,porchY+h,z],'ffd195',0,r)
    w.tune(()=>l.dim((.184+w.look.lights*.802)*t))
  }
}

function porchPost(b:Kit,x:number){
  if(!ahead()){
    lathed(b,x,porch[2]+.042)
    b.box(x,porchY+1.569,-28.652,.213,.427,.212,lit('ffd59c',-1.882))
    for(const y of [1.336,1.797])b.box(x,porchY+y,-28.652,.273,.052,.269,dark)
    for(const s of [-1,1])b.box(x+s*.096,porchY+1.57,-28.547,.026,.418,.028,cedar)
    b.box(x,porchY+1.542,-28.539,.201,.023,.026,cedar)
  }
}
export function guestPavilion(w:World){
  const b=w.kit
  if(!ahead())floors(b)
  for(const x of [porch[0],porch[1]])b.section('Temple: porch post '+x,()=>{
    porchPost(b,x)
  },{padding:.409,releasePadding:.177})
  joinery(b,false)
  b.section('Pavilion: maple and stone basin',()=>{if(!ahead())planting(b)},.62)
  // The ceiling and front screens are independent of the low wall plates
  // and alcove so that the entrance stays oriented during the camera blend.
  const s=w.light.sight
  const crown=s.register({label:'Gongen: tiled roof and screens',boxes:[
    [-136.58,-36.76,10.92,10.886,gateY+.4,gateY+7.27],
    [-133.975,-30.53,5.26,4.803,gateY+.4,gateY+5.12]
  ],padding:.341})
  const roof=w.moving(b=>{if(!ahead())s.part(crown,'shell',()=>shade(b))})
  const walls=w.moving(b=>{if(!ahead())s.part(crown,'shell',()=>joinery(b,true))})
  const gap=()=>{
    const {x,z}=w.player
    return Math.min(distance(x,z,hall),distance(x,z,vestibule))
  }
  // Open the near edge of the roof on the entrance stoop. From the station
  // the ridgeline follows the same depth test as the complete outer shell.
  cutaway(w,roof,()=>{
    const {x,z}=w.player
    const atDoor=z>=-29.2&&x> -135.74&&x< -132.203
    return smoothstep(gap(),atDoor?.312:.034,atDoor?.915:.179)
  })
  cutaway(w,walls,()=>smoothstep(gap(),.061,.313))
  doorwayGlow(w)
  furing(w)
  w.hot('客殿的纹样',-134.134,-40.143,{r:1.12,stamp:'三叶葵',lines:[
    '房梁上有三片向心的葵叶。站在木廊往回看，檐下的纹样正好落在门框中央。',
    '旧圆通寺的客殿曾作民宅。打开的障子门留出了一条直通庭园的视线。'
  ]})
  w.hot('手水钵',-142.252,-35.069,{r:.955,kind:'listen',lines:[
    '竹管的水落进石钵，声音很轻。连站台广播都像是从更远的地方传来。'
  ],effect:()=>w.pluck(86,.447,.026,.032,.438)})
}
