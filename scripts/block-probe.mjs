/** Gate 5 at native framebuffer resolution. Search all origins, not just
 * aligned tiles. Any 16x16 rectangle contains a square of four samples
 * from an 8px grid. Only the rare candidates need the other pixels.
 * No app instrumentation or synthetic frame interpolation. */
export function installBlockProbe(){
  const gl=game.screen.renderer.getContext()
  const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
  const frame=()=>new Uint8Array(w*h*4)
  let a=frame(),b=frame(),c=frame(),frames=0,previous
  const luma=(pixels,i)=>(pixels[i]*54+pixels[i+1]*183+pixels[i+2]*19)>>8
  function delta(x,y){
    const i=4*(w*y+x),lo=luma(a,i),v=luma(b,i),hi=luma(c,i)
    return Math.min(lo,hi)-v>60?1:v-Math.max(lo,hi)>60?-1:0
  }
  function rectangle(x,y,s){
    const x0=Math.max(0,x-7),y0=Math.max(0,y-7)
    for(let j=y0;j<=Math.min(h-16,y);j++){
      for(let i=x0;i<=Math.min(w-16,x);i++){
        let ok=true
        for(let v=j;v<j+16&&ok;v++)for(let u=i;u<i+16;u++){
          if(delta(u,v)!==s){ok=false;break}
        }
        if(ok)return [i,h-j-16]
      }
    }
  }
  // Compute the diagnostic image from the same pixels, before rotating
  // the three frames. Canvas scaled blits have different sampling rules
  // across GPUs. A single hair outline can alias into an 8px "flash".
  let thumb
  window.probeThumbnail=(width,height)=>{
    const src=b
    thumb??=new Int32Array(width+1).map((_,i)=>Math.round(i*w/width))
    const data=new Uint8ClampedArray(width*height*4)
    for(let y=0,k=0;y<height;y++){
      const top=h-Math.round((y+1)*h/height),end=h-Math.round(y*h/height)
      for(let x=0;x<width;x++,k+=4){
        const x0=thumb[x],x1=thumb[x+1]
        let r=0,g=0,blue=0
        for(let j=top;j<end;j++){
          const stop=(j*w+x1)*4
          for(let i=(j*w+x0)*4;i<stop;i+=4){
            r+=src[i];g+=src[i+1];blue+=src[i+2]
          }
        }
        const n=(end-top)*(x1-x0)
        data[k]=r/n;data[k+1]=g/n;data[k+2]=blue/n;data[k+3]=255
      }
    }
    return data
  }
  // Save the actual offending texels, including both adjacent frames.
  // A 224 px overview alone can hide a narrow strobing object at the edge.
  function detail(key,[x,y],stats){
    // The Node fault-injection test provides an in-memory framebuffer.
    if(typeof document==='undefined')return
    const panels=stats.crops??=[]
    if(panels.length>=16||panels.some(row=>row.key===key&&previous[0]-row.marker[0]<.21))return
    const width=Math.min(144,w),height=Math.min(110,h)
    const l=Math.max(0,Math.min(w-width,x+8-Math.floor(width/2)))
    const top=Math.max(0,Math.min(h-height,y+8-Math.floor(height/2)))
    const canvas=document.createElement('canvas')
    canvas.width=width*3;canvas.height=height
    const ctx=canvas.getContext('2d')
    for(const [i,frame] of [a,b,c].entries()){
      const pixels=ctx.createImageData(width,height)
      for(let j=0;j<height;j++){
        const offset=4*((h-1-top-j)*w+l)
        pixels.data.set(frame.subarray(offset,offset+width*4),4*width*j)
      }
      ctx.putImageData(pixels,i*width,0)
    }
    // Identification uses the surviving frame immediately after the pulse.
    panels.push({key,marker:previous,at:[x,y],origin:[l,top],after:window.probePixel?.(x+8,y+8),image:canvas.toDataURL().split(',')[1]})
  }
  window.probeBlocks=(marker,q)=>{
    const stats=q.native??={size:[w,h],frames:0,dark:[],bright:[]}
    if(w!==gl.drawingBufferWidth||h!==gl.drawingBufferHeight||gl.getParameter(gl.FRAMEBUFFER_BINDING))
      throw Error('Framebuffer changed during continuity readback')
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,c)
    const results=[]
    if(frames>=2){
      let dark=false,bright=false
      for(let y=0;y<h-8&&!(dark&&bright);y+=8)for(let x=0;x<w-8;x+=8){
        const d=delta(x,y)
        if(!d||(d===1?dark:bright))continue
        if(delta(x+8,y)!==d||delta(x,y+8)!==d||delta(x+8,y+8)!==d)continue
        const at=rectangle(x,y,d)
        if(!at)continue
        const key=d===1?'dark':'bright'
        if(d===1)dark=true
        else bright=true
        if(stats[key].length<180)stats[key].push([...previous,...at])
        detail(key,at,stats)
        results.push(key)
      }
    }
    stats.frames=++frames
    const next=a;a=b;b=c;c=next
    previous=marker
    return results.join('+')
  }
}
