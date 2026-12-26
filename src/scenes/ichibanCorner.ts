import type {Kit} from '../engine/geometry'
import {lit,metal,repeat,shelf} from '../engine/art'
import {pot} from './green'
import {sunshade} from './shops'

const frame=metal('564950'),milk='ffefc8',scarlet='a94834',green='216254'

// Both shops face across the narrow street. The first view from the station
// sees only their other elevations. Continue each display around the corner.
export function shopReturn(b:Kit,width:number,book:boolean){
  const ink=book?green:scarlet,side=book?-1:1,span=width-1.33
  const x=side*.348
  b.box(0,.244,.041,width,.508,.107,repeat(book?'908c86':'99594b','brick',width*.662,.361))
  b.at(x,0,0,0,()=>{
    b.box(0,1.434,.038,span,2.122,.089,frame)
    b.box(0,.456,.121,span+.156,.107,.241,'d3bfa1')
    b.box(0,1.952,.097,span,.063,.069,'bd976b')
    const n=book?4:3,step=span/n
    for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*step
      const glass=book?shelf((i+1)%4,.391):shelf(i,.242)
      b.face(u,1.223,.088,step-.066,1.403,glass)
      b.face(u,2.182,.087,step-.08,.361,lit(book?'687075':'ca9061',-.492))
      b.box(u+.5*step-.021,1.428,.118,.058,1.94,.072,frame)
      b.box(u,2.392,.144,.67*step,.027,.126,lit('ffe8a7',-1.72))
    }
    b.box(0,2.951,.072,span+.148,.767,.21,ink)
    b.box(0,3.373,.104,span+.319,.096,.314,frame)
    b.label(0,2.964,.185,span*.824,.521,book?'みどりや　文具店':'KITA  BURGER',milk,'',.225,0,0,book?'serif':'Arial')
    sunshade(b,0,2.691,.156,span+.09,book?.493:.661,book?'1c6c63':'d9a647',book?'28796b':'fff0cd',.284)
    if(book)windowStationery(b,step)
    else lunchWindow(b,step)
  })
  // Chalkboards are hung on the solid return, clear of the pavement.
  const end=-side*(width*.5-.41)
  b.box(end,1.47,.053,.627,1.221,.135,'835544')
  b.label(end,1.789,.127,.537,.379,book?'印鑑':'OPEN',milk,ink,.16,0,0,'serif')
  b.label(end,1.313,.127,.546,.482,book?'名刺':'11–21',ink,milk,.082)
  for(const u of [-.207,.207])b.rod([end+u,2.039,.077],[end,2.357,.112],.009,frame)
}

function windowStationery(b:Kit,w:number){
  const colours=['f8d284','d06358','5995a3','90a786','b884ab','e1acc0']
  // Folded cards displayed on brass rails behind the low shopfront glass.
  for(let i=0;i<3;i++){
    const x=(i-.5)*w
    for(let j=0;j<2;j++){
      const y=.602+j*.524
      for(let k=-2;k<=2;k++){
        const u=x+w*k*.17,c=colours[(k+2+3*i+2*j)%colours.length]
        b.box(u,y+.172,.127,w*.154,.34,.063,'eee5c6')
        b.box(u,y+.192,.163,w*.133,.245,.027,c)
        b.box(u,y+.136,.182,w*.077,.032,.012,milk)
      }
      b.box(x,y,.144,w-.033,.049,.153,'b58856')
    }
  }
  b.label(-1.5*w,1.372,.136,w*.698,.921,'消しゴム',green,'ffe1a5',.214,0,0,'serif')
  b.label(-1.5*w,1.041,.14,w*.623,.178,'PENGUIN',milk,green,.132)
  b.box(-1.5*w,.52,.14,w-.061,.048,.228,'b58856')
  for(const j of [-.208,0,.208])pot(b,(j-1.5)*w,.545,.163,j?.415:.529,j?'864c42':'b2af84')
}

function lunchWindow(b:Kit,w:number){
  const ad=b.art.make('kita-burger-window',81,99,d=>{
    d.fillStyle='#ffe9b0';d.fillRect(0,0,81,99)
    d.fillStyle='#b34435';d.fillRect(2,2,77,95)
    for(const [y,h,col] of [[27,13,'ed9d45'],[40,4,'ffe48b'],[44,4,'85a940'],[48,4,'e05531'],[52,6,'602d27'],[58,4,'ffc036'],[62,7,'e59545']] as const){
      d.fillStyle='#'+col;d.fillRect(13,y,55,h);d.fillRect(11,y+2,59,h-2)
    }
    d.fillStyle='#ed9d45';d.fillRect(19,24,43,5);d.fillRect(26,22,29,4)
    d.fillStyle='#fff0bd'
    for(let i=0;i<12;i++)d.fillRect(19+(i*13)%42,26+(i*7)%9,3,2)
    d.textAlign='center';d.font='bold 13px Arial';d.fillText('LUNCH',40,16)
    d.font='bold 18px Arial';d.fillText('¥ 500',40,89)
  },.184)
  b.face(.993*w,1.215,.135,w*.746,1.178,ad)
  b.label(-.56*w,1.643,.121,w*1.153,.338,'TAKE OUT','ffe6ac',scarlet,.451)
  for(const x of [-w,0]){
    b.box(x,.855,.139,w-.069,.093,.193,'815243')
    for(const i of [-1,1]){
      const u=x+i*w*.226
      b.cyl(u,1.017,.139,.093,.251,milk)
      b.cyl(u,1.011,.139,.097,.115,scarlet)
      b.cyl(u,1.149,.139,.104,.024,milk)
      b.rod([u,1.155,.14],[u+.057,1.329,.14],.012,scarlet)
    }
  }
}
