import {sample} from './math'
type Ctx=CanvasRenderingContext2D
type Brush=(key:string,w:number,h:number,paint:(d:Ctx,r:()=>number)=>void)=>void

/** Small repeatable atlases for Japanese siding, staggered tiles and weathering.
 * All marks are snapped to texels before upload. */
export function exteriorArt(create:Brush){
  create('glass',160,160,(d,r)=>{
    const gradient=d.createLinearGradient(0,0,0,160)
    gradient.addColorStop(0,'#b2d1e7');gradient.addColorStop(.37,'#829ec5');gradient.addColorStop(1,'#41436b')
    d.fillStyle=gradient;d.fillRect(0,0,160,160)
    for(let i=0;i<160;i++){
      if(i%3===1){
        d.fillStyle='rgba(201,224,249,.035)';d.fillRect(i,0,1,160)
      }
      if(i%12===1||i%12===0||i%12===9){
        d.fillStyle='rgba(55,44,79,.147)';d.fillRect(i,0,1,160)
      }
      d.fillStyle='rgba(197,222,248,.16)'
      d.fillRect(160-i*.735|0,i,27,1);d.fillRect(151-i*.735|0,i,4,1)
      d.fillStyle='rgba(197,222,248,.097)'
      d.fillRect(61-i*.735|0,i,8,1)
    }
    d.fillStyle='rgba(23,24,59,.193)'
    for(let i=0;i<12;i++)d.fillRect(i*15-4,92+(r()*59|0),8+(r()*34|0),88)
    d.fillStyle='rgba(23,24,59,.206)';d.fillRect(0,103,160,2)
    for(let i=0;i<310;i++){
      d.fillStyle=r()<.31?'rgba(202,225,241,.074)':'rgba(48,69,86,.082)'
      d.fillRect(r()*160|0,r()*160|0,1,r()*24|0)
    }
  })
  create('stucco',196,196,(d,r)=>{
    d.fillStyle='#f6f3ed';d.fillRect(0,0,196,196)
    for(let i=0;i<7400;i++){
      d.fillStyle=r()>.35?'rgba(152,128,112,.143)':'rgba(106,92,113,.109)'
      const x=r()*196|0,y=r()*196|0
      d.fillRect(x,y,r()*7+1|0,1)
      d.fillStyle='rgba(255,251,234,.62)';d.fillRect(x,y+1,r()*4+1|0,1)
    }
    for(let i=0;i<90;i++){
      d.fillStyle='rgba(115,107,126,.081)'
      d.fillRect(r()*196|0,r()*196|0,1+r()*2|0,1+r()*12|0)
    }
  })
  for(const key of ['shingle','siding','sandstone','mosaic','pavement','ceramic']){
    const tile=key==='shingle',white=key==='siding',mosaic=key==='mosaic',stone=key==='sandstone',ceramic=key==='ceramic'
    const a=tile?32:white?176:stone?45:mosaic?17:ceramic?31:39
    const h=tile?16:white?10:stone?24:mosaic?9:ceramic?31:34
    const rows=white?16:mosaic?20:tile?12:stone?8:6
    const cols=white?1:mosaic?12:stone?4:6
    create(key,a*cols,h*rows,(d,r)=>{
      d.fillStyle=tile?'#363042':white?'#ac998d':mosaic?'#b4a89b':stone?'#7e7173':'#8d8593'
      d.fillRect(0,0,a*cols,h*rows)
      for(let j=0;j<rows;j++)for(let i=-1;i<cols;i++){
        const x=i*a+((tile||stone)&&j%2?Math.floor(a/2):0),y=j*h
        const w=a-(white?0:mosaic?1:2)
        d.fillStyle=tile?sample(['#aa9fae','#b8a9b9','#ad99af','#998c9b','#ac9eab','#a49cae'],r()):
          white?'#e9e3e0':mosaic?sample(['#eff0e8','#faf8e8','#fff4de','#efeae0','#e2dad2','#f5efe4'],r()):
          sample(['#cec0b5','#e4d6c8','#e1dadc','#c4b9b6','#dcd4cf','#c7c1cc'],r())
        d.fillRect(x,y,w,h-1)
        d.fillStyle=tile?'rgba(43,32,58,.33)':'rgba(64,46,79,.124)'
        d.fillRect(x,y,w,tile?3:1)
        d.fillStyle='rgba(255,250,227,.4)';d.fillRect(x,y+h-2,w,1)
        if(!white)d.fillRect(x,y+1,1,h-3)
        if(stone){
          d.fillStyle='rgba(52,34,54,.146)';d.fillRect(x,y,2,3);d.fillRect(x+w-2,y+h-4,2,3)
        }
        for(let k=0;k<(a*h)/(mosaic?33:17);k++){
          d.fillStyle=r()>.5?'rgba(95,76,97,.09)':'rgba(255,239,195,.12)'
          d.fillRect(x+(r()*w|0),y+(r()*h|0),1+(r()*(tile||white?7:3)|0),1+(r()*2|0))
        }
      }
    })
  }
  create('bark',128,192,(d,r)=>{
    d.fillStyle='#ae957e';d.fillRect(0,0,128,192)
    for(let i=0;i<1152;i++){
      let x=r()*128|0,y=r()*192|0
      const n=r()*32+2,w=1+(r()*4|0)
      d.fillStyle=sample(['#96735d','#806354','#614854','#c19c84','#75564f','#b78f74'],r())
      for(let j=0;j<n;j++){
        if(r()<.096)x+=r()>.5?1:-1
        d.fillRect(x,(y+j)%192,Math.round(w*(1-j/n*.7)),1)
      }
    }
  })
  create('sand',256,256,(d,r)=>{
    d.fillStyle='#e1c69b';d.fillRect(0,0,256,256)
    for(let size of [32,16,8,4,2,1]){
      for(let i=0;i<44133/(size*size);i++){
        d.fillStyle=r()>.47?'rgba(255,239,183,.123)':'rgba(122,79,63,.095)'
        const x=r()*256|0,y=r()*256|0,a=1+(r()*size|0),u=1+(r()*.66*size|0)
        d.fillRect(x,y,a,u)
        if(x+a>256)d.fillRect(x-256,y,a,u)
        if(y+u>256)d.fillRect(x,y-256,a,u)
      }
    }
    for(let i=0;i<440;i++){
      const x=r()*256|0,y=r()*256|0
      d.fillStyle=r()>.5?'#ae8f76':'#c5a17b'
      d.fillRect(x,y,1+(r()*2|0),1);d.fillStyle='#f6e3c1';d.fillRect(x,y-1,1,1)
    }
  })
  create('grass',128,128,(d,r)=>{
    d.fillStyle='#8f9657';d.fillRect(0,0,128,128)
    for(let i=0;i<2400;i++){
      d.fillStyle=sample(['#90a353','#95aa5a','#819358','#718646','#a8af6a','#6f805a','#c3bf70'],r())
      const x=r()*128|0,y=r()*128|0
      d.fillRect(x,y,2+(r()*4|0),1+(r()*3|0))
      if(r()<.72)d.fillRect(x,y-1,1,2)
    }
  })
  create('tuft',48,42,(d,r)=>{
    for(let i=0;i<20;i++){
      const a=r()-.5,h=(r()*.85+.15)*41|0,x=24+a*17
      d.fillStyle=sample(['#aabd4d','#849b58','#b2cb56','#bed160','#75974c','#8dba5d'],r())
      for(let j=0;j<h;j++){
        const k=j/h
        d.fillRect(x+a*23*k*k|0,41-j,Math.max(1,Math.round(4.1-k*4)),1)
      }
    }
  })
}
