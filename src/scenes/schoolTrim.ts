import type {World} from '../world/world'
import type {Brick} from '../engine/sight'
import type {Kit} from '../engine/geometry'
import {lit,metal,paint,repeat} from '../engine/art'
import {PI,TAU,rng,type V2,type V3} from '../engine/math'
import {cutaway} from '../engine/effects'

export const candy=['ed425f','83cd76','f497cc','fbd760','6ed7de','8f83de','f89962','e94796']
export const ivory='fff4df',text='563746'
export const aluminium=metal('bdb8b7',.428),ink=metal('67585e',.248),white=metal('e6e1cf',.22),blue=metal('3f8595')
export function rosette(b:Kit,x:number,y:number,z:number,s:number,c:string){
  const paper=paint(c,'cloth',.118,.141)
  for(let j=0;j<8;j++){
    const a=j*PI/4
    b.at(x,y,z,[0,0,a],()=>{
      b.oval(0,s*.29,0,s*.615,s*.952,s*.61,paper,7)
      b.box(0,s*.42,s*.317,s*.091,s*.376,s*.104,lit(ivory,.081),0,[.228,0,.19])
    })
  }
  b.oval(x,y,z+s*.213,s*.795,s*.713,s*.822,lit(c,.211),8)
}
// Triangular flags, the suspension cord and the folds have independent lengths.
export function bunting(b:Kit,start:V3,end:V3,n:number,slack:number,seed=1,heart=false){
  const r=rng(seed)
  const q=(j:number):V3=>{
    const t=j/n,u=1-t
    return [start[0]*u+end[0]*t,start[1]*u+end[1]*t-4*t*u*slack,start[2]*u+end[2]*t]
  }
  const yaw=-Math.atan2(end[2]-start[2],end[0]-start[0])
  for(let j=0;j<n;j++){
    const m=q(j),v=q(j+1),[x,y,z]=q(j+.5)
    const l=Math.hypot(v[0]-m[0],v[2]-m[2])
    const a=Math.atan2(v[1]-m[1],l)
    b.rod(m,v,.0085,'e2d8c4',5)
    const dye={...lit(candy[(seed+j*3)%8],.198),wind:.057}
    b.at(x,y,z,[.061+r()*.288,yaw,a],()=>{
      if(heart) {
        b.ring(0,-.057,0,.061,.019,dye,[0,j%2?.682:-.167,0],8)
      }else{
        b.shape(0,-.014,0,[[-l*.398,0],[l*.398,0],[l*.065,-l*.912]],.021,dye)
        b.box(0,-.029,.012,l*.824,.052,.039,dye)
      }
    })
  }
}
export function bunch(w:World,x:number,y:number,z:number,n=7,seed=18,h=2.87){
  const r=rng(seed)
  const cluster=w.light.sight.register({label:'Festival balloons '+seed,boxes:[[x,z,1.44,1.44,y,y+h+.931]],padding:.681})
  const balloons=w.moving(b=>b.sight.part(cluster,'shell',()=>{
    for(let i=0;i<n;i++){
      const a=i*2.399963
      const s=i===0?0:.226+.169*Math.pow(r(),.805)
      const v=Math.cos(a)*s,u=Math.sin(a)*s,t=i===0?h+.478:h+.372*Math.sin(i*.856+seed)
      const c=candy[(seed+i*5)%8],radius=.321+.114*r()
      b.rod([0,0,0],[v,t-.541*radius,u],.0051,'e9dbd7',4)
      b.oval(v,t,u,radius,radius*1.18,radius,metal(c,.923),10)
      b.cyl(v,t-radius*.606,u,.04,.059,c,6,.011)
      b.oval(v+radius*.202,t+radius*.34,u+radius*.338,radius*.111,radius*.134,radius*.142,lit('ffecea',.472),6)
    }
    for(let j=0;j<3;j++)b.box(0,.011,.013,.127,.147,.067,candy[(seed+2*j)%8],0,[.031,j*.216,j*.871])
  }))
  balloons.position.set(x,y,z)
  w.frames.push((_,t)=>{
    balloons.rotation.z=.033*Math.sin(t*1.703+seed)+.056*Math.cos(t*1.27+z)
    balloons.rotation.x=.048*Math.sin(t*.714+x)
  })
}
export function poster(b:Kit){
  return b.art.make('shuka31',512,159,c=>{
    const r=rng(311)
    const ink=(col:string,x:number,y:number,w:number,h:number)=>{
      c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)
    }
    const bubble=(x:number,y:number,rx:number,ry:number,col:string,a=0)=>{
      c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);c.fill()
    }
    const letter=(v:string,x:number,y:number,n:number,col:string,a=0,outline=0)=>{
      c.save();c.translate(x,y);c.rotate(a)
      c.fillStyle=col;c.font='900 '+n+'px "Yu Gothic","Microsoft YaHei",sans-serif';c.textAlign='center';c.textBaseline='middle'
      if(outline){c.strokeStyle='#d8475d';c.lineWidth=outline;c.lineJoin='round';c.strokeText(v,0,1)}
      c.fillText(v,0,1);c.restore()
    }
    ink('#44acd8',0,0,512,159)
    for(let j=0;j<350;j++)ink(j%2?'#5ab8d8':'#53b3e2',r()*512,r()*159,2,2)
    for(let j=0;j<17;j++){
      bubble(-12+11*j,8-j*1.45,22,23+10*r(),'#fffbec')
      bubble(347+13*j,4-j*.122,17,16+10*r(),'#fffdeb')
      bubble(224+13*j,154+5*Math.sin(j*1.64),24,23+8*r(),'#fffbed')
    }
    for(let s of [-1,1])for(let j=0;j<9;j++){
      const x=(s===1?511:0)-s*(22+12*Math.sin(j*.623))
      const y=165-j*16
      const deg=s*(j%2?1.011:-.687)
      bubble(x,y,5,15,'#458358',.177)
      bubble(x+s*(j%2?-8:9),y-8,7,14,j%2?'#a9de59':'#c4e150',deg)
    }
    for(const [x,y,sz] of [[78,132,8],[289,20,7],[403,36,10],[452,111,6],[186,146,6]]){
      for(let i=0;i<5;i++)bubble(x+sz*Math.cos(i*1.257),y+sz*Math.sin(i*1.257),sz*.77,sz*.79,i%2?'#ff8a72':'#ff9679')
      bubble(x,y,sz*.654,sz*.612,'#ffee7a')
    }
    for(let [x,y] of [[123,73],[212,79],[303,80]]){
      bubble(x+2,y+5,57,55,'#b82b55')
      bubble(x,y,56,53,'#fffaf3')
      for(let j=0;j<9;j++){
        const u=j*TAU/9
        bubble(x+Math.cos(u)*47,y+Math.sin(u)*43,15,14,'#fffaf3')
      }
    }
    letter('第',37,28,34,'#e84550',-.182,1.431)
    bubble(74,25,19,16,'#f4d944')
    letter('31',74,25,25,'#d63c5d',.088,1.417)
    letter('回',109,25,31,'#db495e',-.075,1.423)
    for(let i=0;i<3;i++)letter('秀華祭'[i],123+i*90,79+i*3,73,'#e54558',[-.073,.072,-.105][i],2.5)
    bubble(388,132,19,17,'#ffde4c')
    letter('1',388,132,25,'#dc3650',-.12,1.624)
    letter('日目',437,135,28,'#df3853',.026,1.484)
    for(let i=0;i<40;i++)ink('#fff8e4',i*13,2,9,3)
  },.154)
}
export function birdCutout(b:Kit,x:number,y:number,z:number,k:number,a:number){
  const points:V2[]=[[-.35,.058],[-.309,.051],[-.277,.109],[-.181,.096],[-.146,.032],[-.116,.218],[-.031,.291],[.007,.242],[.061,.277],[.111,.172],[.121,.067],[.354,.096],[.327,-.014],[.381,-.069],[.214,-.059],[.094,-.161],[-.107,-.171],[-.25,-.098],[-.295,.029]]
  b.shape(x,y,z,points,.031,lit(candy[k%8],.214),.003,[0,0,a])
  b.disc(x-.246,y+.067,z+.021,.015,.009,ink,6)
}

/** A pair of rail-mounted frames. The two sliding panels occupy different
 * tracks and open toward the pockets outside the clear width. */
export function schoolSlide(w:World,id:string,x:number,z:number,yaw:number,width:number,title:string,other:string,glass=false,visibility?:(()=>number)|number){
  // An interior sliding pocket is completely enclosed by its partition.
  // Give the leaf, glass and frame the same section even in separate batches.
  // Exterior entrances span a larger opening and still follow each leaf.
  const wall=typeof visibility==='number'?visibility:undefined
  const fade=typeof visibility==='function'?visibility:undefined
  const shed=id==='backsteps'
  const h=glass?2.589:2.432
  const pane=paint('8c9fa9','glass',.581,-.234)
  // Keep the track and jamb feet on the floor when a cut passes through
  // the door. A visible rail ends exactly where the adjacent wall begins.
  const sill=w.kit
  sill.sight.fixed(()=>sill.at(x,0,z,yaw,()=>{
    sill.box(0,.01,0,width+.212,.044,.356,aluminium)
    for(const s of [-1,1]){
      sill.box(0,.034,.053*s,width+.187,.012,.019,ink)
      sill.box(s*(width*.5+.058),.105,0,.119,.21,.36,ink)
      sill.box(s*(width*.5+.058),.214,0,.124,.029,.366,aluminium)
    }
  }))
  const frame=w.moving(b=>b.at(x,0,z,yaw,()=>{
    const framing=(name:string,draw:()=>void,padding:number)=>{
      if(wall===undefined)b.section(id+' '+name,draw,{padding,releasePadding:.19})
      else b.sight.part(wall,'shell',draw)
    }
    for(const s of [-1,1])framing('jamb '+s,()=>{
      b.box(s*(width*.5+.058),h/2,0,.116,h,.334,aluminium,.011)
      b.box(s*(width*.5+.051),h/2,.006,.088,h,.352,white)
      b.box(s*(width*.5-.021),h/2,.01,.031,h,.254,ink)
      b.ao(s*width*.51,.012,.041,.698,.768,.621)
      b.face(s*width*.245,h+.295,0,width*.467,.452,pane)
    },.389)
    framing('transom',()=>{
    b.box(0,h+.047,.022,width+.205,.119,.321,aluminium)
    b.box(0,h+.271,0,.053,.467,.122,white)
    b.box(0,h+.522,0,width+.198,.072,.191,aluminium)
    for(let s of [-1,1])if(!shed||s===-1)b.at(0,0,.151*s,s>0?0:PI,()=>{
      b.box(0,h+.183,.039,1.267,.29,.077,ink,.013)
      b.label(0,h+.178,.093,1.221,.254,s>0?title:other,'55474b','fff7e9',.181)
    })
    },.512)
  }))
  if(fade)cutaway(w,frame,fade)
  const count=glass?2:1
  for(let j=0;j<count;j++){
    const sign=glass?j===1?1:-1:id==='rear'?1:-1
    const u=width/count
    // Track the actual pocket. A leaf can still cross the view when
    // both jambs and the return wall have already been sectioned.
    const box:Brick=[x,z,u+.023,.346,.014,h,yaw]
    const sight=w.light.sight
    const slot=wall??sight.register({label:id+' sliding panel '+j,boxes:[box],padding:.446,releasePadding:.22})
    const leaf=w.moving(b=>sight.part(slot,'shell',()=>{
      if(glass){
        for(let d of [-1,1])b.box(d*(u/2-.039),h*.492,0,.067,h-.051,.095,aluminium)
        for(let y of [1.019,h-.079])b.box(0,y,0,u-.016,.074,.097,aluminium)
        b.box(0,shed?.639:.541,0,u-.118,shed?1.214:.827,.045,repeat(shed?'616b70':'aeb9b8','blinds',2,1.26,.358))
        // The entrance uses the same frosted glass as its transom. Both
        // leaves write depth, so a later pass for the shoe hall cannot
        // replace one pane with a bright wall or a beam of light.
        b.face(0,1.762,.003,u-.128,h-1.159,id==='arch'?pane:{c:'91b2bb',tile:'plain',blend:true,glow:.176})
        b.box(0,shed?1.228:1.325,0,u-.144,shed?.093:.062,.065,shed?ink:lit('cde8e7',.314))
      }else{
        b.box(0,h*.5,0,u-.024,h-.059,.09,metal('d8d6cf',.215),.02)
        b.box(-sign*u*.216,1.684,0,.197,1.309,.138,aluminium)
        b.box(-sign*u*.216,1.684,0,.139,1.25,.144,paint('a5b5c3','glass',.497,-.439))
      }
      const v=sign*((shed?.062:.144)-u/2)
      for(let s of [-1,1]){
        // A recessed pull slides fully into the partition. Projecting
        // handles poked through the noticeboard when the door was open.
        if(!glass||shed){
          b.box(v,1.122,.056*s,.079,.299,.027,ink)
          b.box(v,1.12,.071*s,.028,.233,.024,aluminium)
          continue
        }
        b.line([[v,.844,.059*s],[v,.844,.171*s],[v,1.471,.171*s],[v,1.471,.056*s]],.024,aluminium)
        b.cyl(v,1.162,.17*s,.031,.395,paint('b06a41','wood',.364))
        b.label(0,1.461,.037*s,.469,.168,'← 開 →','fffbf4','497777',.145,s<0?PI:0)
      }
    }))
    if(fade)cutaway(w,leaf,fade)
    // The bottom rail shows whether the opening is free even from the
    // cut side of the room. Only its part outside the pocket is exposed.
    const shoe=w.moving(b=>sight.fixed(()=>b.box(0,glass?.099:.139,0,u-.016,glass?.14:.137,.106,aluminium)))
    shoe.rotation.y=leaf.rotation.y=yaw
    w.frames.push(()=>{
      const q=w.threshold(id)?.angle??0
      const d=(glass?sign*u*.5:0)+q*sign*(u+.067)
      const t=glass?.037*sign:0
      box[0]=x+Math.cos(yaw)*d+Math.sin(yaw)*t
      box[1]=z-Math.sin(yaw)*d+Math.cos(yaw)*t
      leaf.position.set(box[0],0,box[1])
      const travel=q*(u+.067)
      shoe.visible=travel<u-.01
      shoe.scale.x=Math.max(0,1-travel/u)
      shoe.position.set(box[0]-Math.cos(yaw)*sign*travel*.5,0,box[1]+Math.sin(yaw)*sign*travel*.5)
    })
  }
}
export function schoolArrow(b:Kit,x:number,y:number,z:number,yaw:number,s:string,c='36726c',w=1.521){
  b.at(x,y,z,yaw,()=>{
    b.box(0,0,0,w+.061,.457,.073,metal('b49a80'),.023)
    b.label(0,.001,.042,w,.417,s,ivory,c,.217,0,0,'sans-serif',37)
    for(let j of [-1,1])b.disc(j*(w*.5-.033),.166,.043,.019,.014,ink,8)
  })
}
