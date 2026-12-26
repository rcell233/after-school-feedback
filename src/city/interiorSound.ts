import type {Kit} from '../engine/geometry'
import {lit,paint,repeat,stall} from '../engine/art'
import {rng} from '../engine/math'
import {stock,shades} from './ochanoStock'
import {cypress,cream,iron,ink,tin,type Colours} from './housingStyle'

/** View through two panes of the isolated drum booth. The hatch, mixing
 * console, amp returns and control room remain real foreground geometry.
 * Integer brush strokes sit behind the second sheet of glass. */
function booth(b:Kit,a:boolean){
  return b.art.make('booth/'+Number(a),212,88,d=>{
    const r=rng(a?4171:7211)
    const pixel=(x:number,y:number,w:number,h:number,c:string)=>{
      d.fillStyle='#'+c
      d.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
    }
    const line=(x:number,y:number,u:number,v:number,c:string,size=1)=>{
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v))))
      for(let j=0;j<=n;j++)pixel(x+(u-x)*j/n,y+(v-y)*j/n,size,size,c)
    }
    const oval=(x:number,y:number,rx:number,ry:number,c:string)=>{
      for(let v=-ry;v<=ry;v++){
        const q=Math.round(rx*Math.sqrt(1-v*v/(ry*ry)))
        pixel(x-q,y+v,2*q+1,1,c)
      }
    }
    const fold='211b2a',brass='bd784a',chrome='c2b9b2',tea='ffeece'
    const shell=a?'b1554b':'4a8f98',shelf=a?'72504c':'484554'
    pixel(0,0,212,88,fold)
    for(let k=0;k<19;k++){
      const x=7+k*11
      pixel(x,8,9,57,k%2?'5a4144':shelf)
      pixel(x,9,1,56,k%2?'725450':'98674e')
      pixel(x,18,9,31,'3b3240')
      for(let j=1;j<30;j+=4)pixel(x+1,18+j,6,1,'2a2630')
    }
    pixel(0,59,212,29,shelf);pixel(0,62,212,1,brass)
    for(let i=0;i<6;i++){
      const y=7+Math.floor(r()*3),x=11+34*i
      pixel(x,y-3,20,4,'6d5457');pixel(x+2,y-1,16,2,'ffbd6f')
      pixel(x+5,y,11,1,tea)
      for(let j=0;j<8;j++)pixel(x+1+r()*19,y+2+r()*8,1,1,'8e634a')
    }
    for(let j=0;j<23;j++)line(j*10-4,63,106+(j*10-110)*1.4,87,'533d43')
    for(let j=0;j<3;j++)pixel(0,66+j*j*3,212,1,'825850')
    oval(103,77,62,7,'372832')
    for(const [x,y] of [[16,35],[164,28]]){
      pixel(x,y,28,42,fold)
      pixel(x+1,y+1,26,39,'3b3441');pixel(x+2,y+4,24,4,brass)
      for(let i=0;i<6;i++)pixel(x+4+i*4,y+5,2,2,fold)
      for(const j of [0,1])for(const k of [0,1]){
        oval(x+8+j*12,y+16+k*13,6,6,fold)
        oval(x+8+j*12,y+16+k*13,2,2,'514755')
      }
      pixel(x+9,y+21,10,2,tea)
    }
    const x=a?105:96
    for(const off of [-45,-22,24,40]){
      const q=x+off,y=off<0?27+Math.floor(r()*9):23+Math.floor(r()*11)
      line(q,y,q,68,'94939e')
      for(const j of [-1,1])line(q,61,q+j*8,74,chrome)
      oval(q,y,13,2,'e3a751');pixel(q-10,y-1,14,1,'ffe690')
      pixel(q-3,y-3,6,2,brass);pixel(q-1,y-5,2,2,fold)
      if(off===-45)oval(q,y+4,11,1,'ceb065')
    }
    for(const [u,y,r,h] of [[-28,46,12,15],[-12,35,11,13],[12,36,10,12],[27,49,13,10]]){
      pixel(x+u-r,y,r*2,h,shell)
      for(const j of [-1,0,1])pixel(x+u+j*(r-3),y+2,1,h-3,chrome)
      oval(x+u,y+h,r,2,'7e5448');pixel(x+u-r,y+h,2*r,1,chrome)
      oval(x+u,y,r,3,chrome);oval(x+u,y,r-1,2,'877179')
      pixel(x+u-r,y+2,r*2,1,tea)
    }
    oval(x,61,19,18,fold);oval(x,61,18,17,shell)
    oval(x,61,16,16,chrome);oval(x,61,14,14,fold)
    oval(x+6,68,3,3,'40334a')
    pixel(x-8,54,16,3,'f1d2b8');pixel(x-5,58,10,1,'c39271')
    for(const s of [-1,1]){
      line(x+s*15,62,x+s*23,77,chrome,2);pixel(x+s*23-3,77,6,2,fold)
    }
    for(const [u,v] of [[48,27],[151,21]]){
      line(u,v,u,68,'827985');line(u,62,u+9,77,chrome);line(u,62,u-8,77,chrome)
      line(u-4,v-2,u+24,v+10,chrome);line(u+21,v+8,u+29,v+11,fold,2)
    }
    if(!a){
      pixel(135,53,22,4,'765b50');pixel(135,54,22,1,tea)
      for(let j=1;j<=9;j++)pixel(135+j*2,55,1,1,fold)
      line(137,57,154,74,'322737');line(154,57,137,74,'322737')
    }
    d.fillStyle='rgba(162,212,239,.09)';d.fillRect(0,0,212,88)
    d.fillStyle='rgba(205,224,255,.08)'
    for(let y=0;y<88;y++){
      d.fillRect(62-y, y,18,1);d.fillRect(89-y,y,3,1)
      d.fillRect(205-y,y,31,1)
    }
    d.fillStyle='rgba(20,20,30,.24)'
    for(let i=0;i<3;i++){d.fillRect(0,i*2,212,2);d.fillRect(0,86-i,212,1)}
  },.507)
}

function equipmentBay(b:Kit,x:number,y:number,w:number){
  b.box(x,y+.538,.033,w,1.104,.067,iron)
  const n=Math.max(2,Math.floor(w/.592)),unit=w/n
  for(let j=0;j<n;j++){
    const u=x+(j-(n-1)/2)*unit
    b.box(u,y+.525,.074,unit-.034,1.013,.014,ink)
    for(let k=0;k<5;k++){
      const v=y+.107+k*.184
      b.box(u,v,.097,unit-.047,.164,.049,k===3?'8c806f':k%2?'383441':'4c505a')
      b.box(u-unit*.137,v,.121,unit*.508,.071,.017,k%2?lit('52948e',.773):'292435')
      for(const side of [0,1])b.disc(u+unit*(.208+side*.133),v,.125,.021,.024,side?tin:iron,6)
      b.face(u-unit*.249,v+.006,.134,unit*.192,.017,k%2?'cde4cb':lit('f17256',.741))
    }
  }
}

/** Counter-relative metering. The recessed acoustic window has a physical
 * aspect ratio close to 212/88, with cotton absorbers along its edges. */
export function soundWall(b:Kit,c:Colours,w:number,d:number){
  const work=c.tenant==='luthier',a=c.name.includes('録音')
  b.at(0,0,-d,0,()=>{
    b.face(0,1.641,.029,w-.063,2.062,repeat(work?'896551':'714d47','wood',w*.639,.947))
    if(work){
      const u=Math.min(2.288,w*.344),span=w-u-.386
      b.face(-w*.5+u*.5+.123,1.477,.048,u,1.964,stall(1,.524))
      b.box(u*.5,1.684,.034,span,1.495,.083,paint('4d443f','speaker',.23))
      b.box(u*.5,1.996,.092,span,.072,.071,iron)
      const n=Math.max(3,Math.floor(span/.872))
      for(let j=0;j<n;j++){
        const x=u*.5+(j-(n-1)*.5)*span/n
        b.box(x,1.996,.16,.073,.047,.176,tin)
        stock(b,x,1.131,.206,shades[(j*5+4)%shades.length],j%3===0?'single':j%3===1?'offset':'strat',j%2?.126:-.112,1.139)
      }
      b.label(u*.5,2.368,.126,1.688,.17,'楽器調整・修理',cream,'4c3530',.297,0,0,'serif',23)
      return
    }
    const glass=Math.min(3.223,w*.482),height=glass*88/212,y=1.689
    b.box(0,y,.054,glass+.237,height+.193,.111,cypress,.017)
    b.box(0,y,.123,glass+.067,height+.072,.047,iron)
    b.face(0,y,.151,glass,height,booth(b,a))
    b.box(0,y-height/2-.048,.176,glass+.291,.079,.091,cypress)
    const sideSpan=(w-glass)*.5-.241
    const rack=Math.min(sideSpan,a?1.144:1.361)
    const extra=Math.max(.135,sideSpan-rack+.037)
    for(const side of [-1,1]){
      const u=side*(glass*.5+.168+rack*.5)
      if(a||side<0)equipmentBay(b,u,.981,rack)
      else{
        b.face(u,1.507,.066,rack,1.064,stall(1,.42))
        for(const s of [-1,1])b.box(u+s*rack*.5,1.507,.105,.047,1.102,.081,tin)
      }
      b.box(u,2.094,.101,rack+.034,.054,.161,cypress)
      b.label(u,2.254,.098,rack-.017,.177,side===1?(a?'CONTROL':'受付'):(a?'STUDIO A':'B STUDIO'),cream,c.accent,.287,0,0,'sans-serif',23)
      const n=Math.max(2,Math.floor(extra/.134))
      for(let i=0;i<n;i++){
        const q=side*(w*.5-.102-(i+.5)*extra/n)
        b.box(q,1.733,.061,extra/n-.022,1.392,.114,i%2?'6f5051':ink)
      }
    }
  })
}
