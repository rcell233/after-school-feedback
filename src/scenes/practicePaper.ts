import type {Kit} from '../engine/geometry'
import {metal,paint} from '../engine/art'
import {half,PI,rng} from '../engine/math'

type Pen=CanvasRenderingContext2D

// Paint on the nearest-sampled paper atlas, including the rough edges of
// the coloured pencils. A tiny shape still has a recognisable silhouette.
function crayon(d:Pen){
  const box=(x:number,y:number,w:number,h:number,c:string)=>{
    d.fillStyle='#'+c;d.fillRect(x,y,w,h)
  }
  const oval=(x:number,y:number,w:number,h:number,c:string)=>{
    for(let i=-h;i<=h;i++){
      const span=Math.round(w*Math.sqrt(1-i*i/(h*h)))
      box(x-span,y+i,2*span+1,1,c)
    }
  }
  const animal=(x:number,y:number,k:number)=>{
    const pen='593b42',coat=['ffdd78','fffaf2','ee9891','ffc958'][k]
    if(k===0)for(let i=0;i<10;i++)oval(x+Math.round(Math.sin(i*.628)*13),y+Math.round(Math.cos(i*.628)*13),7,7,'a95d40')
    for(const s of [-1,1]){
      if(k===2){
        oval(x+6*s,y-12,4,10,coat)
        oval(x+6*s,y-13,1,6,'cf6174')
      }else{
        oval(x+10*s,y-11,4,4,k===1?pen:coat)
        if(k===3){box(x+5*s-1,y-19,3,9,coat);oval(x+5*s,y-19,2,2,'b66c40')}
      }
    }
    oval(x,y,14,13,coat)
    for(const s of [-1,1]){
      if(k===1)oval(x+6*s,y-2,4,5,pen)
      if(k===3)oval(x+5*s,y-9,3,2,'d67c42')
      oval(x+5*s,y-2,1,2,k===1?'fff8e1':pen)
      box(x+9*s-2,y+3,4,2,'e57761')
    }
    oval(x,y+5,7,4,k===3?'ffeab4':'fff8e2')
    oval(x,y+3,2,1,pen);box(x,y+4,1,3,pen)
    box(x-2,y+7,2,1,pen);box(x+1,y+7,2,1,pen)
  }
  return {box,oval,animal}
}

/** Animal sketchbook that Futari brings to the shirt-design meeting. */
export function sketchbook(b:Kit){
  const cover=b.art.make('Practice / sketchbook',96,120,d=>{
    const {box,oval,animal}=crayon(d)
    box(0,0,96,120,'fbd75b')
    for(let y=0;y<120;y++)box(0,y,Math.floor((120-y)*.79),1,'4c8bbe')
    box(50,0,46,51,'ee8992')
    animal(72,26,3);animal(30,55,1);animal(66,68,2);animal(26,96,0)
    for(const [x,y] of [[49,15],[86,48],[48,77],[85,108],[14,31]]){
      oval(x,y,5,2,'d44a3d');oval(x,y,2,5,'d44a3d');oval(x,y,2,2,'fcda61')
    }
    for(let j=0;j<4;j++){
      const x=12+j*9,y=13+j*5
      oval(x,y,9,9,'fff9ed')
      d.font='bold 13px sans-serif';d.fillStyle=j===1?'#3b9984':'#be4a5a'
      d.textAlign='center';d.textBaseline='middle';d.fillText('おえかき'[j],x,y+1)
    }
    box(0,0,4,120,'a9324c');box(4,0,1,120,'ffe6ca')
    box(55,99,27,12,'fffbda');box(58,103,18,2,'7597a2');box(58,107,15,1,'7597a2')
  })
  b.at(.344,.606,-.119,-.157,()=>{
    b.box(0,.013,0,.426,.026,.527,'e7c9a6')
    b.box(0,.014,0,.425,.014,.528,'ffefd3')
    b.flat(0,.029,0,.428,.535,cover)
    b.box(-.21,.017,0,.011,.034,.539,'aa4154')
    b.ao(.01,.001,.015,.669,.786,.518,true)
  })
}

/** Removable paper slip stuck to the outside of the moving fusuma. */
export function paperSeal(b:Kit){
  const seal=b.art.make('Practice / seal',40,114,d=>{
    const {box}=crayon(d)
    box(0,0,40,114,'f4dfba')
    box(2,2,36,110,'ac5248');box(3,3,34,108,'fff2cf')
    for(const y of [5,101])for(let i=0;i<4;i++){
      box(5+i*8,y,6,7,'ad4a41');box(7+i*8,y+2,4,5,'fff4d6')
    }
    d.textAlign='center';d.textBaseline='middle';d.font='bold 30px serif'
    d.fillStyle='#44292c';d.fillText('封',20,33);d.fillText('印',20,79)
    box(19,51,2,9,'b45649');box(18,59,4,4,'b45649')
    box(26,88,7,8,'c5604e');box(28,89,1,6,'f6cc96')
  })
  b.at(.372,1.626,.038,[0,0,-.035],()=>{
    b.face(0,0,0,.246,.7,seal)
    b.box(0,.341,.003,.093,.059,.009,'e2ca9e')
  })
}

/** A practice log with a hand-stamped grid and turnover wire binding.
 * No live date is implied. The marks are the history of one recording. */
export function practiceLog(b:Kit){
  const chart=b.art.make('Practice / 31 days',124,158,d=>{
    const {box,oval}=crayon(d),r=rng(1479)
    box(0,0,124,158,'fff3dd')
    for(let j=0;j<47;j++){
      const t=j/47
      box(1,j+2,122,1,j<21?'de7692':'e9999c')
      const x=55+Math.round(9*Math.sin(t*PI))
      if(j>6&&j<42)box(x,j+2,1,1,'ffc6a2')
    }
    oval(93,24,17,17,'ffe8b7')
    // A tiny waterside platform in front of the setting sun.
    for(let i=0;i<39;i++){
      const y=Math.floor(r()*8)
      box(i*3+1,38-y,3,11+y,'8d5264')
      if(i%4===1)box(i*3+1,36-y,1,3,'865775')
    }
    for(let i=0;i<2;i++){
      box(58+i*48,20,2,21,'65445b');box(56+i*48,21,7,2,'65445b')
    }
    for(let i=0;i<47;i++)box(59+i,21+Math.floor(4*Math.sin(i*PI/47)),1,1,'865775')
    box(45,39,78,3,'664154')
    for(let i=0;i<3;i++){
      box(61+i*19,32,18,7,'d2a9a0')
      box(61+i*19,37,18,1,'ff7765')
      for(let j=0;j<4;j++)box(62+i*19+j*4,33,3,3,'ffe7ad')
    }
    d.fillStyle='#fff7d8';d.font='bold 15px sans-serif';d.textAlign='left';d.textBaseline='middle'
    d.fillText('練習',9,18)
    box(10,28,24,2,'ffe8b7')
    for(let i=0;i<7;i++)for(let j=0;j<5;j++){
      const n=i+7*j,x=7+i*16,y=54+17*j
      box(x,y,15,16,n>=31?'efe2d5':i===0?'ffcdd1':i===6?'d3e1e2':'f8e7c9')
      if(n>=31)continue
      d.fillStyle='#8d665e';d.font='bold 8px sans-serif';d.fillText(''+(n+1),x+2,y+5)
      if(n<23){
        oval(x+8,y+10,4,4,n%6===1?'6da6ae':'d34955')
        oval(x+8,y+10,3,3,'fae4cd')
      }
      if(n===26){
        oval(x+7,y+8,6,6,'df5571')
        box(x+4,y+7,7,2,'fff8d1');box(x+7,y+4,2,8,'fff8d1')
      }
    }
    for(let i=0;i<6;i++){
      box(8,143+i*2,95,1,'bd9b84')
      box(14+12*i,143+i*2,4,2,'5f5057')
    }
  })
  const wire=metal('b5aeb6')
  b.face(.016,-.021,.005,.884,1.143,{c:'603835',tile:'aobox',blend:true,glow:.647})
  b.box(0,0,.022,.797,1.017,.031,paint('deb695','cloth'))
  b.face(0,0,.04,.794,1.014,chart)
  b.box(0,.487,.041,.807,.029,.013,'84514a')
  for(let i=-4;i<=4;i++)b.ring(i*.081,.493,.029,.027,.006,wire,[0,half,0],9)
  b.wire([[-.208,.503,.033],[0,.659,.024],[.208,.502,.033]],.006,'654751',7,5)
  b.disc(0,.658,.026,.024,.048,metal('9a7153'),8)
  for(const s of [-1,1])b.at(s*.514,.101+s*.068,.021,[0,0,s*.096],()=>{
    b.box(0,0,0,.178,.233,.011,s<0?'a4d2cb':'ffc587')
    b.box(.013,.118,.009,.089,.047,.011,'ead7b1')
    for(let i=0;i<4;i++)b.box(-.014,.052-i*.036,.007,.103+(i%2)*.027,.008,.003,'96695f')
  })
}

/** Summer collar, ribbon, and pleated skirt on the rail above the futon. */
export function summerUniform(b:Kit){
  const linen=paint('fff3dd','cloth'),blue=paint('525273','cloth'),edge=paint('777495','cloth')
  b.box(.036,2.518,.048,1.527,.093,.099,paint('ad714a','wood',.224))
  for(let i=-2;i<=2;i++){
    b.disc(.037+i*.313,2.519,.114,.022,.081,metal('b88752'),9)
    b.disc(.037+i*.313,2.518,.163,.036,.033,metal('bc9166'),9)
  }
  b.face(-.039,1.677,.011,1.353,1.931,{c:'503649',tile:'aobox',blend:true,glow:.439})
  b.at(.038,2.338,.119,[0,0,-.038],()=>{
    b.wire([[-.041,.178,0],[-.027,.223,.003],[.036,.219,.013],[.047,.169,.013],[0,.099,0],[0,0,0]],.011,metal('857a88'),12,6)
    for(const s of [-1,1]){
      b.rod([0,.052,0],[.407*s,-.11,0],.03,'c98a51',0)
      b.rod([.407*s,-.11,0],[0,-.139,0],.011,metal('89808b'),5)
    }
    b.at(-.147,-.192,-.048,.079,()=>{
      b.shape(0,0,0,[[-.284,0],[.287,0],[.442,-.981],[.254,-1.048],[-.237,-1.032],[-.449,-.982]],.057,blue)
      for(let i=-4;i<=4;i++){
        const x=i*.091
        b.rod([x*.65,-.019,.034],[x,-1.026+.011*Math.abs(i),.034],.017,i%2?'686681':'414463',0)
      }
    })
    b.shape(0,0,.023,[[-.112,.021],[-.367,-.084],[-.53,-.343],[-.357,-.443],[-.263,-.303],[-.32,-.787],[.070,-.82],[.302,-.776],[.271,-.322],[.349,-.424],[.544,-.328],[.373,-.089],[.115,.01]],.051,linen)
    b.box(0,-.491,.052,.026,.619,.009,paint('e8d3c8','cloth'))
    for(let i=0;i<4;i++)b.disc(0,-.336-i*.118,.066,.014,.013,'c9b6ab',8)
    for(const s of [-1,1]){
      b.at(s*.434,-.352,.056,[0,0,s*.49],()=>{
        b.box(0,0,0,.212,.063,.022,blue)
        b.box(0,-.001,.012,.211,.012,.009,linen)
      })
      b.shape(0,0,.055,[[0,-.183],[.173*s,.033],[.339*s,-.091],[.071*s,-.278]],.018,edge)
      b.rod([.28*s,-.09,.069],[s*.064,-.25,.069],.008,'eae4e0',0)
      b.rod([.244*s,-.302,.044],[s*.276,-.74,.044],.01,'dfd3c8',0)
      b.shape(0,0,.081,[[0,-.213],[s*.123,-.155],[s*.151,-.262],[0,-.252]],.026,blue)
      b.rod([0,-.241,.091],[s*.063,-.392,.084],.025,blue,0)
    }
    b.box(0,-.219,.113,.067,.082,.038,'3d405f',.009)
  })
}
