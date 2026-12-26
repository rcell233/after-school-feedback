import { BufferGeometry,Float32BufferAttribute } from 'three'
import type { Kit } from '../engine/geometry'
import { type Paint,paint,metal,front,type Dye } from '../engine/art'
import { TAU,half,PI,rng,type V3 } from '../engine/math'

/** Cloth, curved awnings and moulded surfaces. Parametric patch has its front
 * normal along the cross product of the two parameter directions. */
export function patch(b:Kit,cols:number,rows:number,fn:(s:number,t:number)=>V3,p:Paint){
  const mesh=new BufferGeometry()
  const pos:number[]=[],uv:number[]=[],index:number[]=[]
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const s=i/cols,t=j/rows
    pos.push(...fn(s,t))
    uv.push(s,t)
    const n=j*(cols+1)+i
    if(i&&j)index.push(n-cols-2,n-cols-1,n,n,n-1,n-cols-2)
  }
  mesh.setAttribute('position',new Float32BufferAttribute(pos,3))
  mesh.setAttribute('uv',new Float32BufferAttribute(uv,2))
  mesh.setIndex(index)
  mesh.computeVertexNormals()
  b.geo(mesh,[0,0,0],[1,1,1],p)
  mesh.dispose()
}

export function curtain(b:Kit,x:number,y:number,z:number,width:number,h:number,folds:number,p:Paint,drop=.065,draw=0){
  b.at(x,y,z,0,()=>{
    patch(b,folds*8,12,(s,t)=>{
      const phase=s*TAU*folds+.42*Math.sin(s*31)*(1-t)
      const bias=Math.sin(t*PI)**1.4
      return [(s-.5)*width+draw*(.35+bias)*(.5+s*.55)+.023*(1-t)*Math.sin(s*41),
        t*h+(1-t)*(.026*Math.cos(phase)+.024*Math.sin(24*s)),
        drop*((1.32-.45*t)*Math.sin(phase)+.15*Math.sin(2*phase)+.412*Math.cos(s*10))+.115*(1-t)]
    },p)
  })
}
export function windowDrapes(b:Kit,width:number,h:number,open=false){
  const folds=Math.ceil(width*1.9)
  const base=metal('c9bed0')
  b.rod([-width/2-.123,h+.051,.091],[width/2+.123,h+.051,.091],.026,base)
  for(let s of [-1,1]){
    b.oval(s*(width/2+.119),h+.051,.091,.082,.083,.085,'ede3e0')
    const n=width/(4*folds)
    for(let i=0;i<folds*2;i++)b.ring(s*(i+.5)*n,h+.043,.091,.046,.008,base,[0,half,0],8)
    b.rod([s*width*.421,h+.051,.128],[s*width*.421,h+.051,-.041],.021,base)
    const c:Dye=open?{...paint('faeffa','cloth',.12,.25),wind:.012,noShadow:true}:{
      ...b.art.make('triangles',folds*36,214,d=>{
        const r=rng(76)
        d.fillStyle='#ffe38c';d.fillRect(0,0,folds*36,214)
        for(let i=0;i<folds*36;i++){
          d.fillStyle='rgba(119,46,47,'+(.061-.06*Math.sin(i*.174))+')'
          d.fillRect(i,0,1,214)
        }
        for(let j=0;j<10;j++)for(let i=0;i<folds*2+2;i++){
          d.fillStyle=j%2?'#f49a71':'#eba45b'
          let x=i*18+(j%2?0:9),y=j*22+4
          for(let a=0;a<9;a++)d.fillRect(x-(a*.45|0),y+a,.8*a|0,1)
        }
        d.fillStyle='rgba(156,74,57,.14)'
        for(let i=0;i<540;i++)d.fillRect(r()*folds*36|0,r()*214|0,1,2)
        d.fillRect(0,3,folds*36,2);d.fillRect(0,209,folds*36,1)
      },.3),wind:.01
    }
    const w=open?width*.196:width*.496
    curtain(b,s*(width-w)*.5,0,.083,w,h,open?Math.round(folds*.64):folds,c,open?.08:.055,open?s*.176:0)
  }
}
/** Inflated cloth with a compressed hem, stitched corners and slight centre tuft. */
export function cushion(b:Kit,x:number,y:number,z:number,w:number,h:number,d:number,c:string,yaw=0){
  const fabric=paint(c,'cloth',.04)
  b.at(x,y,z,yaw,()=>{
    const volume=(u:number,t:number,sign:number):V3=>{
      const a=u*2-1,v=t*2-1,mid=Math.exp(-(a*a+v*v)*55)
      const slope=Math.pow(Math.max(0,(1-a*a)*(1-v*v)),.34)
      return [.5*w*a*(.982+.04*v*v-.071*v**12),h*(.43+sign*(.424*slope+.075-.075*mid)+.028*Math.cos(a*8)*Math.sin(v*8)),-.5*d*v*(.984+.04*a*a-.071*a**12)]
    }
    for(let sign of [1,-1])patch(b,14,14,(s,t)=>volume(s,sign>0?t:1-t,sign),fabric)
    const corners=[[0,0],[1,0],[1,1],[0,1],[0,0]]
    for(let i=1;i<=4;i++){
      const [x1,y1]=corners[i-1],[x2,y2]=corners[i]
      patch(b,14,1,(s,t)=>volume(x1+(x2-x1)*s,y1+(y2-y1)*s,2*t-1),fabric)
      const pts=Array.from({length:9},(_,j)=>volume(x1+(x2-x1)*j/8,y1+(y2-y1)*j/8,0))
      b.wire(pts,.006,c,10,4)
    }
    b.ao(0,.002,0,w*1.62,d*1.72,.63,true)
  })
}

export function bunting(b:Kit,p1:V3,p2:V3,sag:number,n:number){
  const at=(s:number)=>[p1[0]+s*(p2[0]-p1[0]),p1[1]+s*(p2[1]-p1[1])-4*s*(1-s)*sag,p1[2]+s*(p2[2]-p1[2])] as V3
  const delta=Math.hypot(p1[0]-p2[0],p1[2]-p2[2])/n
  const yaw=Math.atan2(p1[2]-p2[2],p2[0]-p1[0])
  const tones=['ff6093','70d9e1','ffb145','c983db','fff09c','f2926d']
  b.wire([p1,at(.25),at(.5),at(.75),p2],.007,'ac836c',22,4)
  for(let i=0;i<n;i++){
    const s=(i+.5)/n,[x,y,z]=at(s),tilt=Math.atan((4*sag*(2*s-1)+p2[1]-p1[1])/(delta*n))
    const c=tones[(i+n)%6]
    const p=front(b.art.make('pennant'+c,34,40,d=>{
      d.fillStyle='#'+c;d.beginPath();d.moveTo(0,0);d.lineTo(34,0);d.lineTo(17,40);d.fill()
      d.clip();d.fillStyle='#fff8db'
      for(let j=0;j<12;j++)for(let k=0;k<8;k++)d.fillRect(j*6+(k%2)*3,k*6,2,2)
    },.12))
    b.at(x,y,z,[0,yaw,tilt],()=>b.face(0,-delta*.52,0,delta*.868,delta*1.065,{...p,wind:.012}))
  }
}

/** Folding event tent. Four cut panels meet at a short ridge, with creased hems. */
export function eventTent(b:Kit,x:number,y:number,z:number,w:number,d:number,c='f5f3f6',accent='b6bbcd',h=2.26){
  b.at(x,y,z,0,()=>{
    const skin=paint(c,'cloth',.035,.106),pole=metal('a9a2aa',.518),joint='534a53'
    for(let i=0;i<4;i++){
      const u=i%2===0?w:d,v=i%2===0?d:w,ridge=i%2?.169:.438
      b.at(0,0,0,i*half,()=>{
        patch(b,12,4,(s,t)=>[(s-.5)*(u*(1-t)+ridge*t),h+.728*t-.048*Math.sin(s*PI)*Math.sin(t*PI),(1-t)*v*.5+t*(i%2?.219:.0845)],skin)
        patch(b,18,2,(s,t)=>[(s-.5)*u,h-.222*(1-t)+.018*Math.sin(9*s*PI),v*.5+.016*Math.cos(8*PI*s)],skin)
        b.box(0,h-.186,v*.5+.008,u,.034,.023,accent)
        b.box(0,h-.124,v*.5-.069,u-.103,.053,.059,pole)
        b.cyl(u*.5-.064,h*.493,v*.5-.067,.031,h*.98,pole)
        for(let v1 of [.076,.89,h-.169])b.cyl(u*.5-.064,v1,v*.5-.067,.043,.092,joint,9)
        b.cyl(u*.5-.064,.041,v*.5-.067,.081,.077,pole,9)
        b.rod([u*.5-.067,h-.426,v*.5-.067],[u*.5-.396,h-.126,v*.5-.067],.019,pole)
      })
    }
    b.box(0,h+.713,0,.463,.042,.199,c,.02)
  })
}
