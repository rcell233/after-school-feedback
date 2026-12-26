import type {Kit} from '../engine/geometry'
import {shelf,stall,type Dye} from '../engine/art'
import {rng,sample} from '../engine/math'
import type {Volume} from './mass'
import {trade,menu} from './interiorTrade'

type Pixel=[number,number]

/** Flat objects in the deepest shadow. Ink in integer texels at roughly 56
 * px/m; the display ledges, counter stock and hardware stand in front. */
function painted(b:Kit,m:Volume,span:number,height:number):Dye{
  const {seed,kind}=m.lot
  const tenant=trade(m.lot)
  const h=Math.max(100,Math.round(height*56))
  const w=Math.min(428,Math.max(48,Math.round(span*h/height)))
  return b.art.make('wall/'+tenant+'/'+seed+'/'+w+'/'+h,w,h,d=>{
    const rand=rng(seed*871+w+11)
    const r=(x:number,y:number,a:number,b:number,c:string)=>{
      d.fillStyle='#'+c;d.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b))
    }
    const line=(a:number,b:number,c:number,e:number,color:string,t=1)=>{
      const n=Math.max(Math.abs(c-a),Math.abs(e-b))
      for(let j=0;j<=n;j++)r(a+(c-a)*j/(n||1),b+(e-b)*j/(n||1),t,t,color)
    }
    const shape=(ps:Pixel[],c:string)=>{
      d.beginPath()
      for(const [x,y] of ps)d.lineTo(Math.round(x),Math.round(y))
      d.closePath();d.fillStyle='#'+c;d.fill()
    }
    const label=(s:string,x:number,y:number,wide:number,hh:number,fg:string,bg?:string)=>{
      if(bg)r(x-wide/2,y-hh/2,wide,hh,bg)
      d.fillStyle='#'+fg;d.font='bold '+Math.floor(hh*.867)+'px serif'
      d.textAlign='center';d.textBaseline='middle'
      d.fillText(s,Math.floor(x),Math.floor(y+1),wide-2)
    }
    const wood='714339',black='2c2331',blue='293651',tan='c78457',pink='d86d64'
    const paper='f7e3b1',gold='e9a450',ivory='fff0cb',steel='8ba7aa',oak='945538'
    const palette=['c25442','507281','789754','d1b35a','a35451','ead7b3']
    function rail(x:number,y:number,width:number,tint=tan){
      r(x,y,width,7,black);r(x,y,width,4,wood);r(x,y,width,1,tint)
      for(let u=4;u<width;u+=29)r(x+u,y+1,1,2,gold)
    }
    // Thin boards recede into the shadow above the counter.
    r(0,0,w,h,black)
    for(let j=0;j<w;j+=11){
      r(j,1,10,h,sample(['54403d','634239','694739','543b3a','573c36'],rand()))
      for(let i=0;i<13;i++)r(j+rand()*9,rand()*h,1,rand()*6,'493438')
    }
    const tool=kind==='repair'
    if(kind==='studio'){
      r(0,0,w,h,'49353a')
      for(let j=0;j<3;j++){
        const y=9+j*42
        r(0,y-3,w,2,black)
        for(let i=0;i<w;i+=30){
          r(i+2,y-2,26,36,black);r(i+3,y-1,25,34,paper)
          const x=i+5
          const dusk=rand()>.4
          r(x,y+2,21,25,dusk?'e69d62':'78a4b1')
          r(x,y+11,21,10,dusk?'f2bb87':'b2d2d1')
          r(x+14,y+6,4,4,ivory)
          r(x,y+14,21,9,dusk?'956475':'497696')
          for(let t=0;t<6;t++)r(x+rand()*14,y+14+rand()*6,rand()*5+1,1,dusk?'dba375':'8fbabd')
          const shape=i%4===0?2:4
          for(let k=0;k<shape;k++){
            const height=5+Math.floor(rand()*8)
            r(x+3*k,y+23-height,3,height,blue)
            r(x+3*k+1,y+24-height,1,2,gold)
          }
          r(x,y+21,21,6,blue)
          r(x+10,y-4,3,6,oak);r(x+11,y-4,1,5,paper)
          for(let k=0;k<3;k++)r(x+1+k*5,y+29,3,1,wood)
        }
      }
    }else if(tool||kind==='boathouse'){
      if(tool){
        r(0,0,w,h,'59413a')
        for(let y=0;y<h;y+=4)for(let x=0;x<w;x+=4)r(x,y,1,1,black)
        for(let i=0;i<w;i+=14){
          const size=14+rand()*19,x=i+5,y=23+rand()*9
          r(x,y,2,size,steel);r(x-2,y+1,6,5,steel);r(x,y,2,3,black)
          r(x-1,y+size-6,4,10,sample(['d04f39','a49b8f','efb349'],rand()))
          r(x-2,y,6,1,paper)
          r(x,y+6,1,size-11,paper)
        }
      }else{
        r(0,0,w,h,'304250')
        for(let x=0;x<w;x+=3)r(x,0,1,h,'273740')
        for(let x=0;x<w;x+=16){
          const y=19+rand()*7
          r(x+1,y,14,32,black);r(x+2,y+1,12,30,'9ca49b')
          r(x+2,y+1,12,4,sample(palette,rand()));r(x+5,y-1,4,3,steel)
          for(let k=0;k<3;k++){
            const u=x+4+3*k;r(u,y+9,2,11,paper);r(u,y+8,2,6,k===1?'479391':'dc5e3f')
            r(u,y+21,1,3,blue);r(u-1,y+24,2,1,blue)
          }
        }
      }
      rail(0,60,w)
      for(let x=0;x<w;x+=22){
        const col=sample(palette,rand())
        r(x+1,74,19,14,black);r(x+2,74,17,10,col)
        r(x+2,74,17,1,paper);r(x+6,77,10,4,paper);r(x+9,78,5,2,wood)
      }
      rail(0,85,w)
    }else if(kind==='fish'){
      r(0,0,w,h,'324459')
      for(let x=0;x<w;x+=16)for(let y=0;y<h;y+=13)r(x,y,15,12,rand()>.5?'507881':'5e8180')
      const n=Math.max(2,Math.floor(w/31))
      for(let i=0;i<n;i++){
        const x=(i+.5)*w/n
        label(sample(['あじ','鯛','地蛸','かつお','いわし','しらす'],rand()),x,28,26,12,blue,ivory)
        r(x-3,20,6,3,pink)
      }
      for(let y=49;y<h;y+=28){
        r(0,y,w,24,'87b6c0')
        for(let j=0;j<w;j++)r(rand()*w,y+rand()*22,2,2,'b6dbd8')
        for(let x=-4;x<w;x+=21){
          const col=sample([blue,'54758b','b8675b','559495'],rand())
          shape([[x+8,y+4],[x+13,y+4],[x+17,y+10],[x+11,y+18],[x+6,y+17],[x+4,y+11]],col)
          shape([[x+8,y+16],[x+6,y+21],[x+14,y+21],[x+10,y+16]],col)
          r(x+12,y+6,2,2,ivory);r(x+13,y+7,1,1,black)
          line(x+6,y+8,x+7,y+14,'b4cbd3',2)
        }
        rail(0,y+23,w,steel)
      }
    }else if(tenant==='produce'){
      // Wooden fruit crates, handwritten cards and alternating green grocer
      // stripes. Fruit is packed in rows to read clearly through mullions.
      for(let y=13;y<h;y+=38){
        for(let x=-6;x<w;x+=34){
          const n=Math.floor(rand()*5),cx=x+17
          r(x+1,y,32,31,oak);r(x+3,y+2,28,22,wood);r(x+1,y,32,2,tan)
          for(let k=0;k<3;k++)for(let j=0;j<3;j++){
            const u=x+5+k*8+Math.round(rand()*2),v=y+3+j*7
            r(u,v,6,6,['cd4739','7ba656','e89c37','85a643','b75d6c'][n])
            r(u+1,v-1,4,1,'42704b');r(u+1,v+1,2,2,['ff9b67','c9e18a','ffdc73','bad585','e6a4a7'][n])
          }
          label(['りんご','菜','みかん','青梅','もも'][n],cx,y+28,24,9,black,paper)
        }
        rail(0,y+33,w)
      }
    }else if(tenant==='sake'){
      for(let y=9;y<h;y+=36){
        for(let x=1;x<w;x+=14){
          const tint=sample(['45544a','334553','854d31','4c674d'],rand())
          r(x+1,y+9,11,20,tint);r(x+3,y+7,7,2,tint);r(x+4,y,5,8,tint)
          r(x+4,y,5,3,rand()>.5?gold:'e4d6a6')
          r(x+2,y+10,1,16,'b6b495')
          label(sample(['雪','酒','梅'],rand()),x+7,y+18,9,11,black,rand()>.5?paper:'deb565')
        }
        rail(0,y+29,w)
      }
    }else if(tenant==='buttons'){
      r(0,0,w,h,'885457')
      for(let y=8;y<h;y+=27){
        for(let x=2;x<w;x+=19){
          r(x,y+2,16,24,paper);r(x+2,y+4,12,2,wood)
          const color=sample(palette,rand())
          for(let i=0;i<2;i++)for(let j=0;j<2;j++){
            r(x+2+i*7,y+8+j*8,5,5,color)
            r(x+3+i*7,y+9+j*8,1,2,black);r(x+5+i*7,y+9+j*8,1,2,black)
          }
        }
      }
    }else if(tenant==='pharmacy'||kind==='mart'&&tenant!=='rice'){
      const rx=tenant==='pharmacy'
      if(rx)r(0,0,w,h,'7a9d9c')
      for(let y=11;y<h;y+=29){
        for(let x=2;x<w;){
          const span=9+Math.floor(rand()*13),hi=15+Math.floor(rand()*8)
          const col=sample(rx?['c0524d','469178','457da0','b68a55']:palette,rand())
          r(x,y+23-hi,span-1,hi,rx?ivory:col)
          r(x,y+23-hi,span-1,5,rx?col:paper)
          if(rx){r(x+span/2-1,y+30-hi,2,6,col);r(x+span/2-3,y+32-hi,6,2,col)}
          else {r(x+2,y+14,span-5,4,ivory);r(x+2,y+20,span-4,1,paper)}
          r(x+span-3,y+28-hi,2,hi-5,rx?'b3c3b3':wood)
          x+=span
        }
        rail(0,y+23,w,rx?steel:tan)
      }
    }else if(kind==='tea'||tenant==='rice'){
      const rice=tenant==='rice'
      for(let y=14;y<h;y+=35){
        const gap=rice?24:18
        for(let j=0;j<w;j+=gap){
          const k=j/gap,x=j+gap/2,col=sample(['a44332','657a43','776b3c','443e3e'],rand())
          if(rice){
            shape([[j+3,y+4],[j+18,y+4],[j+21,y+26],[j+2,y+26]],paper)
            r(j+4,y+2,14,3,'bb8456')
            label(k%2?'米':'新米',x,y+14,17,13,col,paper)
            r(x-7,y+21,14,2,col)
          }else{
            r(j+2,y+3,15,25,black);r(j+3,y+3,12,25,col)
            r(j+2,y,14,3,gold);r(j+4,y,7,1,ivory)
            r(j+4,y+4,1,21,tan);r(j+3,y+25,12,1,gold)
            label(k%3===0?'新':'茶',x,y+13,10,11,wood,paper)
          }
        }
        rail(0,y+27,w)
      }
    }else if(tenant==='wash'){
      r(0,0,w,h,'7697a7')
      for(let y=15;y<h;y+=41)for(let x=0;x<w;x+=37){
        r(x,y,36,39,'c9d7cf');r(x+2,y+2,32,6,blue)
        r(x+4,y+3,9,4,'5dbeb8');r(x+29,y+3,3,3,pink)
        for(const [radius,color] of [[14,black],[13,steel],[10,'36445a']] as const)
          for(let j=-radius;j<=radius;j++){
            const u=Math.round(Math.sqrt(radius*radius-j*j))
            r(x+18-u,y+23+j,2*u+1,1,color)
          }
        r(x+11,y+24,12,5,'8c93b1');r(x+13,y+27,10,3,'ba9998')
        line(x+12,y+19,x+15,y+16,ivory,2)
      }
    }else if(kind==='laundry'){
      r(0,0,w,h,'899dad')
      for(let j=0;j<w;j+=26){
        const x=j+13,c=sample(['cbb1aa','d5e6e8','937b91','6393a5','e2d3c9'],rand())
        line(x,23,x,29,black)
        shape([[x,29],[x+12,38],[x+10,63],[x+7,64],[x+6,83],[x-9,83],[x-9,61],[x-11,64],[x-12,39]],c)
        line(x-4,34,x,42,ivory);line(x+4,34,x,42,ivory);line(x,42,x,82,steel)
        r(x-1,27,5,9,ivory);r(x,28,2,4,pink)
        for(let i=0;i<4;i++)r(x+1,46+i*7,1,1,wood)
      }
      rail(0,18,w,steel);rail(0,86,w,steel)
    }else if(kind==='clinic'){
      r(0,0,w,h,'d3ccab')
      r(0,14,w,5,'508b7e')
      r(0,82,w,h,'7eaaa3')
      const x=w/2
      r(x-37,27,74,44,'45706c');r(x-35,29,70,40,ivory)
      label('診 療 時 間',x,35,61,10,'365460')
      r(x-32,42,64,1,'365460')
      for(let i=0;i<3;i++)for(let k=0;k<7;k++)r(x-31+9*k,46+i*7,6,4,k===6?pink:'4a918b')
      for(let j=0;j<w;j+=14)r(j,77,13,1,steel)
    }else if(kind==='inn'){
      r(0,0,w,h,wood)
      for(let y=0;y<h;y+=16)for(let x=0;x<w;x+=12)
        r(x+1,y+1,10,14,sample(['df9e60','eeb970','d79858'],rand()))
      for(let x=0;x<w;x+=41)r(x,0,4,h,black)
      r(0,74,w,12,wood);rail(0,73,w)
      label('御 宿',w/2,37,43,19,ivory,black)
    }else{
      const egg=tenant==='egg'
      const names=menu[tenant]??['地魚丼','焼き魚','天ぷら','定食']
      for(let j=0;j<w;j+=25){
        r(j+2,11,21,37,paper)
        const s=names[Math.floor(j/25)%names.length]
        for(let k=0;k<s.length;k++)label(s[k],j+12,16+k*Math.min(8,33/s.length),17,s.length>4?8:10,black)
        r(j+15,41,5,4,pink)
      }
      rail(0,49,w)
      for(let y=56;y<h;y+=26)for(let j=0;j<w;j+=29){
        r(j+1,y+16,27,3,'bbcacc')
        if(egg){
          for(let i=0;i<3;i++){
            const u=j+i*8
            r(u+2,y+5,7,11,'d28b31');r(u+3,y+6,6,7,'f4ce70')
            line(u+5,y+7,u+7,y+10,'fcecb5')
          }
        }else if(tenant==='onigiri'){
          shape([[j+3,y+16],[j+9,y+3],[j+14,y+2],[j+20,y+16]],ivory)
          r(j+7,y+9,9,7,blue)
        }else if(tenant==='dumplings'||tenant==='grill'){
          for(let k=0;k<3;k++){
            const x=j+3+k*8
            if(tenant==='grill'){
              r(x+2,y+2,1,14,paper)
              for(let j=0;j<3;j++){r(x,y+4*j,6,4,oak);r(x+1,y+4*j,4,3,j%2?gold:'c37d52')}
            }else{
              shape([[x,y+15],[x+1,y+7],[x+4,y+5],[x+7,y+14]],paper)
              r(x+1,y+13,6,2,gold);r(x+2,y+8,1,4,'dab174')
            }
          }
        }else{
          const tint=tenant==='soba'?blue:tenant==='gyudon'?pink:ivory
          shape([[j+2,y+7],[j+26,y+7],[j+21,y+15],[j+8,y+15]],tint)
          r(j+6,y+13,16,2,tenant==='soba'?steel:oak);r(j+9,y+15,10,2,black)
          r(j+3,y+5,22,4,tenant==='soba'?wood:paper)
          r(j+6,y+4,15,3,tenant==='curry'?'ab602d':tenant==='kaisendon'?pink:tenant==='soba'?tan:'bf7442')
          for(let k=0;k<5;k++)r(j+5+rand()*16,y+3+rand()*3,3,2,k%2?'8a9f56':ivory)
        }
      }
    }
    // Reflection of the light box and a sliver of the key-side jamb.
    r(0,0,w,6,black);r(0,6,w,2,oak)
    r(w*.2,6,w*.6,2,ivory)
    r(0,0,2,h,black);r(w-2,0,2,h,black)
  },kind==='fish'||kind==='clinic'?.337:.479)
}

export function stockWall(b:Kit,m:Volume,span:number,height:number){
  switch(trade(m.lot)){
    case 'ramen':return stall(0,.648)
    case 'clothes':return shelf(2,.654)
    case 'sound':case 'luthier':return stall(1,.641)
    case 'florist':return stall(2,.698)
  }
  switch(m.lot.kind){
    case 'bakery': return stall(5,.725)
    case 'cafe': return shelf(3,.741)
    case 'books': return shelf(1,.665)
    case 'records': return shelf(0,.712)
    case 'nursery': return stall(2,.616)
    default:return painted(b,m,span,height)
  }
}
