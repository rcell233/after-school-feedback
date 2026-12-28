import * as T from 'three'
import type {CoverageMask} from './sightFaces'
import {drawFavours} from './partyFavour'
import {ExtraCast} from './extraCast'
import {sheetKeys} from './castLayout'
import {paper} from './packet'
import {exteriorArt} from './exteriorArt'
import {rng,sample,hash} from './math'
export type Rect=[number,number,number,number]
export interface Dye {
  c:string
  tile?:string
  rect?:Rect
  rep?:[number,number]
  glow?:number
  gloss?:number
  wind?:number
  // flags below select special passes, not individual material instances
  blend?:boolean
  noShadow?:boolean
}
export type Paint=string|Dye
export const paint=(c:string,tile?:string,gloss=0,glow=0):Dye=>({c,tile,gloss,glow})
export const lit=(c:string,glow=1):Dye=>({c,glow})
export const metal=(c:string,gloss=.58):Dye=>({c,gloss})
export const repeat=(c:string,tile:string,x:number,y:number,gloss=0,glow=0):Dye=>({c,tile,rep:[x,y],gloss,glow})
export const matte=(c:string):Dye=>({c,noShadow:true})
export const front=(p:Paint):Dye=>({...typeof p==='string'?{c:p}:p,noShadow:true})
export const sticker=(i:number,g=.06,c='ffffff'):Dye=>{
  const row=Math.floor((i%18)/6),bounds=[0,364,700,1024]
  return {c,tile:'flyers',rect:[((i%6)*256+4)/1536,1-(bounds[row+1]-4)/1024,248/1536,(bounds[row+1]-bounds[row]-8)/1024],glow:g,noShadow:true}
}
export const shelf=(i:number,g=.55):Dye=>({c:'ffffff',tile:'shops',rect:[.004+(i%2)*.5,.504-Math.floor(i/2)*.5,.492,.492],glow:g,noShadow:true})
export const stall=(i:number,g=.482):Dye=>({c:'ffffff',glow:g,tile:'rooms',rect:[.003+(i%3)/3,.505-Math.floor(i/3)*.5,.327,.489],noShadow:true})
type Ctx=CanvasRenderingContext2D
// Use a continuous footprint on every scenery surface, including the
// shared grain, bark and lettering. Pixel cast, pets and item cells keep
// their own nearest-sampled texels and never bleed into adjacent poses.
function configure(t:T.Texture,sharp=false,wrap=false){
  t.colorSpace=T.SRGBColorSpace
  t.minFilter=sharp?T.NearestFilter:T.LinearMipmapLinearFilter
  t.magFilter=sharp?T.NearestFilter:T.LinearFilter
  t.generateMipmaps=!sharp
  if(wrap)t.wrapS=t.wrapT=T.RepeatWrapping
  t.needsUpdate=true
  return t
}
function canvas(w:number,h:number){
  const c=typeof document==='undefined'?new OffscreenCanvas(w,h) as unknown as HTMLCanvasElement:document.createElement('canvas')
  c.width=w;c.height=h
  const d=c.getContext('2d',typeof document==='undefined'?{willReadFrequently:true}:undefined)!
  d.imageSmoothingEnabled=false
  return d
}

export const preloadTextures=[
  ['ripple','art/ripple.png'],['shoal','art/shoal.png'],['pets','art/pets.png'],
  ...sheetKeys.map(key=>['cast'+key,'cast/'+key+'.png']),
  ...['flyers','sky','shops','crowns','rooms'].map(n=>[n,'art/'+n+'.webp'])
]

/** A thin connection loses a file now and then. Each has two more tries before the whole game is given up for it. */
async function arrive(url:string){
  for(let left=2;;left--){
    try{return await new T.TextureLoader().loadAsync(url)}
    catch(e){if(!left)throw e}
    await new Promise(r=>setTimeout(r,700))
  }
}
/** Shared maps and actor atlases outlive the active set. A sign atlas is local to one set. */
export class Assets {
  readonly originals=new ExtraCast()
  crownMask?:CoverageMask
  maps=new Map<string,T.Texture>()
  async load(progress:(n:number)=>void){
    let ready=0
    await Promise.all(preloadTextures.map(async([id,path])=>{
      const t=await arrive(import.meta.env.BASE_URL+path)
      if(id==='crowns'){
        // Read a small mip of the cutout atlas once at preload. Keep it
        // bottom-up like the UVs and share it between all street sheets.
        const width=384,height=256,d=canvas(width,height)
        d.imageSmoothingEnabled=true
        d.imageSmoothingQuality='high'
        d.translate(0,height);d.scale(1,-1)
        d.drawImage(t.image as HTMLImageElement,0,0,width,height)
        const rgba=d.getImageData(0,0,width,height).data,alpha=new Uint8Array(width*height)
        for(let i=0;i<alpha.length;i++)alpha[i]=rgba[i*4+3]
        this.crownMask={width,height,alpha}
      }
      if(id==='ripple'||id==='shoal'){
        // Height, slope and mineral coverage are data. Never gamma-correct.
        t.colorSpace=T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping
        t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter
        t.generateMipmaps=true;t.needsUpdate=true
        this.maps.set(id,t)
      }else this.maps.set(id,configure(t,id.startsWith('cast')||id==='pets'))
      progress(++ready/preloadTextures.length)
    }))
    this.build()
  }
  get(name:string){
    const map=this.maps.get(name)
    if(!map)throw new Error('Unregistered texture '+name)
    return map
  }
  private build(){
    const create=(name:string,w:number,h:number,fn:(d:Ctx,r:()=>number)=>void,sharp=false)=>{
      const d=canvas(w,h)
      fn(d,rng(hash(name)))
      this.maps.set(name,configure(new T.CanvasTexture(d.canvas),sharp,true))
    }
    exteriorArt(create)
    create('favour',48*8,64,drawFavours,true)
    create('plain',4,4,d=>{d.fillStyle='#fff';d.fillRect(0,0,4,4)})
    create('grain',256,256,(d,r)=>{
      d.fillStyle='#989898';d.fillRect(0,0,256,256)
      for(const [size,count,scale] of [[8,1500,8],[4,3400,12],[2,8200,14],[1,20000,20]]){
        for(let i=0;i<count;i++){
          const v=Math.floor(151+(r()-.5)*scale*2)
          d.fillStyle='rgb('+[v,v,v].join(',')+')'
          d.fillRect(r()*256|0,r()*256|0,1+(r()*size|0),1+(r()*size|0))
        }
      }
    })
    create('mesh',32,16,d=>{
      d.fillStyle='#302a3e';d.fillRect(0,0,32,16)
      for(let i=0;i<32;i++){
        const y=Math.min(i,31-i)
        for(const v of [y,15-y]){
          d.fillStyle='#877f83';d.fillRect(i,v-1,1,4)
          d.fillStyle='#eae5dd';d.fillRect(i,v,1,2)
        }
      }
    })
    create('wire',32,32,d=>{
      for(let x=0;x<32;x++)for(const v of [x,31-x]){
        d.fillStyle='#887e97';d.fillRect(x,v-1,1,3);d.fillStyle='#e6f0f4';d.fillRect(x,v,1,1)
      }
    })
    create('speaker',16,16,d=>{
      d.fillStyle='#e0dfe1';d.fillRect(0,0,16,16)
      for(let i=0;i<5;i++)for(let j=0;j<5;j++){
        d.fillStyle='#464259';d.fillRect(i*4+(j%2)*2,j*4,3,3)
        d.fillStyle='#171526';d.fillRect(i*4+(j%2)*2,j*4,2,2)
      }
    })
    // Exactly 32 shutter leaves per repeat. Binary mip levels retain the
    // average value of a leaf and its recess, with no bright seam at wrap.
    create('blinds',32,256,d=>{
      const c=['#e1dfe3','#d7d4dc','#cfccd5','#c9c6ce','#c2bec7','#a29da9','#807987','#aaa5b1']
      for(let y=0;y<256;y++){d.fillStyle=c[y%8];d.fillRect(0,y,32,1)}
    })
    // The no-slip insert, metal edge and grout all belong to the same
    // ceramic slab. Pre-filter the profile instead of drawing several
    // almost coplanar strips that compete for one pixel at the next riser.
    for(const metal of [false,true]){
      create(metal?'steelTread':'tread',512,48,(d,r)=>{
        const count=metal?8:12
        d.fillStyle='#a09292';d.fillRect(0,0,512,48)
        for(let j=0;j<count;j++){
          const x=Math.round(j*512/count),w=Math.round((j+1)*512/count)-x
          d.fillStyle=sample(['#ded4cd','#d7cfc7','#ded3c3','#d5cecd','#d9d2cf'],r())
          d.fillRect(x,0,w-2,47)
          d.fillStyle='#e1d9cf';d.fillRect(x,0,1,46)
          d.fillStyle=metal?'#e6e4de':'#c4b6af'
          d.fillRect(x,11,w-2,6)
          d.fillStyle=metal?'#c6bfbd':'#baaba5'
          d.fillRect(x,16,w-2,2)
        }
        for(let i=0;i<508;i++){
          d.fillStyle=r()<.5?'rgba(43,26,32,.065)':'rgba(255,248,235,.18)'
          d.fillRect(r()*512|0,r()*48|0,1+(r()*5|0),1)
        }
        const lip=metal?['#dedbe3','#f1e8e2','#fffdf1','#eee0d1','#ccc0b9','#b2acaa','#918697','#ada2a4']:
          ['#d6c9be','#ede0d2','#f4e6d7','#d0bfb4','#968782','#746970','#71676c','#796d72','#948685','#c1b3ae']
        for(const [y,c] of lip.entries()){d.fillStyle=c;d.fillRect(0,y,512,1)}
      })
    }
    for(let k of ['brick','tile','paver','check','concrete']){
      const n=k==='check'?4:8,m=k==='brick'?3:k==='tile'?8:k==='check'?4:k==='paver'?6:2
      const dy=k==='check'?44:k==='concrete'?84:18,dx=k==='check'?44:k==='concrete'?84:k==='paver'?32:k==='brick'?44:18
      create(k,m*dx,n*dy,(d,r)=>{
        d.fillStyle=k==='brick'?'#746775':'#60596a';d.fillRect(0,0,dx*m,dy*n)
        for(let i=0;i<n;i++)for(let j=-1;j<m;j++){
          const x=(k==='brick'||k==='paver'?i%2*dx/2:0)+j*dx,y=i*dy
          const black=k==='check'&&(i+j)%2!==0
          d.fillStyle=k==='check'?(black?'#464257':'#ffefd5'):k==='brick'?sample(['#c68b77','#d19276','#d29b88','#cd8e7d','#ba7765'],r()):sample(['#d6d1c7','#e9e6e1','#cecbd1','#e1dedb','#ece5db'],r())
          d.fillRect(x,y,dx-(k==='check'?0:1),dy-(k==='check'?0:1))
          d.fillStyle='rgba(255,254,232,.25)';d.fillRect(x,y,dx-1,1)
          d.fillStyle='rgba(54,37,63,.18)';d.fillRect(x,y+dy-2,dx-1,1)
          for(let a=0;a<dy*dx/21;a++){
            d.fillStyle=r()<.25?'rgba(255,248,239,.11)':'rgba(64,41,70,.075)'
            d.fillRect(x+(r()*dx|0),y+(r()*dy|0),1+(r()*4|0),1+(r()*2|0))
          }
          if(k==='concrete')for(let a of [10,dx-10])for(let b of [10,dy-10]){
            d.fillStyle='#b3abb1';d.fillRect(x+a,y+b,3,3)
            d.fillStyle='#99949e';d.fillRect(x+a,y+b,3,1)
          }
        }
      })
    }
    for(let k of ['wood','floor','tatami','steel','cloth','road']){
      create(k,192,192,(d,r)=>{
        d.fillStyle=k==='road'?'#9a99ac':'#e8e1de';d.fillRect(0,0,192,192)
        if(k==='road'){
          for(let i=0;i<9800;i++){
            d.fillStyle=sample(['#9998a9','#838394','#aaa4af','#746e8a','#a4a2b1','#c0bac2'],r())
            d.fillRect(r()*192|0,r()*192|0,r()<.2?2:1,1)
          }
          return
        }
        for(let i=0;i<192;i++){
          if(k==='floor'&&i%16===0){
            d.fillStyle='#988186';d.fillRect(0,i,192,1);d.fillRect(r()*192|0,i,1,16)
            d.fillStyle='rgba(255,245,220,.6)';d.fillRect(0,i+1,192,1)
          }
          for(let j=0;j<10;j++){
            d.fillStyle=r()<.5?'rgba(255,246,211,.17)':'rgba(95,59,83,'+r()*(k==='steel'?.08:.18)+')'
            d.fillRect((r()*240|0)-38,i,1+(r()*38|0),1)
          }
          if(k==='tatami'||k==='cloth'){
            if(i%3===0){d.fillStyle='rgba(84,79,109,.16)';d.fillRect(0,i,192,1)}
            if(i%6===0||k==='cloth'&&i%2===0){d.fillStyle='rgba(85,64,85,.16)';d.fillRect(i,0,1,192)}
          }
        }
      })
    }
    for(const k of ['ao','aobox','glow','spark','dapple']){
      create(k,128,128,(d,r)=>{
        const isAO=k.startsWith('ao')
        const img=d.createImageData(128,128)
        for(let i=0;i<128*128;i++){
          const x=(i%128-63.5)/64,y=((i/128|0)-63.5)/64
          const a=k==='aobox'?Math.max(Math.abs(x),Math.abs(y)):Math.hypot(x,y)
          const v=isAO?Math.pow(Math.max(0,1-Math.pow(a,2.3)),2.5):k==='spark'?Math.exp(-a*a*50)+Math.max(0,1-a)**2*(Math.exp(-Math.abs(x)*66)+Math.exp(-Math.abs(y)*66)):(Math.exp(-5*a)-.006)*.8+.3*Math.exp(-a*a*50)
          img.data.set([255,255,255,Math.max(0,Math.min(1,v))*255],4*i)
        }
        d.putImageData(img,0,0)
        if(k==='dapple')for(let i=0;i<80;i++){
          d.fillStyle='rgba(255,247,187,.18)';d.beginPath()
          d.ellipse(64+((r()+r()-1)*58),64+((r()+r()-1)*58),2+r()*9,1+r()*5,r(),0,Math.PI*2);d.fill()
        }
      })
    }
  }
}
export class Signs {
  ctx=paper()?canvas(1,1):canvas(2048,64)
  atlas=(()=>{
    const p=paper()
    if(!p)return configure(new T.CanvasTexture(this.ctx.canvas))
    const t=new T.DataTexture(p.rgba,2048,p.height)
    t.flipY=true
    return configure(t)
  })()
  private cache=new Map<string,Rect>()
  private x=2
  private y=2
  private nextY=0
  get usedHeight(){return Math.max(1,this.nextY)}
  make(key:string,w:number,h:number,draw:(d:Ctx)=>void,glow=0):Dye {
    let uv=this.cache.get(key)
    if(paper())return {c:'ffffff',tile:'signs',noShadow:true,glow,rect:[0,0,1,1]}
    if(!uv){
      if(this.x+w+2>2048){this.y=this.nextY+2;this.x=2}
      if(this.y+h+2>2048)throw new Error('Sign atlas full on '+key)
      if(this.y+h+2>this.ctx.canvas.height){
        const dst=canvas(2048,Math.min(2048,Math.pow(2,Math.ceil(Math.log2(this.y+h+2)))))
        dst.drawImage(this.ctx.canvas,0,0)
        this.ctx=dst;this.atlas.image=dst.canvas
      }
      const {ctx:d,x,y}=this
      d.save();d.translate(x,y);d.beginPath();d.rect(0,0,w,h);d.clip()
      draw(d);d.restore()
      uv=[x/2048,1-(y+h)/2048,w/2048,h/2048]
      this.cache.set(key,uv);this.x+=w+4;this.nextY=Math.max(this.nextY,y+h+2)
      this.atlas.needsUpdate=true
    }
    return {c:'ffffff',rect:uv,tile:'signs',glow,noShadow:true}
  }
  label(text:string,fg='ffffff',bg='',glow=.1,aspect=4,size=40,font='sans-serif',weight=900):Dye {
    const w=Math.round(size*aspect),h=size
    return this.make([text,fg,bg,w,h,font,weight].join('|'),w,h,d=>{
      if(bg){d.fillStyle='#'+bg;d.fillRect(0,0,w,h)}
      d.fillStyle='#'+fg;d.font=weight+' '+Math.round(h*.76)+'px '+font
      d.textAlign='center';d.textBaseline='middle';d.fillText(text,w/2,h*.525,w*.94)
    },glow)
  }
  dispose(){this.atlas.dispose()}
}
