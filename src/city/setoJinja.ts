import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {lit,metal,paint,repeat,type Paint} from '../engine/art'
import {half,PI,TAU,rng,sample,smoothstep,type V3} from '../engine/math'
import {ahead} from '../engine/packet'
import {outdoor,sunShaft} from '../scenes/outside'
import {patch} from '../scenes/textiles'
import {evergreen,foliage,tree} from '../scenes/green'
import {middle,type Polygon,type Rect} from './blueprint'
import {setoBounds,setoY,axis,gateX,low,high,rearX,southEdge,offeringY,flowerY,
  mainHall,linker,sanctuary,veranda,northerly,smallHall,office,ramp,
  timber,waterBasin,posts,cedar,islets,forest,pillarBase,stoneLights,redLights,
  smallLights,upperLights,guards,stoneStairs,cheeks,rails,shrineRock,leftShelf,
  notice,nameStone,southSeat,restSeat,payDesk,portable,type Flight} from './setoSite'

const granite=paint('cbc7bb','concrete',.138),damp=paint('988f8c','concrete',.133)
const stone=paint('b8b3aa','sandstone',.091),green=paint('81946d','grass')
const timberRed=paint('ae6d46','wood',.166),oak=paint('855940','wood',.213)
const dark=paint('513635','wood',.173),red=paint('c7432e','wood',.211)
const charcoal=metal('494250',.351),copper=metal('756666',.282)
const brass=metal('ca9651',.487),fresh='faf3da',ink='392a30'

function slab(b:Kit,f:Rect,top:number,h:number,p:Paint,round=0){
  const [x,z]=middle(f)
  b.box(x,top-.5*h,z,f[1]-f[0],h,f[3]-f[2],p,round)
}
function plane(b:Kit,f:Rect,y:number,p:Paint){
  b.flat(...[middle(f)[0],y,middle(f)[1]] as V3,f[1]-f[0],f[3]-f[2],p)
}
function polygon(b:Kit,f:Polygon,y:number,h:number,p:Paint){
  b.shape(0,y+.5*h,0,f.map(([x,z])=>[x,-z]),h,p,0,[-half,0,0])
}
function steps(b:Kit,s:Flight){
  const [x0,x1,z0,z1]=s.area,n=s.steps
  const u=(x1-x0)/n,w=z1-z0,rise=(s.top-s.bottom)/n
  b.rooted(0,0,0,-1,()=>{
    for(let k=0;k<n;k++){
      const h=s.bottom+(k+1)*rise,x=x1-u*(k+.5),z=(z0+z1)*.5
      b.box(x,h-rise*.541,z,u+.002,rise*1.083,w,granite)
      b.box(x+u*.424,h-.019,z,.048,.037,w+.004,'dacdb7')
      b.flat(x-u*.41,h+.001,z,.053,w,'8f8180')
      for(let j=1,count=Math.ceil(w/.929);j<count;j++)b.box(x,h-rise*.5,z0+j*w/count,u-.006,rise+.004,.017,damp)
      if(k===0)continue
      b.box(x,s.bottom+(h-s.bottom-rise)*.5,z,u,h-s.bottom-rise+.02,w,damp)
    }
  })
  for(const edge of cheeks(s)){
    const [,z]=middle(edge)
    b.shape(0,s.bottom,z,[[x0,-.039],[x1,-.039],[x1,rise+.029],[x0,s.top-s.bottom+.182]],.134,damp)
    b.rod([x1,s.bottom+rise+.047,z],[x0,s.top+.176,z],.077,granite,0)
  }
  if(s.id==='main'||s.id==='north'){
    const z=z0-.061,x=x0+.096
    const a:V3=[x1-.066,s.bottom+.884,z],d:V3=[x,s.top+.819,z]
    for(let j=0;j<3;j++){
      const u=j*.5,h=d[1]*(1-u)+a[1]*u,l=x*(1-u)+a[0]*u
      b.cyl(l,h-.368,z,.026,.753,charcoal,7)
    }
    b.line([[a[0]+.119,a[1]-.103,z],a,d,[x-.341,d[1]+.012,z]],.036,charcoal,7)
  }
}
function retaining(b:Kit,f:Rect,top:number,bottom:number,shaft=false){
  const [x,z]=middle(f),dx=f[1]-f[0],dz=f[3]-f[2],w=Math.max(dx,dz),h=top-bottom
  b.at(x,bottom,z,dx>dz?0:half,()=>{
    b.box(0,h/2-.069,0,w,h+.147,.223,repeat('a1988b','sandstone',w*.67,h*.919,.119))
    b.box(0,h+.046,0,w+.036,.126,.274,granite)
    if(shaft&&w>.354){
      const n=Math.ceil(w/.368)
      for(let j=0;j<n;j++){
        const u=(j-(n-1)*.5)*w/n
        b.box(u,h+.517,0,.141,.878,.132,granite)
        b.box(u,h+.967,0,.151,.036,.147,'d8d3c7')
      }
      b.box(0,h+.288,0,w,.109,.121,damp)
      b.box(0,h+.782,0,w,.117,.134,granite)
    }
  })
}
function roadWall(b:Kit){
  const [l,r,n,s]=rails[11]
  for(const [a,d,top,bottom] of [[l,leftShelf[1],high+1.087,-.273],
      [leftShelf[1],gateX,low+1.154,-.246],[gateX,r,1.119,-.224]]){
    const slot=b.section('Seto south wall '+a,()=>retaining(b,[a,d,n,s],top,bottom),.581)
    b.sight.part(slot,'cap',()=>{
      b.box((a+d)*.5,.064,(n+s)*.5,d-a,.133,.222,granite)
    })
  }
}
const upperCourt:Polygon=[[rearX,southEdge],[-95.307,southEdge],[-95.438,-54.917],[-94.663,-57.396],[-94.092,-59.361],
  [-93.435,-60.863],[-92.283,-62.368],[-89.651,-63.923],[-86.467,-64.777],[rearX,-65.317]]
const upperShelf:Polygon=[[leftShelf[1],southEdge],[-95.307,southEdge],[-95.283,-47.248],[-94.431,-45.516],[-94.976,leftShelf[3]],[leftShelf[1],leftShelf[3]]]
function site(b:Kit){
  const [x0,x1,z0,z1]=setoBounds
  const pads:[Rect,number,string][]=[
    [setoBounds,0,'beb3a4'],[[x0,gateX,z0,z1],low,'d5c4a7'],[shrineRock,flowerY,'ad9d8a']
  ]
  b.rooted(0,0,0,-1,()=>{
    for(const [f,y,c] of pads){
      const bottom=y===0?-.32:y===low?-.053:y===high?low-.022:high-.018
      slab(b,f,y-.003,y-bottom,repeat('938576','sandstone',(f[1]-f[0])*.43,2.256))
      plane(b,f,y,repeat(c,'sand',(f[1]-f[0])*.431,(f[3]-f[2])*.435))
    }
    // The upper court ends at the foot of the bluff. With the trees cut
    // away its mossy base stays visible instead of a bare plain of sand.
    for(const [f,c] of [[upperCourt,'c5b59a'],[upperShelf,'baa990']] as const){
      polygon(b,f,low-.022,high-low,repeat('938576','sandstone',.43,.43))
      polygon(b,f,high-.026,.026,repeat(c,'sand',.431,.435))
    }
    for(const [l,r,h] of [[gateX+.99,x1,0],[rearX+2.29,gateX,low],[-83.338,rearX,high]]){
      const count=Math.ceil((r-l)/.808)
      for(let j=0;j<count;j++)for(let k=-1;k<=1;k++){
        const span=(r-l)/count
        b.box(l+(j+.5)*span,h-.007,axis+k*.742,span-.014,.042,.734,paint(k===0?'dfd5c6':'d5d1c6','concrete',.139))
      }
    }
    slab(b,[-84.734,-84.276,axis-1.038,axis+1.038],offeringY,.438,granite)
  })
  for(const s of stoneStairs)steps(b,s)
  for(const [i,f] of rails.entries()){
    if(i<=2)retaining(b,f,low,0,true)
    else if(i<=4){
      const z=middle(f)[1]
      b.rod([f[0],low+.029,z],[f[1],Math.max(.042,low*(ramp[1]-f[1])/(ramp[1]-ramp[0])+.043),z],.073,granite,0)
    }else if(i===11){
      // The three sections of the roadside wall are built below.
      continue
    }else if(i<11)retaining(b,f,high,low,i===5||i===9)
    else retaining(b,f,flowerY-.048,high)
  }
  const [a,d,n,s]=ramp
  b.rooted(0,0,0,-1,()=>{
    patch(b,2,2,(u,t)=>[a+(d-a)*u,low*(1-u)+.009,s+(n-s)*t],repeat('cfcbc0','concrete',1.361,.653,.118))
    for(const z of [n,s])b.shape(0,0,z,[[a,0],[d,0],[a,low]],.051,damp)
    for(let i=1;i<=12;i++){
      const t=i/13
      b.box(d-(d-a)*t,low*t+.011,(s+n)/2,.021,.009,s-n-.102,'a59e93')
    }
    // Joints and traces of use stay off the stair surfaces.
    const r=rng(5113)
    for(let j=0;j<186;j++){
      const x=-93.16+r()*19.884,z=-65.78+r()*21.79
      if(Math.abs(z-axis)<1.79||x>gateX&&z>ramp[2]&&z<ramp[3])continue
      const h=setoY(x,z)
      if(![0,low,high,flowerY].includes(h))continue
      for(let k=0;k<4;k++){
        const u=x+r()*.133,v=z+r()*.223
        b.flat(u,h+.009,v,.031+r()*.078,.021+r()*.046,sample(['b4a282','947959','b68647','867651','ddb85e','dcd0ae'],r()),r()*PI)
      }
    }
    for(let j=0;j<8;j++)b.box(-76.751-j*.65,low-.009,-47.872,.639,.056,.682,granite)
    for(let j=0;j<6;j++){
      const z=-57.712-j*.621
      b.box(-83.411,high-.016,z,.694,.048,.58,damp)
    }
  })
}

function shrubs(b:Kit,x:number,y:number,z:number,w:number,h:number,seed:number,tint='c6d7a0'){
  const r=rng(seed)
  for(let j=0;j<4;j++)b.face(x+(r()-.5)*w*.428,y+h*.419,z+(r()-.5)*w*.288,w*.967,h,foliage(j%3,tint,.029),j*.793,r()*.197-.084,-.254)
  b.ao(x,y+.001,z,w*1.346,w*1.126,.557)
}
/** Street faces of the wooded bluff. Different courses are staggered
 * from the terrain datum so the masonry meets even the lowest sidewalk. */
function forestEdge(b:Kit,y:number){
  const [west,east,north,south]=setoBounds,r=rng(3733)
  const faces=[
    [west+.089,(north+south)/2,-half,south-north],
    [(west+east)/2,north+.089,PI,east-west],
    [east-.089,(north-66.133)/2,half,-66.133-north],
    [west+1.264,south-.089,0,2.528]
  ]
  for(const [x,z,yaw,d] of faces){
    b.at(x,0,z,yaw,()=>{
      b.box(0,y*.495,0,d,y+.267,.172,repeat('7b7d76','sandstone',d*.367,1.923))
      b.box(0,.092,0,d,.313,.177,repeat('666667','concrete',d*.491,.265))
      const n=Math.ceil(d/2.129)
      for(let i=0;i<n;i++){
        const k=((i+.5)/n-.5)*d,size=d/n
        const shade=sample(['8b8c84','aaa59b','928f83','99968c','959387'],r())
        b.box(k,1.982,.064,size-.029,3.817,.049,repeat(shade,'sandstone',size*.518,1.522,.073))
        b.box(k,3.961,-.002,size-.021,.126,.179,stone)
        b.box(k,y+.053,-.047,size-.022,.186,.272,green)
        b.box(k+size*.187,.427,.077,.182,.081,.024,dark)
        const t=.782+.538*r()
        b.face(k,y-.231,.085,2.756,t+.791,foliage((i+1)%3,'b9c693',.046),.041,.059,-.258)
        for(let j=0;j<3;j++){
          const sx=k+(r()-.5)*size
          const h=t+r()*1.583
          b.face(sx,y-h/2,.115+r()*.019,.395+r()*.394,h,foliage(3,'96b47f',.024),0,.021,-.051)
        }
      }
      for(let j=0;j<3;j++)b.box(0,1.016+j*.958,.08,d,.021,.019,'737068')
    })
  }
}
function grove(b:Kit,ridge:number,hedges:number[]){
  const r=rng(726)
  const level=4.536
  const edge:Polygon=forest.map(([x,z])=>[
    Math.max(-97.352,Math.min(-73.298,x)),Math.max(-70.652,Math.min(-43.548,z))])
  // The surveyed path loops behind the back of the bluff. Keep a low
  // planted edge and lower both the relief and the trees rooted in it.
  b.sight.part(ridge,'cap',()=>{
    // The court is raised above the road. Leave moss and the first two
    // masonry courses on the cut instead of exposing a rectangle of soil.
    polygon(b,forest,-.32,1.016,repeat('869562','grass',.267,.307))
    const rand=rng(872)
    for(let j=0;j<24;j++){
      const x=-96.924+j*.988
      b.box(x,.327,-70.679,.973,.731,.234,repeat(j%3?'8f8e79':'aba18a','sandstone',.52,.28))
      b.box(x,.688,-70.662,.982,.084,.291,stone)
      const z=-70.248+rand()*.544
      b.oval(x,.707,z,.973+.33*rand(),.452+rand()*.212,.782,j%3?'658451':'829762',7)
      b.face(x,.811,z-.37,.873,.422,foliage(j%4,'c4db89',.018),PI+rand()*.27)
    }
  })
  b.sight.part(ridge,'shell',()=>{
  polygon(b,edge,-.321,level+.321,repeat('879666','grass',.259,.297))
  forestEdge(b,level)
  // Horizontal sediment seams face the court. Dormant shelves and ferns
  // break the strata, with a dense network of roots at the upper margin.
  for(let i=1;i<forest.length-2;i++){
    const [x,z]=forest[i],[u,v]=forest[i+1]
    const span=Math.hypot(u-x,v-z),yaw=Math.atan2(z-v,u-x)
    const height=level+(i>3?.674:.227)+r()*.381
    b.at((x+u)/2,0,(z+v)/2,yaw,()=>{
      b.box(0,height/2,-.172,span+.101,height,.318,repeat('917f6a','sandstone',span*.413,1.677,.039))
      const seam=(s:number,j:number)=>1.061+.361*j+.085*Math.sin(s*3.742+j*.813)+.041*Math.sin(s*9.266+1.03*j)
      // The solid bluff already closes these relief lines from the back.
      // Shared ribbon vertices retain the irregular strata without an
      // additional extruded box for every narrow seam.
      for(let j=0;j<6;j++){
        const col=sample(['b8a586','a4917a','ab9783','9e8a74','b69f80','ac957a'],r())
        const depth=.059+r()*.057
        patch(b,4,2,(s,t)=>{
          const a=seam(s,j*2)-.024,b=seam(s,j*2+2)+.028
          const h=t===0?0:t<.5?.15:t<1?.85:1
          return [(s-.5)*(span+.046),a+(b-a)*h,t>0&&t<1?depth:.016]
        },repeat(col,'stucco',span*.839,.354,.04))
      }
      const n=Math.ceil(span*.605)
      for(let j=0;j<n;j++){
        const px=(j/n-.5)*span+.312
        b.face(px,3.961+r()*.543,.142,1.311,1.703,foliage(5,'829d64',.016),0,.173,-.164)
        if(i>1&&i!==5&&j%2===0){
          const y=setoY((x+u)/2,(z+v)/2)
          b.face(px,y+.319,.129,.837,.681,foliage(4,'aab973',.038),0,.044,-.093)
          b.face(px,y+.141,.132,.793,.326,foliage(5,'85995a',.012),.143,.029,.164)
        }
        b.face(px,height-.209,.143,1.819+r()*.863,1.309+r()*.599,foliage(j%3,'b3c885',.035))
        for(let k=-1;k<=1;k++){
          const y=height-.319,h=.601+r()*1.314
          b.face(px+k*.351,y-h*.5,.157,.431,h,foliage(3,'9caf7f',.044),.117,.097,PI)
        }
      }
    })
  }
  // The rock alcove is entered from the east; successive cut stone planes
  // cast the opening into shade without offering a false passage into rock.
  b.at(-94.149,flowerY,-58.782,half,()=>{
    b.shape(0,0,.165,[[-.827,.015],[-.813,.722],[-.627,1.172],[-.317,1.331],[.331,1.347],[.74,1.199],[.898,.68],[.903,.012]],.074,'403036')
    b.shape(0,0,.222,[[-.737,0],[-.692,.921],[-.372,1.161],[.241,1.19],[.714,1.018],[.806,.609],[.812,0]],.084,'231e2b')
    for(let j=0;j<=6;j++){
      const a=j*PI/6
      b.box(.902*Math.cos(a),.43+Math.sin(a)*.919,.19,.451,.233,.292,stone,0,[0,0,a-half])
    }
    b.box(0,.061,.314,1.289,.134,.399,stone)
    b.box(0,.363,.377,.503,.477,.286,red)
    b.box(0,.326,.526,.284,.341,.041,dark)
    b.box(0,.638,.39,.696,.103,.46,charcoal)
    b.disc(0,.514,.566,.058,.017,brass,9)
    for(const side of [-1,1])b.cyl(side*.34,.227,.449,.067,.221,fresh,8,.048)
  })
  })
  for(const [i,f] of islets.entries()){
    const [x,z]=cedar[i],h=setoY(x,z)
    plane(b,f,h+.009,green)
    if(i===0||i===4)b.sight.part(hedges[i===0?0:1],'shell',()=>
      shrubs(b,x,h,z,f[1]-f[0],i===0?2.427:1.132,i*512+2))
    const n=Math.ceil((f[1]-f[0])/.343)
    for(let j=0;j<n;j++){
      const u=f[0]+(f[1]-f[0])*(j+.5)/n
      b.face(u,h+.227,z+.117,.742,.527,foliage(4,'c2db94',.042),r()*PI)
      if(j%2===0)b.box(u,h+.032,f[3]-.066,.369,.101,.157,damp)
    }
  }
}
function shrineTrees(b:Kit,ridge:number){
  for(const i of [1,2,3,5])b.section('Seto · inner garden '+i,()=>{
    if(ahead())return
    const [x,z]=cedar[i],h=setoY(x,z)
    if(i===3)evergreen(b,x,h,z,5.687,791)
    else tree(b,x,h,z,i===1?6.943:i===2?4.719:6.427,924+i,0,i===1?1.134:.893)
  },.393)
  b.sight.part(ridge,'shell',()=>{
    if(ahead())return
    const r=rng(726),level=4.536
    const trees:[number,number,number][]=[[-96.441,-46.633,5.16],[-96.594,-54.173,7.317],[-94.762,-62.851,6.391],[-88.713,-67.437,7.349],[-81.219,-67.834,7.813],[-75.759,-68.614,6.955]]
    for(const [i,[x,z,h]] of trees.entries())tree(b,x,level,z,h,513+i,i%2,1.18)
    for(let j=0;j<7;j++)evergreen(b,-96.2+j*3.4,level,-68.767+r()*.978,4.6+r()*4.8,j+291)
    for(let j=0;j<5;j++)evergreen(b,-96.359,level,-45.0-j*5.1,4.2+r()*4.2,j+162)
  })
}

/** Closed profile through each curved roof. Both outline and ribbing are
 * evaluated from the same equation so the hipped and gabled pitches join.
 * Fore/aft lengths differ on the rear sanctuary's much longer front slope. */
function shrineRoof(b:Kit,x:number,y:number,z:number,width:number,fore:number,aft:number,rise:number,hip=.0,patina=false){
  const h=width*.5,k=Math.min(.387,Math.min(fore,aft)*.107),span=fore+aft
  const ridge=h*(1-hip),slate=patina?'7eae94':hip?'827984':'6c5e65'
  const roof=repeat(slate,'steel',width*.491,span*.392,.326)
  const edge=metal(patina?'77a28e':hip?'867c80':'705d5b',.331)
  const tint=patina?'bfdcc4':'a38c82'
  const hi=(u:number,t:number)=>rise*(.312*t+.688*t*t)+k*Math.pow(Math.abs(u),5.27)*(1-smoothstep(t,0,hip?.434:1))
  const arc=(u:number,t:number):V3=>[(h-(h-ridge)*Math.min(t/.434,1))*u,hi(u,t),0]
  b.at(x,y,z,0,()=>{
    b.box(0,-.119,(fore-aft)/2,width-.337,.224,fore+aft-.373,dark)
    for(const side of [-1,1]){
      const run=side===1?fore:aft
      const pt=(u:number,t:number):V3=>{
        const p=arc(u,t);p[2]=side*(1-t)*run;return p
      }
      for(const [a,e] of hip?[[0,.434],[.434,1]]:[[0,1]])
        patch(b,width>4?10:6,3,(u,t)=>pt((u*2-1)*side,a+(e-a)*t),roof)
      patch(b,width>4?8:5,1,(u,t)=>{
        const p=pt(2*u-1,0);p[1]-=.142*t;return p
      },edge)
      patch(b,width>4?8:5,1,(u,t)=>{
        const p=pt(2*u-1,0);p[1]-=.141;p[2]-=side*t*.721;return p
      },dark)
      const ribs=Math.min(5,Math.ceil(run/.48))
      for(let j=1;j<ribs;j++){
        const t=j/ribs
        patch(b,6,1,(u,l)=>{
          const p=pt(2*u-1,t+.019*l);p[1]+=.013;return p
        },edge)
      }
      const n=Math.max(6,Math.floor(width/.201))
      for(let j=0;j<=n;j++){
        const u=(j/n-.5)*1.94
        const [px,py,pz]=pt(u,0)
        b.box(px,py-.183,pz-.238*side,.077,.087,.368,oak)
        b.box(px,py-.187,pz-.046*side,.064,.072,.023,fresh)
      }
      for(const s of [-1,1]){
        const a=pt(s,0),c=pt(s,hip?.434:.5),d=pt(s,1)
        if(hip)b.rod(a,c,.037,edge,5)
        const start=hip?.434:0
        patch(b,8,1,(v,t)=>{
          const p=pt(s,start+(1-start)*v)
          p[1]=p[1]*t-.076*(1-t)
          return p
        },oak)
        patch(b,8,1,(v,t)=>{
          const p=pt(s,start+(1-start)*v)
          p[0]+=s*.044;p[1]+=.036-.189*t;return p
        },copper)
        if(!hip)b.rod([a[0],-.082,a[2]],a,.046,edge,6)
        if(s===side&&d[1]>.53){
          b.box(d[0],d[1]+.036,.09,.113,.171,.213,edge)
          b.disc(d[0],d[1]+.031,.209,.058,.029,tint,8)
        }
      }
    }
    if(hip){
      for(const side of [-1,1]){
        const flank=(s:number,t:number):V3=>{
          const v=s*2-1
          const u=v*(v<0?aft:fore)*(1-.434*t)
          return [side*(h+(ridge-h)*t),hi(v,.434*t),u]
        }
        patch(b,12,5,flank,roof)
        patch(b,12,1,(s,t)=>{
          const p=flank(s,0);p[1]-=.137*t;return p
        },edge)
        patch(b,10,1,(s,t)=>{
          const p=flank(s,1);p[1]=p[1]*t-.132*(1-t);return p
        },dark)
      }
    }
    b.box(0,rise+.043,.001,ridge*2+.153,.159,.171,edge)
    b.box(0,rise+.149,.001,ridge*2+.207,.086,.21,metal(slate))
    for(const side of [-1,1]){
      b.box(side*ridge,rise+.121,0,.116,.296,.281,edge)
      b.box(side*ridge,rise+.246,0,.168,.071,.313,metal(tint))
    }
  })
}

function rope(b:Kit,w:number,drop:number,radius:number,n=5){
  const point=(t:number):V3=>[(t-.5)*w,drop*(4*(t-.5)**2-1),.011]
  const band=paint('d7ad67','cloth',.142)
  const count=Math.max(10,Math.ceil(w*5.44))
  b.wire(Array.from({length:7},(_,j)=>point(j/6)),radius,band,count,7)
  for(let j=1;j<count;j++){
    const pos=point((j-.25)/count),k=point((j+.1)/count)
    b.rod(pos,k,radius*1.052,'bb9354',6)
  }
  for(let j=0;j<n;j++){
    const [x,y]=point((j+1)/(n+1))
    b.shape(x,y,.021,[[0,0],[-.069,-.041],[-.051,-.124],[-.109,-.171],[-.067,-.253],[-.129,-.306],[-.049,-.382],[.065,-.314],[.012,-.241],[.081,-.173],[.047,-.103],[.091,-.048]],.012,
      {...paint('fff7d7','cloth',.029,.24),wind:.023})
  }
}
function gateway(b:Kit,beam:number,posts:number[]){
  const graniteLight=paint('d3cdc2','stucco',.083)
  b.at(pillarBase[0][0],0,axis,half,()=>{
    for(const side of [-1,1]){
      const x=side*1.742
      b.box(x,.087,0,.573,.174,.573,damp)
      b.box(x,.178,0,.549,.049,.544,granite)
      b.sight.part(posts[side<0?0:1],'shell',()=>{
      b.rod([x,.17,0],[side*1.585,3.775,0],.222,graniteLight,14,.169)
      b.cyl(side*1.596,3.672,0,.189,.132,granite,11)

      b.ao(x,0,0,1.204,1.121,.698)
      for(let j=0;j<2;j++){
        const u=x-side*(.056-.006*j)
        b.label(u,1.365-.144*j,.208,.122,.144,(side>0?'奉納':'再建')[j],'736a63','',.075,0,0,'serif',20)
      }
      })
    }
    b.sight.part(beam,'shell',()=>{
      for(const side of [-1,1]){
        b.box(side*1.169,3.156,0,.294,.065,.222,damp)
        b.box(side*1.251,3.209,0,.071,.134,.211,graniteLight)
      }
      b.box(0,3.042,0,5.233,.246,.203,graniteLight)
      b.box(0,3.429,0,.259,.598,.209,granite)
      b.shape(0,3.718,0,[[-2.688,.046],[-1.471,-.064],[0,-.098],[1.471,-.064],[2.688,.046],[2.81,.223],[1.72,.114],[.622,.077],[-.624,.077],[-1.721,.114],[-2.81,.223]],.339,granite)
      b.shape(0,3.829,0,[[-2.824,.123],[-1.567,.031],[0,-.028],[1.567,.031],[2.824,.123],[2.98,.387],[1.794,.201],[0,.141],[-1.794,.201],[-2.98,.387]],.481,damp)
    })
  })
  b.at(...[middle(nameStone)[0],0,middle(nameStone)[1]] as V3,half,()=>{
    b.oval(0,.192,0,.923,.631,.764,damp,8,[0,0,.189])
    b.box(0,1.294,0,.431,1.916,.354,granite,.026)
    for(let j=0;j<4;j++)b.label(0,1.978-j*.354,.181,.321,.309,'瀬戸神社'[j],'554c4b','',.07,0,0,'serif',31)
    b.ao(0,.003,0,1.527,1.215,.716)
  })
}
function stoneLamp(b:Kit,scale=1){
  b.at(0,0,0,0,()=>{
    for(const [i,a] of [1,.864,.704].entries()){
      b.box(0,.179+i*.293,0,a,.33,a,stone)
      b.box(0,.34+i*.294,0,a+.031,.073,a+.031,granite)
    }
    b.lathe(0,.917,0,[[.311,0],[.351,.082],[.328,.13],[.207,.217],[.178,.313],[.107,.406],[.114,.636],[.185,.691],[.26,.759],[.301,.794],[.273,.881]],granite,10)
    b.box(0,1.819,0,.537,.086,.536,damp)
    b.cyl(0,2.057,0,.224,.413,stone,6)
    for(let j=0;j<6;j++){
      b.at(0,2.067,0,(j+.5)*PI/3,()=>{
        b.box(0,0,.201,.136,.203,.023,lit('936f50',-1.65))
        for(let i=-1;i<=1;i++)b.box(i*.052,0,.22,.017,.207,.022,granite)
      })
    }
    b.lathe(0,2.242,0,[[.233,0],[.374,.027],[.427,.083],[.326,.093],[.258,.122],[.183,.178],[.104,.212],[.082,.265],[.024,.281]],damp,8)
    b.cyl(0,2.532,0,.126,.044,granite,8,.101)
    b.oval(0,2.596,0,.18,.202,.18,granite,8)
    b.ao(0,.001,0,1.993,1.427,.663,true)
  },scale)
}
function festivalLamp(b:Kit,scale=1){
  const wood=paint('cf4330','wood',.174)
  b.at(0,0,0,0,()=>{
    b.box(0,.581,0,.31,1.166,.313,wood)
    b.box(0,.177,0,.326,.357,.327,charcoal)
    b.box(0,.689,.163,.135,.467,.029,brass)
    b.box(0,1.221,0,.268,.117,.265,red)
    b.box(0,2.004,0,.178,1.598,.179,wood)
    b.box(0,2.787,0,.38,.113,.369,red)
    b.box(0,3.069,0,.321,.509,.324,lit('83c4a4',-1.812))
    for(let i=0;i<4;i++)b.at(0,0,0,i*half,()=>{
      b.box(.177,3.061,.176,.054,.538,.049,wood)
      b.box(0,3.051,.169,.04,.482,.035,red)
      b.box(0,3.087,.179,.35,.043,.027,red)
    })
    b.box(0,3.362,0,.463,.079,.468,red)
    for(const side of [-1,1]){
      b.box(.139*side,3.471,0,.345,.068,.531,charcoal,0,[0,0,-.455*side])
      b.box(.183*side,3.463,0,.184,.041,.549,metal('60534c'),0,[0,0,-.202*side])
    }
    b.box(0,3.559,0,.068,.096,.593,'978176')
    b.ao(0,.003,0,.614,.634,.595)
  },scale)
}
function guardian(b:Kit,side:number){
  b.box(0,.413,0,.714,.826,.712,stone)
  b.box(0,.079,0,.744,.145,.746,granite)
  b.box(0,.649,0,.742,.079,.74,damp)
  b.box(0,.824,0,.762,.094,.757,granite)
  const pale=paint('dedbd2','stucco',.164)
  b.at(0,.889,0,-side*.531,()=>{
    b.oval(.013,.203,-.054,.461,.414,.537,pale,8)
    b.oval(0,.36,.028,.429,.567,.362,granite,8,[.226,0,0])
    for(const sign of [-1,1]){
      b.rod([.148*sign,.079,.195],[.123*sign,.417,.104],.064,pale,8,.085)
      b.oval(.149*sign,.076,.238,.154,.144,.227,pale,7)
      b.oval(.189*sign,.18,-.114,.198,.322,.331,granite,7)
      b.oval(.178*sign,.701,.071,.121,.197,.132,pale,8,[0,0,-sign*.564])
    }
    b.oval(0,.593,.117,.389,.37,.328,pale,8)
    b.oval(0,.549,.282,.259,.139,.156,pale,8)
    if(side===1)b.oval(0,.492,.293,.144,.047,.085,'74655c',7)
    for(const sign of [-1,1])b.disc(sign*.091,.631,.263,.019,.031,'676167',6)
    for(let i=0;i<9;i++){
      const a=i*TAU/9
      b.oval(.211*Math.cos(a),.566+.191*Math.sin(a),.076,.173,.173,.262,granite,6)
    }
    b.wire([[0,.201,-.196],[.119,.294,-.312],[0,.517,-.311],[-.118,.469,-.236]],.052,granite,8,5)
  })
}
function woodFence(b:Kit,w:number,h:number,col:Paint=oak){
  const n=Math.ceil(w/.169)
  for(let j=0;j<=n;j++){
    const u=(j/n-.5)*w
    b.box(u,h/2,0,.072,h,.079,col)
    if(j%6===0)b.box(u,h+.067,0,.119,.152,.111,dark)
  }
  for(const y of [.143,h-.122])b.box(0,y,0,w+.119,.072,.086,dark)
  b.box(0,h+.048,0,w+.143,.083,.136,col)
}
function detail(b:Kit,beam:number,posts:number[]){
  if(!ahead())gateway(b,beam,posts)
  for(const [x,z] of stoneLights)b.section('Stone lantern '+x+'/'+z,()=>{
    if(!ahead())b.at(x,0,z,half,()=>stoneLamp(b,.892))
  },.61)
  for(const [x,z] of upperLights)b.section('Upper lantern '+x+'/'+z,()=>{
    if(!ahead())b.at(x,high,z,half,()=>stoneLamp(b,.429))
  },.39)
  for(const [x,z] of redLights)b.section('Votive lamp '+x+'/'+z,()=>{
    if(!ahead())b.at(x,low,z,half,()=>festivalLamp(b,.917))
  },.54)
  for(const [x,z] of smallLights)b.section('Festival lamp '+x+'/'+z,()=>{
    if(!ahead())b.at(x,setoY(x,z),z,half,()=>festivalLamp(b,.39))
  },.35)
  for(const [i,[x,z]] of guards.entries())b.section('Guardian '+i,()=>{
    if(!ahead())b.at(x,high,z,half,()=>guardian(b,i?-1:1))
  },.42)
}

function bracket(b:Kit,x:number,y:number,z:number,side=1){
  b.at(x,y,z,0,()=>{
    for(let j=0;j<3;j++){
      const w=.349+j*.149,t=.286+.096*j
      b.box(0,j*.092,0,w,.097,t,j===1?timberRed:dark)
      b.box(side*(w*.5-.041),j*.092+.052,.041,.094,.116,t+.075,oak)
    }
    b.box(0,-.076,0,.236,.152,.242,copper)
    b.shape(0,-.19,.15,[[-.071,.233],[.069,.239],[.207,.201],[.234,.156],[.21,.093],[.079,.134],[.066,.016],[-.046,.019]],.117,oak)
  })
}
function lattice(b:Kit,x:number,y:number,z:number,w:number,h:number,n=6){
  b.box(x,y,z,w+.128,h+.126,.089,dark)
  b.face(x,y,z+.048,w,h,paint('9baaac','glass',.251,-.687))
  for(let i=0;i<=n;i++)b.box(x+(i/n-.5)*w,y,z+.066,i===0||i===n?.059:.028,h,.047,oak)
  for(let i=0;i<=4;i++)b.box(x,y+(i/4-.5)*h,z+.069,w,.027,.044,oak)
}
function framed(b:Kit,w:number,h:number,count:number,win=false,col:Paint=oak){
  const span=w/count
  for(let j=0;j<count;j++){
    const x=(j-(count-1)/2)*span
    b.box(x,h*.502,0,span,h,.143,col)
    if(win)lattice(b,x,h*.461,.056,span-.273,h*.534,4)
    else{
      for(let k=1;k<5;k++)b.box(x+(k/5-.5)*span,h*.5,.075,.016,h-.119,.019,dark)
    }
    if(j<count-1)b.box(x+span/2,h*.493,.096,.127,h,.143,dark)
  }
  for(let y of [.132,h-.169])b.box(0,y,.093,w+.041,.151,.184,dark)
}
function pedestal(b:Kit,w:number,d:number,h:number){
  b.box(0,.073,0,w,.146,d,stone)
  b.box(0,h*.5,0,w-.147,h-.113,d-.118,repeat('83553e','wood',w*.628,.718))
  b.box(0,h-.012,0,w+.037,.123,d+.052,oak)
  for(let j=0;j<4;j++){
    const span=j%2?d:w,dep=j%2?w:d
    b.at(0,0,0,j*half,()=>{
      const n=Math.max(2,Math.round(span/.594))
      for(let i=0;i<=n;i++)b.box((i/n-.5)*(span-.241),h*.505,dep*.5-.039,.094,h-.125,.087,dark)
      b.box(0,h-.121,dep*.5-.054,span,.068,.081,dark)
    })
  }
}
/** The projecting eave is part of the main slope. The exposed section
 * overlaps its upper roof by a few centimetres and has its own soffit. */
function portico(b:Kit){
  const profile=(s:number,t:number):V3=>{
    const u=2*s-1
    return [(2.389-.182*t)*u,3.907+.346*t+.151*t*t+.071*(1-t)*u**4,3.893-2.064*t]
  }
  const cap=metal('817884',.318)
  patch(b,24,10,profile,repeat('837b85','steel',2.281,1.209,.321))
  for(let i=1;i<7;i++){
    patch(b,16,1,(s,t)=>{
      const p=profile(s,(i+t*.121)/7)
      p[1]+=.009
      return p
    },cap)
  }
  patch(b,24,1,(s,t)=>{
    const p=profile(s,0)
    p[1]-=.137*t;return p
  },metal('665657'))
  patch(b,24,3,(s,t)=>{
    const p=profile(s,.47*t)
    p[1]-=.134
    return p
  },dark)
  for(const s of [0,1]){
    patch(b,9,1,(u,t)=>{
      const p=profile(s,u)
      p[1]-=.14*t;return p
    },copper)
  }
  for(let i=-13;i<=13;i++){
    const p=profile(.5+i/27,0)
    b.box(p[0],p[1]-.195,3.411,.081,.089,.887,oak,0,[.097,0,0])
    b.box(p[0],p[1]-.239,3.861,.073,.075,.033,fresh)
  }
  b.box(0,3.545,3.166,4.137,.223,.216,dark)
  b.box(0,3.619,3.358,4.426,.076,.247,oak)
  for(let s of [-1,1]){
    bracket(b,s*1.303,3.361,3.193,s)
    b.box(s*1.292,3.356,3.042,.171,.203,.847,oak)
    b.disc(s*1.303,3.355,3.449,.052,.042,brass,9)
  }
}
function worshipHall(b:Kit){
  const [hx,hz]=middle(mainHall),D=mainHall[1]-mainHall[0]
  b.at(hx,high,hz,half,()=>{
    const width=6.077
    b.rooted(0,0,0,-1,()=>pedestal(b,width,D,.956))
    for(const side of [-1,1]){
      b.at(side*2.534,.971,0,side*half,()=>framed(b,3.826,2.591,2,true))
      b.at(side*2.923,.964,0,side*half,()=>woodFence(b,D*.918,.514))
      for(const z of [-1.88,0,1.887])b.box(side*2.573,2.284,z,.154,2.934,.169,dark)
      b.box(side*2.523,3.672,0,.271,.274,D+.371,dark)
      b.box(side*2.534,3.541,0,.216,.128,D+.52,oak)
      b.at(side*2.912,.956,0,side*half,()=>{
        b.box(0,.729,0,4.277,.082,.079,oak)
        for(let k=-1;k<=1;k++)b.box(1.936*k,.439,0,.104,.878,.119,dark)
      })
    }
    b.at(0,.971,-1.951,PI,()=>framed(b,5.111,2.679,4))
    b.box(0,3.599,0,5.461,.256,4.135,dark)
    b.rooted(0,0,0,-1,()=>b.box(0,.978,0,5.241,.088,3.937,repeat('975b43','floor',2.728,1.349)))
    shrineRoof(b,0,3.966,0,7.977,3.091,2.643,1.881,.246)
    // The narrower projecting portico leads directly to the offering screen.
    const front=1.915
    b.at(0,.961,front,0,()=>{
      for(let side of [-1,1]){
        b.at(1.811*side,0,0,0,()=>framed(b,1.523,2.681,1,true))
        for(const u of [1.099,2.556]){
          b.box(u*side,1.393,.089,.173,2.817,.176,dark)
          bracket(b,u*side,2.649,.109,side)
        }
        b.at(side*.973,.163,.127,-side*.979,()=>{
          b.box(0,1.093,.096,.511,2.185,.059,oak)
          for(const y of [.532,1.56]){
            b.box(0,y,.127,.397,.915,.046,timberRed)
            b.box(0,y,.158,.31,.827,.021,oak)
          }
          for(let j=0;j<5;j++)b.box(0,.413+j*.343,.194,.389,.034,.021,timberRed)
        })
        b.box(side*1.293,1.286,.704,.196,2.617,.202,oak)
        b.box(side*1.293,.157,.704,.217,.311,.228,metal('617272'))
        bracket(b,side*1.293,2.551,.697,side)
        b.box(side*1.293,2.758,.413,.176,.16,1.151,dark)
        b.box(side*1.855,.314,.543,2.099,.132,.114,oak)
        b.box(side*1.87,.578,.552,2.108,.074,.098,dark)
        for(let j=0;j<5;j++)b.box(side*(.906+.488*j),.322,.542,.081,.751,.068,dark)
        // Ribbed paper lantern and black cap. Script is read from the east.
        const x=side*1.086
        b.cyl(x,1.898,.537,.012,.542,brass,5)
        b.cyl(x,1.379,.548,.135,.556,lit('faefde',-1.379),10)
        for(let j=0;j<=6;j++)b.cyl(x,1.101+j*.091,.548,.14,.014,j%6?'b9aea3':ink,10)
        for(let j=0;j<4;j++)b.label(x,1.539-j*.115,.687,.114,.119,'瀬戸神社'[j],ink,'',.136,0,0,'serif',18)
      }
      b.box(0,1.274,-.239,2.098,2.557,.062,dark)
      b.face(0,1.117,-.201,1.913,2.186,paint('73979c','glass',.566,-.282))
      for(const side of [-1,1]){
        b.box(side*.834,1.174,-.153,.245,1.962,.05,paint('609196','steel',.271))
        b.box(side*.825,1.526,-.103,.013,.459,.016,copper)
      }
      b.box(0,1.131,-.199,.048,2.178,.057,'5d544e')
      b.box(0,2.028,-.049,2.139,.329,.064,repeat('b17843','cloth',1,.678))
      for(let j=-3;j<=3;j++)b.box(j*.307,2.028,-.009,.046,.351,.019,'899579')
      b.box(0,2.449,.083,5.423,.237,.247,oak)
      b.box(0,2.501,.613,3.09,.169,.201,dark)
      b.box(0,2.379,1.334,.429,.594,.132,brass)
      b.box(0,2.371,1.412,.363,.552,.034,paint('855036','wood',.183))
      for(let j=0;j<4;j++)b.label(0,2.553-j*.12,1.433,.134,.121,'瀬戸神社'[j],'ffe389','',.324,0,0,'serif',24)
      b.at(0,2.134,.771,0,()=>rope(b,2.619,.271,.056,4))
    })
    portico(b)
    for(let s of [-1,1]){
      b.box(s*2.034,.337,D/2+.211,1.978,.674,.426,stone)
      b.at(s*2.035,.674,D/2+.241,0,()=>woodFence(b,1.911,.658,paint('988b7e','wood',.277)))
    }
    b.box(0,.719,D*.5-.041,2.021,.607,.274,dark)
    b.box(0,1.011,D*.5-.017,2.026,.103,.39,oak)
    for(let k=-6;k<=6;k++)b.box(k*.144,.744,D/2+.104,.077,.523,.073,oak)
    b.disc(0,.753,D*.5+.159,.146,.038,brass,12)
    b.label(0,.754,D*.5+.186,.224,.222,'奉',ink,'',.117,0,0,'serif')
    b.ao(0,.011,D/2,7.168,1.611,.601,true)
  })
  const [cx,cz]=middle(linker)
  b.at(cx,high,cz,0,()=>{
    pedestal(b,2.281,2.934,1.043)
    b.box(0,2.171,0,2.441,2.267,2.756,oak)
    for(let s of [-1,1])b.at(0,1.072,1.382*s,s<0?PI:0,()=>framed(b,2.367,2.113,2,true))
    shrineRoof(b,0,3.436,0,3.523,1.788,1.788,.736)
  })
  const [rx,rz]=middle(sanctuary)
  b.at(rx,high,rz,half,()=>{
    pedestal(b,4.12,3.297,1.388)
    for(let j=0;j<4;j++){
      b.at(0,1.407,0,j*half,()=>{
        const w=j%2===0?3.711:2.979,d=j%2===0?2.977:3.718
        b.at(0,0,d*.5,0,()=>framed(b,w,2.437,j%2?2:3))
        b.box(0,2.575,d/2,w+.342,.151,.254,dark)
        for(const s of [-1,1])bracket(b,s*w*.482,2.384,d/2,s)
      })
    }
    b.box(0,3.948,0,4.047,.201,3.306,oak)
    shrineRoof(b,0,4.245,-.452,5.315,3.195,1.606,2.137)
    for(let j=-2;j<=2;j++)b.rod([j*.914,6.681,-.847],[j*.914,6.681,-.117],.083,metal('655851'),7)
    for(let s of [-1,1])b.at(2.615*s,.17,0,s*half,()=>woodFence(b,5.092,1.486))
    b.at(0,.17,-2.558,PI,()=>woodFence(b,5.326,1.486))
  })
  const [vx,vz]=middle(veranda)
  b.at(vx,low,vz,0,()=>{
    const depth=veranda[3]-veranda[2]
    pedestal(b,1.657,depth,.592)
    b.box(0,1.411,0,1.555,1.724,depth-.031,oak)
    for(let j=-3;j<=3;j++)b.box(j*.193,1.49,depth*.5,.077,1.688,.042,dark)
    b.box(0,2.34,0,1.991,.117,1.036,copper,0,[.175,0,0])
  })
}


function seat(b:Kit,x:number,y:number,z:number,yaw:number,w:number){
  b.at(x,y,z,yaw,()=>{
    for(const s of [-1,1]){
      b.box(s*w*.386,.216,0,.1,.406,.374,dark)
      b.box(s*w*.386,.619,-.161,.087,.423,.066,oak)
    }
    for(let k=-1;k<=1;k++)b.box(0,.429,k*.131,w,.068,.116,timberRed)
    b.box(0,.746,-.166,w,.206,.047,timberRed)
    b.ao(0,.002,0,w*1.294,.896,.473,true)
  })
}
function officeBlock(b:Kit){
  b.rooted(0,0,0,-1,()=>polygon(b,office,low,.137,granite))
  polygon(b,office,low+.125,4.687,repeat('ceb392','stucco',.455,.402,.038))
  // The shaded office is private, but its deep sill and rooms still exist
  // when the player looks past a foreground wall from within the arcade.
  for(const [level,col] of [[.143,'aa8664'],[2.611,'856d5a']] as const){
    slab(b,[-85.793,-76.747,-46.102,-43.763],low+level,.063,repeat(col,'floor',3.634,1.592))
    slab(b,[-85.793,-77.718,-47.096,-46.087],low+level,.063,repeat(col,'floor',3.26,.626))
    b.box(-81.163,low+level+1.074,-45.964,8.622,2.148,.096,repeat('926c54','wood',4.018,1.786))
    for(let j=0;j<5;j++){
      const x=-84.697+j*1.669
      b.box(x,low+level+1.069,-46.044,1.547,1.987,.092,paint('e0ceb0','cloth',.118))
      for(let k=-1;k<=1;k++)b.box(x+k*.503,low+level+1.066,-46.107,.051,2.049,.044,oak)
      b.box(x,low+level+.909,-46.101,1.533,.058,.054,oak)
    }
    b.box(-81.628,low+level+1.022,-46.602,.095,2.032,1.03,oak)
    b.box(-78.035,low+level+1.039,-46.591,.112,2.039,1.031,oak)
  }
  b.box(-79.874,low+.612,-46.683,3.406,.926,.853,oak)
  b.box(-79.874,low+1.086,-46.683,3.449,.044,.907,timberRed)
  for(let j=0;j<4;j++)b.box(-80.822+j*.64,low+1.16,-46.672,.448,.112,.519,'e2cdab')
  const cp=office[1],cq=office[2],ridge=low+4.863
  // Each face of the chamfer has its own sill. There is no shop sign
  // on the alley wall, which carries utility windows and downpipes.
  for(let j=0;j<office.length;j++){
    const [x,z]=office[j],[u,v]=office[(j+1)%office.length]
    const yaw=Math.atan2(v-z,x-u),w=Math.hypot(u-x,v-z)
    b.at((x+u)/2,low,(z+v)/2,yaw,()=>{
      const canopy=j<3
      b.box(0,.271,.011,w,.226,.043,damp)
      const d=canopy?.993:.18
      b.box(0,2.563,d/2,w+.081,.106,d+.071,repeat('776e71','shingle',w/1.722,.446,.157),0,[.157,0,0])
      b.box(0,2.469,d,w+.071,.083,.088,charcoal)
      b.box(0,2.395,d-.034,w+.036,.1,.087,oak)
      const N=Math.max(3,Math.round(w/.242))
      if(canopy)for(let k=0;k<N;k++)b.box(((k+.5)/N-.5)*w,2.321,d-.052,.059,.063,.117,'f6e6cf')
      if(j===0){
        lattice(b,-w*.278,3.668,.022,2.113,1.232,4)
        b.box(.193,1.323,.049,1.641,1.031,.045,dark)
        b.face(.193,1.391,.077,1.507,.789,paint('92897b','glass',.227,-1.129))
        b.box(2.883,1.131,.029,1.313,2.148,.128,dark)
        for(const s of [-1,1])b.box(2.883+s*.277,1.196,.099,.512,1.91,.047,oak)
        b.box(2.802,1.102,.14,.027,.328,.062,tinFinish)
        b.label(2.883,2.258,.119,.867,.191,'玄 関',fresh,ink,.164,0,0,'serif',21)
        b.box(.103,1.383,.106,.322,.421,.037,fresh)
        b.label(.1,1.41,.131,.314,.23,'ご案内','6e5340','',.139,0,0,'serif',21)
      }else if(j===1||j===2){
        lattice(b,0,3.628,.021,w*.739,1.067,2)
        lattice(b,0,1.463,.011,w*.723,.911,3)
        b.box(0,.899,.074,w-.073,.082,.146,oak)
      }else{
        for(let i=0,n=Math.max(1,Math.floor(w/2.992));i<n;i++){
          const x=((i+.5)/n-.5)*w
          lattice(b,x,3.683,.039,1.272,.764,3)
          if(i%2===0)lattice(b,x,1.728,.022,.849,.574,2)
        }
        b.cyl(-w/2+.149,2.383,.094,.042,4.726,metal('958475'),7)
      }
    })
  }
  const center=-81.219
  // The streetward eaves fan around the change of angle.
  for(const [pt,i] of [[cp,1],[cq,0]] as const){
    const [x,z]=pt
    patch(b,5,2,(s,t)=>{
      const a=(s+i)*PI/4
      return [x+1.018*t*Math.cos(a),low+2.704-.157*t,z-1.018*t*Math.sin(a)]
    },paint('776e71','shingle',.157))
  }
  const cap:Polygon=[[-86.11,-47.604],[-77.531,-47.604],[-76.182,-46.209],[-76.182,-43.489],[-86.11,-43.489]]
  polygon(b,cap,ridge-.111,.193,charcoal)
  for(let j=0;j<cap.length;j++){
    const a=cap[j],c=cap[(j+1)%cap.length],p:V3=[center,ridge+1.024,-45.478]
    patch(b,2,3,(s,t)=>[(a[0]*(1-s)+c[0]*s)*(1-t)+p[0]*t,ridge+.082+.926*t,(a[1]*(1-s)+c[1]*s)*(1-t)+p[2]*t],repeat('746969','steel',2.87,1.36,.236))
    b.rod([a[0],ridge+.078,a[1]],p,.038,metal('766e71'),5)
  }
  b.box(-81.377,ridge+.746,-45.499,3.934,.528,1.094,paint('ceae8c','stucco'))
  shrineRoof(b,-81.377,ridge+.944,-45.499,4.557,.87,.858,.308)
  for(const x of [-85.351,-82.311,-79.216,-77.681])b.box(x,low+1.246,-48,.111,2.491,.116,oak)
  // North-facing window for talismans and goshuin. Tags have alternating
  // cord colours and paper sleeves, all behind the collision line.
  b.at(payDesk[0],low,payDesk[1],PI,()=>{
    b.box(0,1.394,.051,2.613,1.359,.128,dark)
    b.face(0,1.437,.119,2.461,1.127,paint('9c9078','glass',.127,-1.142))
    b.box(-.15,.868,.261,2.47,.076,.611,timberRed)
    for(let k=-1;k<=1;k++)b.box(k*1.21,1.504,.158,.067,1.177,.121,oak)
    b.box(0,2.106,.15,1.212,.263,.153,dark)
    b.label(0,2.102,.229,1.021,.226,'御 朱 印 ・ 御 守',fresh,'',.276,0,0,'serif')
    const colors=['c44840','936482','bf9958','557878','c98270','59826d']
    for(let j=0;j<12;j++){
      const x=(j-5.5)*.178
      b.box(x,1.612,.143,.013,.167,.012,'cba971')
      b.box(x,1.468,.167,.138,.184,.043,colors[(j+3)%6])
      b.box(x,1.468,.191,.041,.142,.011,'f5dca1')
      b.box(x,1.026,.218,.149,.201,.06,colors[j%6],0,[-.188,0,0])
      b.face(x,1.031,.264,.049,.117,'f6dfaf',0,0,-.188)
    }
    b.box(0,2.243,.464,1.967,.06,.153,lit('ffe4a9',-2.319))
  })
  seat(b,restSeat[0],low,restSeat[1],PI,1.411)
  seat(b,middle(southSeat)[0],0,middle(southSeat)[1],half,1.112)
  // Seasonal prayer notices tied to the arcade pillars.
  for(const [j,x] of [-82.311,-77.681].entries()){
    b.box(x,low+1.251,-48.084,.246,1.427,.051,'eee6cf')
    const text=j?'御朱印受付':'ご祈願の方へ'
    for(let k=0;k<text.length;k++)b.label(x,low+1.769-k*.205,-48.112,.196,.188,text[k],ink,'',.111,PI,0,'serif',21)
  }
}
const tinFinish=metal('aca39e',.287)
function basin(b:Kit){
  const [x,z]=middle(waterBasin)
  for(const [px,pz] of posts){
    b.box(px,low+.116,pz,.241,.213,.236,damp)
    b.section('Temizuya: oak post '+px+'/'+pz,
      ()=>b.box(px,low+1.234,pz,.157,2.346,.154,oak),{padding:.446,releasePadding:.234})
    b.box(px,low+.325,pz,.183,.242,.185,charcoal)
  }
  b.section('Temizuya: roof and shimenawa',()=>b.at(-78.541,low,-56.112,half,()=>{
    for(let s of [-1,1]){
      b.box(s*1.312,2.309,0,.146,.152,2.369,dark)
      b.box(0,2.29,s*.993,3.066,.133,.147,oak)
    }
    b.at(0,2.199,1.051,0,()=>rope(b,2.493,.117,.017,3))
    shrineRoof(b,0,2.519,0,3.545,1.365,1.297,.776,0,true)
  }),{padding:.455,releasePadding:.191})
  b.at(x,low,z,half,()=>{
    b.box(0,.129,0,1.741,.257,.727,damp)
    b.box(0,.412,0,1.604,.482,.637,granite)
    for(let side of [-1,1]){
      b.box(.826*side,.536,0,.099,.499,.731,granite)
      b.box(0,.538,side*.332,1.671,.488,.103,granite)
    }
    b.flat(0,.682,0,1.512,.524,metal('549092',.821))
    b.label(0,.509,.389,.72,.298,'洗 心','554b42','',.079,0,0,'serif')
    for(let i=-1;i<=1;i++){
      b.cyl(i*.571,.857,0,.029,.211,dark,7)
      b.rod([i*.561,.934,-.066],[i*.561,.909,.104],.043,metal('827940'),8)
      b.cyl(i*.561,.798,.103,.009,.214,lit('b2e4df',.601),5)
      b.flat(i*.561,.687,.103,.174,.144,metal('9ecdce',.943))
    }
    b.box(0,.944,-.079,1.663,.076,.121,'b6a261')
    b.ao(0,.009,0,2.462,1.562,.627,true)
  })
}
function dedication(b:Kit,f:Rect,yaw:number,etiquette:string){
  const [x,z]=middle(f),w=yaw?(f[3]-f[2]):(f[1]-f[0]),d=yaw?(f[1]-f[0]):(f[3]-f[2])
  const k=Math.min(1.042,w/1.866,d/1.776)
  b.at(x,setoY(x,z),z,yaw,()=>{
    pedestal(b,w,d,.497*k)
    for(const side of [-1,1]){
      b.box(w*.378*side,1.111*k,d*.417,.121*k,1.161*k,.121*k,oak)
      b.box(0,1.669*k,d*.364*side,w*.871,.117*k,.101*k,dark)
    }
    b.box(0,k*1.113,-d*.091,w*.791,k*1.202,d*.61,oak)
    b.box(0,k*1.11,d*.215,w*.621,k*.923,.047,dark)
    for(let i=-4;i<=4;i++)b.box(i*w*.067,1.147*k,d*.249,.043*k,.892*k,.037,oak)
    b.at(0,k*1.524,d*.491,0,()=>rope(b,w*.719,.054*k,.014*k,3),[1,k,k])
    b.at(0,1.803*k,-d*.086,0,()=>{
      shrineRoof(b,0,0,0,w/k+.331,d/k*.692,d/k*.53,.633)
    },k)
    b.box(0,k*.628,d*.344,.541*k,.232*k,.288*k,dark)
    b.label(0,k*.619,d*.344+.151*k,.493*k,.137*k,etiquette,'edd7a9','',.143,0,0,'serif',20)
  })
}
function relics(b:Kit){
  dedication(b,northerly,0,'祖霊社')
  dedication(b,smallHall,half,'右末社')
  portable.forEach((f,i)=>dedication(b,f,half,i===2?'末社':'左末社'))
  const [x,z]=middle(timber)
  slab(b,timber,.091,.116,damp)
  b.at(x,0,z,half,()=>{
    for(const side of [-1,1])b.box(side*1.101,.233,0,.33,.472,.549,damp)
    const bark=paint('927761','bark',.187)
    b.wire([[-1.971,.847,-.051],[-1.28,.733,.041],[-.64,.727,.019],[0,.656,.071],[.94,.82,-.034],[1.991,.871,.018]],.231,bark,13,9)
    for(let j=0;j<6;j++){
      const x=.297*j-.614
      b.wire([[x-.823,.771,.137],[x-.576,.626,.212],[x-.16,.733,.254],[x+.459,.791,.191]],.049,paint(j%2?'bda68e':'635247','bark'),7,4)
    }
    b.rod([0,.697,.113],[.826,1.11,-.069],.126,bark,7,.037)
    b.at(0,.896,.214,0,()=>rope(b,3.479,.142,.016,5))
    b.box(.629,.472,.291,.047,.941,.063,oak)
    b.label(.629,.966,.334,.441,.219,'蛇混柏',ink,fresh,.11,0,0,'serif',22)
    b.ao(0,.002,0,5.022,1.376,.643,true)
  })
  b.at(middle(notice)[0],0,middle(notice)[1],half,()=>{
    for(let s of [-1,1])b.box(s*.689,.794,0,.096,1.591,.123,oak)
    b.box(0,1.166,0,1.676,.914,.113,dark)
    b.box(0,1.067,.063,1.518,.603,.041,'eedabc')
    b.label(0,1.482,.063,.739,.179,'瀬 戸 神 社',fresh,'',.113,0,0,'serif')
    for(let i=0;i<25;i++){
      const x=(i-12)*.059
      for(let j=0;j<3;j++){
        b.face(x,1.253-.147*j,.086,.013,.119,(i+j)%5?'826051':'ba7653')
      }
    }
    b.box(0,1.675,0,1.838,.074,.351,copper)
  })
}

/** Shrine, attached to the Route 16 walk rather than an interior portal.
 * No geometry from Biwa-jima or its promenade is repeated here. */
export function setoJinja(w:World){
  w.entry={x:-77.322,z:axis,dir:6}
  w.camera([-79.287,2.417,axis],14.327,24.251,64.821,
    {followX:.947,followZ:.945,xMin:-94.562,xMax:-73.361,zMin:-65.234,zMax:-44.637,fov:25.4})
  outdoor(w,{span:33.7,center:[-85.62,2.566,-54.137],focus:2.037,falloff:.918,blur:1.257})
  // Walking under the lintel is not a reason to remove the two stone
  // supports. Confirm actual face coverage, including the air between the
  // two crosspieces. Keep the granite readable in the near foreground.
  const gate=w.kit.sight.register({label:'Seto: stone crosspiece',partition:true,minOpacity:.44,delay:.14,
    boxes:[[pillarBase[0][0],axis,.491,5.986,2.915,4.231]],padding:.157})
  const posts=pillarBase.map(([x,z],side)=>w.kit.sight.register({label:'Seto: stone post '+side,
    boxes:[[x,z,.503,.608,.184,3.864]],partition:true,minOpacity:.44,delay:.14,padding:.121}))
  const b=w.kit
  const ridge=b.sight.register({label:'Seto · wooded bluff',padding:.688,boxes:[
    [-85.325,-68.57,24.404,4.591,-.25,12.774],[-88.12,-65.847,10.564,2.44,.11,6.35],
    [-96.47,-54.7,2.46,22.69,-.26,13.42],[-94.28,-62.116,3.931,5.53,.08,11.41]]})
  const hedges=[0,4].map(i=>{
    const [l,r,n,s]=islets[i]
    return b.sight.register({label:'Seto · azalea '+i,boxes:[[(l+r)/2,(n+s)/2,r-l,s-n,0,i?1.876:2.84]],padding:.661})
  })
  if(!ahead()){site(b);grove(b,ridge,hedges)}
  roadWall(b)
  // Register every independent lamp and post on both construction paths.
  detail(b,gate,posts)
  basin(b)
  if(!ahead())relics(b)
  shrineTrees(b,ridge)
  // The packet replay must allocate the same addresses in the same order.
  // Separate the hall from the sanctuary, the office and the stone stairs.
  b.section('Seto · worship hall',()=>{if(!ahead())worshipHall(b)},.612)
  b.section('Seto · shrine office',()=>{if(!ahead())officeBlock(b)},.572)
  const lamp=(pos:V3,col:string,range:number,day:number,night:number)=>{
    const light=w.light.lamp(pos,col,day,range)
    w.tune(()=>light.dim(day+night*w.look.lights))
  }
  for(const [x,z] of redLights)lamp([x,low+2.761,z],'ffc46e',4.791,.093,3.126)
  lamp([-84.111,4.327,axis],'ffc580',5.321,.288,5.243)
  lamp([-79.246,2.461,-47.799],'ffe8ae',3.945,.252,3.679)
  lamp([-78.096,2.083,-56.135],'e3efe3',3.416,.116,1.281)
  lamp([-91.113,3.278,-58.723],'ffbc67',4.267,.115,1.417)
  for(const [x,z] of stoneLights)lamp([x+.213,1.679,z],'ffcd81',3.718,.041,1.893)
  sunShaft(w,[-82.429,7.677,-53.211],[-78.477,.472,-55.842],2.121,.109)
  sunShaft(w,[-93.475,8.561,-56.377],[-89.821,1.592,-59.481],2.073,.113)

  w.hot('听一听手水舍的竹管',-78.598,-56.114,{kind:'listen',r:1.385,h:1.124,
    lines:['两滴水一前一后，第三滴迟迟没有落下来。','忍不住用鞋尖把空着的那一拍补上了。'],
    effect:()=>[83,83,77].forEach((n,i)=>w.pluck(n,.282,.065,[0,.314,1.263][i],.544,0,-.098))})
  w.hot('在拜殿前许愿',-84.472,axis,{kind:'listen',r:1.337,h:1.195,stamp:'石阶上的回声',
    lines:['五块钱的硬币滚进香资箱，响了三下。','要是下次演出完，能抬头看看台下就好了。'],
    effect:()=>[86,90,86].forEach((n,i)=>w.pluck(n,.665,.086,i*.156,.679,0,-.053))})
  w.inspect('社务所的授与窗',payDesk[0],payDesk[1]-.167,
    ['窗里排着一串小小的御守，各有两三种颜色。','互相替对方挑一个，四个人的琴包就不会认错了。'],'御守的结',1.511)
  w.inspect('崖下的小祠',-93.579,-58.748,
    ['绕到拜殿后面才听见。隔着山林，有列车慢慢驶过。','车轮的声音停了，树叶还在响。'],'山那一边的电车',1.393)
  w.inspect('蛇混柏',-75.042,-62.599,
    ['树干拧成一股绳，枯枝像一条盘起来的长蛇。','走近看，木头的纹路细得能数出一根根弦。'],undefined,1.372)
  w.inspect('瀬戸神社的社号碑',-74.415,-45.547,
    ['从石鸟居望出去，对面临水的那一座是琵琶岛神社。','去那边要走国道的过街口。'],undefined,1.112)
  const rest=w.hot('坐在檐下',...restSeat,{kind:'rest',r:1.076,
    effect:()=>{if(w.player.seated)w.stand();else w.sit(...restSeat,4,[restSeat[0],-47.989],.427)}})
  w.frames.push(()=>{
    rest.title=w.player.seated?'从檐下起身':'坐在檐下'
    const {x,z}=w.player
    // As the visitor turns south, bring the counter out from behind its
    // own eave. An explicit player camera bearing always takes precedence.
    const counter=smoothstep(z,-52.519,-47.563)*smoothstep(-x,73.889,79.427)*(1-smoothstep(-x,84.629,90.262))
    w.view.yaw=64.821+46.251*counter
    w.view.pitch=24.251-3.872*counter
    w.view.width=14.327-2.451*counter
  })
}
