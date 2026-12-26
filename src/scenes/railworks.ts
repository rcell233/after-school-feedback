import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {lit,metal,paint,repeat} from '../engine/art'
import {PI,TAU,damp} from '../engine/math'

const steel=metal('464559',.472),rail=metal('898491',.692),chrome=metal('c0bab8',.69),run=paint('9d9289','concrete',.152)
const iron=metal('3f4057',.393)

/** The public terrace and treads are one continuous centreline in local +X.
 * The 12 cm guard infill bars stand vertical even on the sloping runs. */
export function parapet(b:Kit,x:number,y:number,z:number,d:number,h=0,yaw=0,light=false,narrow=false){
  const a=light?rail:steel, len=Math.hypot(d,h),theta=Math.atan2(h,d),n=Math.ceil(d/1.67)
  b.at(x,y,z,yaw,()=>{
    if(!narrow){
      b.bar(d*.5,h*.5-.124,0,len+.052,.351,.122,a,.012,[0,0,theta])
      b.box(d*.5,h*.5+.097,.01,len+.068,.066,.116,rail,0,[0,0,theta])
    }
    for(let i=0;i<=n;i++){
      const t=i/n
      b.box(d*t,h*t+.554,0,.076,1.232,.136,a)
      b.bar(d*t,h*t+.114,0,.138,.164,.155,a,.009)
      b.box(d*t,h*t+.971,0,.099,.044,.252,rail)
    }
    const bars=Math.ceil(d/.128)
    if(!narrow)for(let i=1;i<bars;i++){
      const t=i/bars
      b.box(d*t,h*t+.629,0,.027,.956,.042,rail)
    }
    for(let dy of (narrow?[.411,.731,1.153]:[1.115])){
      b.bar(d*.5,h*.5+dy,0,len+.058,.084,.094,a,.009,[0,0,theta])
    }
    for(let s of (narrow?[1]:[1,-1])){
      b.rod([-.038,.996-.038*h/d,.131*s],[d+.038,h+.996+.038*h/d,.131*s],.036,chrome,8)
    }
  })
}

export function treads(b:Kit,x:number,y:number,z:number,n:number,d:number,h:number,width:number,exterior=true){
  const H=h/n,D=d/n,angle=Math.atan2(h,d)
  b.at(x,y,z,0,()=>{
    b.box(d*.5,h*.5-.147,0,Math.hypot(d,h)+.113,.315,width,exterior?iron:run,0,[0,0,angle])
    for(let i=0;i<n;i++){
      const X=D*(i+.5),Y=H*i+Math.max(0,H),rear=H>0?-.5:.5
      b.box(X,Y-.131,0,D+.002,.26,width-.045,run)
      b.box(X,Y-.016,0,D-.008,.032,width,paint('bcb7ad','paver',.116))
      b.box(X+rear*(D-.068),Y-.012,0,.057,.026,width-.04,rail)
      for(let j=0;j<2;j++)b.box(X+rear*(D-.034-.044*j),Y+.001,0,.011,.005,width-.053,'524e55')
      for(let s of [-1,1])b.flat(X+rear*(D-.185),Y+.003,s*(width*.5-.255),.034,.221,'faf2de')
      if(i===0||i===n-1)b.box(X+rear*(D-.172),Y-.018,0,.039,.042,width-.032,'e7ac3c')
    }
    if(!exterior)return
    for(let u of [-1,1]){
      const q=u*(width*.5-.015)
      b.box(d*.5,h*.5-.306,q,Math.hypot(d,h)+.124,.386,.158,metal('303147'),0,[0,0,angle])
      b.box(d*.5,h*.5-.503,q,Math.hypot(d,h)+.18,.048,.219,steel,0,[0,0,angle])
      b.box(d*.5,h*.5-.492,q*.601,Math.hypot(d,h)+.213,.283,.144,steel,0,[0,0,angle])
    }
  })
}
export {stepValue} from '../engine/stairs'
export function pier(b:Kit,x:number,y:number,z:number,h:number,r=.344){
  b.cyl(x,y+h*.5,z,r,h,metal('36364c',.362),18)
  b.cyl(x,y+.187,z,r+.068,.374,paint('969293','concrete'),18)
  for(let dy of [.404,h-.389]){
    b.cyl(x,y+dy,z,r+.04,.088,steel,18)
    b.cyl(x,y+dy+.043,z,r+.026,.025,rail,18)
    for(let j=0;j<12;j++)b.cyl(x+(r+.018)*Math.sin(j*TAU/12),y+dy+.048,z+(r+.018)*Math.cos(j*TAU/12),.014,.056,steel,6)
  }
  b.box(x,y+h-.083,z,r*2+.273,.166,r*2+.273,iron,.022)
  b.ao(x,y+.006,z,r*4.211,r*4.877,.877)
}
export function deck(b:Kit,x:number,y:number,z:number,w:number,d:number){
  b.box(x,y-.231,z,w,.462,d,metal('484557',.292))
  b.flat(x,y+.003,z,w-.018,d-.027,repeat('c9c2b3','pavement',w*.486,d*.486,.187))
  for(let u of [-1,1]){
    b.box(x+u*(w*.5-.376),y-.494,z,.307,.332,d,iron)
    b.box(x+u*(w*.5-.376),y-.709,z,.469,.098,d,steel)
    b.box(x,y-.51,z+u*(d*.5-.156),w,.236,.21,steel)
    b.box(x,y-.655,z+u*(d*.5-.156),w,.064,.332,iron)
    b.box(x,y-.136,z+u*(d*.5-.021),w,.046,.073,rail)
  }
}
export function outdoorSign(b:Kit,x:number,y:number,z:number,width:number,jp:string,en:string,accent='ad2947',code='KK 50',height=.838){
  b.at(x,y,z,0,()=>{
    b.box(0,0,0,width,height,.208,iron,.025)
    b.box(0,0,.103,width-.063,height-.062,.028,lit('e4efe4',-1.373))
    b.box(0,-height*.183,.127,width-.087,.036,.013,lit(accent,-.506))
    b.label(0,-height*.315,.138,width*.561,height*.154,en,'464856','',.239)
    b.label(.232,height*.138,.138,width*.53,height*.387,jp,'202232','',.19)
    b.label(-width*.364,height*.128,.141,width*.184,height*.332,code,'fff1dc',accent,.421)
    for(let s of [-1,1])b.box(s*width*.32,height*.67,0,.065,height*.336,.062,rail)
  })
}
export function signBar(b:Kit,x:number,y:number,z:number,width:number,jp:string,en:string,accent='f1bf4c',num='↑',back=false){
  b.at(x,y,z,back?PI:0,()=>{
    b.box(0,0,0,width,.616,.161,metal('343240',.194),.025)
    b.box(-width*.5+.326,0,.085,.568,.537,.012,lit(accent,-.534))
    b.label(-width*.5+.326,0,.096,.447,.423,num,'271f2c','',.19)
    b.label(.309,.107,.099,width-.933,.268,jp,'fff4db','',.928)
    b.label(.306,-.155,.099,width-.983,.116,en,'ffefba','',.881)
    for(let s of [-1,1])b.box(s*width*.375,.625,0,.032,.664,.052,rail)
  })
}

/** Bilingual ticket barrier. The two lid sensors read in either direction.
 * Walking between the housings is enough to produce a tap; the gate doesn't
 * need to interrupt held movement. */
export function guideReaders(w:World,x:number,z:number,n:number,spacing:number,yaw:number,length=1.731){
  // The blunt end of a reader is 35 cm wide. When pressing straight
  // against it, follow its shoulder to the nearest lane. Keep manual
  // strafing and retreat untouched, and recheck the slide for collisions.
  const prior=w.slide,cosine=Math.cos(yaw),sine=Math.sin(yaw),face=length*.5+.158
  w.slide=(px,pz,dx,dz)=>{
    const u=(px-x)*cosine-(pz-z)*sine,v=(px-x)*sine+(pz-z)*cosine
    const du=dx*cosine-dz*sine,dv=dx*sine+dz*cosine
    const depth=Math.abs(v),extent=spacing*n*.5
    if(depth>face-.127&&depth<face+.001+Math.abs(dv)&&v*dv<0&&Math.abs(du)<.59*Math.abs(dv)&&Math.abs(u)<extent+.335){
      const lane=Math.max(0,Math.min(n-1,Math.floor((u+extent)/spacing)))
      const distance=(lane+.5)*spacing-extent-u
      if(Math.abs(distance)>spacing*.5-.394){
        const side=Math.sign(distance)*Math.min(Math.abs(distance),Math.hypot(dx,dz))
        return [side*cosine,-side*sine]
      }
    }
    return prior?.(px,pz,dx,dz)
  }
}

export function icGate(w:World,x:number,z:number,y=0,n=3,spacing=1.466,yaw=0,c='bd3057',length=1.731){
  guideReaders(w,x,z,n,spacing,yaw,length)
  const at=(b:Kit,i:number,fn:()=>void)=>b.at(x,y,z,yaw,()=>b.at((i-n/2)*spacing,0,0,0,fn),[1,1,length/1.731])
  const b=w.kit
  for(let i=0;i<=n;i++){
    b.section('Station gate '+x+'/'+z+'/'+i,()=>at(b,i,()=>{
      b.box(0,.485,0,.349,.922,1.736,metal('747888',.615),.072)
      b.box(0,.918,0,.371,.261,1.787,chrome,.058)
      b.box(0,.233,0,.361,.096,1.664,rail)
      b.box(0,.091,0,.398,.18,1.734,iron,.03)
      b.box(0,.701,0,.363,.188,1.756,c)
      b.box(0,1.045,0,.313,.061,.758,steel,.017)
      b.ao(0,.009,0,.861,2.371,.664,true)
      for(let s of [-1,1]){
        b.at(0,0,s*.643,s>0?0:PI,()=>{
          const valid=s>0?i>0:i<n
          b.box(0,1.056,0,.325,.073,.525,iron,.033,[.073,0,0])
          b.box(0,1.073,-.233,.267,.112,.157,'393436',.016,[.325,0,0])
          b.label(0,1.103,-.147,.198,.062,valid?'IC   OK':'---',valid?'6bf0c1':'ff5449','',.871,0,0,'Arial',14)
          b.box(0,.774,.245,.279,.266,.048,iron,.024)
          b.label(0,.776,.271,.226,.209,valid?'↑':'━',valid?'6bebb4':'fc583a','',.918)
          b.box(0,.529,.225,.187,.059,.042,steel)
          if(valid){
            b.cyl(0,1.097,.006,.116,.023,lit('63daff',.494),16)
            b.cyl(0,1.109,.006,.095,.016,'20709c',16)
            b.cyl(0,1.12,.006,.03,.006,'c4efed',12)
          }
        })
      }
      const [u,,v]=b.point(0,0,0)
      w.block(u,v,Math.abs(Math.sin(yaw))>.5?length:.353,Math.abs(Math.sin(yaw))>.5?.353:length,.158)
    }),{padding:.54,releasePadding:.24})
  }
  let last=0
  for(let i=0;i<n;i++){
    const fin=w.moving(b=>b.box(0,.522,0,.468,.492,.049,metal('e58951'),.029))
    const fin2=fin.clone();w.scene.add(fin2)
    const d=(i+.5-n*.5)*spacing,a=Math.cos(yaw),s=Math.sin(yaw)
    let k=0
    w.frames.push((dt,t)=>{
      const p=w.player,dx=p.x-x,dz=p.z-z,u=dx*a-dz*s-d,v=dx*s+dz*a
      const near=w.active&&Math.abs(u)<spacing*.5&&Math.abs(v)<1.489
      if(near&&t-last>.86&&k<.1){
        w.playNote(88,.12,.123);last=t
      }
      k=damp(k,near?1:0,near?19:6,dt)
      const f=spacing*.5-.388+.474*k
      fin.position.set(x+(d-f)*a,y,z-(d-f)*s);fin.rotation.y=yaw
      fin2.position.set(x+(d+f)*a,y,z-(d+f)*s);fin2.rotation.y=yaw
      fin.visible=fin2.visible=k<.669
    })
  }
}

export function fareMachine(b:Kit,x:number,y:number,z:number,angle:number,tone='36768a',i=0,depth=.619){
  b.at(x,y,z,angle,()=>{
    const front=metal('bfc0c2',.352)
    b.box(0,1.14,-.0115-depth/2,1.188,2.28,depth,metal('828791'),.044)
    b.box(0,.872,.003,1.159,1.697,.249,front,.034)
    b.box(0,1.84,.081,1.148,.458,.103,tone,.022)
    b.label(0,1.866,.141,.997,.156,i===0?'きっぷ ・ チャージ':'定期券 ・ IC','ffffea','',.667)
    b.label(0,1.724,.143,.943,.079,i===0?'Tickets   /   Charge':'Commuter pass','e9f2e4','',.448)
    b.box(0,.331,.114,1.162,.469,.086,'6c747f')
    b.box(0,.716,.167,1.162,.397,.37,'6d6c77',.039)
    b.box(-.213,.738,.369,.552,.202,.04,iron,.026)
    b.box(-.221,.742,.399,.386,.028,.025,'61d8b6')
    b.box(.352,.729,.381,.188,.136,.025,'263746')
    b.box(0,.548,.31,1.116,.052,.173,rail)
    b.box(0,1.167,.224,1.131,.572,.218,steel,.036,[-.137,0,0])
    b.at(0,1.166,.336,[-.137,0,0],()=>{
      b.box(-.159,0,.014,.596,.427,.036,lit('bbe8ec',.526))
      b.box(-.163,.156,.034,.575,.073,.013,tone)
      for(let k=0;k<6;k++){
        b.box(-.343+k%3*.181,.049-Math.floor(k/3)*.119,.034,.156,.086,.015,k%2?'4a849a':'70b099')
      }
      b.label(-.162,-.165,.046,.449,.041,'チャージ　　乗車券','223747','',.237,0,0,'sans-serif',18)
      b.box(.347,-.007,.033,.227,.339,.032,front,.008)
      b.box(.342,.021,.061,.138,.055,.033,'253248')
      b.disc(.36,.11,.063,.041,.036,lit('94ebc6',.684),9)
    })
    b.box(0,.933,.432,.875,.097,.16,'f5af47',.023)
    b.ao(0,.014,.221,1.397,.922,.762,true)
  })
}

export function diagram(b:Kit,x:number,y:number,z:number,width:number,height:number,accent='2c6299',yaw=0){
  const chart=b.art.make('line-art/'+accent,312,138,d=>{
    d.fillStyle='#fff9db';d.fillRect(0,0,312,138)
    d.fillStyle='#282836';d.fillRect(0,0,312,17)
    d.font='bold 10px sans-serif';d.fillStyle='#fff9e3';d.fillText('路線図      R A I L W A Y   M A P',11,13)
    for(let i=0;i<3;i++){
      const c=['#'+accent,'#609ab4','#9f6476'][i]
      const path=[[[8,54],[102,54],[122,74],[231,74],[254,51],[310,51]],[[22,21],[62,61],[62,94],[182,94],[206,118],[303,118]],[[99,129],[151,77],[151,44],[169,26],[247,26],[299,78]]][i]
      d.lineWidth=4;d.strokeStyle=c;d.beginPath()
      for(let [i,[u,v]] of path.entries()){
        if(!i)d.moveTo(u,v);else d.lineTo(u,v)
      }
      d.stroke()
      for(let j=1;j<path.length;j++){
        const [a,b]=path[j-1],[p,q]=path[j]
        const n=Math.floor(Math.hypot(p-a,q-b)/19)
        for(let k=0;k<n;k++){
          const x=Math.round(a+(p-a)*k/n),y=Math.round(b+(q-b)*k/n)
          d.fillStyle=c;d.fillRect(x-3,y-3,7,7);d.fillStyle='#fff7ee';d.fillRect(x-1,y-1,3,3)
          d.fillStyle='#333242';d.fillRect(x-4,y-9,7,2);d.fillRect(x+4,y-9,1,2)
        }
      }
    }
    d.fillStyle='#ff5143';d.beginPath();d.arc(151,74,6,0,TAU);d.fill()
  },.187)
  b.at(x,y,z,yaw,()=>{
    b.box(0,0,0,width+.077,height+.087,.11,steel,.012)
    b.face(0,0,.059,width,height,chart)
  })
}
