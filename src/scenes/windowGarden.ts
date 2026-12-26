import type {Kit} from '../engine/geometry'
import type {Dye} from '../engine/art'
import {rng,sample} from '../engine/math'

// A single strip in facade coordinates. Every bay looks into the same yard.
// Only the reveal is geometry. The panorama never extends into the outside
// street or a neighbouring classroom, even when the camera looks edge on.
const W=704,H=272,P=25
function garden(d:CanvasRenderingContext2D,court:boolean){
  const r=rng(court?76122:34927)
  const n=(x:number)=>Math.floor(r()*x)
  const bar=(x:number,y:number,a:number,b:number,c:string)=>{
    d.fillStyle='#'+c;d.fillRect(Math.round(x),Math.round(y),a,b)
  }
  const sky=d.createLinearGradient(0,16,0,151)
  sky.addColorStop(0,'#67b3eb');sky.addColorStop(.66,'#b5e2fa');sky.addColorStop(1,'#f9f4dc')
  d.fillStyle=sky;d.fillRect(0,0,W,H)
  for(let j=0;j<11;j++){
    const x=n(W),y=35+n(88)
    for(let i=0;i<39;i++){
      const a=n(86),h=2+n(16*Math.sin(Math.PI*a/86))
      bar(x+a,y-h,8+n(22),h,'ebf6fe')
      if(i%3===0)bar(x+a,y-h-1,9,2,'fffcf3')
    }
    bar(x-11,y,116,1,'deebfc')
    bar(x+27,y+2,49,1,'ecf6fe')
  }
  for(let x=0;x<W;x+=2){
    const y=134+7*Math.sin(x*.038)+4*Math.cos(x*.072)+n(3)
    bar(x,y,2,36,'accad4')
    bar(x,143+6*Math.sin(x*.023)+n(3),2,46,'9cb6c5')
  }
  // Apartment balconies, water tanks, TV aerials and tiled roofs.
  for(let x=-12;x<W;){
    const w=26+n(48),h=16+n(52),y=184-h,s=n(6)+5
    const white=sample(['f4ebd7','ece6e0','f3e4cf','f3eadf'],r())
    bar(x,y,w,h+15,white)
    bar(x+w-s,y,s,h+12,'a2b2cb')
    bar(x-1,y-2,w+2,3,'b8c6d4')
    if(r()<.55){
      bar(x+6,y-7,12,6,'cbd0d8');bar(x+12,y-7,5,6,'9eaac2')
      bar(x+6,y-8,11,1,'eff0ed')
    }else{
      bar(x+14,y-12,1,12,'849db0')
      bar(x+9,y-10,12,1,'849db0')
      for(let j=0;j<4;j++)bar(x+10+j*3,y-11,1,3,'9daabf')
    }
    for(let j=5;j<h;j+=10){
      for(let i=3;i<w-s-5;i+=9){
        bar(x+i,y+j,6,6,'8da8bb')
        bar(x+i,y+j+1,2,5,'b4cfe0')
        if(r()>.74)bar(x+i+2,y+j,3,5,'fdf0cc')
      }
      bar(x,y+j+4,w-s,2,'f1e8d9');bar(x,y+j+6,w-s,1,'ced4df')
    }
    x+=w+n(15)-6
  }
  bar(0,180,W,92,court?'d2c29c':'aebab2')
  bar(0,187,W,3,'f6e8cb')
  for(let i=0;i<3;i++){
    const x=107+i*241
    bar(x,96,3,99,'8193a0');bar(x-9,99,20,2,'768693');bar(x+2,125,5,8,'afbbc0')
  }
  for(let i=0;i<W;i++){
    const t=((i+134)%241)/241
    for(let k of [0,6,8,19])bar(i,k+99+(.8+.013*k)*48*t*(1-t),1,1,'8a9fac')
  }
  for(let j=0;j<3;j++)for(let x=-20;x<W;x+=39+n(61)){
    const y=165+j*32+n(44)-(court?0:21),rad=19+j*6+n(18)
    const palette=j===0?['748f88','87a888','a3bf88','c0d788']:['436e6e','648c63','90b853','cedc70']
    bar(x-2,y,4,82,'727062')
    for(let i=0;i<16;i++){
      const a=x+Math.round((r()-.5)*rad*1.53),b=y+n(rad)-n(rad),w=7+n(17)
      for(let k=-w;k<w;k+=2){
        const h=Math.floor(.8*Math.sqrt(w*w-k*k))
        bar(a+k,b-h+n(3),2,2*h,palette[k<.44*w?1:0])
        bar(a+k,b-h+n(3),2,h+n(2),palette[2])
      }
      for(let t=0;t<47;t++){
        const u=n(w*2)-w,v=n(w)-w*.664
        if(u*u+v*v>w*w)continue
        bar(a+u,b+v,2+n(4),1+n(3),palette[v<-w*.27?3:n(3)])
      }
    }
  }
}
export function gardenPane(b:Kit,w:number,h:number,along:number,level:number,court=true):Dye{
  const image=b.art.make('garden:'+Number(court),W,H,d=>garden(d,court))
  const [x,y]=image.rect!
  // The overscan is larger than the 38 x 34 texel travel in lightShaders.
  const a=Math.round(P*w),v=Math.round(P*h),u=Math.round(W/2+along*P-a*.5)
  const low=Math.round(67+(level-1)*9)
  if(u<40||u+a>W-40||low<36||low+v>H-36)throw new Error('Window exceeds the school panorama')
  return {...image,rect:[x+u/2048,y+low/2048,a/2048,v/2048],gloss:-1}
}
