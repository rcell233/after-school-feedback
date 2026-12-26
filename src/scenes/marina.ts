import {Vector3} from 'three'
import {fairlead,buoyEye} from '../city/hakkeiHarbour'
import type {Kit} from '../engine/geometry'
import type {World} from '../world/world'
import {lit,metal,paint,repeat} from '../engine/art'
import {half,rng,type V3} from '../engine/math'
import {patch} from './textiles'
import {reflect,draught} from '../engine/water'
import {apartments} from './city'
import {tree,evergreen} from './green'
import {star} from '../engine/effects'
import {rail} from './road'
const trim=metal('87949a'),chrome=metal('deddd1',.771),steel=metal('6c6970'),rope='695458',pvc='f6efdc'
const glass=metal('3b5670',.783),window=metal('74a3b5',.697)

/** x along the beam, bow on +z. A rising sheer and two folded chines give
 * each fishing launch its silhouette, including the underside in the mirror. */
function hull(b:Kit,stripe:string){
  const rim=(t:number)=>.944*(1-.159*(1-t)**4-.973*t**4)
  const height=(t:number)=>.564+.319*t**3+.062*(1-t)**5
  const edge=(s:number,t:number,side:number):V3=>[side*rim(t)*(.62+.38*s**.497),-.187+s*(height(t)+.187),(t-.5)*4.711+.272*(s-.5)*t]
  patch(b,6,22,(s,t)=>[(s-.5)*1.97*rim(t),height(t)-.053,(t-.5)*4.711+.131*t],paint('dad4c2','steel',.138))
  patch(b,9,7,(u,v)=>[(u*2-1)*rim(0)*(.62+.38*v**.497),-.187+v*(height(0)+.187),-2.346],pvc)
  for(let side of [-1,1]){
    patch(b,6,22,(s,t)=>edge(s,t,side),metal('eee7db',.259))
    patch(b,1,22,(s,t)=>{
      const u=edge(.738+s*.123,t,side);u[0]+=.007*side;return u
    },stripe)
    patch(b,1,22,(s,t)=>{
      const u=edge(.304+s*.058,t,side);u[0]+=.007*side;return u
    },'733e36')
    const point=(s:number,t:number,dy:number):V3=>{const p=edge(s,t,side);p[1]+=dy;return p}
    b.wire(Array.from({length:11},(_,i)=>point(1,i*.1,0)),.037,chrome,24,6)
    b.wire(Array.from({length:7},(_,i)=>point(1,.478+.087*i,.295)),.017,chrome,13,5)
    for(let i=0;i<5;i++){
      const t=.486+i*.125
      b.rod(point(.982,t,0),point(1,t,.295),.017,chrome,6)
    }
    for(let t of [.183,.397,.61]){
      const a=point(1,t,0)
      b.cyl(a[0]+side*.086,a[1]-.224,a[2],.094,.439,'f7f3e7',9,.073,[0,0,side*.223])
      b.cyl(a[0]+side*.121,a[1]-.386,a[2],.097,.064,stripe,9,.09,[0,0,side*.223])
    }
    b.box(side*.611,.648,-1.442,.168,.179,.673,'fdf3d9',.042)
  }
  b.cyl(0,.882,2.053,.051,.166,steel,9)
  b.box(0,.956,2.057,.274,.041,.058,chrome)
  // Lead the line over the stem instead of through the deck.
  b.box(0,.904,2.419,.123,.082,.151,steel,.015)
  b.ring(...fairlead,.048,.014,chrome,[0,0,0],10)
  b.rod([0,.951,2.079],[...fairlead],.022,rope,6)
}
function launch(b:Kit,c:string,style:number){
  hull(b,c)
  if(style!==1){
    b.box(-.157,.542,-2.481,.507,.726,.414,metal('534a56'),.103)
    b.box(-.155,.669,-2.485,.513,.052,.421,'e2764e')
    b.box(-.156,.069,-2.421,.202,.367,.243,'302c36')
    b.box(.416,.561,-2.562,.518,.079,.461,pvc)
    b.box(.431,.587,-2.564,.167,.043,.476,'797274')
  }
  b.box(0,.792,-.043,1.316,.466,1.622,pvc,.081)
  b.box(0,1.237,-.203,1.256,.658,1.143,pvc,.045)
  for(let s of [-1,1]){
    b.box(s*.661,1.256,-.196,.094,.547,.964,glass,.044)
    b.box(s*.696,1.321,-.158,.037,.214,.783,window,.017)
    b.box(s*.722,1.261,-.04,.023,.613,.051,chrome)
    b.box(s*.317,1.247,.399,.538,.506,.08,glass,.032,[-.16,0,0])
    b.box(s*.306,1.332,.435,.499,.191,.059,window,.025,[-.16,0,0])
    b.box(s*.364,.826,.739,.299,.119,.096,'385069',.036)
  }
  b.box(0,1.637,-.316,1.573,.132,1.658,c,.053)
  b.box(0,1.562,-.302,1.584,.052,1.679,pvc)
  b.box(0,.787,1.123,.631,.118,.436,pvc,.051)
  b.box(0,.865,1.121,.526,.042,.346,glass)
  b.ring(.681,1.288,-.561,.212,.058,'f26938',[0,half,0],14)
  if(style===1){
    b.cyl(0,3.567,.792,.047,5.564,chrome,10,.031)
    b.rod([0,5.974,.779],[-.836,.671,-1.776],.01,steel,4)
    b.rod([0,5.974,.779],[.849,.697,-1.875],.011,steel,4)
    b.rod([0,6.113,.759],[0,.931,2.174],.013,steel,4)
    b.rod([0,2.011,.727],[0,1.941,-2.094],.098,paint(c,'cloth'),9,.074)
    b.rod([-.627,3.52,.779],[.627,3.52,.779],.027,chrome)
    b.rod([-.629,3.52,.779],[.005,5.724,.794],.014,steel,4)
    b.rod([.625,3.52,.779],[.006,5.724,.793],.014,steel,4)
  }else{
    b.cyl(0,2.087,-.451,.036,.866,chrome,10,.022)
    b.cyl(0,1.836,-.451,.186,.213,pvc,10,.149)
    for(let s of [-1,1]){
      b.rod([s*.517,1.68,-.611],[s*.621,2.586,-.657],.015,steel)
      b.rod([s*.658,.647,-1.846],[s*.673,1.557,-1.395],.015,trim)
    }
    if(style===2)b.box(0,1.531,-1.263,1.563,.094,1.416,paint('47557b','cloth'))
  }
  b.cyl(0,1.731,.089,.082,.077,steel,8)
  b.cyl(0,1.82,.089,.064,.137,lit('ffce8e',-3.45),8)
}
export function mooring(w:World,x:number,y:number,z:number,yaw:number,id:number,s=1){
  const c=['3e577e','a8704b','704e51','417283','52637d','a34637'][id%6]
  draught(w,x,z,yaw,s)
  const berth=w.piece()
  berth.position.set(x,y,z);berth.rotation.y=yaw;berth.scale.setScalar(s)
  const g=w.moving(b=>b.foreground(x,y+s*2.65,z,5.832*s,()=>launch(b,c,id%3)),berth)
  g.rotation.order='YXZ'
  const buoy=w.moving(b=>{
    b.oval(0,0,0,.397,.32,.397,id%3===0?'e5b557':'cf5c38',10)
    b.cyl(0,.068,0,.182,.049,pvc,10,.194)
    b.cyl(0,.146,0,.068,.067,steel,8)
    b.ring(0,buoyEye[1],0,.055,.016,chrome,[0,half,0],10)
    b.cyl(0,-.483,0,.023,.699,steel,6)
  },berth)
  // One curved painter in the vertical plane between the two eyes.
  // Keep both endpoints exact through independent pitch, roll and heave.
  const rise=fairlead[1]-buoyEye[1],run=buoyEye[2]-fairlead[2]
  const line=w.moving(b=>b.wire([[0,rise,-run],[.008,.403,-run*.695],
    [.021,.095,-run*.321],[0,0,0]],.022,rope,13,5),berth)
  const bow=new Vector3(),j=w.rng()*8.425
  const rock=(t:number)=>{
    g.rotation.z=.038*Math.sin(t*1.877+j)
    g.rotation.x=.027*Math.sin(t*2.089+j)
    g.position.y=.046*Math.cos(t*1.36+j)/Math.max(.656,s)
    buoy.position.set(buoyEye[0],.046*Math.cos(t*1.893+j),buoyEye[2])
    bow.set(...fairlead).applyQuaternion(g.quaternion).add(g.position)
    line.position.copy(buoy.position);line.position.y+=buoyEye[1]
    bow.sub(line.position)
    line.rotation.y=Math.atan2(-bow.x,-bow.z)
    line.scale.set(1,bow.y/rise,Math.hypot(bow.x,bow.z)/run)
  }
  reflect(berth);rock(0)
  w.frames.push((_,t)=>rock(t))
  return berth
}
export function buoys(w:World,y:number,marks:readonly (readonly [number,number])[]){
  const rand=rng(842)
  const g=w.moving(b=>{
    for(const [j,[x,d]] of marks.entries()){
      const r=.113+rand()*.084
      b.oval(x,0,d,r*2,r*1.836,r*2,j%3?'eee3c4':'d66638',8)
      b.cyl(x,.127,d,.043,.198,'a14534',7)
    }
  })
  reflect(g)
  w.frames.push((_,t)=>{g.position.y=y+.051*Math.cos(t*2.494)})
}

export function shoreline(w:World,y:number,z=-22.944,port=true){
  const rand=rng(886)
  const embankment=w.moving(b=>b.noCast(()=>{
    b.box(0,y+.453,z-6.176,91,1.077,12.366,repeat('afab9d','concrete',41,.71))
    b.box(0,y+1.044,z-6.128,90.947,.164,12.316,'e9ded2')
    for(let i=-27;i<28;i++){
      b.box(i*1.61,y+.505,z+.034,.026,1.041,.041,'857560')
    }
    rail(b,0,y+1.171,z-.193,90,'afaaa6',64,.633)
    b.at(0,y+1.127,z,0,()=>{
      for(let i=-4;i<=4;i++){
        const x=i*10.024
        apartments(b,x,-4.152-rand()*2.211,8.424,2+Math.floor(rand()*4),19+i,0,i%2===0?'dfdacd':'d0cac7',true)
        if(i!==0)tree(b,x-2.985,0,-2.036,4.536+rand()*2.516,22+i,i%3?0:1)
        if(i%2===0)evergreen(b,x+2.693,0,-1.768,4.785,31+i)
        b.cyl(x,1.999,-.705,.056,3.989,trim)
        b.oval(x,3.992,-.701,.436,.372,.429,lit('ffd99c',-3.554))
        b.box(x,4.186,-.697,.506,.061,.471,steel)
        if(port){
          b.box(x+1.781,.364,-2.541,1.867,.714,.885,'88a6a4')
          b.box(x+1.819,.706,-2.542,1.924,.053,.954,'b7bec1')
        }
      }
    })
  }))
  reflect(embankment)
  for(let x of [-20.048,-10.024,0,10.024,20.048]){
    const f=star(w,[x,y+5.125,z-.505],'ffca77',4.449,.23)
    w.tune(()=>f(w.look.lights*.847))
  }
}

/** One uninterrupted length of the stepped promenade, including the
 * landing under the buskers. Origin is the top step at the water's edge. */
export function promenade(b:Kit,left:number,right:number,y:number,shore:number){
  const width=right-left
  b.at((left+right)*.5,y,shore,0,()=>{
    b.box(0,-.93,1.881,width,1.851,3.833,repeat('cdbda8','concrete',width/2.27,2.314))
    b.flat(0,.001,1.88,width,3.822,repeat('c09b83','paver',width/2.501,1.689,.137))
    b.box(0,.007,-.021,width,.044,.191,repeat('dfc8b0','concrete',width/1.433,.184,.244))
    for(let i=0;i<4;i++){
      const h=-i*.148,z=3.779+.161+i*.322
      b.box(0,h-.419,z,width,.832,.324,repeat('dfaf91','concrete',width/2.269,.151))
      const count=Math.round(width/1.459),step=width/count
      for(let j=0;j<count+(i%2);j++){
        const u=Math.max(0,j-.5*(i%2)),v=Math.min(count,j+1-.5*(i%2))
        b.box((u+v-count)*step/2,h-.058,z,(v-u)*step-.008,.117,.322,paint('dca886','concrete',.131),.008)
      }
      b.box(0,h-.011,z+.162,width,.018,.012,'ffe2ba')
    }
    quayFence(b,0,.035,0,width)
  })
}
export function quayFence(b:Kit,x:number,y:number,z:number,width:number,height=1.31,yaw=0){
  const n=Math.max(1,Math.round(width/2.547)),d=width/n
  const c=metal('765858',.433),bar=metal('5a4750',.421)
  b.at(x,y,z,yaw,()=>{
    for(let i=0;i<=n;i++){
      const u=(i/n-.5)*width
      b.cyl(u,height*.464,0,.032,height*.923,bar,9,.029)
      b.cyl(u,.052,0,.07,.117,c,9,.054)
      b.cyl(u,1.172*height/1.31,0,.048,.061,c,8)
      b.ao(u,.004,0,.38,.263,.521)
      if(i===n)continue
      b.wire([[u-.212,height-.208,0],[u+.083,height-.151,0],[u+d*.51,height-.031,0],[u+d-.079,height-.151,0],[u+d+.211,height-.212,0]],.032,c,21,7)
      b.cyl(u+d*.5,height*.389,0,.019,height*.766,bar,8)
      for(let s of [-1,1])b.rod([u+d*.5,height*.744,0],[u+d*.5+s*.267,height-.049,0],.017,bar,6)
    }
    for(let i=0;i<4;i++)b.rod([-width*.5,height*(.178+.139*i),0],[width*.5,height*(.178+.139*i),0],.022,c,7)
  })
}
