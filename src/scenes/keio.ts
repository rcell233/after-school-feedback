import {northRun,southRun,platformLevel,westConcourse,underpassHeight} from '../city/shimoPorts'
import type {World} from '../world/world'
import {half,PI} from '../engine/math'
import {metal,lit,repeat,paint} from '../engine/art'
import {floorGuide} from './platformFixtures'
import {icGate,diagram} from './railworks'
import {stationAmbience,posterBox} from './metropolis'
import {run,flight,gradient,stairView,paving,aluminium,body,iron,tube,ribbed,hanging} from './interlevel'

export const westRise=run(34.204,25.954,platformLevel-westConcourse,1.841)
export const eastRise=run(23.344,13.066,5.58,2.588)
const keio='635c97',pink='d33266',blue='295592'
const upper=[run(3.497,northRun,underpassHeight,2.18),run(3.497,southRun,underpassHeight,2.18)]
/** The west ticket office opens onto the public crossing under both
 * tracks. At either end the street has been cut to match the stairwell. */
function bore(w:World,s:number){
  const b=w.kit
  const f=upper[s===1?0:1]
  b.at(s===1?37:37.005,0,0,-s*half,()=>{
    b.noCast(()=>flight(b,f,false,(side,draw)=>{
      b.section('Keio street handrail '+s+'/'+side,draw,{padding:.59,releasePadding:.281,
         open:()=>-s*side*Math.sin(w.streetYaw)>.085})
    }))
    // The underpass has an open section at street level. A solid wedge
    // under the top tread used to be composited over the whole sidewalk.
    for(const side of [-1,1]){
      const u=side*1.17,len=f.b-3.48
      const x=37-s*u,z=s*(3.48+len*.5)
      const wall=b.sight.register({label:'West stair lining '+s+'/'+side,
        boxes:[[x,z,.202,len,-.236,underpassHeight]],permanent:true,
        open:()=>-s*side*Math.sin(w.streetYaw)>.055})
      b.sight.part(wall,'shell',()=>b.noCast(()=>{
        b.box(3.48+len*.5,underpassHeight/2-.075,u,len,underpassHeight+.12,.167,repeat('c0b7b2','paver',len*.735,2.33))
        b.box(3.48+len*.5,underpassHeight-.062,u,len,.136,.201,aluminium)
        for(let i=0;i<Math.floor(len/1.062);i++){
          const X=4.054+i*1.057
          b.box(X,underpassHeight-.29,u-side*.092,.511,.166,.042,tube)
        }
      }))
    }
    b.noCast(()=>ribbed(b,2.641,0,.573))
  })
}
export function westmb(w:World){
  const b=w.kit
  stairView(w,[westRise],[37.012,.01],[25.95,39.242,-southRun-.004,northRun+.007],-180,11.23)
  w.height=(x,z)=>Math.abs(z)>3.497?gradient(upper[z>0?0:1],Math.abs(z)):gradient(westRise,x)
  w.restrict=(x,z)=>{
    if(Math.abs(z)>3.439)return Math.abs(x-37)<.936
    if(x<34.35)return Math.abs(z)<.771
    // The machines occupy the west wall. Keep the clear width of the
    // flight through the actual landing and chamfer its inside corner.
    const j=Math.abs(z)
    if(j>3.163)return x>36.064&&x<37.936
    return x>36.05||j<2.307
  }
  stationAmbience(w,[36.184,1.811,0],24.534,'fff0cc')
  b.noCast(()=>paving(b,34.204,39.481,-3.507,3.507,'b8ac9f'))
  for(const s of [-1,1]){
    bore(w,s)
    b.at(37,0,s*3.483,s>0?PI:0,()=>b.noCast(()=>{
      for(const j of [-1,1]){
        const end=b.sight.register({label:'West stair wing '+s+'/'+j,boxes:[[37-s*j*1.896,s*3.483,1.597,.221,-.18,underpassHeight]],permanent:true,open:()=>-s*j*Math.sin(w.streetYaw)>.053})
        b.sight.part(end,'shell',()=>{
          b.box(j*1.897,1.368,0,1.574,underpassHeight+.091,.139,repeat('b5ada2','paver',1.104,2.773))
          b.box(j*1.894,2.579,.069,1.557,.257,.077,keio)
        })
        b.box(j*1.892,.187,.087,1.583,.389,.101,body)
      }
      for(const j of [-1,1]){
        b.box(j*1.901,1.618,.088,1.216,.804,.087,iron)
        b.label(j*1.901,1.771,.147,1.146,.372,s>0?'北側 ↑':'南側 ↓','463854','f7c24c',.243)
        b.label(j*1.901,1.423,.147,1.112,.194,s>0?'Ichibangai':'Theatre','fff5df','',.287)
      }
    }))
  }
  b.section('West concourse: last wall and diagram',()=>b.noCast(()=>{
    b.at(39.516,0,3.485,half,()=>{
      const len=6.973,h=underpassHeight
      b.box(len*.5,h*.5-.178,0,len,h+.352,.224,repeat('ada9a6','paver',len/1.325,h*.654,.168))
      b.box(len*.5,.172,.156,len,.378,.126,iron)
      b.box(len*.5,.382,.185,len,.045,.092,aluminium)
      b.box(len*.5,2.67,.13,len,.264,.073,keio)
      for(const u of [.126,len-.126])b.box(u,h*.5,.175,.261,h,.394,metal('a09b98'))
      b.box(len*.5,h-.213,.42,4.4,.06,.22,tube)
    })
    b.at(39.174,0,0,-half,()=>diagram(b,0,1.511,0,2.155,1.258,pink))
  }),0.536)
  for(const s of [-1,1]){
    const end=b.sight.register({label:'West ticket '+s,
      boxes:[[35.154,s*2.836,1.386,1.186,-.12,3.571],[34.223,1.682*s,.216,1.274,-.038,3.247]],padding:.421,permanent:true,open:()=>Math.sin(w.streetYaw)<-.135})
    b.noCast(()=>{
      b.box(35.01,.146,s*2.819,.936,.307,1.182,body)
      b.box(35.01,.325,s*2.819,.969,.062,1.201,aluminium)
    })
    b.sight.part(end,'shell',()=>b.noCast(()=>{
    b.at(35.011,0,s*2.836,half,()=>{
      b.box(0,1.694,-.077,1.183,3.512,.913,repeat('b4b5ab','paver',.888,2.313))
      if(s===1){
        b.at(0,0,.421,0,()=>{
          b.box(0,1.08,-.28,1.12,2.16,.56,metal('7c8290'))
          b.box(0,.84,.02,1.08,1.62,.16,metal('c2c5ca'))
          b.box(0,1.82,.09,1.06,.42,.08,keio)
          b.label(0,1.84,.14,.94,.16,'定期券・IC','ffffea','',.65)
          b.box(0,.68,.16,1.08,.34,.32,metal('5c6270'))
          b.box(0,.91,.36,.84,.08,.12,'f4ad44')
          b.box(-.14,1.18,.18,.58,.42,.04,lit('bce8f2',.65))
          b.box(.32,1.18,.18,.22,.34,.04,iron)
        })
      }else{
        b.box(0,1.607,.437,1.066,1.317,.137,metal('59677a'))
        b.box(0,.914,.586,1.161,.124,.445,aluminium)
        b.label(0,2.559,.511,1.109,.261,'駅 係 員','fff9d5',blue,.683)
      }
    })
    b.at(34.223,0,0,0,()=>{
      b.box(0,1.596,s*1.682,.127,3.264,1.274,repeat('c0b6ae','paver',1,2))
      b.box(.07,1.269,s*1.676,.068,1.079,.913,body)
    })
    }))
  }
  // The machine ends clear of the 1.872 m landing between both stairs.
  // Only one lane feeds the narrow paid flight. The two former side
  // lanes pointed straight into the service wall at the foot of the stairs.
  icGate(w,34.97,0,0,1,1.686,half,pink,1.417)
  for(const side of [-1,1]){
    const z=side*1.626
    w.block(34.902,z,1.489,1.29,.158)
    b.noCast(()=>{
      b.box(34.933,.186,z,1.478,.392,1.234,repeat('998e90','paver',1.17,1.34))
      b.box(34.953,.542,z,1.464,.498,1.219,metal('b7b8b9'))
      b.box(34.976,.873,z,1.477,.153,1.254,keio)
      b.box(34.984,.986,z,1.484,.093,1.266,aluminium)
      b.box(35.603,1.061,z,.119,.171,1.211,iron)
      b.box(35.602,1.153,z,.127,.035,1.201,lit('fff0bb',.77))
    })
    b.at(37.012,0,side*2.211,PI,()=>floorGuide(b,0,.017,0,side>0?'↑ 北口  一番街':'↓ 南口  劇場街',side>0?'2e6460':'893d51',1.993))
  }
  b.at(36.011,0,.642,PI,()=>floorGuide(b,0,.015,0,'IN 05 →',keio,1.344))
  b.noCast(()=>hanging(w,34.714,2.679,0,3.679,'井の頭線　西口','Inokashira Line',keio,'IN',half))
  b.noCast(()=>{
    ribbed(b,37.012,2.722,5.444,half);ribbed(b,34.45,0,2.55)
    flight(b,westRise,true,(side,draw)=>{
      const slot=b.sight.register({label:'West paid stair handrail '+side,boxes:[],permanent:true,
        open:()=>-side*Math.cos(w.streetYaw)>.106||Math.abs(w.player.z)<.92&&w.player.x>25.25&&w.player.x<34.843&&-side*w.player.z>.45})
      b.sight.part(slot,'shell',draw)
    })
  })
  // Solid footings and retaining chambers flank both public stairways.
  // A closed utility gallery wraps the paid flight under the track bed.
  b.noCast(()=>{
    for(const s of [-1,1]){
      const z=s*3.829
      const siding=b.sight.register({label:'West service wall '+s,boxes:[[30.11,z,8.92,.722,-.16,3.733]],
        permanent:true,open:()=>Math.sin(w.streetYaw)<-.095||s*Math.cos(w.streetYaw)>.154})
      b.sight.part(siding,'shell',()=>b.box(30.046,1.689,z,8.684,3.571,.273,repeat('847882','paver',6.697,2.45)))
      b.box(30.112,.397,s*2.474,8.413,.893,2.742,repeat('706774','concrete',5.188,1.442))
      b.box(30.112,.843,s*2.474,8.482,.115,2.777,metal('68606b'))
      b.box(30.112,.933,s*1.231,8.442,.233,.189,metal('878189'))
      for(let i=0;i<3;i++){
        const v=s*(2.657+.213*i)
        b.rod([25.833,1.117,v],[34.513,1.117,v],.078,i===1?metal('7f493d'):iron,6)
      }
      for(let i=0;i<5;i++){
        const u=26.243+i*1.726
        b.box(u,1.103,s*2.872,.092,.317,1.048,body)
        b.sight.part(siding,'shell',()=>{
        b.box(u+.233,1.897,s*3.683,.193,3.481,.235,metal('646074'))
        if(i===2){
          b.box(u+.872,1.892,s*3.579,1.024,1.463,.263,iron)
          b.box(u+.872,1.83,s*3.418,.905,.96,.112,repeat('666776','blinds',1,4))
        }else{
          b.box(u+.871,2.937,s*3.434,1.047,.128,.316,body)
          b.box(u+.871,2.912,s*3.285,.873,.063,.087,lit('fece80',1.174))
        }
        })
      }
      for(const j of [-1,1]){
        const length=(s>0?northRun:southRun)-3.497,center=s*(3.497+length/2)
        const ret=b.sight.register({label:'West retaining '+s+'/'+j,
          boxes:[[37+j*2.826,center,.306,length,-.45,3.421]],permanent:true,
          open:()=>j*Math.sin(w.streetYaw)>.055})
        b.sight.part(ret,'shell',()=>b.box(37+j*2.826,1.471,center,.306,3.879,length,repeat('787078','concrete',1.937,3.657)))
        b.box(37+j*2.002,.125,center,1.537,.555,length+.087,repeat('615563','paver',1.291,2.931))
      }
    }
  })
  for(const s of [-1,1]){
    b.section('West stair lining '+s,()=>b.noCast(()=>b.at(westRise.b,-.089,0,0,()=>{
      const LEN=8.268
      b.box(LEN/2,2.186,s*1.082,LEN,4.716,.147,repeat('bcb3b1','paver',LEN*.663,3.342))
      b.box(LEN/2,2.617,s*.999,LEN,.106,.033,keio)
      b.box(LEN/2,2.731,s*.999,LEN,.034,.033,pink)
      for(let i=0;i<5;i++){
        const X=1.998+i*1.437
        b.box(X,4.461,s*.982,1.117,.14,.113,tube)
      }
    })),{padding:.846,open:()=>s*Math.cos(w.streetYaw)>-.259||w.player.ground>3.672})
  }
  w.light.lamp([36.91,2.877,-.339],'ffe7bf',2.529,6.654)
  w.inspect('西口的线路图',38.948,-.077,['从北侧去一番街，从南侧去剧场。进闸后向东上楼就是站台。'],'地底十字路口',1.422)
}

/** Central gate is an open, one-flight exit under the railway.
 * Position and collision are in platform coordinates, including the
 * doorway: the line down the centre of the stairs continues through the
 * middle reader all the way to the yellow crossing in the town square. */
export function eastin(w:World){
  const b=w.kit
  stairView(w,[eastRise],[25.18,.096],[eastRise.b-.003,29.004,-2.279,2.279],0,14.44)
  w.height=x=>gradient(eastRise,x)
  w.restrict=(x,z)=>x>23.517||Math.abs(z)<1.115
  stationAmbience(w,[21.446,1.844,-.24],36.212,'f2edf8')
  b.noCast(()=>paving(b,23.314,29,-2.484,2.484,'c8beb1'))
  flight(b,eastRise,true,(s,draw)=>b.section('Central stair rail '+s,draw))
  const runLength=eastRise.a-eastRise.b
  b.shape(eastRise.b,-.433,0,[[0,0],[runLength,0],[0,5.74]],2.48,repeat('756e72','paver',7.61,4.11))
  const wall=repeat('c6bdba','paver',4.269,2.03)
  b.section('Central ticket office',()=>{
    b.box(26.16,1.671,-2.527,5.718,3.433,.149,wall)
    b.box(26.16,2.668,-2.424,5.718,.178,.11,keio)
    b.box(26.16,2.518,-2.425,5.718,.069,.11,pink)
    b.box(25.011,1.469,-2.411,2.356,1.878,.224,iron,.04)
    b.box(25.011,1.469,-2.283,2.183,1.664,.044,paint('718696','glass',.5,.269))
    b.box(25.009,1.001,-2.119,2.371,.076,.432,aluminium)
    b.label(25.011,2.119,-2.21,1.253,.311,'ご案内','fffcec',keio,.411)
    posterBox(b,28.07,1.462,-2.371,1.157,1.539,13)
    b.box(26.16,3.193,-2.338,5.73,.167,.526,iron)
    b.box(26.16,3.09,-2.154,5.039,.048,.148,tube)
    b.label(26.19,2.858,-2.405,4.516,.318,'← 井の頭線     中央口 →','2f2a47','fff9ea',.154)
  })
  b.box(26.16,.241,-2.414,5.716,.474,.192,body)
  b.box(26.16,.368,2.403,5.716,.742,.149,wall)
  b.box(26.16,.761,2.403,5.764,.074,.195,aluminium)
  b.box(26.16,.492,2.346,5.723,.128,.077,keio)
  for(const s of [-1,1]){
    b.box(23.401,.568,s*1.834,.139,1.231,1.011,metal('bab7bb'))
    b.box(23.401,.764,s*1.834,.176,.148,1.012,pink)
  }
  icGate(w,26.672,0,0,3,1.393,half,keio)
  ribbed(b,26.128,0,5.685)
  b.flat(23.777,.025,.035,.434,2.243,repeat('e5b249','paver',1,5))
  for(let j=0;j<6;j++){
    const x=14.639+j*1.498,y=gradient(eastRise,x)
    b.section('Inokashira gallery '+j,()=>{
      b.box(x,y+.653,-1.49,1.512,3.73,.164,wall)
      b.box(x,y+1.836,-1.394,1.531,.178,.077,keio)
      b.box(x,y+1.687,-1.396,1.529,.047,.079,pink)
      if(j===1||j===4)b.label(x,y+1.169,-1.37,1.412,.362,'中央口 →','38374b','ffda58',.174)
      else posterBox(b,x,y+.967,-1.379,.776,1.028,3+j*2)
      b.box(x,y+2.397,-1.432,1.497,.112,.366,body)
      b.box(x,y+2.329,-1.292,1.227,.031,.069,tube)
    })
    if(j%2===0)w.light.lamp([x,y+1.851,-.811],'ffe8c3',2.46,4.937)
  }
  w.light.lamp([26.378,2.59,-1.407],'e9f1f9',2.65,5.244)
  w.inspect('改札旁的传单',28.06,-1.825,[
    '传单背面，有人用粉色记号笔画了去演出厅的路线。','「出站往南，到本丸剧场沿街往东。过了串炸店向南转，顺着花坛往东走就到楼梯啦。」'
  ],'粉色的路线',1.347)
}
