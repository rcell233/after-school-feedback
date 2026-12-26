import {wallSide} from '../engine/roomSection'
import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {lit,metal,paint,repeat} from '../engine/art'
import {half,PI,TAU,smoothstep} from '../engine/math'
import {ahead} from '../engine/packet'
import {glow,dust,cutaway} from '../engine/effects'
import {amberLamp,blackTea,bottle,brass,chopsticks,cream,cup,ink,lacquer,oak,plate,plant,porcelain,ricePaper,steel,tableOil} from './diningCraft'
import {memory} from './diningMoment'
import {lantern} from './shops'
import {aBoard} from './sidewalk'
import {pane,spout} from './architecture'

const mat=.326,table=-3.072,cedar=paint('ac7142','wood',.132)
const theme=repeat('ebd8b9','concrete',2,1),floor=repeat('695554','concrete',6.2,5.914,.18)
const menu=['本日のお造り','鯛のかぶと焼き','炙りしめ鯖','揚げ出し豆腐','桜海老かき揚げ','出し巻き玉子','枝豆','自家製つくね','あさり酒蒸し','炭火焼き','ねぎとろ巻き','鶏の唐揚げ']
function tickets(b:Kit,n:number,y:number,z:number,gap:number,seed:number){
  for(let i=0;i<n;i++){
    const text=menu[(seed+i*7)%menu.length]
    const x=(i-(n-1)*.5)*gap,h=.807+.04*(i%3)
    b.box(x,y-h*.5,z,gap*.847,h,.014,cream)
    b.face(x,y-.045,z+.008,.032,.025,'ba4348')
    for(let j=0;j<text.length;j++)b.label(x,y-.148-j*.077,z+.009,gap*.721,.076,text[j],
      i%4===1?'aa3d36':'553e3e','',.102,0,0,'serif',17)
    b.label(x,y-h+.089,z+.01,gap*.723,.061,String(390+(i*210+seed*70)%650)+'円','a33f36','',.154,0,0,'serif',14)
  }
}
/** Tatami front edge, white-soled school loafers, work shoes and a pair of
 * wooden sandals. Each pair is parked in the recess below the raised floor. */
function shoes(b:Kit){
  const tones=['403846','372e30','443634','51403a','424047','877571','4b5558','34343c','704d3c']
  for(let i=0;i<11;i++){
    const z=-1.327-i*.506
    if(i===4||i===7)continue
    for(const side of [-1,1])b.at(-.932,0,z+side*.068,.013*(i%4)+side*.058,()=>{
      b.ao(0,0,0,.394,.162,.658)
      b.box(0,.022,0,.276,.038,.107,i===2||i===3?'e8e1d3':'2e2932',.011)
      b.oval(.017,.054,0,.28,.073,.113,tones[i%9],7)
      b.oval(-.056,.072,0,.128,.093,.105,tones[i%9],7)
      b.oval(-.051,.109,0,.097,.017,.079,'211f2c',7)
      b.box(.013,.087,0,.022,.01,.096,'786466')
    })
  }
  for(const s of [-1,1])b.at(-.701,0,-3.348+s*.093,-.387+s*.173,()=>{
    b.box(0,.038,0,.275,.054,.128,'dbb175',.011)
    for(let j of [-1,1]){
      b.box(j*.089,.009,0,.021,.033,.108,oak)
      b.rod([-.014,.073,j*.046],[.083,.116,0],.017,'322d3a')
    }
  })
}
const piers=[-6.923,-1.007],tables=[-2.377,-4.842,-7.237]
type Walls={posts:number[],west:ReturnType<typeof wallSide>,north:ReturnType<typeof wallSide>,east:ReturnType<typeof wallSide>}
function shell(b:Kit,walls:Walls){
  b.rooted(0,0,0,-1,()=>{
    b.box(.455,-.157,-4.235,11.55,.312,8.47,floor)
    b.flat(.421,.001,-4.233,11.321,8.421,floor)
    b.base(-3.064,0,-4.23,4.251,.148,8.105,blackTea)
    b.box(-3.065,.189,-4.23,4.187,.241,8.105,oak)
    b.box(-1.095,.279,-4.219,.428,.086,8.118,tableOil)
    b.box(-.938,.241,-4.221,.143,.046,8.093,cedar)
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      const x=-4.674+i*.971,z=-1.221-j*2.009
      b.box(x,.311,z,.969,.029,2.006,'687552')
      b.flat(x,.327,z,.915,1.998,repeat((i+j)%2?'ccbb87':'d1c293','blinds',3,3),half)
    }
    b.box(-.911,.237,-4.254,.095,.166,8.046,tableOil)
  })
  b.ao(-.786,.003,-4.216,.779,8.236,.683,true)
  b.ao(-4.972,mat,-4.351,.814,8.287,.673,true)
  b.ao(.376,.003,-8.193,11.634,.99,.692,true)
  walls.west.part(()=>{
    b.box(-5.252,1.669,-4.234,.136,3.34,8.46,theme)
    for(const y of [.487,2.594,3.164])b.box(-5.141,y,-4.238,.073,.079,8.1,cedar)
    b.at(-5.168,0,-4.239,half,()=>{
      for(const x of [-3.95,-1.233,1.202,3.95])b.box(x,1.833,.003,.099,2.983,.078,oak)
      for(const [x,n] of [[-2.556,9],[-.023,8],[2.587,9]]){
        b.at(x,0,.067,0,()=>tickets(b,n,2.339,0,.239,n))
      }
      for(let i=-3;i<=3;i++){
        b.box(i*1.192,.721,.07,.053,.721,.038,cedar)
        b.box(i*1.192,.883,.065,.655,.046,.026,cedar)
      }
    })
  })
  walls.north.part(()=>{
    b.box(.443,1.671,-8.397,11.483,3.342,.146,theme)
    for(let x of [-5.168,-.922,2.429,6.057])b.box(x,1.622,-8.285,.136,3.247,.138,cedar)
    for(const y of [.487,2.594,3.164])b.box(.442,y,-8.273,11.181,.075,.081,cedar)
    b.at(-3.15,0,-8.296,0,()=>tickets(b,7,2.428,.042,.298,2))
    // Private rooms continue behind these maroon split curtains.
    for(const x of [.259,1.978]){
      b.box(x,1.104,-8.193,1.659,2.206,.125,oak)
      b.box(x,1.365,-8.116,1.507,1.263,.028,ricePaper)
      for(let j=-3;j<=3;j++)b.box(x+.212*j,1.365,-8.088,.018,1.261,.03,lacquer)
    }
    for(let i=0;i<5;i++)b.box(-.291+.659*i,1.887,-8.053,.646,.835-.007*(i%2),.032,'80323d')
    b.label(.997,1.861,-8.025,1.84,.34,'お 手 洗 い',cream,'',.22,0,0,'serif',48)
  })
  piers.forEach((z,i)=>b.sight.part(walls.posts[i],'shell',()=>b.box(-.922,1.631,z,.134,3.27,.143,cedar)))
  walls.east.part(()=>{
    b.box(6.159,1.672,-4.236,.142,3.344,8.46,theme)
    for(const y of [.487,2.594,3.164])b.box(6.038,y,-4.238,.073,.079,8.1,cedar)
  })
  // Woven bamboo floor runner with indigo trim & cozy izakaya aisle details.
  b.flat(1.06,.006,-4.32,1.68,5.96,repeat('947a5c','blinds',2,7,.18))
  for(const s of [-1,1])b.flat(1.06+s*.84,.007,-4.32,.07,5.96,'3a455e')
  // Wooden umbrella stand & framed live-house coaster rack near back corner.
  b.at(2.68,0,-7.82,0,()=>{
    b.box(0,.34,0,.44,.68,.36,oak,.014)
    b.box(0,.68,0,.48,.05,.4,lacquer)
    b.rod([-.08,.12,.02],[-.12,.92,.06],.014,'476c8a',6)
    b.rod([.09,.12,-.03],[.14,.86,-.07],.014,'b44c59',6)
    b.ao(0,.008,0,.64,.56,.52)
  })
  plant(b,3.397,0,-7.882,95,1.183)
  shoes(b)
}
function platter(b:Kit,x:number,y:number,z:number,k:number){
  const r=k===0?.261:k===3?.213:.234
  plate(b,x,y,z,r,k%2?'573f43':k===0?'527472':porcelain)
  if(k===0){
    for(let j=0;j<13;j++){
      const a=TAU*j/13,r=.11+.043*(j%2)
      b.oval(x+Math.sin(a)*r,y+.073,z+Math.cos(a)*r,.064,.058,.144,j%3?'779447':'afd062',6,[a*.216,a+.53,.36])
    }
  }else if(k===1||k===3){
    for(let j=0;j<6;j++){
      const a=TAU*j/6
      b.oval(x+Math.sin(a)*.124,y+.066,z+Math.cos(a)*.124,.131,.102,.109,k===3?'e65646':'bf6d31',6,[.263,a,0])
    }
    b.oval(x,y+.081,z,.129,.058,.141,k===3?'619144':'e4c552',7)
  }else{
    for(let s=0;s<4;s++)b.box(x-.121+.081*s,y+.064,z,.071,.073,.216,'e5af4c',.014,[0,.248,0])
    b.oval(x+.024,y+.114,z+.069,.092,.026,.043,'66814c',7)
  }
}
function tatami(b:Kit){
  b.at(table,mat,-4.261,0,()=>{
    for(const z of [-1.722,-.573,.573,1.722]){
      b.box(0,.357,z,1.387,.116,1.137,tableOil,.014)
      for(const s of [-1,1]){
        for(const t of [-1,1])b.box(s*.565,.156,z+t*.419,.092,.309,.091,lacquer)
        b.box(s*1.154,.041,z,.708,.078,.684,'74647c',.038)
        b.box(s*1.154,.074,z,.619,.016,.594,'76697d')
        b.ao(s*1.154,0,z,.896,.871,.469,true)
        if(z<-.73&&s===1)continue
        const x=s*.523
        plate(b,x,.418,z,.121,porcelain)
        chopsticks(b,x,.418,z+.187,half)
        cup(b,s*.511,.418,z-.248,z<0?'ice':'tea')
        b.cyl(s*.508,.459,z+.308,.036,.172,porcelain,8,.036,[half,0,0])
      }
    }
    for(let j=0;j<4;j++)platter(b,.022,.417,-1.603+j*.757,j)
    b.ao(0,0,0,2.487,5.277,.691,true)
    b.box(0,.439,1.607,.784,.048,.309,lacquer,.019)
    b.base(.197,.462,1.622,.242,.16,.181,'674731',.018)
    b.base(.193,.618,1.611,.163,.027,.049,porcelain)
    bottle(b,-.251,.462,1.621,'8d4832',cream,.253)
    bottle(b,-.085,.462,1.623,'4b5792',porcelain.c,.297)
    b.cyl(0,.511,1.623,.04,.084,porcelain,9)
    // A second table continues beyond the group, as in the reverse shot.
    b.box(0,.341,-3.318,1.39,.084,1.134,tableOil,.016)
    for(let side of [-1,1])b.box(side*.562,.154,-3.234,.071,.304,.744,oak)
  })
}
function bar(b:Kit,east:Walls['east']){
  // The cook stands on the raised floor behind the cedar pass.
  b.base(5.361,0,-4.07,1.228,.48,6.328,cedar)
  b.base(5.361,0,-.773,1.227,.24,.266,oak)
  b.at(4.461,0,-4.058,-half,()=>{
    b.foreground(0,.749,.235,3.746,()=>{
      b.ao(0,0,.492,6.682,2.373,.661,true)
      b.box(0,.483,.094,6.212,.968,.622,lacquer)
      b.box(0,.991,.23,6.47,.094,.837,tableOil,.013)
      b.box(0,.227,.489,6.148,.067,.089,brass)
      b.box(0,1.274,-.153,6.254,.614,.239,cedar)
      for(let j=-2;j<=2;j++){
        const x=j*1.112
        b.foreground(x,.557,1.067,.88,()=>{
          b.box(x,.573,1.028,.482,.079,.531,oak,.014)
          b.box(x,1.024,1.252,.454,.164,.064,cedar,.012)
          for(const s of [-1,1]){
            b.box(x+s*.191,.277,.849,.045,.541,.045,oak)
            b.box(x+s*.191,.547,1.202,.045,1.075,.047,oak)
            b.box(x+s*.097,.78,1.255,.027,.388,.024,cedar)
          }
        })
        cup(b,x-.224,1.04,.351,j%2?'tea':'ice')
        if(j%2)platter(b,x+.093,1.042,.371,2)
        else plate(b,x+.094,1.044,.422,.162,'667b81')
        chopsticks(b,x+.285,1.044,.322,0)
        for(let i=0;i<3;i++)bottle(b,x-.269+i*.149,1.041,.049,['67322a','4d6047','802f33'][i],'ede6bd',.223+.033*i)
      }
    })
    east.part(()=>{
      // Hang short curtains from the end brackets. Keep a real opening
      // above the cutting board in the middle, clear on the way in.
      for(const sign of [-1,1]){
        b.box(3.063*sign,2.097,-.121,.072,1.138,.073,cedar)
        b.box(2.412*sign,2.593,-.106,1.423,.073,.075,brass)
        for(let i=0;i<2;i++){
          const x=(2.039+.659*i)*sign
          b.box(x,2.283,-.078,.639,.597-.025*i,.034,'625372')
          if(i===1)b.label(x,2.294,-.052,.47,.302,'魚',cream,'',.099,0,.067,'serif',32)
        }
      }
      for(const j of [-1,1]){
        const lx=2.157*j
        b.cyl(lx,2.08,-.11,.01,.16,ink,6)
        b.cyl(lx,1.98,-.11,.085,.036,lacquer,12)
        b.oval(lx,1.82,-.11,.21,.28,.21,lit('d8584a',.85),12)
        for(let r=-1;r<=1;r++)b.ring(lx,1.82+r*.065,-.11,.102-.008*Math.abs(r),.004,lacquer,[half,0,0],12)
        b.cyl(lx,1.67,-.11,.078,.034,lacquer,12)
      }
      b.box(0,2.611,-.104,3.628,.095,.074,cedar)
      b.at(0,-.331,-.114,0,()=>tickets(b,17,2.949,.031,.292,5))
      b.box(0,.622,-1.471,6.452,1.245,.227,steel)
      // Curated artisanal back-bar shelves (varied jugs, tokkuri, masu boxes, chalkboard).
      for(let i=-1;i<=1;i++){
        const sx=i*1.738
        b.box(sx,1.879,-1.508,1.632,.096,.386,lacquer)
        if(i===-1){
          // Ceramic shochu jugs + stacked cedar masu sake boxes.
          for(let k=0;k<3;k++){
            const u=sx-.52+k*.34
            b.cyl(u,2.09,-1.44,.115,.28,k===1?'3b4958':'7a5643',10,.085)
            b.cyl(u,2.26,-1.44,.045,.07,k===1?'3b4958':'7a5643',8)
            b.face(u,2.1,-1.32,.11,.12,cream)
          }
          for(let k=0;k<2;k++)b.box(sx+.48,1.98+k*.09,-1.42,.12,.085,.12,cedar,.006)
          bottle(b,sx+.68,1.93,-1.44,'495d40','ffe1b7',.35)
        }else if(i===0){
          // Specials chalkboard flanked by tall isshobin bottles & tokkuri.
          b.box(sx,2.24,-1.56,.88,.54,.04,oak,.01)
          b.face(sx,2.24,-1.53,.78,.45,'2a3533')
          b.label(sx,2.31,-1.52,.68,.16,'本日のおすすめ',cream,'',.18,0,0,'serif',26)
          b.label(sx,2.13,-1.52,.62,.14,'刺身盛・つくね','f5cf8d','',.16,0,0,'serif',22)
          bottle(b,sx-.62,1.93,-1.43,'713f36','ffe1b7',.36)
          bottle(b,sx+.61,1.93,-1.43,'3d556c','f4ead5',.33)
          b.cyl(sx+.38,2.02,-1.39,.055,.15,porcelain,9,.035)
        }else{
          // Mixed vintage bottles + earthenware donabe pot & tea canister.
          b.cyl(sx-.45,2.03,-1.43,.17,.14,'453c3d',12,.14)
          b.oval(sx-.45,2.11,-1.43,.33,.11,.33,'6a4b3d',10)
          b.cyl(sx-.45,2.18,-1.43,.04,.04,'453c3d',8)
          bottle(b,sx+.02,1.93,-1.44,'495d40','ffe1b7',.37)
          bottle(b,sx+.26,1.93,-1.43,'7b3838','f5dfb4',.31)
          b.cyl(sx+.56,2.06,-1.43,.095,.22,'b85745',10)
          b.cyl(sx+.56,2.18,-1.43,.1,.03,brass,10)
        }
      }
    })
  })
}
function downlights(b:Kit,shades:number[][]){
  tables.forEach((z,i)=>{
    b.sight.part(shades[i][0],'shell',()=>{
      b.cyl(table,2.988,z,.014,.381,ink,6)
      b.oval(table,2.678,z,.431,.493,.431,lit('ffebbd',1.107),12)
      for(let j=-3;j<=3;j++)b.ring(table,2.678+j*.058,z,.216*Math.sqrt(1-(j/4.431)**2),.005,'d2a06c',[half,0,0],14)
      b.cyl(table,2.427,z,.063,.018,brass,10)
    })
    b.sight.part(shades[i][1],'shell',()=>amberLamp(b,3.284,3.216,z,.532,.167))
  })
}
type Outside={front:number,rear:number,west:number,east:number,roof:number,props:number}
/** Each elevation owns its own upper wall. Keep the stone foot and
 * wainscot when a crossing sight line cuts down the roof or the rear.
 * Only the real sliding-door gap is open at pavement level. */
function exterior(b:Kit,{front:facadeSlot,rear,west,east,roof:roofSlot,props:propSlot}:Outside){
  const plaster=repeat('e7d9bf','stucco',3.2,1.6)
  const charred=repeat('44342d','wood',3.4,1.2,.08)
  const tileRoof=repeat('4a4654','shingle',4.8,2.6,.18)
  const stone=repeat('7f787b','concrete',4.4,.5,.12)
  const shojiGlow=lit('ffdca4',1.08)
  // Doorway opening centered at x=0.25, width=2.40 (x in [-0.95, 1.45]).
  const doorX=.25,doorL=-.95,doorR=1.45,doorH=2.28
  // Grounded stone sill stays flush with street apron across both sides.
  b.rooted(0,0,0,-1,()=>{
    b.box(doorX,.012,-.01,2.46,.024,.26,stone)
    b.box(doorX,.025,-.01,2.38,.008,.04,lacquer)
  })

  const coping=metal('695559',.33)
  const sideFaces=[[-5.36,west,-1],[6.27,east,1]]
  for(const [x,slot,s] of sideFaces){
    b.box(x,.18,-4.24,.10,.36,8.58,stone)
    b.box(x,.465,-4.24,.10,.218,8.58,charred)
    b.box(x-s*.084,.581,-4.24,.289,.056,8.562,coping)
    b.sight.part(slot,'shell',()=>{
      b.box(x,.878,-4.24,.10,.583,8.58,charred)
      b.box(x,2.32,-4.24,.10,2.32,8.58,plaster)
      for(const z of [-8.46,-5.65,-2.82,-.04])b.box(x+s*.02,2.025,z,.12,2.87,.12,lacquer)
    })
  }
  b.box(.455,.18,-8.51,11.72,.36,.10,stone)
  b.box(.455,.465,-8.51,11.72,.218,.10,charred)
  b.box(.455,.579,-8.438,11.78,.067,.285,coping)
  b.box(.455,.541,-8.574,11.759,.044,.031,oak)
  for(const x of [-5.345,-3.132,-.922,1.923,4.151,6.251]){
    b.box(x,.297,-8.52,.116,.594,.115,lacquer)
    b.box(x,.591,-8.438,.146,.067,.292,cedar)
  }
  const frontBays=[[-3.155,4.41],[3.86,4.82]]
  for(const [x,width] of frontBays){
    b.box(x,.18,-.04,width,.36,.14,stone)
    b.box(x,.362,-.04,width,.038,.187,coping)
  }
  // Keep the actual approach, transom and leaf in one elevation.
  b.sight.part(facadeSlot,'shell',()=>{
    // South Street Facade (z = -0.04, outer face at z = +0.03)
    for(const [cx,w] of frontBays){
      b.box(cx,.775,-.04,w,.79,.14,charred)
      b.box(cx,2.30,-.04,w,2.28,.14,plaster)
      b.box(cx,1.17,.035,w,.06,.06,lacquer)
      b.box(cx,2.48,.035,w,.08,.07,lacquer)
    }
    // Header wall above doorway (x in [-0.95, 1.45], y in [2.28, 3.44])
    b.box(doorX,2.86,-.04,2.42,1.16,.14,plaster)
    // Heavy cedar door jambs & lintel framing the sliding lattice entrance
    for(const x of [doorL-.04,doorR+.04])b.box(x,1.16,-.02,.10,2.32,.20,lacquer)
    b.box(doorX,doorH+.05,-.02,2.56,.12,.22,lacquer)
    // Timber corner & bay pilasters along south facade
    for(const x of [-5.32,-3.22,-1.02,1.52,3.88,6.22])b.box(x,1.74,.02,.12,3.44,.12,lacquer)

    // Wooden lattice izakaya windows (left & right wings) with warm shoji glow
    for(const [wx,ww] of [[-3.15,2.72],[3.84,3.12]]){
      b.box(wx,1.80,.01,ww+.12,1.16,.11,lacquer)
      b.face(wx,1.80,.05,ww-.06,1.02,shojiGlow)
      b.box(wx,1.22,.07,ww+.18,.07,.18,oak)
      b.box(wx,2.38,.07,ww+.18,.07,.16,oak)
      const bars=Math.round(ww/.16)
      for(let i=0;i<=bars;i++){
        const bx=wx-ww*.5+i*(ww/bars)
        b.box(bx,1.80,.065,.026,1.06,.042,cedar)
      }
      for(const dy of [-.26,.26])b.box(wx,1.80+dy,.062,ww,.028,.036,cedar)
    }

    // Classic 5-panel burgundy split noren curtain over the doorway
    b.rod([doorL-.06,2.34,.18],[doorR+.06,2.34,.18],.018,cedar,8)
    const norenChars=['か','お','み','せ','酒']
    for(let i=0;i<5;i++){
      const nx=doorX+(i-2)*.465
      b.box(nx,2.04,.18,.435,.56,.018,'7e2d38')
      b.box(nx,2.31,.18,.05,.07,.026,'7e2d38')
      b.label(nx,2.04,.194,.32,.32,norenChars[i],cream,'',.18,0,0,'serif',36)
    }

    // Twin glowing izakaya chochin lanterns flanking the entrance
    lantern(b,doorL-.24,2.14,.30,'酒','e34e38',.52)
    lantern(b,doorR+.24,2.14,.30,'肴','f2d29b',.52)

    // Hand-brushed wooden fascia signboard above eaves
    b.box(doorX,3.12,.12,3.16,.56,.08,oak,.014)
    b.box(doorX,3.12,.16,2.98,.44,.024,'f3e5c7')
    b.label(doorX,3.13,.182,2.68,.36,'か　お　み　せ','352126','',.24,0,0,'serif',48)
    for(const s of [-1,1]){
      b.rod([doorX+s*1.05,3.42,.05],[doorX+s*1.05,3.45,.40],.016,ink,6)
      b.cyl(doorX+s*1.05,3.40,.41,.072,.08,ink,10,.03)
      b.oval(doorX+s*1.05,3.35,.41,.08,.06,.08,lit('ffe2a6',1.8),8)
    }

    // Compact sloped Kawara-tiled lower canopy (hisashi eaves) over storefront
    b.at(.455,2.74,.05,[.26,0,0],()=>{
      b.box(0,0,.32,11.86,.08,.70,lacquer)
      b.flat(0,.046,.32,11.90,.72,tileRoof)
      b.box(0,-.02,.67,11.92,.07,.06,ink)
      for(let i=-11;i<=11;i++)b.box(i*.51,-.06,.30,.045,.055,.60,cedar)
    })

  })
  b.sight.part(east,'shell',()=>{
    // East elevation traditional lattice windows & wood trim (prominent from Chazawa-dori approach!)
    b.at(6.32,0,-4.24,half,()=>{
      for(const u of [-2.35,2.05]){
        b.box(u,1.88,.01,1.62,1.12,.09,lacquer)
        b.face(u,1.88,.045,1.46,.96,shojiGlow)
        for(let k=-4;k<=4;k++)b.box(u+k*.17,1.88,.055,.024,.98,.032,cedar)
        b.box(u,1.32,.07,1.72,.06,.16,oak)
        b.box(u,2.44,.07,1.72,.06,.14,oak)
      }
      // Subtle vertical izakaya cedar plaque & red lantern on the east street corner
      b.box(3.52,2.04,.06,.50,1.46,.06,oak,.012)
      b.face(3.52,2.04,.095,.40,1.34,lit('f7e7c8',.45))
      for(let j=0;j<4;j++)b.label(3.52,2.48-j*.29,.104,.30,.26,'かおみせ'[j],'381f24','',.16,0,0,'serif',34)
      lantern(b,4.08,2.24,.22,'酒','e34e38',.46)
      spout(b,3.95,.08,3.46,'5c545a')
    })
  })
  b.sight.part(rear,'shell',()=>{
    b.box(.455,.878,-8.51,11.72,.583,.10,charred)
    b.box(.455,2.30,-8.51,11.72,2.28,.10,plaster)
    b.at(.455,0,-8.56,PI,()=>{
      for(const u of [-3.4,3.4])pane(b,u,1.98,0,1.35,.92,2,'6e5d52',.24,true)
      spout(b,-5.45,.08,3.46,'5c545a')
    })
  })

  // --- Traditional Single-Story Tiled Gabled Roof (Kirizuma, eaveY = 3.52 -> ridge 4.82) ---
  b.sight.part(roofSlot,'shell',()=>{
    const eaveY=3.52,ridgeH=1.30,halfD=4.26,overhang=.28
    const slopeRun=halfD+overhang,slopeLen=Math.hypot(slopeRun,ridgeH),alpha=Math.atan2(ridgeH,slopeRun)
    b.box(.455,eaveY-.02,-4.24,11.80,.10,8.66,lacquer)
    // Gable end triangles on West & East (facing X)
    for(const sx of [-1,1]){
      b.at(sx<0?-5.36:6.26,eaveY,-4.24,sx*half,()=>{
        b.shape(0,0,0,[[-halfD,-.02],[halfD,-.02],[0,ridgeH]],.14,plaster)
        b.box(0,ridgeH*.44,.08,.94,.42,.06,lacquer)
        for(let j=-3;j<=3;j++)b.box(j*.11,ridgeH*.44,.11,.025,.36,.03,cedar)
      })
    }
    // South & North pitched tiled roof slopes
    for(const sz of [-1,1]){
      b.at(.455,eaveY+ridgeH*.5,-4.24+sz*slopeRun*.5,[sz*alpha,0,0],()=>{
        b.box(0,0,0,12.22,.15,slopeLen+.06,lacquer,.014)
        b.flat(0,.082,0,12.26,slopeLen+.08,tileRoof)
        for(let i=-11;i<=11;i++)b.box(i*.52,-.09,sz*(slopeLen*.5-.20),.055,.065,.36,cedar)
      })
      b.cyl(.455,eaveY-.06,-4.24+sz*slopeRun,.052,12.28,ink,8,.052,[0,0,half])
    }
    // Heavy Kawara ridge tile beam + ornamental end caps (onigawara)
    b.box(.455,eaveY+ridgeH+.08,-4.24,12.30,.20,.32,'3b3643',.02)
    b.box(.455,eaveY+ridgeH+.20,-4.24,12.36,.07,.22,'5a5564')
    for(const sx of [-1,1])b.box(.455+sx*6.18,eaveY+ridgeH+.16,-4.24,.14,.34,.36,'423d4c',.02)
  })

  // The pavement and its street furniture persist across the doorway.
  // The bicycles use the stands around the back, clear of the flower pots.
  b.sight.part(propSlot,'shell',()=>{
    // 1) '木桶' [-4.83, -3.29] x [0, .632]: Stacked cedar sake barrels (komodaru)
    b.at(-4.06,0,.32,0,()=>{
      b.box(0,.04,0,1.38,.08,.56,cedar)
      for(const [bx,by] of [[-.36,.33],[.36,.33],[0,.82]]){
        b.cyl(bx,by,0,.24,.48,'dfd0ad',14)
        b.cyl(bx,by,0,.246,.22,'d8c69e',14)
        for(const h of [-.16,.16])b.ring(bx,by+h,0,.246,.016,'5d7847',[half,0,0],14)
        b.label(bx,by,.252,.28,.22,'銘酒','9d2f2b','f5ead0',.12,0,0,'serif',28)
      }
      b.ao(0,.008,0,1.56,.78,.58,true)
    })
    // Wooden A-board clear of the left-hand door jamb.
    aBoard(b,-1.792,0,.429,.069,'かおみせ','本日のお造り','3a2a2d','¥ 480~')
    // 3) '灯箱' [2.306, 3.124] x [0, .639]: Traditional wooden standing floor lantern (andon)
    b.at(2.72,0,.34,-.08,()=>{
      b.box(0,.06,0,.64,.12,.48,lacquer)
      b.box(0,.78,0,.48,1.32,.36,lit('ffdf9e',1.25))
      for(const sx of [-1,1])for(const sz of [-1,1])b.box(sx*.24,.78,sz*.18,.05,1.36,.05,lacquer)
      b.box(0,1.50,0,.64,.09,.50,lacquer,.014)
      b.box(0,1.58,0,.52,.07,.38,'4b4554')
      b.label(0,.82,.19,.36,.96,'かおみせ','3b2226','',.18,0,0,'serif',34)
      b.ao(0,.008,0,.86,.72,.52,true)
    })
    // 4) '盆景' [4.336, 5.748] x [0, .592]: Cedar planter box and flowers
    plant(b,4.64,0,.32,107,1.08)
    b.at(5.28,0,.30,0,()=>{
      b.box(0,.22,0,.62,.44,.42,oak,.014)
      b.box(0,.44,0,.66,.05,.46,lacquer)
      plant(b,0,.44,0,119,.72)
    })
  })
}
/** Animated double-leaf sliding wooden lattice doors (木格拉门) at x=0.25, z=-0.02. */
function slidingDoors(w:World,extSlot:number){
  const shoji=lit('ffdfa6',.52)
  const makeLeaf=(side:-1|1)=>w.moving(b=>{
    if(ahead())return
    b.sight.part(extSlot,'shell',()=>{
      // Leaf width 1.20m, height 2.24m
      b.box(0,1.12,0,1.20,2.24,.065,lacquer,.008)
      b.box(0,.42,0,1.10,.74,.074,cedar)
      b.face(0,1.46,.038,1.06,1.32,shoji)
      b.face(0,1.46,-.038,1.06,1.32,shoji,PI)
      // Vertical cedar lattice bars (koushi)
      for(let i=-4;i<=4;i++)b.box(i*.122,1.46,0,.022,1.34,.082,cedar)
      for(const y of [1.08,1.46,1.84])b.box(0,y,0,1.08,.026,.080,cedar)
      // Recessed brass finger pull on inner edge
      const hx=-side*.48
      b.box(hx,1.06,.042,.06,.18,.018,brass)
      b.box(hx,1.06,-.042,.06,.18,.018,brass)
    })
  })
  const left=makeLeaf(-1),right=makeLeaf(1)
  w.frames.push(()=>{
    const open=w.threshold('dinner')?.angle??0
    const slide=open*1.201
    left.position.set(-.34-slide,0,-.02)
    right.position.set(.84+slide,0,-.02)
  })
}
export function kaomise(w:World){
  w.entry={x:.25,z:-1.284,dir:4}
  w.bounds=[-4.954,3.084,-7.79,-.18]
  w.restrict=(x,z)=>x>-.86||z< -1.311&&z> -6.62||x< -1.109
  w.height=(x)=>x< -1.128?mat:x<-.877?.163:0
  w.block(table,-4.261,1.392,4.625,.193)
  w.block(table,-7.579,1.392,1.146,.193)
  w.block(3.519,-4.074,.661,5.087,.175)
  w.block(3.393,-7.799,.353,.519,.189)
  w.camera([-.323,1.439,-2.621],9.726,25.438,-5.731,{followX:.781,followZ:.802,fov:25.894,xMin:-2.913,xMax:2.021,zMin:-6.747,zMax:-1.404})
  // A walk past the menu or a pause outside a closed leaf must keep
  // the street intact. Share the latch across the whole doorway.
  let visiting=false
  const entering=()=>{
    const {x,z}=w.player
    visiting=w.observer==='kaomise'||Math.abs(x-.25)<(visiting?1.63:1.26)&&
      z>-.56&&z<(visiting?.882:.148)&&!!w.threshold('dinner')?.passable
    return visiting
  }
  const elevation=(name:string,x:number,z:number,width:number,depth:number)=>
    w.light.sight.register({label:'Kaomise: '+name,boxes:[[x,z,width,depth,.354,3.48]],
      entered:entering,partition:true,padding:.121,releasePadding:.208})
  const facadeSlot=elevation('1F exterior facade',.455,.285,11.92,.953)
  const rear=elevation('back lane plaster',.455,-8.502,11.76,.294)
  const west=elevation('west cladding',-5.36,-4.24,.148,8.63)
  const east=elevation('lattice windows',6.331,-4.24,.554,8.63)
  const roofSlot=w.light.sight.register({
    label:'Kaomise: tiled roof',boxes:[[.455,-4.24,12.36,9.19,3.364,5.051]],
    overhead:true,entered:entering,padding:.196
  })
  const propSlot=w.light.sight.register({
    label:'Kaomise: street props',
    boxes:[],permanent:true
  })
  const walls:Walls={
    posts:piers.map(z=>w.light.sight.register({label:'Kaomise: cedar pier '+z,
      boxes:[[-.922,z,.134,.143,0,3.27]],padding:.53,releasePadding:.21})),
    west:wallSide(w,'Kaomise: west wall','-x',[-5.25,-4.24,.55,8.6,.12,3.4],.38,.32),
    north:wallSide(w,'Kaomise: north wall','-z',[.44,-8.3,11.6,.6,.12,3.4],.38,.32),
    east:wallSide(w,'Kaomise: east wall','x',[5.4,-4.24,1.9,8.6,.12,3.4],.36,.35)
  }
  if(!ahead()){
    shell(w.kit,walls);tatami(w.kit);bar(w.kit,walls.east)
    exterior(w.kit,{front:facadeSlot,rear,west,east,roof:roofSlot,props:propSlot})
  }
  slidingDoors(w,facadeSlot)
  const shades=tables.map(z=>[table,3.284].map(x=>w.light.sight.register({
    label:'Kaomise: lantern '+x+'/'+z,boxes:[[x,z,.49,.49,2.274,3.251]],padding:.591,releasePadding:.241})))
  const lights=w.moving(b=>{if(!ahead())downlights(b,shades)})
  cutaway(w,lights,()=>w.endPhoto?1:1-.874*smoothstep(-w.player.z,2.231,4.364))
  w.light.center.set(.12,1.582,-4.023);w.light.span=15.817
  for(const z of tables){
    w.light.lamp([table,2.475,z],'ffe1ac',2.866,4.446)
    w.light.lamp([3.284,2.433,z],'ffc180',2.681,4.137).aim(3.866,1.044,z,67)
    glow(w,[3.284,2.443,z],.794,'ffd5a6',.141)
  }
  w.light.lamp([-.814,2.319,-3.792],'ffd8ad',1.784,5.618)
  w.light.lamp([-4.418,2.34,-5.367],'ffd3a7',1.432,3.371).aim(-5.154,1.82,-5.411,69)
  const door=w.light.lamp([.29,1.694,-.13],'a2b4ff',1.857,3.872)
  const porchLamp=w.light.lamp([.25,2.42,.72],'ffb96e',0,5.2)
  const porchGlow=glow(w,[.25,2.26,.42],1.45,'ffcf8a',0)
  w.tune(mode=>{
    const day=mode==='day',sun=mode==='sunset'
    door.set(day?'d4eeff':sun?'ffd3a3':'9db4fc',day?2.632:sun?2.436:.885)
    w.paint({top:'b3a1a1',bottom:'6a5160',sun:'ffd3a7',power:.282,actor:.698,
      direction:[-2.318,4.187,2.578],fogNear:15.328,fogFar:38.91,fog:'774863',
      focus:1.132,falloff:.852,blur:1.237,vignette:.386,bloom:.287,exposure:1.045,tint:'fffaf9'})
  })
  w.frames.push(()=>{
    const out=w.light.sight.visibility(facadeSlot)
    const lvl=w.mode==='night'?1:w.mode==='sunset'?.75:w.mode==='rain'?.6:.25
    porchLamp.dim(out*3.4*lvl)
    porchGlow.material.opacity=out*.22*lvl
  })
  dust(w,[-1.714,1.478,-4.296],[7.812,2.374,6.655],57,'ffe9b4',.293)
  const staff=w.actor(13,5.356,-4.11,6,1.02)
  staff.solid=false;staff.lift=.48;staff.contact.visible=false
  const diner=w.actor(11,3.441,-2.941,2,.999)
  diner.seated='bench';diner.lift=.291;diner.contact.visible=false
  // Ep 8 celebration bandmates seated on the tatami cushions (yield cleanly if
  // active as player or during the 7-person memory photo reconstruction).
  const celebrants:[number,number,number,string[]][]=[
    [1,-4.215,-3.696,[
      '干杯！刚才那段独奏真的把台风吹散了一样！',
      '一里酱，大家都在等你的乌龙茶呢，快坐过来一起吃玉子烧吧！'
    ]],
    [2,-4.215,-5.976,[
      '我把最后一块炸鸡移到盘子中间了。',
      '……等大家都客气完，就归我了。'
    ]],
    [3,-4.215,-4.831,[
      '呜哇——刚刚在台上心脏跳得超快，现在手还在发抖呢！',
      '后藤同学，刚才那记滑音太帅了！下次庆功还要来这家店！'
    ]]
  ]
  for(const [who,gx,gz,lines] of celebrants){
    const a=w.friend(who,gx,gz,1,lines)
    a.indoor=true;a.solid=false;a.seated='mat';a.lift=.04;a.contact.visible=false;a.wear('show')
    w.guestSeats.set(who,{pose:'mat',dir:1,lift:.04,path:[
      [.25,-.174],[-.516,-.74],[-.801,-1.446],[-1.277,-1.54],
      [-4.657,-1.51],[-4.72,gz+.328],[gx,gz]
    ]})
  }
  w.inspect('架子下的木屐',-.629,-3.351,['六双深色鞋里混进来一双木屐。鞋尖都朝着店外，只有这一双还晃晃悠悠的。'],'木屐和乐队',1.084)
  w.inspect('柜台上的今日小菜',2.993,-5.261,['最后两份玉子烧被人划掉了。签字笔下有一行小字。','隔壁包间要加一份炸鸡，先别给那桌收盘子！'],undefined,1.317)
  w.hot('端起这一杯乌龙茶',-1.617,-2.903,{kind:'rest',stamp:'演出之后',r:1.063,lines:[
    '「庆功！」木桌轻轻晃了一下，七只玻璃杯碰在一起。',
    '刚才在台上，耳朵里全是自己的吉他。直到这时，才听清坐在对面的每一个人。'
  ],effect:()=>{
    w.sit(-1.913,-2.542,6,[-1.322,-2.719],.04)
    w.player.seated='mat'
    for(let j=0;j<4;j++)w.pluck([81,88,86,79][j],.317,.036,j*.063,.923,0,(j-1.5)*.305)
  }})
  memory(w,'回想散场后的合照',-1.609,-5.579,1.245,'一张长桌',
    {target:[table,1.148,-4.494],width:5.471,pitch:12.695,yaw:2.688},[
      [0,-4.215,-2.54,1,'mat',.036,'show'],[1,-4.215,-3.696,1,'mat',.036,'show'],
      [3,-4.215,-4.831,1,'mat',.036,'show'],[2,-4.215,-5.976,1,'mat',.036,'show'],
      [6,-1.931,-5.951,7,'mat',.036],[4,-1.931,-4.831,7,'mat',.036],[5,-1.931,-3.641,7,'mat',.036]
    ])
}
