import type {Kit} from '../engine/geometry'
import type {Elevation,Volume} from './mass'
import {paint,repeat,lit,metal} from '../engine/art'
import {rng,sample} from '../engine/math'
import {apartmentBays,iron,tin,cream,cypress,dark,shade,ink,type Colours} from './housingStyle'
import {foliage} from '../scenes/green'
import {carPort,drape,garage,herbBox,porch,shutters} from './housingCraft'
import {sideCase,trellis} from './shimoCraft'
import {doorstep,sill,type Grade} from './housingGrade'

/** One opening recessed into a stepped, two-track frame. Relief on walls
 * facing a narrow passage stays inside the 182 mm body clearance. */
export function windowBay(b:Kit,x:number,y:number,w:number,h:number,c:Colours,seed:number,shadeLip=.271,guard=false,service=false){
  const r=rng(seed+642)
  const frame=metal(c.frame,.237),n=service?1:Math.max(2,Math.ceil(w/1.029))
  const tint=sample(['b1bac4','a3b3c6','b6b4c8','a8b2b0','908ca9'],r())
  const light=service?.099:r()<.354?.067:.661+r()*.665
  const dressed=!service&&h>.91&&r()<.529
  b.at(x,y,0,0,()=>{
    b.box(0,0,.018,w+.124,h+.134,.064,iron)
    b.box(0,0,.062,w+.077,h+.085,.046,frame)
    for(let j=0;j<n;j++){
      const u=(j-(n-1)/2)*w/n,z=.091+.018*(j%2)
      const lum=light*(.831+r()*.257)
      b.face(u,0,z,w/n-.034,h-.039,dressed?drape(b,seed,j,n,lum):paint(tint,'glass',.271,-lum))
      b.box(u-w/(2*n),0,z,.041,h,.046,frame)
      if(!j)b.box(u-w/(2*n)+.041,0,z+.029,.018,.154,.027,iron)
    }
    for(let s of [-1,1])b.box(0,s*h*.5,.092,w+.097,.033,.056,frame)
    b.box(0,-h*.5-.057,.081,w+.177,.056,.177,metal('99949a'))
    if(guard&&w>1.067){
      b.box(0,-h*.117,.147,w+.094,.031,.028,iron)
      const n=Math.ceil(w/.144)
      for(let i=0;i<=n;i++)b.box((i/n-.5)*w,-h*.316,.151,.021,h*.412,.025,iron)
    }else if(!service&&r()<.523)b.box(0,-h*.093,.124,w,.031,.026,frame)
    if(shadeLip>.102){
      b.box(0,h*.5+.103,shadeLip*.5,w+.236,.075,shadeLip,iron,0,[.107,0,0])
      b.box(0,h*.5+.091,shadeLip,w+.266,.083,.041,frame)
    }
    if(service){
      for(let i=-2;i<=2;i++)b.box(w*i*.177,0,.127,.025,h+.057,.039,iron)
    }
  })
}

function cooling(b:Kit,x:number,y:number,p:number,seed:number){
  b.at(x,y,0,0,()=>{
    b.box(0,0,p/2,.872,.548,p,metal('cac6b8'),.024)
    b.disc(-.117,0,p,.207,.031,iron,12)
    b.disc(-.117,0,p+.024,.171,.031,paint('aca7a0','speaker'),12)
    b.box(.181,0,p,.033,.543,.041,tin)
    b.box(.295,.129,p+.009,.121,.057,.018,seed%2?'9f4840':'466580')
    for(let i=0;i<3;i++)b.box(.304,-.072-i*.046,p+.011,.131,.021,.019,'8b8582')
    for(let s of [-1,1]){
      b.box(s*.331,-.296,p*.5,.072,.068,p+.06,iron)
      b.rod([s*.331,-.297,p*.864],[s*.331,-.526,.014],.021,iron,0)
    }
    b.line([[.417,-.089,.115],[.52,-.089,.108],[.593,-.026,.083],[.593,.208,.074],[.625,.255,.014]],.034,tin,5)
    b.line([[.422,-.167,.117],[.656,-.18,.088],[.741,-.244,.056],[.741,-y,.056]],.018,iron,5)
  })
}
function utility(b:Kit,x:number,h:number,w:number,seed:number){
  const warm=seed%3===0,finish=metal(warm?'8f8276':'9798a1')
  b.at(x,0,0,0,()=>{
    b.box(0,1.486,.08,.329,.508,.158,finish,.022)
    b.box(0,1.548,.158,.226,.119,.021,iron)
    b.face(0,1.542,.174,.169,.067,b.art.label(String(12041+seed%4003),'f1ebde','3a3740',.111,3.118,17))
    b.box(0,1.307,.157,.174,.021,.019,'aa5c42')
    for(let s of [-1,1]){
      const x=s*.092
      b.rod([x,.073,.079],[x,1.245,.08],.021,finish,6)
      b.cyl(x,.479,.079,.036,.103,tin,6)
      b.rod([x,1.697,.079],[x,h-.439,.079],.021,finish,6)
    }
    const dx=(x>0?-1:1)*w*.287
    b.line([[.087,h-.439,.079],[.136,h-.389,.085],[dx,h-.389,.077],[dx,h-.194,.04]],.026,iron,5)
    b.wire([[dx,h-.211,.088],[dx-.127,h-.512,.092],[dx+.036,h-.722,.126],[dx+.123,h-.473,.117],[dx+.037,h-.326,.091]],.014,ink,9,4)
  })
}
function wetStack(b:Kit,x:number,h:number,side:number){
  const p=metal('998e84')
  b.cyl(x,h*.5,.087,.046,h,p,7)
  for(let y=.417;y<h;y+=1.58)b.cyl(x,y,.088,.057,.061,tin,7)
  b.line([[x,.118,.087],[x,.038,.121],[x,.031,.163]],.039,p,6)
  b.line([[x,h-.126,.087],[x+.144*side,h-.037,.154],[x+.199*side,h+.182,.154]],.046,p,6)
}
/** Use the actual projection in the camera's structural test as well as
 * the mesh. A balcony can cover a walker long before the wall does. */
export function balconyDepth(m:Volume,e:Elevation){
  if(m.floors<2||(e.exposure!=='yard'&&e.exposure!=='street'))return 0
  const kind=m.lot.kind,id=m.lot.seed+271*e.index
  if(m.isShop&&kind!=='inn')return 0
  if(e.index===2?!(id%3):e.index!==0)return 0
  if(e.index===0&&kind==='house'&&id%2!==0&&id%3!==1)return 0
  return kind==='apartments'?1.131:.752
}
function balcony(b:Kit,y:number,x:number,w:number,seed:number,c:Colours,d:number){
  const r=rng(seed+81)
  b.at(x,y,0,0,()=>{
    b.box(0,.026,d/2,w,.174,d,metal('9c918d'))
    b.box(0,-.003,d-.017,w+.014,.137,.103,'d9c9af')
    for(let s of [-1,1]){
      b.box(w*.461*s,-.089,d/2,.073,.104,d*.961,iron)
      b.rod([w*.446*s,-.119,d*.69],[w*.446*s,-.441,.018],.031,iron,0)
      b.box(s*(w/2-.03),.511,d/2,.054,.956,d,metal(c.frame))
    }
    if(seed%3===0){
      b.box(0,.494,d-.046,w,.817,.125,repeat(c.plaster,'mosaic',w*.43,.453))
      b.box(0,.948,d-.046,w+.059,.091,.193,iron)
    }else{
      const n=Math.ceil(w/.159)
      for(let i=0;i<=n;i++)b.box((i/n-.5)*(w-.114),.549,d-.041,.036,.922,.041,iron)
      b.box(0,1.023,d-.041,w+.029,.068,.079,metal('605963'))
      b.box(0,.192,d-.041,w-.047,.043,.058,iron)
    }
    if(seed%4!==2&&w>1.823){
      const z=d*.739
      for(let i of [-1,1])b.rod([i*w*.425,2.148,.019],[i*w*.425,2.051,z+.133],.024,tin,5)
      b.box(0,2.028,z,w-.061,.026,.044,iron)
      for(let j=0;j<Math.min(4,Math.floor(w/.666));j++){
        const x=-w*.381+.623*j
        const color=sample(['f1e6b6','f6f8f1','dec6cb','8db6c6','e4dbd4'],r())
        b.at(x,1.979,z,[0,-.074+r()*.334,r()*.063-.042],()=>{
          const cloth={...paint(color,'cloth',.021),wind:.076}
          if((j+seed)%3===0){
            b.line([[-.187,-.122,0],[0,0,0],[.227,-.113,0],[-.187,-.122,0]],.008,iron,4)
            b.shape(0,0,0,[[-.087,-.038],[-.304,-.133],[-.252,-.352],[-.193,-.302],[-.175,-.693],[.207,-.693],[.193,-.287],[.264,-.352],[.322,-.119],[.094,-.043],[.043,-.103],[-.028,-.112]],.02,cloth)
          }else{
            const h=.623+r()*.391
            b.face(0,-h*.5,0,.481,h,cloth)
            b.face(0,-h+.091,.009,.48,.034,{c:'c19284',wind:.032})
          }
          b.box(.113,.018,.011,.026,.113,.043,'7391a8')
        })
      }
    }else if(seed%4===2){
      for(let i=-1;i<=1;i++){
        b.box(i*.581,.372,d*.64,.337,.388,.344,cypress)
        b.face(i*.581,.877,d*.61,.711,.794,foliage(i===0?4:1))
      }
    }
  })
}
function homeDoor(b:Kit,x:number,c:Colours,wide:boolean,seed:number,grade:Grade,caption=false,slender=false){
  const W=wide?1.217:.936
  const y=sill(grade,x,W+.176)
  doorstep(b,grade,x,W+.176,y)
  b.at(x,y,.028,0,()=>{
    b.box(0,1.164,.021,W+.166,2.331,.114,iron)
    b.box(0,1.126,.078,W,2.211,.033,c.header)
    const n=wide?4:2
    for(let i=0;i<n;i++){
      const u=W*((i+.56)/n-.5)*.732
      b.box(u,1.33,.101,.113,1.487,.025,shade)
      b.face(u,1.344,.116,.071,1.419,paint('988b86','glass',.268,-.945))
    }
    b.box(-W*.399,1.077,.13,.046,.526,.041,tin)
    b.disc(-W*.398,1.473,.122,.037,.051,tin,7)
    b.rooted(0,0,0,-1,()=>b.flat(0,.005,.094,W+.079,.105,paint('917564','cloth')))
    const depth=slender?.352:.711
    b.box(0,2.424,depth*.428,W+.493,.103,depth,iron,0,[.122,0,0])
    b.box(0,2.39,depth*.923,W+.527,.087,.067,'c3b49f')
    b.box(0,2.353,depth*.557,.481,.034,depth*.331,lit('ffd8a4',-1.924))
    if(caption){
      const u=W*.5+.307
      b.box(u,1.562,.048,.281,.158,.113,shade)
      b.label(u,1.563,.107,.258,.133,c.name,'faf2dc','',.176,0,0,'serif',24)
      b.box(u,1.167,.069,.316,.394,.122,seed%2?'b6513e':'686570',.017)
      b.box(u,1.242,.137,.251,.034,.031,ink)
      b.label(u,1.119,.137,.151,.126,'〒',cream,'',.09,0,0,'serif',17)
    }
  })
  return y
}

/** Independent studies of street-facing rooms, party walls, back kitchens,
 * secondary entries and exterior circulation; windows line up with floors. */
export function shellSide(b:Kit,m:Volume,e:Elevation,c:Colours,grade:Grade=()=>-.058){
  const {width:W,index:j,exposure:use}=e
  const {kind,seed}=m.lot
  const id=seed+271*j,r=rng(id*31+2)
  const front=j===0,back=j===2,privateWall=use==='private'
  const shared=use==='party'
  if(shared)return
  const residential=!m.isShop
  const courtyard=use==='yard'||use==='street'
  const theInn=kind==='inn'||kind==='row',block=kind==='apartments'
  if(front&&kind==='inn'&&!m.access)return // Full-height seaward elevation.
  const width=W-.318
  const h=m.ceiling
  const E=m.eave
  const utilitySide=(seed===138?[1,3,2]:[2,3,1]).find(k=>m.sides[k].clearance>1.254)??2
  const entry=courtyard&&!front&&(back||j===utilitySide)&&W>3.761&&!m.access
  const lip=privateWall?.098:use==='lane'?.209:.366
  const wallBase=front&&m.access
  if(!wallBase){
    b.box(0,.148,.009,W,.296,.057,repeat('aeaca9','concrete',W*.568,.197))
    b.box(0,.317,.041,W,.039,.042,iron)
    const slope=Math.atan2(grade(W*.5)-grade(-W*.5),W)
    b.at(0,grade(0)+.003,.091,[0,0,slope],()=>b.ao(0,0,0,W*1.067,.512,.686,true))
  }
  b.box(0,E-.089,.023,W,.139,.063,metal('807981'))
  for(let i=1;i<m.floors;i++){
    const y=h+2.734*(i-1)
    b.box(0,y,.038,W,.084,.103,block?iron:metal('a7968e'))
    if(theInn||block)b.box(0,y-.091,.033,W,.067,.077,'ded4c1')
  }
  if(back&&kind==='house'&&seed===138)carPort(b)
  if(!front||!m.isShop){
    const side=id%2?1:-1
    // A pitched gutter turns round the corner. Keep the entire elbow
    // (199 mm offset plus the radius) this side of a shared fire wall.
    const corner=m.sides[(j+(side===1?1:3))%4]
    const drainX=side*(W/2-(corner.clearance<.248?.259:.153)),ground=grade(drainX,.163)
    b.at(0,ground,0,0,()=>wetStack(b,drainX,E-.219-ground,side))
    b.box(-side*(W/2-.039),E*.5,.028,.077,E-.113,.077,metal(c.frame))
    if(j===utilitySide&&!privateWall){
      const mx=-side*(W*.5-.354)
      utility(b,mx,Math.min(4.389,E-.27),W*.31,seed)
      for(const t of [-1,1])b.rod([mx+.092*t,grade(mx+.092*t),.079],[mx+.092*t,.083,.079],.021,tin,6)
      const x=side*(W*.5-.841)
      cooling(b,x,Math.max(2.645,h-.241),.337,seed)
    }
    if(front&&residential){
      for(const {k,center:a,entrance,span:d,side,multiple} of apartmentBays(m)){
        const base=homeDoor(b,entrance,c,!multiple&&d>4.693,seed,grade,!multiple,privateWall)
        if(!multiple)b.at(0,base,0,0,()=>porch(b,entrance,h-base,d,seed,c))
        const winWidth=Math.min(2.368,d*(multiple?.298:.358))
        const u=a+d*(multiple?.187:-side*.219)
        if(!multiple&&d>8.664&&seed%3===0){
          b.at(0,sill(grade,u,3.289),0,0,()=>garage(b,u,3.289,c))
        }else{
          windowBay(b,u,1.571,winWidth,multiple?.871:1.291,c,id+k,lip,false,multiple)
          if(!multiple&&d>5.523&&seed%3===2)shutters(b,u,1.571,winWidth,1.291,c,seed)
          if(!multiple&&seed%4!==1)herbBox(b,u,.798,winWidth-.093,seed)
        }
        if(multiple)b.label(entrance,base+1.857,.166,.241,.106,String(101+k),cream,'42373c',.147,0,0,'Georgia',19)
      }
      if(theInn&&m.lot.text){
        b.box(0,h-.299,.093,1.164,.341,.149,c.header)
        b.label(0,h-.298,.174,1.019,.304,c.name,cream,'',.33,0,0,'serif')
      }
    }else if(privateWall){
      if(id%3!==0)windowBay(b,-.093,1.966,Math.min(W*.341,1.244),.462,c,id,.084,false,true)
      if(W>4.96){
        b.box(W*.311,2.161,.021,.501,.411,.152,tin)
        b.face(W*.311,2.161,.102,.429,.377,paint('868492','blinds'))
      }
    }else if(!front&&sideCase(b,m,e,c)){
      // The dedicated case fills the window bays up to the lintel.
    }else if(kind==='warehouse'||kind==='boathouse'||kind==='bath'){
      const n=Math.max(2,Math.ceil(W/2.348))
      for(let k=0;k<n;k++){
        const a=(k-(n-1)/2)*width/n
        if(k===0&&entry)homeDoor(b,a,c,false,id,grade)
        else windowBay(b,a,1.831,.671*width/n,.711,c,id+k,.091,false,true)
      }
    }else{
      const n=Math.max(1,Math.floor(width/2.721)),d=width/n
      if(residential&&courtyard&&n>1&&!entry&&(id%5===1||seed===110240||seed===124446||seed===146531))
        trellis(b,m,e,n%2?d*.5:0)
      for(let k=0;k<n;k++){
        const x=(k-(n-1)/2)*d
        if(entry&&k===0){
          homeDoor(b,x-.096,c,false,id,grade)
          continue
        }
        const backKitchen=back||j===utilitySide
        const f=backKitchen?1.669:1.418
        const ww=Math.min(2.019,d*(backKitchen?.492:.581))
        windowBay(b,x,f,ww,backKitchen?.796:1.132,c,id+k,lip,false,backKitchen)
        if(!backKitchen&&courtyard&&r()>.536){
          b.box(x,.74,.084,ww+.087,.147,.188,cypress)
          b.face(x,.917,.085,ww+.083,.413,foliage(4,'edebc7'))
        }
      }
    }
  }
  for(let k=1;k<m.floors;k++){
    const y=h+(k-1)*2.734
    const terrace=balconyDepth(m,e)
    const n=privateWall?1:Math.max(1,Math.floor(width/(block?3.14:2.837)))
    const d=width/n
    for(let i=0;i<n;i++){
      const u=(i-(n-1)/2)*d
      const ww=Math.min(privateWall?1.23:2.144,d*(terrace?.681:.611))
      if(kind==='bath'){
        const p=paint('938784','glass',.251,-.916)
        b.box(u,y+1.376,.041,d*.834,1.438,.119,c.header)
        b.face(u,y+1.375,.109,d*.796,1.324,p)
        for(let q=-3;q<=3;q++)b.box(u+q*d*.114,y+1.376,.123,.046,1.377,.042,dark)
      }else{
        const low=privateWall||(!terrace&&!front&&r()<.381)
        windowBay(b,u,y+(terrace?1.248:1.419),ww,terrace?1.936:low?.784:1.286,c,id+k*82+i,terrace?.132:lip,!terrace&&!privateWall&&id%2===0,privateWall)
      }
      if(terrace)balcony(b,y,u,d-.127,seed+31*k+i,c,terrace)
      if(!terrace&&front&&kind==='house'&&d>3.237&&seed%3===2)shutters(b,u,y+1.419,ww,1.286,c,seed)
    }
  }
}
