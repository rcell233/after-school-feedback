import * as T from 'three'

// Eight 48-pixel poses use the cast's foot line. Leave sixteen pixels of
// headroom above each frame for the tilted paper cone and woollen pompon.
export function drawFavours(c:CanvasRenderingContext2D){
  const ink='#53294b',rim='#ffe25f',light='#fff1ac'
  const dots=(x:number,y:number,w:number,h:number,color:string)=>{
    c.fillStyle=color;c.fillRect(x,y+16,w,h)
  }
  function lens(x:number,y:number,narrow=false){
    const rows=['     o     ','    oyo    ','    oyo    ','oooyyyyyooo',
      ' oywwwyyyo ','  oywwwyo  ','  oyvvvyo  ','  oyvyyyo  ',' oyyyo yyo ',' oyo   oyo ',' o       o ']
    for(let j=0;j<rows.length;j++)for(let i=0;i<11;i++){
      const ch=rows[j][i]
      if(ch===' ')continue
      const col=ch==='o'?ink:ch==='w'?light:ch==='v'?'#8a416f':rim
      dots(x+Math.round((i-5)*(narrow?.57:1)),y+j-5,1,1,col)
    }
  }
  for(let i=0;i<8;i++){
    c.save()
    c.translate(i*48,0)
    const side=i>4?-1:1,d=Math.min(i,8-i)
    if(side<0){c.translate(48,0);c.scale(-1,1)}
    const u=d===2?25:d===4?19:22
    for(let j=0;j<=12;j++){
      const half=Math.floor(j*.54),x=u+Math.floor((j-9)*.37)-half
      dots(x-1,j-5,half*2+3,1,ink)
      dots(x,j-5,half*2+1,1,j%5===1?'#ffca5a':'#fa7198')
      if(half>2)dots(x+1,j-5,1,1,'#ffb3c0')
      if(half>1)dots(x+half*2-1,j-5,2,1,'#c24669')
    }
    dots(u-7,8,13,1,ink)
    dots(u-6,-7,5,5,ink);dots(u-5,-7,3,4,'#fff3ce');dots(u-6,-6,4,2,'#fffbea')
    if(d<3){
      const x=d===0?24:d===1?28:33
      dots(x-11,20,14,2,ink);dots(x-11,20,14,1,rim)
      if(d<2){
        lens(x-6,21)
        lens(x+5,21,d===1)
      }else lens(32,21,true)
    }
    c.restore()
  }
}

/** Worn pieces share the sprite plane, including its pitch compensation,
 * stepping, costume scale and tilt. They never occupy the floor in front
 * of the wearer or write a second silhouette into the depth buffer. */
export function wearFavour(body:T.Mesh,atlas:T.Texture){
  const g=new T.PlaneGeometry(1,4/3),uv=g.attributes.uv
  const m=new T.MeshBasicMaterial({map:atlas,transparent:true,depthWrite:false,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
  const badge=new T.Mesh(g,m)
  badge.name='Party glasses and cap'
  badge.renderOrder=3
  badge.position.y=1/6
  body.add(badge)
  let pose=-1
  return (dir:number,show:boolean)=>{
    badge.visible=show
    if(!show||dir===pose)return
    pose=dir
    for(let i=0;i<4;i++)uv.setX(i,(dir+(i%2))/8)
    uv.needsUpdate=true
  }
}
