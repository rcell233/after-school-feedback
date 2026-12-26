import type {Kit} from '../engine/geometry'
import {lit,metal,paint} from '../engine/art'
import {half,PI,rng,type V3} from '../engine/math'

const brass=metal('c99659',.48),steel=metal('b7b8b1',.53)
const cedar=paint('9b5940','wood',.24),edge=paint('734235','wood',.13)
const cord=paint('ad4352','cloth',.17)

/** A child's dog drawing, a magnetic walk rota and a rail for the
 * leads. All of the little objects sit on the same side of the return. */
export function walkBoard(b:Kit){
  const drawing=b.art.make('Futari / walk rota',120,74,d=>{
    const put=(x:number,y:number,w:number,h:number,ink:string)=>{
      d.fillStyle='#'+ink;d.fillRect(x,y,w,h)
    }
    const r=rng(367)
    put(0,0,120,74,'b87743')
    for(let i=0;i<470;i++)put(Math.floor(r()*119),Math.floor(r()*74),1+Math.floor(r()*2),1,r()>.5?'cf9055':'986139')
    put(8,11,56,54,'8e5237');put(6,8,56,54,'f9efce')
    put(8,10,52,50,'fffae8')
    // Wax crayon ridges, a wagging tail, and the dog's white muzzle.
    for(let x=10;x<59;x+=2){
      put(x,51+Math.floor(2*r()),2,3,'98bf71')
      if(r()>.5)put(x,49+Math.floor(2*r()),1,3,'739c62')
    }
    const dog=[
      '     b        b   ',
      '     bb      bb   ',
      '    bggbbbbbbggb  ',
      '    bgyyyggyyygb  ',
      '    bgyyyyyyyygb  ',
      ' b bbgyybyyybygb  ',
      'bgb bggwwwbwwwgb  ',
      'byb bbgwwwbwwwgb  ',
      'bybbgggbwwrwwbb   ',
      ' bgyyyyybbwbb     ',
      ' bgyyyyggwwgb     ',
      ' bgggggggwwgb     ',
      '  bggbbbbggb      ',
      '  bwwb  bwwb      ',
      '  bbbb  bbbb      ']
    const palette:Record<string,string>={b:'70453d',g:'df8c43',y:'f3b256',w:'fff4df',r:'cc5150'}
    dog.forEach((row,j)=>[...row].forEach((k,i)=>{
      if(palette[k])put(15+i*2,22+j*2,2,2,palette[k])
    }))
    put(49,20,3,7,'ec7675');put(47,22,7,3,'ec7675')
    put(20,13,7,2,'87bdd3');put(23,11,3,5,'87bdd3')
    put(70,14,45,51,'915039');put(68,12,45,51,'fff7e4')
    put(68,12,45,11,'d3554e')
    for(let j=0;j<5;j++)for(let i=0;i<7;i++){
      const x=71+6*i,y=26+j*6
      put(x,y,3,4,i===0?'e57168':i===6?'528198':'7d6460')
      put(x+1,y+1,1,2,'fff9e6')
    }
    for(const [x,y] of [[79,36],[97,42],[91,30]]){
      put(x-2,y,6,1,'ec695f');put(x-2,y+6,6,1,'ec695f')
      put(x-3,y+1,1,5,'ec695f');put(x+4,y+1,1,5,'ec695f')
    }
    put(72,57,25,2,'96ac75')
    d.fillStyle='#fff7db';d.font='bold 9px sans-serif';d.fillText('おさんぽ',73,21)
  })
  b.at(1.49,1.983,-3.79,half,()=>{
    b.box(0,0,.033,1.396,.88,.077,edge,.014)
    b.face(0,0,.074,1.313,.801,drawing)
    for(const s of [-1,1]){
      b.box(.683*s,0,.076,.04,.875,.04,cedar)
      b.box(0,.412*s,.076,1.34,.042,.041,cedar)
      b.disc(.31*s,.303,.097,.038,.028,s<0?'e4515a':'87b1bc',8)
    }
    b.box(0,-.483,.126,1.478,.076,.251,cedar,.012)
    b.box(0,-.526,.044,1.381,.127,.078,edge)
    for(let i=0;i<4;i++){
      const x=i*.334-.506
      b.wire([[x,-.544,.074],[x,-.606,.089],[x,-.639,.149],[x,-.598,.181]],.019,brass,8)
      if(i>1)continue
      b.ring(x,-.673,.146,.059,.009,steel,[0,0,0],12)
      b.at(x,-.717,.153,[0,.228,i?.19:-.17],()=>{
        b.box(0,-.036,0,.089,.091,.033,i?'407990':'694a5b',.013)
        b.box(0,-.133,0,.037,.118,.016,steel)
        for(const y of [-.137,-.173])b.box(.02,y,0,.021,.021,.016,steel)
      })
    }
    for(const s of [-1,1])b.wire([[.48,-.613,.143],[.435+s*.068,-.782,.167],[.361+s*.086,-1.224,.118],
      [.41+s*.052,-1.324,.115],[.416,-1.357,.15]],.029,cord,17,6)
    b.box(.39,-1.203,.134,.175,.119,.061,paint('d87b55','cloth'),.014)
    b.ring(.416,-1.385,.147,.064,.013,brass)
    b.disc(.422,-1.467,.157,.073,.027,brass,10)
    b.disc(.422,-1.48,.176,.031,.009,'8a473c',7)
    for(const s of [-1,0,1])b.disc(.422+s*.031,-1.44+.012*(1-s*s),.176,.012,.009,'8a473c',6)
  })
  b.at(1.847,1.617,-4.822,0,()=>{
    b.box(0,0,0,.337,.469,.066,'bdac96',.024)
    b.box(0,.031,.046,.309,.387,.065,'efe1c8',.024)
    b.box(.057,.074,.082,.146,.155,.019,'56424a')
    b.box(.06,.081,.094,.13,.118,.008,'769090')
    b.box(-.087,.021,.103,.083,.357,.084,'fff2dc',.026)
    for(let i=0;i<3;i++)b.box(.021+.043*i,-.088,.083,.026,.041,.02,i===2?'cf755d':'aaa692')
  })
}

/** A practice notebook, loose picks and a compact pedal. Cables are
 * laid along the equipment, away from both sliding door tracks. */
export function practiceDesk(b:Kit){
  b.at(-.336,.604,-.123,-.103,()=>{
    b.box(0,.028,0,.353,.054,.431,'874356',.009)
    b.box(0,.034,0,.346,.031,.435,'e1c394')
    b.box(0,.055,0,.357,.012,.446,paint('d06b80','cloth'))
    b.box(-.129,.064,0,.017,.008,.44,'ffcfba')
    b.flat(.021,.063,-.049,.167,.092,b.art.label('TAB','734252','ffe6cd',.182,1.81,24))
    for(let i=0;i<3;i++)b.box(.188,.021-.006*i,.118-i*.062,.038,.004,.041,['fbb551','71bfc1','fff6ce'][i])
  })
  b.at(.607,.608,.118,.25,()=>{
    b.oval(0,.009,0,.256,.014,.179,'7c5545',10)
    b.box(0,.034,0,.228,.062,.145,metal('344057'),.018)
    b.box(0,.063,0,.199,.008,.124,'262130')
    for(let j=0;j<3;j++){
      const x=(j-1)*.056
      b.cyl(x,.074,.014*(j%2),.043,.014,['f0ce66','649993','e36782'][j],3,.043)
    }
  })
  b.at(.127,.613,.345,-.026,()=>{
    b.box(0,0,0,.401,.021,.019,'e87169',.004)
    b.box(.114,.013,0,.109,.006,.021,'ffe1a1')
    b.box(-.218,0,0,.033,.013,.016,'ece1c5')
  })
}
export function practiceLead(b:Kit){
  const plug=metal('d0b996'),rubber=paint('473948','cloth')
  b.at(2.02,.008,-1.315,-.541,()=>{
    b.ao(0,0,0,.609,.663,.684)
    b.box(0,.067,0,.247,.121,.437,metal('b95b39'),.014)
    b.box(0,.134,.061,.208,.047,.238,rubber,.014)
    for(let i=0;i<6;i++)b.box(0,.157,.158-i*.038,.176,.008,.01,'493745')
    for(const s of [-1,0,1])b.cyl(s*.063,.151,-.139,.024,.048,'322732',8)
    b.cyl(.082,.135,-.069,.012,.012,lit('ff9758',.67),6)
    b.box(.156,.074,0,.081,.037,.037,plug)
  })
  const points:V3[]=[[2.159,.091,-1.235],[2.31,.057,-1.162],[2.567,.031,-1.228]]
  for(let j=0;j<22;j++){
    const u=PI*.43-j*PI*.195
    points.push([2.478+(.182+j*.003)*Math.cos(u),.021+j*.0015,-1.563+(.295+j*.003)*Math.sin(u)])
  }
  points.push([2.791,.027,-1.266],[2.593,.027,-1.062],[2.431,.027,-1.051])
  b.wire(points,.016,rubber,78,6)
  b.box(2.405,.027,-1.053,.089,.029,.031,plug)
  b.box(2.342,.026,-1.053,.044,.013,.014,steel)
}
