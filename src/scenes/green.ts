import type {Kit} from '../engine/geometry'
import { type Dye,paint } from '../engine/art'
import { half,PI,TAU,rng,sample,type V3 } from '../engine/math'
import { patch } from './textiles'

// Crop at the transparent gutters, keeping the native leaf silhouettes.
const boxes=[[8,20,493,448],[526,13,474,482],[1029,29,500,447],
             [114,513,273,500],[512,621,504,305],[1041,537,464,452]]
export function foliage(i:number,c='ffffff',wind=.035,lum=.07):Dye{
  const [x,y,w,h]=boxes[i]
  return {c,tile:'crowns',rect:[x/1536,1-(y+h)/1024,w/1536,h/1024],wind,glow:lum}
}
export function pot(b:Kit,x:number,y:number,z:number,size:number,c='d7b598',i=5){
  b.at(x,y,z,0,()=>{
    b.lathe(0,0,0,[[.122,.016],[.152,.027],[.182,.252],[.2,.27],[.2,.309],[.168,.313],[.151,.247]],paint(c,'cloth',.135),13)
    b.cyl(0,.269,0,.168,.029,'594138')
    b.ring(0,.009,0,.179,.019,c,[half,0,0],16)
    const top=i===3?.841:i===4?.438:.629
    for(let j=0;j<3;j++)b.face(0,.261+top/2,0,i===3?.454:.763,top,foliage(i,j?'d1ddcc':'ffffff',.009),j*1.136,(j-1)*.153)
    b.ao(0,.003,0,.725,.602,.68)
  },size)
}
export function bouquet(b:Kit,x:number,y:number,z:number,h:number,c='e9e6db',seed=64){
  b.at(x,y,z,0,()=>{
    b.lathe(0,0,0,[[.14,0],[.157,.14],[.085,.363],[.057,.477],[.079,.491],[.071,.504],[.056,.491]],paint(c,'cloth',.21))
    const r=rng(seed)
    for(let i=0;i<12;i++){
      const a=i*2.4,rad=.056+r()*.266
      const x=rad*Math.sin(a),z=rad*Math.cos(a),h=.757+r()*.301
      b.rod([0,.483,0],[x,h,z],.009,'557348',5)
      b.oval(x*.52,.481+(h-.45)*.491,z*.52,.068,.235,.099,'4b7c57',6,[.059,a,1.09])
      b.at(x,h,z,[0,a,.177],()=>{
        const c=sample(['fff2ce','fb91b7','cc5077','da6c83','fad1cc'],r())
        for(let i=0;i<4;i++)b.oval(.063*Math.sin(i*half),.023,.065*Math.cos(i*half),.107,.096,.11,c,6)
        b.oval(0,.059,0,.09,.079,.083,'ffb748',6)
      })
    }
    b.ao(0,.004,0,.507,.438,.687)
  },h)
}
export function wreath(b:Kit,x:number,y:number,z:number,r:number,seed=1){
  b.at(x,y,z,0,()=>{
    b.ring(0,0,0,r,.022,'5b6544')
    const rand=rng(seed)
    for(let i=0;i<27;i++){
      const a=TAU*i/27
      b.oval(Math.cos(a)*r,Math.sin(a)*r,.029,.047,.114,.073,sample(['56745a','698b59','a1b269','8c8a55'],rand()),6,[0,0,a+.491])
      if(i%3===0){
        for(let j=0;j<4;j++){
          b.oval(Math.cos(a)*r+.031*Math.cos(j*half),Math.sin(a)*r+.031*Math.sin(j*half),.079,.072,.062,.058,i%2?'d07f97':'fff0d2',6)
        }
        b.oval(Math.cos(a)*r,Math.sin(a)*r,.113,.034,.034,.026,'e2b44d',6)
      }
    }
    b.rod([-.172,-r-.083,.101],[.018,-r+.062,.091],.041,'a54556',5)
    b.rod([.163,-r-.093,.091],[-.037,-r+.046,.099],.043,'c84c5d',5)
  })
}

/** Each crown is several curved cutouts around a branching armature.
 * Pitching the top clusters toward the sun keeps shadows perforated. */
export function tree(b:Kit,x:number,y:number,z:number,h:number,seed=1,type=0,spread=.9,bedWidth=Infinity){
  const r=rng(seed*133+11)
  b.at(x,y,z,0,()=>{
    const bark=paint(type===1?'967c62':'ba9984','bark')
    const lean=(r()-.5)*.136
    const hip:V3=[lean*.58,.296,.008]
    b.rod([0,-.051,0],hip,.045,bark,11,.027)
    b.rod(hip,[lean,.604,-.027],.032,bark,9,.016)
    for(let i=0;i<7;i++){
      const a=i*TAU/7
      b.rod([0,.046,0],[.084*Math.sin(a),.004,.08*Math.cos(a)],.031,bark,5,.007)
    }
    const count=9
    for(let i=0;i<=count;i++){
      const a=i*2.401
      const radius=.233*spread*(.74+.26*r())*(1-i/count)
      const dx=Math.sin(a)*radius,dz=Math.cos(a)*radius
      const h=.485+.348*i/count+r()*.066
      const start:V3=[lean*.617,.328+.162*r(),-.006]
      const mid:V3=[dx*.593+lean,h*.821,dz*.541]
      const end:V3=[dx+lean,h,dz]
      b.rod(start,mid,.017,bark,7,.011)
      b.rod(mid,end,.011,bark,7,.005)
      b.rod(mid,[dx*1.434+lean,h-.034,dz*.725],.008,bark,7,.003)
      const u=(.293+r()*.132)*spread
      const col=i<3?'9dbb9a':i<6?'d3deb7':'fff7ca'
      const k=i%5===3?2:i===count?0:(i+type)%2
      b.at(...end,[-.121-r()*.547,r()*1.395-.725,r()*.447-.237],()=>{
        patch(b,5,3,(s,t)=>[(s-.5)*u,(t-.5)*u*.84,.069-.136*((s-.5)**2+(t-.5)**2)],foliage(k,col,.043))
        b.face(.021,.023,-.021,u*.969,u*.936,foliage((k+2)%3,col,.033),a+.374,.049,-.329)
        b.face(0,.029,-.032,u*.91,u*.791,foliage(k,col,.036),a,.127,-1.231)
      })
    }
    const contact=Math.min(.784,bedWidth/h)
    b.ao(0,.003,0,contact,Math.min(contact,.618),.625)
    b.ao(0,.004,0,Math.min(contact,.324),Math.min(contact,.216),.767)
  },h)
}
export function evergreen(b:Kit,x:number,y:number,z:number,h:number,seed=42){
  const r=rng(seed*78+7)
  b.at(x,y,z,r()*.651-.32,()=>{
    b.rod([0,0,0],[0,h*.6,0],.038*h,'6a5143',7,h*.012)
    for(let j=0;j<4;j++)b.face(0,h*(.5-j*.018),0,h*.418,h*(1-.043*j),foliage(3,j?'aacda6':'c4dfa8',.027),j*.775,(r()-.5)*.102,-.034)
    b.ao(0,.002,0,h*.596,h*.644,.749)
  })
}
export function hedge(b:Kit,x:number,y:number,z:number,w:number,h:number,flowers=false,seed=37,d=.537){
  const n=Math.max(1,Math.ceil(w/(h*1.075))),r=rng(seed)
  b.at(x,y,z,0,()=>{
    b.box(0,h*.292,0,w*.969,h*.581,d*.742,paint('49764c','grass'),.048)
    for(let i=0;i<n;i++){
      const h1=h*(.83+r()*.181)
      // The end sprays overlap inward. A deep planter used to place a
      // full depth-sized card across the pavement at its first tuft.
      const span=Math.min(w+.092,w/n*1.724)
      const at=n>1?(i/(n-1)-.5)*(w+.103-span):0
      const leaf=foliage(flowers?4:i%2,'dcedb4',.025)
      b.face(at,h1*.491,d*.304+(.085*r()),span,h1*1.157,leaf,r()*.4-.21,r()*.12-.06,-.218)
      b.face(at,h1*.675,0,span*.97,d*1.127,foliage(flowers?4:2,'cbe9a5',.024),0,r()*.185,-1.192)
      b.face(at,h1*.462,-d*.315,span*.94,h1*1.093,foliage(flowers?4:(i+1)%2,'a8d69b',.031),3.03+.194*(i%3),.046*Math.sin(i),-.112)
      const cross=half+Math.sin(i*1.81)*Math.min(.524,span/(2*d))
      b.face(at,h1*.463,-.028,d*1.062,h1*1.044,leaf,cross,0,-.108)
    }
    b.ao(0,.003,0,w,d,.526,true)
  })
}
export function verge(b:Kit,x:number,y:number,z:number,w:number,d:number,n:number,seed=16){
  const r=rng(seed)
  for(let i=0;i<n;i++){
    const h=.097+r()*.286
    const a=x+(r()-.5)*w,c=z+(r()-.5)*d
    const p={c:sample(['f5e09c','93bf96','deeed2','ccddae'],r()),tile:'tuft',wind:.018}
    b.face(a,y+h*.419,c,h*1.482,h,p,r()*.814-.418,r()*.206-.106)
    b.face(a,y+h*.41,c,h*1.14,h,p,half,.01)
  }
}

/** Off-camera trees on the cutaway side of a street. They remain visible
 * to the shadow map and share the same wind clock as the visible leaves. */
export function canopyShade(w:import('../world/world').World,x:number,z:number,width:number,height:number,seed=91){
  const r=rng(seed)
  const g=w.moving(b=>{
    for(let i=0;i<6;i++){
      const u=(i%3-1)*width*.316,v=(i<3?1:-1)*height*.331
      const size=width*(.364+.221*r())
      b.face(u,0,v,size,size*.879,foliage(i%3,'ffffff',.106),r()*PI,0,-half)
    }
  })
  g.traverse(m=>m.layers.set(1))
  w.tune(()=>{
    const s=w.light.common.sunDir.value
    g.position.set(x,0,z).addScaledVector(s,5.371/Math.max(.16,s.y))
  })
}

/** Broad horizontal sprays on the leeward side, short broken twigs on the seaward side. */
export function blackPine(b:Kit,x:number,y:number,z:number,h:number,seed=33,lean=.161,highCrown=false){
  const r=rng(seed)
  const bark=paint('9b7754','bark'),twig=paint('755c42','bark')
  b.at(x,y,z,r()*.27-.166,()=>{
    const spine:V3[]=[[0,0,0],[-lean*.18,.198,-.01],[lean*.22,.424,.028],[lean*.19,.589,.023],[lean*.81,.797,-.014],[lean,.924,.018]]
    // The trained pines by the path have a high, open crown. Leave the
    // narrow trunk, roots and their contact shadow in the depth buffer
    // when the player passes behind the broad upper branches.
    const stem=()=>{
      const width=highCrown?.72:1
      for(let j=0;j<5;j++){
        b.rod(spine[j],spine[j+1],(.044-j*.007)*width,bark,10,(.038-j*.007)*width)
        const p=spine[j+1]
        b.oval(...p,(.081-j*.014)*width,.086-j*.013,(.082-j*.013)*width,bark,8)
      }
      for(let j=0;j<7;j++){
        const a=TAU*j/7+.219*r()
        b.rod([0,.053,0],[.092*Math.cos(a),.001,.085*Math.sin(a)],.032*width,bark,7,.009)
      }
      b.ao(0,.002,0,.627,.54,.674)
    }
    if(highCrown)b.sight.fixed(stem)
    else stem()
    for(let j=0;j<10;j++){
      const start=spine[Math.min(5,Math.max(highCrown?3:2,2+Math.floor(j*.347)))]
      const angle=j*2.413+seed*.225
      const span=(.218+.094*r())*(1-.066*j)
      const dx=Math.cos(angle)*span,dz=Math.sin(angle)*span*.795
      const mid:V3=[start[0]+dx*.617,start[1]+.035+r()*.062,start[2]+dz*.719]
      const end:V3=[start[0]+dx,start[1]+.131-.041*r(),start[2]+dz]
      b.rod(start,mid,.018-j*.0008,twig,8,.009)
      b.rod(mid,end,.011,bark,7,.004)
      b.rod(mid,[end[0]+.058,end[1]-.055,end[2]-.047],.009,bark,7,.004)
      const size=.265+r()*.126
      for(let i=0;i<3;i++){
        const u=end[0]+(i-1)*.056,v=end[1]-(i===1?0:.021),d=end[2]+(r()-.5)*.074
        const col=j<3?i===1?'b7dfaf':'88bf9e':j<7?'d9f2b4':'edfca7'
        b.face(u,v,d,size*(.64+.113*i),size*(.25+r()*.124),foliage((j+i)%2,col,.048,.074),r()*.778-.389,.162*r()-.084,-.24)
        b.face(u,v,d,size*.793,size*.394,foliage((j+1)%2,col,.053,.062),r()*2-.991,.046,-1.111)
      }
    }
  },h)
}
