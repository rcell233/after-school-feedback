// The bounding box around a sloping eave includes air. Keep spans into the
// original indexed geometry for a second, much narrower test. The worker
// and the live builder hand us exactly the same positions and winding.
type Buffer=ArrayLike<number>
export interface CoverageMask {width:number,height:number,alpha:Uint8Array}
export type Cutout=CoverageMask & {uv:Buffer}
type Range={points:Buffer,index:Buffer,start:number,end:number,cutout?:Cutout}

// Screen barycentric weights need reciprocal depth to recover the UV on
// the leaf. Match the material's alpha test. Never read the GPU mid-walk.
function opaqueAt(tex:Cutout,a:number,b:number,c:number,fa:number,fb:number,fc:number){
  const {alpha,uv,width,height}=tex
  const scale=1/(fa+fb+fc)
  const u=(fa*uv[a]+fb*uv[b]+fc*uv[c])*scale
  const v=(fa*uv[a+1]+fb*uv[b+1]+fc*uv[c+1])*scale
  const x=Math.max(0,Math.min(width-1,Math.floor(u*width)))
  const y=Math.max(0,Math.min(height-1,Math.floor(v*height)))
  return alpha[x+width*y]>=.48*255
}
export class SightFaces{
  private ranges:Range[]=[]
  private broad=false
  private foliage=false
  add(points:Buffer,index:Buffer,i:number,cutout?:Cutout){
    const last=this.ranges.at(-1)
    if(last?.index===index&&last.end===i&&last.cutout===cutout)last.end=i+3
    else this.ranges.push({points,index,start:i,end:i+3,cutout})
    if(cutout)this.foliage=true
    if(!this.broad){
      const a=index[i]*3,b=index[i+1]*3,c=index[i+2]*3
      const x=points[a],z=points[a+2]
      // A broad horizontal or pitched panel, not a wire or a vertical
      // balustrade with a similar outer box.
      this.broad=Math.abs((points[b]-x)*(points[c+2]-z)-(points[b+2]-z)*(points[c]-x))>1.26
    }
  }
  get hasLeaves(){return this.foliage}
  get canopy(){return this.broad}

  /** Test an occluding part as a whole, in the plane of the standing
   * sprite. Accumulate real triangles so a gap between spindles stays a
   * gap. A bit per sample prevents the front and back faces of a thin
   * surface being counted twice. Shoes and the top of the hair are free. */
  obscures(x:number,y:number,z:number,dx:number,dz:number,eyeHeight:number,distance:number,held:boolean,pose=1){
    const reach=1/distance,threshold=held?5:9
    let mask=0,count=0
    for(const {points:p,index:r,start,end,cutout} of this.ranges){
      for(let i=start;i<end;i+=3){
        const a=3*r[i],b=3*r[i+1],c=3*r[i+2]
        const ax=p[a]-x,az=p[a+2]-z,bx=p[b]-x,bz=p[b+2]-z,cx=p[c]-x,cz=p[c+2]-z
        const da=(ax*dx+az*dz)*reach,db=(bx*dx+bz*dz)*reach,dc=(cx*dx+cz*dz)*reach
        if(Math.max(da,db,dc)<=0||Math.min(da,db,dc)>=1)continue
        if(Math.max(da,db,dc)>=.997)return true
        const u=(ax*dz-az*dx)/(1-da),v=(bx*dz-bz*dx)/(1-db),w=(cx*dz-cz*dx)/(1-dc)
        const left=Math.min(u,v,w),right=Math.max(u,v,w)
        if(left>.28||right<-.28)continue
        const f=(p[a+1]-y-da*eyeHeight)/(1-da)
        const g=(p[b+1]-y-db*eyeHeight)/(1-db)
        const h=(p[c+1]-y-dc*eyeHeight)/(1-dc)
        const top=Math.max(f,g,h),base=Math.min(f,g,h)
        if(top<.57*pose||base>1.19*pose)continue
        const area=(v-u)*(h-f)-(w-u)*(g-f)
        if(Math.abs(area)<1e-8)continue
        for(let row=0;row<4;row++){
          const py=(.57+row*.205)*pose
          if(py<base||py>top)continue
          for(let col=0;col<5;col++){
            const bit=1<<(5*row+col)
            if(mask&bit)continue
            const px=(col-2)*.14
            if(px<left||px>right)continue
            const k=((px-u)*(h-f)-(py-f)*(w-u))/area
            const l=((v-u)*(py-f)-(g-f)*(px-u))/area
            if(k<-.000001||l<-.000001||k+l>1.000001)continue
            // Reproject the signed depth too. A triangle straddling the
            // walker must contribute only its portion in front.
            if((1-k-l)*da/(1-da)+k*db/(1-db)+l*dc/(1-dc)<=.009*reach)continue
            if(cutout&&!opaqueAt(cutout,2*r[i],2*r[i+1],2*r[i+2],(1-k-l)/(1-da),k/(1-db),l/(1-dc)))continue
            mask|=bit
            if(++count>=threshold)return true
          }
        }
      }
    }
    return false
  }

  /** Project only a candidate section onto the vertical plane through the
   * walker. Require an actual triangle in the way before opening the part.
   * A little hysteresis on the exit rays avoids chatter on a folded edge. */
  crosses(x:number,y:number,z:number,dx:number,dz:number,
          eyeHeight:number,distance:number,ground:boolean,held:boolean){
    const side=held?.326:.195,top=held?1.652:1.535,base=ground?(held?-.226:-.109):.658
    const reach=1/distance
    for(const {points:p,index:r,start,end} of this.ranges){
      for(let i=start;i<end;i+=3){
        const a=3*r[i],b=3*r[i+1],c=3*r[i+2]
        const ax=p[a]-x,az=p[a+2]-z,bx=p[b]-x,bz=p[b+2]-z,cx=p[c]-x,cz=p[c+2]-z
        const da=(ax*dx+az*dz)*reach,db=(bx*dx+bz*dz)*reach,dc=(cx*dx+cz*dz)*reach
        if(Math.max(da,db,dc)<=0||Math.min(da,db,dc)>=1)continue
        // A panel crossing the near plane has no finite projection.
        if(Math.max(da,db,dc)>=.997)return true
        const u=(ax*dz-az*dx)/(1-da),v=(bx*dz-bz*dx)/(1-db),w=(cx*dz-cz*dx)/(1-dc)
        if(Math.min(u,v,w)>side||Math.max(u,v,w)<-side)continue
        const f=(p[a+1]-y-da*eyeHeight)/(1-da)
        const g=(p[b+1]-y-db*eyeHeight)/(1-db)
        const h=(p[c+1]-y-dc*eyeHeight)/(1-dc)
        if(Math.min(f,g,h)>top||Math.max(f,g,h)<base)continue
        // A triangle and an upright rectangle have five possible separating
        // axes. Horizontal and vertical were rejected above.
        const mid=(base+top)*.5,half=(top-base)*.5
        if(!separates(u,f,v,g,w,h,mid,half,side)&&
           !separates(v,g,w,h,u,f,mid,half,side)&&
           !separates(w,h,u,f,v,g,mid,half,side))return true
      }
    }
    return false
  }
}
function separates(x:number,y:number,u:number,v:number,w:number,h:number,mid:number,half:number,side:number){
  const dx=v-y,dy=x-u,k=dx*x+dy*(y-mid)
  const extent=side*Math.abs(dx)+half*Math.abs(dy)
  return k>extent&&dx*w+dy*(h-mid)>extent||k< -extent&&dx*w+dy*(h-mid)< -extent
}
