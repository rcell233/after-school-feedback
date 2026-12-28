import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {lit,metal,paint,repeat,sticker} from '../engine/art'
import {PI,half,damp,smoothstep} from '../engine/math'
import {glow} from '../engine/effects'
import {outdoor,lampPool} from './outside'
import {hedge,tree} from './green'
import {manhole} from './road'
import {woodBench} from './recreation'
import {gatePosts,kataseDisplays} from '../city/enoshimaSite'
import {vending} from './sidewalk'
import {palaceRoof,karahafu,redRail,brackets,gold,cinnabar,wine,vermilion,plaster,ochre} from './temple'
import {passer,groupPortrait} from './extras'

const iron=metal('5a545d',.376),alloy=metal('adaeab',.607),chrome=metal('d3d1c7',.754),glass=paint('919fa9','glass',.281,-.721)
const entrance=-3.779

function arch(b:Kit){
  const outer=[[-2.681,.041],[-2.82,.78],[-2.943,1.519],[-2.995,1.98],[-3.018,2.392],[-2.992,2.66],[-2.961,2.856],[-2.785,3.061],[-2.704,3.228],[-2.323,3.313]]
  const inner=[[-1.517,.019],[-1.588,.48],[-1.625,.927],[-1.628,1.26],[-1.615,1.579],[-1.564,1.79],[-1.497,1.969],[-1.418,2.12],[-1.332,2.246],[-1.205,2.338],[-1.074,2.403],[-.858,2.44],[-.664,2.534],[-.49,2.578],[-.343,2.608],[-.17,2.648],[0,2.71]]
  b.shape(0,0,-1.347,[...outer,...outer.map(([x,y])=>[-x,y]).reverse(),...inner.map(([x,y])=>[-x,y]),...inner.slice(0,-1).reverse()] as [number,number][],2.691,paint('f9f6f4','stucco',.207),.089)
  b.box(0,3.317,-1.298,6.055,.142,2.806,vermilion,.035)
  b.box(0,3.408,-1.279,6.347,.098,2.989,wine,.019)
  // Mount the station nameplate cleanly on the white arch lintel below the eaves rafters (zero Z-fighting).
  b.box(0,2.97,.26,2.14,.42,.11,gold,.02)
  b.box(0,2.97,.345,2.02,.35,.04,metal('392e36'))
  b.label(0,2.974,.39,1.84,.27,'小田急　片瀬江ノ島駅','f8cd7f','',.42,0,0,'serif',56)
  for(let s of [-1,1]){
    b.box(s*1.701,.141,-1.346,.317,.289,2.874,repeat('c4bec1','mosaic',3,1))
    b.ao(s*2.296,.045,-.937,2.573,3.461,.774,true)
  }
}

/** Glazed tiles on the inside of the gate. The relief stays on the
 * rear pier when the front pier and lintel are cut away together. */
function islandMosaic(b:Kit){
  b.at(-1.538,0,-1.347,half,()=>{
    b.box(0,.283,-.028,2.664,.435,.132,repeat('b8acad','tile',4,.758))
    b.box(0,.477,.044,2.652,.064,.071,alloy)
    b.box(0,1.205,-.01,2.194,1.292,.161,metal('926843',.264),.025)
    b.box(0,1.202,.075,2.125,1.224,.037,metal('20516c',.21))
    b.box(0,1.378,.091,2.029,.786,.023,repeat('78c5c1','tile',3,1))
    b.disc(-.588,1.503,.107,.146,.017,lit('fff2b3',-.563),20)
    b.shape(0,0,.12,[[-1.01,1.032],[-1.01,1.102],[-.567,1.144],[-.242,1.309],[.232,1.378],[.479,1.263],[.697,1.287],[1.015,1.169],[1.015,1.032]],.016,'287476')
    b.box(.125,1.432,.147,.049,.23,.036,'fbefc2')
    b.box(.125,1.568,.146,.142,.048,.04,'fafadf')
    b.box(.125,1.612,.146,.092,.052,.041,'334f6f')
    for(const s of [-1,1])b.rod([.125+s*.027,1.311,.145],[.125+s*.065,1.552,.145],.009,'fff8d5',4)
    b.box(0,1.047,.151,2.031,.136,.028,'3089a6')
    for(const [x,y,l] of [[-.604,1.063,.354],[-.172,1.025,.216],[.067,1.079,.502],[.698,1.038,.237]]){
      b.box(x,y,.174,l,.016,.01,'dbf9ee')
    }
    b.label(0,.806,.104,1.883,.234,'← 江の島 ・ 東浜','fff6c9','',.294)
    for(const x of [-.823,.823])b.box(x,1.863,-.018,.107,.067,.183,alloy)
    b.box(0,1.895,.043,2.31,.062,.217,metal('665457'))
    b.box(0,1.866,.124,1.971,.026,.051,lit('fff2cb',-.842))
  })
}

function palace(b:Kit){
  arch(b)
  islandMosaic(b)
  b.at(0,3.26,0,0,()=>{
    b.box(0,.72,-1.704,4.751,1.44,3.649,plaster)
    b.box(0,.12,-1.469,6.849,.187,3.886,cinnabar)
    b.box(0,.14,-1.42,6.94,.057,3.986,vermilion)
    for(let k=-4;k<=4;k++){
      const x=k*.789
      b.box(x,.06,.19,.111,.17,.58,wine)
      b.box(x,.06,.49,.078,.1,.085,gold)
    }
    redRail(b,0,.21,.539,6.627,0,.74)
    b.box(0,.72,.167,1.842,1.06,.129,vermilion)
    b.box(0,1.32,.172,4.992,.22,.256,cinnabar)
    for(let s of [-1,1]){
      const u=s*1.631
      for(let i=0;i<2;i++){
        b.box(s*(.906+i*1.491),.82,.172,.151,1.42,.252,cinnabar)
        brackets(b,s*(.906+i*1.491),1.26,.173,.7)
      }
      b.box(u,.8,.139,.982,.82,.144,vermilion,.072)
      b.box(u,.79,.222,.864,.72,.095,wine,.046)
      b.box(u,.79,.276,.747,.62,.039,metal('494254'),.017)
      for(let i=0;i<5;i++)b.box(u+(i-2)*.136,.79,.298,.012,.63,.012,'362939')
      b.box(s*.383,.81,.253,.744,.98,.069,cinnabar,.02)
      b.box(s*.384,.81,.298,.647,.88,.031,paint('ae2526','wood'))
      b.disc(s*.083,.75,.321,.083,.065,gold)
      b.ring(s*.074,.68,.366,.065,.013,gold)
      redRail(b,3.317*s,.21,-1.425,3.924,half,.74)
      b.at(2.367*s,0,-1.682,half*s,()=>{
        for(let j=0;j<3;j++){
          const x=(j-1)*1.087
          b.box(x,.77,.044,.106,1.36,.113,cinnabar)
          brackets(b,x,1.25,.059,.72)
        }
        b.box(0,.71,.062,3.518,.092,.097,cinnabar)
        b.box(0,1.31,.045,3.592,.22,.255,cinnabar)
      })
    }
    redRail(b,0,.21,-3.386,6.627,PI,.74)
    b.box(0,1.48,-1.766,5.956,.128,4.191,vermilion)
    palaceRoof(b,0,1.68,-1.266,7.402,4.972,1.02,false,.192,true,true)
    karahafu(b,0,1.74,1.419,3.589,.58,1.151,false,false)
    b.at(0,2.29,1.502,.044,()=>{
      for(let i=0;i<13;i++)b.at(0,.097,.038,[0,0,i*PI/6.5],()=>{
        b.oval(.147,0,0,.272,.085,.112,gold,10)
      })
      b.disc(0,.103,.117,.139,.066,ochre)
      b.disc(0,.108,.157,.113,.04,gold)
    })
  })
}

function roofs(b:Kit){
  b.box(0,3.46,-5.616,18.87,1.65,5.625,repeat('ebe1ce','stucco',8.659,1.337))
  b.box(0,4.16,-5.014,18.52,.52,5.259,repeat('ba5441','wood',9.94,1))
  palaceRoof(b,0,4.4,-5.423,20.363,6.916,1.28,false,.114,true,true)
  palaceRoof(b,0,2.581,-2.981,20.557,4.613,1.538,false,.104,true,false)
  for(const s of [-1,1]){
    karahafu(b,6.714*s,2.784,-.624,3.288,1.015,1.331)
    b.box(6.868*s,2.417,-1.862,4.964,.372,1.618,cinnabar)
    b.box(6.868*s,2.228,-1.826,4.883,.059,1.477,'f2dfbd')
    b.box(6.868*s,2.174,-1.245,4.743,.087,.192,lit('fff6d7',-1.87))
    for(let j=0;j<7;j++)b.box(s*(4.637+.755*j),2.376,-1.536,.115,.235,1.647,vermilion)
    for(let j=0;j<5;j++){
      const z=-3.106-j*1.284
      b.box(s*9.387,3.409,z,.211,1.257,.228,vermilion)
      b.box(s*9.368,3.747,z,.331,.164,.391,wine)
    }
    // Posts and beams end below the soffit of the great roof.
    b.box(9.416*s,3.149,-5.343,.209,.196,6.326,vermilion)
    b.box(9.416*s,3.929,-5.423,.247,.22,6.021,cinnabar)
    b.box(6.844*s,3.456,-8.454,5.161,.208,.167,vermilion)
    for(let i=0;i<4;i++)b.box(s*(1.183+2.153*i),3.619,-8.449,.168,.839,.084,cinnabar)
    b.box(2.927*s,2.683,-5.493,.319,.098,5.763,lit('fff3cc',1.183))
  }
  b.box(0,3.934,-8.481,19.016,.203,.198,vermilion)
}
function sides(w:World,b:Kit,southWing:number){
  for(const s of [-1,1]){
    const buildWing=()=>{
      const x=7.034*s
      b.box(x,1.381,-5.602,4.876,2.894,5.724,repeat('ebe1ce','stucco',3,1.752))
      b.box(x,1.232,-2.728,4.876,2.479,.132,iron)
      b.box(x,.024,-1.584,4.768,.076,2.153,repeat('c58268','paver',4.8,1.231))
      for(let i=0;i<=4;i++){
        const u=(4.651+i*1.189)*s
        if(i%2===0){
          b.cyl(u,1.173,-1.754,.072,2.378,plaster,9)
          b.cyl(u,.186,-1.754,.119,.207,alloy)
          b.cyl(u,2.141,-1.754,.111,.241,wine)
        }
        b.box(u,1.311,-2.683,.067,2.377,.174,alloy)
        if(i<4){
          const k=u+.594*s
          b.face(k,1.177,-2.647,1.137,2.201,glass)
          b.box(k,.34,-2.614,1.144,.471,.053,'858789')
          b.box(k,1.66,-2.58,1.176,.061,.074,alloy)
          if(i%3)b.face(k,1.299,-2.564,.563,.831,sticker((s>0?4:13)+i,.224))
        }
      }
      const at=b.point(x,1.942,-1.148)
      const l=w.light.lamp(at,'fadd97',1.432,5.174)
      const g=glow(w,at,4.162,'ffdd8c',.138)
      w.tune(()=>{l.dim(1.09+4.371*w.look.lights);g.material.opacity=.021+.258*w.look.lights})
      b.at(9.467*s,0,-5.531,s*half,()=>{
        b.box(0,.396,0,5.791,.715,.188,repeat('968883','brick',2.92,.517))
        b.box(0,2.603,.007,5.79,.162,.176,cinnabar)
        for(let j=0;j<4;j++){
          const u=(j-1.5)*1.364
          b.box(u,1.602,0,1.113,1.202,.163,iron)
          b.face(u,1.602,.089,.936,1.072,glass)
          b.box(u,1.648,.094,.033,1.081,.054,alloy)
          b.box(u,1.001,.082,1.223,.078,.196,alloy)
        }
        b.cyl(2.609,1.502,.176,.061,3.174,chrome,9)
      })
      b.box(x,.308,-8.445,4.878,.614,.192,repeat('adaba2','concrete',2,.357))
      for(let j=0;j<5;j++){
        const u=x+(j-2)*.947
        b.box(u,1.607,-8.474,.811,1.262,.073,alloy)
        b.face(u,1.607,-8.52,.734,1.186,glass,PI)
        b.box(u,1.654,-8.529,.733,.054,.063,'4a515c')
      }
    }
    if(s>0){
      b.sight.part(southWing,'shell',buildWing)
      b.section('Ryugu · cut wall sill',()=>{
        b.box(7.034,.108,-5.602,4.876,.216,5.724,repeat('725055','wood',3,4))
        b.box(7.034,.216,-5.602,4.835,.037,5.699,repeat('bd8667','wood',4,3))
        b.box(7.034,.238,-5.602,4.542,.022,5.413,repeat('c9a488','paver',4,3))
        b.box(7.034,.039,-1.584,4.768,.024,2.153,repeat('c58268','paver',4.8,1.231))
      },{revealUnder:southWing,permanent:true})
    }else b.section('Ryugu · north concourse',buildWing,.649)
  }
  b.at(7.741,0,-.638,0,()=>{
    for(let s of [-1,1])b.cyl(s*.853,1.032,0,.044,2.063,chrome)
    b.box(0,1.266,0,1.663,1.471,.098,alloy)
    b.box(0,1.284,.053,1.516,1.344,.031,'ecf0df')
    b.label(0,1.819,.076,1.32,.177,'駅 構 内 案 内','2b405e','',.133)
    for(let i=0;i<4;i++){
      b.face(-.546+.374*i,1.401,.086,.328,.513,sticker(6+i,.16))
      b.box(-.546+.371*i,.961,.089,.337,.225,.021,repeat('817d72','blinds',1,2))
    }
  })
}


/** The ticket machines and the illuminated tank face the reader aisle.
 * The paid boundary begins beyond the last pair of readers. */
function fareHall(w:World){
  const b=w.kit,{aquarium,tickets}=kataseDisplays
  b.flat(0,-.004,-9.331,9.221,5.808,repeat('e4ded1','mosaic',5.737,3.649,.181))
  for(const x of [-1.103,.162]){
    b.flat(x,.002,-7.841,.282,8.784,'e7ac3b')
    for(let i=-2;i<=2;i++)b.flat(x+i*.047,.007,-7.841,.019,8.658,'ffd981')
  }
  for(const z of [-9.78,-11.579])b.flat(-.008,.013,z,4.331,.308,repeat('f0c25e','steel',7,.661))
  for(const s of [-1,1]){
    const boothGeom=()=>{
      b.box(3.373*s,1.336,-11.286,2.453,2.738,1.833,repeat('fff2df','concrete',1.67,1.763))
      b.box(3.378*s,.439,-10.378,2.444,.891,.047,repeat('7c8591','tile',2,.847))
      b.box(3.398*s,1.529,-10.373,2.261,1.119,.113,'3d444f',.026)
      b.face(3.398*s,1.542,-10.308,2.111,.954,paint('57788a','glass',.371,.147))
      b.box(3.421*s,.941,-10.296,2.216,.104,.337,alloy,.014)
      b.label(3.398*s,2.313,-10.352,2.122,.294,s>0?'定期券　窓口':'駅係員　ご案内','eef8ec','165a84',.172)
      for(let j=-1;j<=1;j++)b.box(3.398*s+j*1.051,1.548,-10.292,.057,1.027,.048,chrome)
      b.at(2.147*s,0,-11.286,-s*half,()=>{
        b.box(0,.486,0,1.814,.952,.064,repeat('7c8591','tile',1.778,.86))
        b.box(0,1.561,.013,1.602,1.117,.055,iron)
        b.face(0,1.573,.048,1.516,.997,glass)
        b.box(0,1.553,.061,.064,1.103,.048,alloy)
        b.box(0,.992,.058,1.674,.091,.138,chrome)
        b.box(0,2.238,.048,1.691,.071,.185,alloy)
        b.box(0,2.195,.087,1.422,.025,.046,lit('ffe6be',-.587))
      })
      b.box(3.373*s,2.685,-11.286,2.491,.092,1.879,alloy)
    }
    const booth=b.section('Katase booth '+s,boothGeom,{padding:.278,releasePadding:.19})
    b.section('Katase counter sill '+s,()=>{
      b.box(3.373*s,.114,-11.286,2.453,.228,1.833,repeat('7c8591','tile',2.37,1.77))
      b.box(3.373*s,.237,-11.286,2.436,.041,1.831,alloy)
    },{revealUnder:booth,permanent:true})
  }
  for(const x of gatePosts){
    // A reader is waist high. Keep the actual foreground edge in view.
    b.at(x,0,-10.663,0,()=>{
      b.box(0,.466,0,.309,.926,1.411,metal('64707c'),.048)
      b.box(0,.937,0,.324,.118,1.401,alloy,.032)
      for(const s of [-1,1]){
        b.at(0,0,0,s===1?0:PI,()=>{
          b.box(0,.446,.713,.294,.852,.044,'217aa0')
          b.box(0,.771,.743,.252,.191,.044,'304757')
          b.box(0,1.001,.413,.281,.071,.391,metal('242c3f'),.015)
          b.disc(0,.765,.778,.079,.018,lit('81ffce',.491),12)
          b.box(0,1.043,.396,.239,.018,.227,lit('60caea',.667))
          b.flat(0,1.057,.389,.178,.138,b.art.label('IC','ffffff','2e7aba',.232,1,42))
          b.box(0,.879,.646,.147,.024,.233,'ffe179')
        })
      }
    })
  }
  b.section('Katase IC sign',()=>{
    for(const s of [-1,1]){
      b.box(2.14*s,1.378,-10.539,.097,2.756,.179,alloy)
      b.box(2.14*s,.124,-10.539,.127,.248,.208,iron)
    }
    b.box(0,2.491,-10.539,4.526,.486,.217,iron,.032)
    b.label(0,2.487,-10.422,4.262,.413,'小田急線　↑　改札口　Gates','eaf6fd','165a84',.337)
    b.label(0,2.487,-10.655,4.262,.413,'出口　↑　江の島・東浜','fdf0de','235e83',.331,PI)
  },0.536)
  b.section('Katase tickets',()=>{
    b.at(tickets.z,0,-tickets.x,half,()=>{
      for(const x of [-.519,.519]){
        b.box(x,.826,0,1.022,1.664,.553,alloy,.029)
        b.box(x,1.202,.286,.866,.483,.075,lit('487d99',.283))
        b.box(x,1.219,.322,.727,.378,.041,lit('acd9d4',.479))
        for(let j=-2;j<=2;j++)for(const y of [1.139,1.249])b.box(x+j*.123,y,.347,.097,.064,.011,j%2?'3e83a1':'6497ae')
        b.box(x,.938,.272,.886,.221,.132,metal('434355'))
        b.box(x-.168,.936,.349,.335,.051,.027,'171f2e')
        b.box(x+.231,.946,.351,.103,.034,.031,lit('72f19a',1.129))
        b.box(x,.722,.297,.853,.073,.159,'7f8493')
      }
      b.box(0,2.018,-.061,2.182,.793,.113,alloy)
      b.box(0,2.019,.012,2.137,.721,.047,'f1efdd')
      b.label(0,2.226,.043,1.847,.208,'きっぷ ・ Tickets','364d68','f2edd7',.194)
      b.box(0,1.964,.056,1.906,.023,.011,'25608b')
      for(let j=-4;j<=4;j++){
        b.disc(j*.217,1.964,.069,.032,.01,'304467')
        b.box(j*.217,1.872,.056,.156,.042,.009,'80788a')
      }
    },[tickets.width/2.182,1,1])
  },0.536)
  // Keep case, jellyfish, bubbles and light on one visibility channel.
  // The moving vertices are local to each animal, so define the one
  // world-space case volume explicitly instead of measuring their sweep.
  const tank=b.sight.register({label:'Katase aquarium',boxes:[
    [aquarium.z,-aquarium.x,aquarium.depth,aquarium.width,0,2.368]
  ],padding:.128,releasePadding:.134})
  b.sight.part(tank,'shell',()=>b.at(aquarium.z,0,-aquarium.x,half,()=>{
    b.box(0,1.173,0,2.032,2.389,.873,paint('303755','steel',.503),.071)
    b.box(0,1.27,.429,1.894,1.388,.069,paint('145070','glass',.782,.37),.029)
    b.face(0,1.267,.474,1.827,1.314,paint('43a6de','glass',.317,.543))
    for(const y of [.586,1.946])b.box(0,y,.473,1.811,.028,.034,lit('97f5ff',1.283))
    b.label(0,.309,.454,1.666,.196,'くらげの小窓','c1faff','',.697)
    b.label(0,2.162,.454,1.69,.184,'新江ノ島水族館','d1fffa','',.543)
  },[aquarium.width/2.032,1,1]))
  for(let i=0;i<2;i++){
    const drifting=w.moving(c=>c.sight.part(tank,'shell',()=>{
      for(let j=0;j<4;j++){
        const x=-.686+j*.423+.108*i,y=1.171+.621*Math.sin(j*1.479+i*2.129)*.623
        c.at(x,y,0,[0,0,j*.213-.314],()=>{
          const p=lit(i?'ffd3f6':'e5fcff',.688)
          c.oval(0,0,0,.169,.122,.053,p,8)
          c.oval(0,-.016,.013,.107,.061,.044,lit(i?'cd78cb':'75c5ec',.627),8)
          for(let j=-2;j<=2;j++)c.wire([[j*.022,-.017,0],[j*.03+.031,-.091,0],[j*.025-.021,-.15,0],[j*.021,-.22,0]],.004,p,8,4)
        },.624+.334*((j*7+i)%3))
      }
    }))
    drifting.rotation.y=half
    drifting.scale.x=aquarium.width/2.032
    w.frames.push((_,t)=>{
      drifting.position.set(aquarium.z+.511+.017*i,.097*Math.sin(t*.79+i*3),-aquarium.x+.064*Math.cos(t*.433+i))
    })
  }
  const glowTank=glow(w,[aquarium.z+.594,1.28,-aquarium.x],2.092,'4bbaff',.183)
  const lamp=w.light.lamp([aquarium.z+.799,1.497,-aquarium.x],'65cdff',2.04,3.476)
  w.frames.push((_,t)=>{
    const level=w.light.sight.visibility(tank)
    glowTank.material.opacity=level*(.156+.02*Math.cos(t*1.311))
    lamp.dim(level*(1.039+.017*Math.sin(t)))
  })
}

function square(w:World){
  const b=w.kit
  b.flat(-.739,-.006,-.009,10.075,10.467,repeat('eedacf','pavement',5.724,5.372,.173))
  for(let i=-5;i<=5;i++){
    if(Math.abs(i)<=1)continue
    const x=1.788*i
    b.cyl(x,.467,3.412,.053,.967,alloy)
    b.cyl(x,.782,3.413,.057,.062,'ffe7ba')
    b.cyl(x,.174,3.409,.076,.351,alloy)
    b.oval(x,.942,3.41,.136,.121,.136,chrome,7)
    b.ao(x,.001,3.414,.572,.453,.647)
  }
  b.flat(.091,.002,1.788,.286,10.68,'e8c258')
  for(let i=-2;i<=2;i++)b.flat(.091+i*.044,.007,1.788,.018,10.68,'fbe3a3')
  manhole(b,2.974,.003,1.228,.327)
  for(const s of [-1,1]){
    const x=s<0?-4.541:4.441,z=1.097
    b.section('Ryugu · station lamp '+s,()=>{
      b.at(x,0,z,0,()=>{
        b.cyl(0,3.297,0,.089,6.624,alloy,11,.056)
        b.cyl(0,.671,0,.156,1.371,iron)
        b.cyl(0,.346,0,.171,.063,chrome)
        for(let i=0;i<8;i++)b.cyl(0,.98+i*.676,0,.101,.045,chrome)
        for(let t of [-1,1]){
          b.at(0,0,0,t>0?.325:PI+.325,()=>{
            b.rod([0,5.958,0],[.607,6.124,0],.039,iron)
            b.cyl(.629,6.024,0,.043,.218,iron,9)
            b.cyl(.631,5.908,0,.29,.207,alloy,14,.076)
            b.cyl(.632,5.802,0,.279,.044,lit('ffecb2',-2.174),14)
            b.rod([0,5.286,.042],[.244,5.232,.134],.056,iron)
            b.rod([.187,5.246,.086],[.37,5.233,.205],.117,iron,8,.142)
          })
        }
        b.box(.034,4.784,.042,.342,.373,.214,alloy,.052)
        b.ao(0,.001,0,.753,.687,.465)
      })
    },.416)
    lampPool(w,[x,5.747,z],[x-s,0,z],'ffeba9',8.544,5.837,3.537)

    const u=s===1?11.883:-6.94
    b.box(u,.321,1.461,3.814,.654,1.643,repeat('b5a08c','brick',2,.49))
    hedge(b,u,.657,1.461,3.736,.679,true,11,1.414)
    b.section('Ryugu · street tree '+s,()=>tree(b,u+s*.749,.661,1.448,6.287,327+s,0,.872),.422)
  }
  woodBench(b,-8.152,.007,-2.449,0,1.947,'496776')
  vending(w,10.131,0,-4.247,0,'f2f5ed',817,'AQUA')
}
export function katase(w:World){
  w.entry={x:.332,z:-2.78,dir:0}
  w.camera([-.498,3.291,-2.539],20.061,5.796,-17.313,{fov:25.827,followX:.888,followZ:.518,xMin:-7.484,xMax:7.943,zMin:-4.377,zMax:2.376})
  outdoor(w,{span:31.581,center:[0,3.771,-2.13],sea:true,sun:[-6.011,9.765,2.682],evening:[-7.647,5.776,2.269],
    focus:3.597,blur:1.173,falloff:1.611,fog:[32.675,61.217],horizon:.397,
    look:m=>({bloom:m==='day'?.142:.243,vignette:.293,power:m==='day'?1.314:m==='sunset'?2.056:m==='night'?.68:.496})})
  square(w)
  const b=w.kit
  // A platform handoff doesn't imply a section cut. The front row of
  // the wing can yield on a real obstruction, retaining its plinth.
  // At the head of the platform the station lies between the lens and the
  // train, roof and office across half of the picture. Show the way to the
  // gates there, and the building to whoever looks straight at it.
  const fromPlatform=()=>w.observer==='oe16'&&w.player.z>-17.2&&Math.cos(w.streetYaw)>-.5
  const southWing=b.sight.register({label:'Ryugu · near wing',
    boxes:[[7.034,entrance-5.602,4.876,5.724,0,2.828]],padding:.204,yields:fromPlatform})
  b.at(0,0,entrance,0,()=>sides(w,b,southWing))
  b.at(0,0,entrance,0,()=>{
    // The curved eaves extend well beyond the arch. Keep the entrance
    // when seen from the square. A low reverse angle can see through
    // the empty centre without cutting the entire portico.
    const pav=b.sight.register({label:'Ryugu · entrance pavilion',padding:.652,
      boxes:[[-2.249,entrance-1.341,1.666,2.917,0,3.294],[2.249,entrance-1.341,1.666,2.917,0,3.294],
        [0,entrance-1.296,6.19,3.43,2.39,3.333],[0,entrance-1.021,7.816,5.912,3.312,7.263]],
      hold:.32})
    b.sight.part(pav,'shell',()=>palace(b))
    b.section('Ryugu · arch piers',()=>{
      // Leave the rear side of the arch and the foot of the front pier
      // visible underneath the section. The opening keeps its real width.
      islandMosaic(b)
      b.box(-2.166,1.311,-1.348,1.146,2.622,2.68,paint('f9f6f4','stucco',.187),.084)
      b.box(-2.166,2.668,-1.348,1.236,.137,2.726,vermilion,.031)
      b.box(-2.166,2.754,-1.348,1.318,.063,2.772,wine,.016)
      b.box(2.143,.158,-1.348,1.189,.316,2.683,plaster,.038)
      b.box(2.143,.347,-1.348,1.211,.074,2.718,wine,.012)
    },{revealUnder:pav})
    const roof=b.section('Ryugu · main hall roof',()=>roofs(b),{overhead:true,padding:.28,hold:.324,yields:fromPlatform})
    b.section('Ryugu · far eaves',()=>{
      b.box(-6.971,2.872,-5.562,4.937,.259,5.807,vermilion)
      b.box(-6.971,3.032,-5.562,5.071,.116,5.932,cinnabar)
      palaceRoof(b,-6.971,3.397,-5.562,5.773,6.191,.894,false,.14,true,true)
      for(let i=0;i<5;i++)b.box(-4.528,2.731,-3.327-i*1.119,.118,.294,.082,vermilion)
      b.box(-4.521,2.591,-5.581,.179,.117,5.428,wine)
      b.box(-4.548,2.503,-5.667,.081,.047,5.082,lit('ffe3a1',-.715))
    },{revealUnder:roof})
  })
  fareHall(w)
  const archLight=w.light.lamp([0,2.418,entrance-1.916],'fff4c9',2.119,5.86)
  w.tune(()=>archLight.dim(1.743+4.383*w.look.lights))
  for(let s of [-1,1]){
    const light=w.light.lamp([s*2.113,4.363,entrance+1.913],'ffaf57',1.389,4.96)
    w.tune(()=>light.dim(.31+w.look.lights*4.884))
  }
  w.friend(3,-1.678,-2.733,1,['快看，刚出来就像到了龙宫。','先拍一张纪念照，再去吃仙贝！'])
  w.friend(1,2.343,-2.805,7,['都到齐啦。今天谁都不许趁换乘的工夫折返。'])
  w.friend(2,2.678,-1.652,7,['我看过了。坐海龟可能比坐电车贵。'])
  // Leave the central station approach open. Visitors move between the
  // windows and the two lamps, also while the four are posing.
  passer(w,11,[[-5.987,-3.856,2.433,4],[-5.591,-2.232],[-4.613,-1.939],[-3.253,-1.922],[-3.36,-2.94,2.64,4],[-4.79,-2.166]],.971)
  passer(w,12,[[6.12,-3.664,3.037,4],[6.008,-.261],[4.619,.063],[3.642,.521,2.356,2],[5.33,.489]],.913)
  w.actor(7,8.845,-2.262,5,.942)
  w.hot('龙宫车站合照',.174,-.691,{kind:'snap',bandPhoto:true,r:1.293,stamp:'暑假的最后一站',effect:()=>groupPortrait(w,[
    [-.537,-2.164,0],[.537,-2.143,0],[1.617,-2.218,7],[-1.617,-2.225,1]
  ],{target:[0,3.162,-2.31],pitch:2.46,yaw:0,width:16.91,fov:47.83})})
  w.inspect('通往海里的小窗',-3.294,-kataseDisplays.aquarium.x,['透明的水母收拢小伞，又松开。','上行电车开走了，它们还在同一个地方漂。'],'车站里的水族箱',1.32)
  w.inspect('售票处',-3.524,-kataseDisplays.tickets.x,['纸质车票从机器里吐出来，上面还留着一点热度。','一日往返，要记住回程的时间。'],'龙宫车票',1.756)
  w.inspect('站前地图',7.766,-4.141,['过桥，在商店街口转向海，穿过地下道。出口正对着江之岛弁天桥，左手边过斑马线就是东滨的沙滩。','最上面那段上坡路，在图里只有两厘米。'],'参道示意图',1.656)
  w.hot('来一瓶冰水',9.794,-3.971,{kind:'rest',r:1.274,lines:['水瓶上结了一层细细的雾，正适合贴在晒得发烫的额头上。']})
  w.frames.push(dt=>{
    if(w.endPhoto)return
    const m=Math.max(smoothstep(Math.abs(w.player.x),2.096,7.466),smoothstep(w.player.z,-1.942,2.04),smoothstep(-w.player.z,2.966,5.185))
    const v=w.view
    v.width=damp(v.width,20.061-8.411*m,3.787,dt)
    v.pitch=damp(v.pitch,5.796+7.316*m,3.687,dt)
    v.target[1]=damp(v.target[1],3.291-1.624*m-.352*smoothstep(w.player.z,.273,2.917),3.871,dt)
    v.yaw=damp(v.yaw,-17.313+14.061*m,3.968,dt)
  })
}
