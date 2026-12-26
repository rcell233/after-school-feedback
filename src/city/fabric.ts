import {ShapeGeometry,Shape,Vector2} from 'three'
import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {lit,metal,paint,repeat,type Paint} from '../engine/art'
import {PI,half,rng,sample} from '../engine/math'
import {water,reflect} from '../engine/water'
import {bounds,shape,type Footprint,type Rect} from './blueprint'
import {coastTown,boatSpit,canalLeft,shoreY,gradeTop,seaY} from './hakkei'
import {patch} from '../scenes/textiles'
import {gutter,manhole,rail} from '../scenes/road'
import {promenade,mooring,buoys,shoreline} from '../scenes/marina'
import {hakkeiBerths,harbourMarks} from './hakkeiHarbour'
import {guideway} from '../scenes/sealine'
import {evergreen,hedge} from '../scenes/green'
import {reserve} from './railReserve'
import {horizon} from './skyline'
import {traffic} from './vehicles'
import {footRoad,northWorks,roads,southWorks} from './hakkeiRoads'

const ivory='eee7ce',iron=metal('736674'),gold='e3a847'
/** This substrate follows the true shoreline. In particular a rectangular
 * box below the city must not be visible between a pier and the river. */
export function footprint(b:Kit,f:Footprint,y:number,c:string,tile:string,freq=2.2){
  const points=shape(f)
  const flat=new ShapeGeometry(new Shape(points.map(([x,z])=>new Vector2(x,-z))))
  const uv=flat.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/freq,uv.getY(i)/freq)
  b.geo(flat,[0,y,0],[1,1,1],paint(c,tile,.137),[-half,0,0])
  flat.dispose()
}
export function rectangle(b:Kit,[a,c,d,e]:Rect,y:number,p:Paint){
  b.flat((a+c)*.5,y,(d+e)*.5,c-a,e-d,p)
}
function roadSurface(b:Kit){
  const loose=rng(505)
  // Tiled aprons are below the individual gardens. Road crowns run through
  // intersections in one direction so there is no coplanar flicker.
  rectangle(b,[-58.955,canalLeft,-19.613,22.64],-.006,repeat('c3b8ab','pavement',46.921,20.431,.174))
  rectangle(b,[-100.437,-69.542,-22.674,22.64],-.006,repeat('c0b4ad','paver',14,21.4,.133))
  rectangle(b,[-92.894,-69.546,-40.005,-26.91],-.016,repeat('cbb8a9','paver',10,6,.109))
  rectangle(b,[-92.894,-69.546,-26.91,-22.674],-.068,repeat('b8b2bd','road',10,2))
  rectangle(b,[-105.52,-91.828,-34.99,-19.226],-.021,repeat('ddd6c9','paver',7,7))
  rectangle(b,[-72.926,-69.54,-52.1,22.64],-.005,repeat('c9c3b6','paver',1.711,34.6))
  rectangle(b,[-58.951,-51.736,-52.12,-26.542],-.009,repeat('c0b5a9','pavement',3,11.639))
  rectangle(b,[-56.927,-51.235,-61.168,-43.73],-.016,repeat('d2c8ba','concrete',2.89,7))
  rectangle(b,[-51.737,canalLeft,shoreY,-26.542],-.003,repeat('dcb788','pavement',42.682,5.346,.137))
  footprint(b,boatSpit,-.006,'c3b9aa','concrete',2.953)
  for(const pad of coastTown.paving){
    if(!['stone','garden','walk','gravel','market','wood'].includes(pad.kind))continue
    const tile=pad.kind==='garden'?'grass':pad.kind==='wood'?'floor':pad.kind==='gravel'?'sand':pad.kind==='market'?'paver':'pavement'
    const [l,r,n,s]=bounds(pad.area)
    rectangle(b,[l,r,n,s],pad.level,repeat(pad.color??'c7bfae',tile,(r-l)/1.859,(s-n)/1.943,.149))
    if(pad.kind!=='garden')continue
    for(let i=0;i<68;i++)b.flat(l+loose()*(r-l),pad.level+.003,n+loose()*(s-n),.017+.091*loose(),.023,sample(['a8b756','577743','797845','e4d369'],loose()),loose()*PI)
  }
  const north=[-55.27,-41.101,-18.896,14.143,31.079,35.773]
  const segments=(arr:number[],side:number,cut:number,fn:(a:number,b:number,i:number)=>void)=>{
    for(let i=0;i<arr.length-1;i++){
      const a=arr[i]+(i===0?side:cut),d=arr[i+1]-(i===arr.length-2?side:cut)
      if(d-a>.45)fn(a,d,i)
    }
  }
  // A single world-aligned asphalt surface. Each longitudinal strip
  // ends exactly at the cross street. Changing axes cannot rotate the
  // aggregate, change its colour or introduce a second layer of tarmac.
  const streets:Rect[]=[]
  const pave=([l,r,n,s]:Rect)=>{
    const t=2.53
    b.flat((l+r)/2,.003,(n+s)/2,r-l,s-n,{c:'b6b2be',tile:'road',gloss:.155,rect:[l/t,-s/t,(r-l)/t,(s-n)/t]})
  }
  const across=(l:number,r:number,z:number,d:number)=>{
    const bounds:Rect=[l,r,z-d*.5,z+d*.5]
    streets.push(bounds);pave(bounds)
  }
  const along=(x:number,n:number,s:number,w:number)=>{
    const l=x-w*.5,r=x+w*.5
    for(const [u,v,a,d] of streets){
      if(a>=s||d<=n||l>=v||r<=u)continue
      if(a>n)pave([l,r,n,a])
      if(u>l)pave([l,u,Math.max(n,a),Math.min(s,d)])
      if(v<r)pave([v,r,Math.max(n,a),Math.min(s,d)])
      n=Math.min(d,s)
    }
    if(s>n)pave([l,r,n,s])
  }
  across(-56.57,canalLeft,3.133,5.433)
  across(-58.77,canalLeft,-16.089,4.276)
  across(-56.494,canalLeft,20.209,4.182)
  across(-92.998,-69.527,3.134,4.917)
  across(-100.23,-69.523,footRoad,3.998)
  across(-100.23,-85.398,6.661,2.795)
  streets.sort((a,b)=>a[2]-b[2])
  along(-97.74,5.926,footRoad,4.715)
  for(const [a,d] of [[-95.378,-85.577],[-81.196,-73.392]]){
    gutter(b,(a+d)/2,.009,17.969,d-a)
    b.flat((a+d)/2,.014,18.462,d-a,.076,ivory)
  }
  gutter(b,-84.818,.009,21.726,30.728)
  b.flat(-84.818,.014,21.372,30.728,.079,ivory)
  for(const x of [-99.9,-95.652]){
    b.at(x,.007,12.883,half,()=>gutter(b,0,0,0,9.69))
  }
  manhole(b,-98.485,.013,15.416,.308)
  manhole(b,-87.424,.013,20.328,.357)
  for(const [z,width] of [[3.13,5.329],[-16.099,4.157],[20.211,4.084]]){
    segments(north,0,2.469,(a,d,i)=>{
      for(const s of [-1,1]){
        const u=z+s*(.5*width-.186)
        if(s<0||i%2===1)gutter(b,(a+d)/2,.008,u,d-a)
        else b.flat((a+d)*.5,.011,u,d-a,.279,repeat('b8afac','concrete',(d-a)*.74,.21))
        if(s>0||z===3.13)b.flat((a+d)/2,.014,u-.372*s,d-a-.117,.066,'e9e2cf')
      }
      if(i===2&&z===3.13)return
      if(d-a>8)manhole(b,a+(d-a)*(.29+loose()*.47),.012,z-.584,.316+loose()*.093)
    })
  }
  for(const [x,z0,z1,width] of [[-91.485,-25.643,2.584,3.029],[-83.412,-14.537,19.049,4.219],[-71.49,-22.386,20.125,3.404],[-56.989,-19.604,21.58,3.782],[-41.104,-19.61,22.64,4.434],[-18.896,-19.62,22.64,5.279],[14.145,-19.642,22.64,4.359],[31.079,-19.61,22.64,4.115]]){
    along(x,z0,z1,width)
    b.at(x,0,0,-half,()=>{
      const cuts=[z0,...[-16.089,3.135,20.23].filter(t=>t>z0+1&&t<z1-1),z1]
      segments(cuts,0,2.773,(a,d,i)=>{
        const L=d-a,m=(d+a)*.5
        gutter(b,m,.006,width*.5-.222,L)
        b.flat(m,.013,-width*.5+.187,L,.361,repeat('b3b0ac','concrete',L*.87,.412,.154))
        for(const s of [-1,1])b.flat(m,.017,s*(width/2-.631),L-.21,.067,ivory)
        if(L>9.16)manhole(b,m+.715,.008,.522,.307)
        if(L>9.81&&i%2){
          b.flat(a+.351,.014,0,.167,width*.721,ivory)
          for(let j=0;j<3;j++)b.flat(a+1.19+j*.899,.014,.197,.897,.877,b.art.label('止まれ'[j],'f6e9cd','',.072,.921,48),half)
        }
      })
    })
  }
  for(const x of [-48.836,-30.215,-1.317,30.333]){
    b.flat(x,.021,x===-48.836?-6.826:12.094,x< -40?3.996:1.95,13.384,repeat('d1bca4','paver',1.129,6.846,.127))
  }
  const waste=rng(56)
  for(let i=0;i<143;i++){
    const x=-52+waste()*87
    const z=sample([3.184,-16.127,20.125],waste())+(waste()-.5)*3.89
    if(i%7===0){
      b.flat(x,.006,z,.55+waste()*.611,.47+waste()*.548,repeat('aaa6b0','road',.372,.399))
      b.flat(x-.246,.018,z,.066,.485,'716979',waste()*.06)
    }
    b.ao(x,.009,z,.74+waste()*.821,.27+waste()*.317,.13+waste()*.13,false,waste()*2.86)
    for(let j=0;j<4;j++)b.flat(x+waste()*.633,.021,z+waste()*.377,.079,.043,sample(['eed288','ab9265','d9ba8f','776957','898e53','d1b797'],waste()),waste()*PI)
  }
  for(const road of roads){
    const {origin,from,to,vertical}=road
    const lo=vertical?-91.04:-58.943,hi=vertical?59.686:canalLeft
    const width=vertical?10.602:6.938,y=road.y-.001,span=hi-lo
    // Local +X always follows increasing road coordinates, including
    // Route 16. All marking endpoints use the same stations as traffic.
    b.at(vertical?origin:0,y,vertical?0:origin,vertical?-half:0,()=>{
      b.flat((lo+hi)/2,0,0,span,width,repeat('aea5b5','road',span/2.53,width/2.538,.155))
      const edge=width*.5-.411
      const lines=(a:number,d:number)=>{
        if(d-a<.361)return
        const m=(a+d)/2
        if(vertical)for(const s of [-1,1]){
          b.flat(m,.012,s*.216,d-a,.109,gold)
          const n=Math.floor((d-a)/5.5)
          for(let j=0;j<n;j++)b.flat(a+(j+.5)*(d-a)/n,.011,2.259*s,2.65,.081,ivory)
        }
        else b.flat(m,.012,0,d-a,.139,gold)
      }
      const margin=vertical?2.149:1.756
      for(let j=1;j<road.crossings.length;j++)
        lines(road.crossings[j-1]+margin,road.crossings[j]-margin)
      if(vertical){
        lines(from-1.67,road.crossings[0]-margin)
        lines(road.crossings.at(-1)!+margin,to+1.67)
        lines(lo,northWorks);lines(southWorks,hi)
      }
      for(const s of [-1,1]){
        const m=(lo+hi)/2
        b.flat(vertical?m:(from+to)/2,.011,s*edge,vertical?span:to-from,.084,ivory)
        gutter(b,m,.001,s*(width*.5-.144),span)
        b.box(m,.018,s*width*.5,span,.147,.121,repeat('cbbfae','concrete',span*.411,.1))
      }
      if(vertical)return
      // A continuous white return and an arrow make this read as a
      // turnaround. The yellow dividing line stops before the crossing.
      for(const s of [-1,1]){
        const end=s>0?to:from
        const rim=(a:number):[number,number,number]=>[end+s*edge*Math.cos(a),-.006,edge*Math.sin(a)]
        for(let j=0;j<32;j++)b.rod(rim(-half+PI*j/32),rim(-half+PI*(j+1)/32),.046,ivory,8)
        b.at(end+s*road.side,.014,0,s<0?PI:0,()=>{
          b.flat(0,0,-.136,.147,.935,ivory)
          for(const u of [-1,1])b.flat(.165*u,0,.349,.136,.672,ivory,-u*.602)
        })
        // Low concrete apron between the return and the waterside rail.
        const lip=s>0?hi:lo
        b.box(lip-s*.137,.008,0,.275,.152,width-.137,repeat('c9b9a2','concrete',.14,3.57))
        for(let j=-2;j<=2;j++)b.box(lip-s*.275,.045,j*.981,.028,.083,.45,lit('efa82f',.36))
      }
    })
  }
  for(const pad of coastTown.paving)if(pad.kind==='zebra'){
    const [l,r,n,s]=bounds(pad.area),w=r-l,d=s-n,N=w>d?10:7
    b.at((l+r)/2,pad.level+.013,(n+s)/2,w>d?half:0,()=>{
      for(let j=0;j<N;j++)b.flat(0,0,(j-(N-1)/2)*Math.max(w,d)/N,Math.min(w,d),Math.max(w,d)/N*.548,ivory)
      for(const side of [-1,1]){
        b.flat(side*(Math.min(w,d)/2+.693),.001,side*Math.max(w,d)*.251,.237,Math.max(w,d)*.425,ivory)
        for(let k=-2;k<=2;k++)b.flat(k*.314,.094,side*(Math.max(w,d)*.5+.75),.294,.32,gold)
      }
    })
  }
}

function hills(b:Kit){
  // Fill the railway cutting behind the southern retaining walls. Even
  // from the elevated platform or a turned camera this is dry ground.
  for(const [l,r] of [[-100.48,-69.549],[-58.945,-56.526]]){
    const w=r-l
    b.box((r+l)/2,-.684,45.64,w,1.33,46,repeat('829360','grass',w/2.89,19))
    b.box((r+l)/2,.04,22.848,w,.753,.436,repeat('a39585','sandstone',w/1.8,.53))
  }
  for(let j=0;j<7;j++){
    const x=-97.79+j*4.161
    hedge(b,x,.017,23.766,4.283,1.177,j%3===1,321+j,2.014)
    evergreen(b,x+1.154,.016,26.768+(j%3)*1.394,3.061+j%4,619+j)
  }
  const h=gradeTop,x0=-56.528
  for(const [a,d] of [[x0,-14.46],[-10.38,canalLeft]]){
    patch(b,4,3,(s,t)=>[a+(d-a)*s,.0001+h*(1-t),33.01-10.37*t],
      repeat('b5a6a4','road',(d-a)/2.712,3.91,.137))
  }
  footprint(b,[x0,canalLeft,33.01,38.55],h,'bfa890','sandstone',2.214)
  // Cap the foundations in section. These returns are visible both from
  // the canal and from a low angle approaching on the national road.
  for(const [x,s] of [[x0,-1],[canalLeft,1]]){
    b.at(x-.077*s,0,0,0,()=>{
      b.box(0,h*.5-.569,35.773,.277,h+1.117,5.57,repeat('918372','sandstone',.183,4))
      b.at(0,h*.5,27.825,[-Math.atan2(h,10.37),0,0],()=>{
        b.box(0,-1.733,0,.277,3.44,Math.hypot(h,10.37)+.011,repeat('948779','sandstone',.18,7))
      })
    })
  }
  const span=canalLeft-x0
  b.box((canalLeft+x0)/2,h-1.793,51.538,span,3.546,26.239,repeat('8f9c67','grass',35.418,10.876))
  const trees=rng(6973)
  for(let j=0;j<24;j++){
    const x=x0+(j+.5)*span/24
    hedge(b,x,h,39.96,4.058,.763+trees()*.56,j%5===3,1178+j,2.493)
    evergreen(b,x+.53,h,43.51+trees()*4.917,4.227+trees()*3.811,917+j)
  }
  for(const z of [33.194,38.124]){
    b.flat((canalLeft+x0)/2,h+.003,z,span,.264,repeat('bcad96','paver',58,.163))
    b.flat((canalLeft+x0)/2,h+.006,z-.092,span,.039,'ddd2b8')
  }
  // A narrow paved lane opens directly behind the bathhouse. Rougher
  // rings mark the steeper public ramps sheltered by the garden walls.
  for(const [x,d] of [[-41.105,5.224],[-31.075,1.866],[-18.896,5.466],[.316,4.932],[14.143,5.34],[31.05,4.12]]){
    const a=-Math.atan2(h,10.37),length=Math.hypot(h,10.37)
    b.at(x,.003,22.64,[a,0,0],()=>{
      if(d<2){
        b.flat(0,0,length/2,d,length,repeat('c9b79c','paver',1.031,length/1.982,.106))
        for(let i=0;i<23;i++)b.flat(0,.003,(i+.5)*length/23,d-.121,.035,'ad9886')
        return
      }
      b.flat(0,0,length/2,d,length,repeat('c9bebe','concrete',d/1.729,length/1.982,.091))
      for(let i=0;i<17;i++){
        for(const s of [-1,1])for(const u of [-.279,.279]){
          const t=i*.612+.266
          b.ring((d*.233+u)*s,.002,t,.16,.011,'95898a',[half,0,0],12)
        }
      }
      for(const s of [-1,1])b.flat(s*(d/2-.113),.011,length/2,.171,length,repeat('836e66','mesh',.681,16,.18))
      if(x===14.143||x===-41.105){
        for(const [j,c] of [...'歩行者'].entries())b.flat(0,.011,2.388-.792*j,.697,.739,b.art.label(c,'fff2c6','',.067,.903,48))
      }
    })
  }
  const mid=-12.42,width=4.077
  b.flat(mid,.005,23.776,width,2.28,repeat('d0b7a2','pavement',2,1.002))
  for(let i=0;i<13;i++){
    const z=24.392+(i+1)*.512,y=(i+1)*.168
    b.box(mid,y-.429,z+.256,width,.86,.513,repeat('cdbba9','concrete',2.766,.617,.116))
    b.flat(mid,y+.003,z+.256,width,.504,repeat('d8c1aa','paver',1.603,.211))
    b.box(mid,y-.015,z+.006,width,.027,.028,ivory)
  }
  b.flat(mid,h+.006,32.285,width,1.53,repeat('d0b7a2','pavement',2,.773))
  for(const side of [-1,1]){
    const x=mid+side*1.723
    for(const t of [0,.5,1])b.cyl(x,.459+t*h,24.97+t*6.511,.041,1.043,iron,10)
    b.wire([[x,.96,23.92],[x,.974,24.831],[x,1.119,25.236],[x,h+.919,31.276],[x,h+.974,31.63],[x,h+.974,32.416]],.043,metal('cec0a1'),17,8)
  }
}
function channel(w:World,b:Kit){
  const start=35.9,len=12.41,z0=3.197,t=.327
  const arch=(s:number)=>t*Math.sin(PI*s)
  patch(b,32,2,(s,f)=>[start+len*s,arch(s)+.008,z0+(1-f*2)*1.901],repeat('c2af93','wood',6.341,2.338,.071))
  for(let i=0;i<33;i++){
    const s=i/32,x=start+s*len,h=arch(s)
    b.at(x,h,z0,[0,0,Math.cos(PI*s)*.0827],()=>{
      b.box(0,-.14,0,len/32,.281,3.737,paint(i%4===1?'a7866b':'ad8c72','wood'))
      b.flat(0,.009,0,.021,3.739,'7d5f56')
      for(let side of [-1,1]){
        b.box(0,-.283,1.824*side,.397,.459,.121,'457265')
        b.disc(0,-.231,1.895*side,.028,.051,iron,8)
      }
    })
  }
  for(let x of [38.914,45.673]){
    for(let s of [-1,1])b.cyl(x,-.411,z0+s*1.33,.146,1.26,metal('575256'))
    b.box(x,-.116,z0,.43,.117,3.724,'595663')
  }
  for(let side of [-1,1]){
    for(let x of [37.669,46.563]){
      const z=side*1.824+z0
      const stone=paint('938880','sandstone')
      b.box(x,.22,z,.459,.437,.469,stone,.018)
      b.section('Sluice bridge lamp '+x+'/'+side,()=>{
        b.box(x,.884,z,.429,.936,.459,stone,.018)
        b.box(x,1.359,z,.477,.051,.49,iron)
        b.oval(x,1.521,z,.238,.296,.238,lit('ffe6bd',-1.676))
        b.label(x,.962,z+.241,.367,.164,'水門橋','fae7b7','594d49',.083)
      },.447)
    }
  }
  // Lock gates at the head of the inlet, seen from the wooden bridge.
  const gates=w.moving(g=>{
    for(const x of [37.442,42.133,46.795]){
      g.box(x,1.886,17.955,.662,5.453,1.04,repeat('bab3ac','concrete',.63,4.171),.057)
      g.box(x,4.728,17.955,.84,.26,1.157,metal('756672'),.029)
      g.disc(x,4.773,17.371,.151,.113,lit('ed6c51',-.867))
    }
    for(const x of [39.838,44.477]){
      g.box(x,1.067,18.057,4.296,2.356,.339,repeat('699390','steel',4.453,4.227))
      for(let j=0;j<5;j++)g.box(x,.121+j*.475,17.85,4.296,.089,.127,'4c7377')
      for(let s of [-1,1])g.cyl(x+s*1.6,3.272,18.057,.059,2.49,iron)
    }
    g.box(42.135,4.316,17.967,10.126,.51,1.333,metal('578581'))
    rail(g,42.125,4.579,17.342,10.038,'b7bec0',4,.927)
    g.label(42.111,4.278,17.281,3.773,.397,'平 潟　防 潮 水 門','f9efd5','315578',.241,PI)
  })
  reflect(gates)
}
function foreshore(w:World,b:Kit){
  b.rooted(0,0,0,-1,()=>promenade(b,-43.52,canalLeft,.592,shoreY))
  for(let x of [-4.882,1.481,19,26,34]){
    b.at(x,.009,-27.624,0,()=>{
      b.box(0,.149,0,2.262,.311,1.171,repeat('b48773','brick',1.573,.472))
      b.box(0,.296,0,2.313,.091,1.223,'ba997b')
      hedge(b,0,.356,0,2.181,.559,true,x*115,.97)
    })
  }
  // A boat belongs to the water even when the active scene changes from
  // the shrine to the road. Its mesh, mirror and wake use the same pose.
  for(const [name,[x,z,a,id,s]] of Object.entries(hakkeiBerths)){
    const node=mooring(w,x,seaY,z,a,id,s),r=s*4.68
    node.name='Hakkei boat '+name
    w.scenery.push({node,area:[x-r,x+r,z-r,z+r]})
  }
  buoys(w,seaY,harbourMarks)
  shoreline(w,seaY,-96.257)
  guideway(w)
}
export function streetFabric(w:World){
  if(w.city?.plan!==coastTown)return
  const b=w.kit
  b.rooted(0,0,0,-1,()=>{
    for(const f of coastTown.land)footprint(b,f,-.128,'b4a796','concrete',3.22)
    roadSurface(b)
  })
  w.landscape(k=>k.rooted(0,0,0,-1,()=>hills(k)))
  w.landscape(k=>channel(w,k))
  w.landscape(k=>foreshore(w,k))
  traffic(w);reserve(w);horizon(w)
  const surface=water(w,seaY,47.27,'inlet',[444,244])
  w.surf=surface.material.uniforms.festival.value
}
