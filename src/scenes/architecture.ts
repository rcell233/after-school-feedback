import type { Kit } from '../engine/geometry'
import { paint,repeat,metal } from '../engine/art'
import { half,rng,sample } from '../engine/math'
import { pot } from './green'

const silver=metal('afa9a3',.38),dark=metal('4e4854',.31)
export function pane(b:Kit,x:number,h:number,z:number,w:number,height:number,div=2,c='b9b3ab',litGain=.862,awning=true,guard=false){
  const casing=metal(c,.364)
  b.at(x,h,z,0,()=>{
    b.box(0,0,.028,w+.125,height+.127,.081,dark,.009)
    b.box(0,0,.063,w+.071,height+.066,.064,casing,.009)
    for(let j=0;j<div;j++){
      const u=w/div,x=(j-(div-1)*.5)*u,t=j%2
      b.face(x,0,.114+t*.017,u-.021,height-.062,paint(t?'7c8193':'848ea5','glass',.312,-litGain))
      b.box(x-u/2,.003,.13+t*.028,.032,height,.038,casing)
      b.box(x+u/2,.003,.13+t*.028,.026,height,.028,casing)
      b.box(x-u*.5+.027,-.039,.159,.024,.174,.022,'524f57')
    }
    for(let s of [-1,1]){
      b.box(0,s*height/2,.127,w+.041,.052,.052,casing)
      b.box(s*w*.5,0,.119,.055,height,.087,casing)
    }
    b.box(0,-height/2-.064,.095,w+.178,.067,.242,metal('b9b0a7'),.01)
    if(awning){
      b.box(0,height/2+.112,.159,w+.217,.091,.42,metal('9f9696'),.011,[.067,0,0])
      b.box(0,height/2+.088,.362,w+.225,.067,.043,casing,.006)
    }
    if(guard){
      b.box(0,-height/2+.529,.313,w+.191,.057,.079,dark)
      b.box(0,-height/2+.03,.313,w+.191,.057,.059,dark)
      const n=Math.ceil(w/.138)
      for(let j=0;j<=n;j++)b.cyl((j/n-.5)*(w+.16),-height/2+.266,.311,.012,.539,dark,6)
    }
  })
}
export function vent(b:Kit,x:number,y:number,z:number,w:number,h:number){
  b.box(x,y,z,w,h,.092,'706879',.009)
  b.box(x,y,z+.041,w-.047,h-.047,.026,'463e49')
  for(let j=y-h*.5+.049;j<y+h*.5-.028;j+=.065)b.box(x,j,z+.066,w-.05,.045,.061,silver,0,[.462,0,0])
}
export function spout(b:Kit,x:number,z:number,h:number,c='88817c',elbow=-.161){
  const p=metal(c,.25)
  b.cyl(x,h*.5,z,.044,h,p,10)
  b.wire([[x,.116,z],[x,.053,z],[x,.041,z+.214]],.045,p,7,8)
  b.line([[x,h-.062,z],[x+elbow,h+.223,z],[x+elbow,h+.44,z]],.043,p)
  for(let j=.303;j<h;j+=1.38){
    b.cyl(x,j,z,.057,.054,p)
    b.box(x,j,z-.071,.047,.047,.196,p)
  }
}
export function awning(b:Kit,x:number,y:number,z:number,w:number,d:number,h:number,c:string,side=.0){
  b.at(x,y,z,[Math.atan2(h,d),0,side],()=>{
    const l=Math.hypot(h,d)
    b.box(0,0,l/2,w,.114,l,metal('615766'),.01)
    b.flat(0,.059,l/2,w,l,repeat(c,'shingle',w/2.682,l/1.912,.162))
    for(let i of [-1,1])b.box(w*.5*i,0,l/2,.064,.152,l+.075,dark,.012)
    b.box(0,-.005,l+.012,w+.124,.126,.082,metal('786d74'),.014)
    for(let i=-w*.5+.118;i<w/2;i+=.537)b.box(i,.001,l+.057,.036,.11,.019,dark)
  })
}
/** Front-facing pair of roof slopes. Tile runs, white fascia, metal edge
 * flashing, ridge and half-round eaves are modelled separately. */
export function gable(b:Kit,x:number,z:number,w:number,d:number,eave:number,rise:number,c:string,roof='655e72',tile='stucco',start=0){
  const lip=.314
  const span=w/2+lip
  const length=Math.hypot(span,rise),alpha=Math.atan2(rise,span)
  b.at(x,0,z,0,()=>{
    b.box(0,(eave+start)/2,-d/2,w,eave-start,d,repeat(c,tile,w/2.36,(eave-start)/2.119))
    b.shape(0,eave-.02,-d/2,[[-w/2,-.046],[w*.5,-.046],[w*.5,.113],[0,rise],[-w/2,.113]],d,paint(c,tile))
    for(let s of [-1,1]){
      b.at(s*span*.5,eave+rise*.5,-d*.5,[0,0,-s*alpha],()=>{
        b.box(0,0,0,length+.012,.17,d+.741,'d1c6bd',.018)
        b.flat(0,.088,0,length+.012,d+.74,repeat(roof,'shingle',length/3.119,(d+.71)/2.129,.216))
        b.box(0,.027,d/2+.387,length+.036,.252,.162,dark,.016)
        b.box(0,-.034,d/2+.451,length-.023,.137,.076,'fcf4e8',.008)
        b.box(0,.138,d/2+.441,length+.08,.054,.102,metal('575161'))
        b.box(0,-.118,d/2+.311,length-.07,.108,.095,'8a7b82')
      })
      b.box(s*span,eave-.037,-d/2,.178,.203,d+.83,metal('64606c'),.043)
      b.box(s*span,eave+.083,-d/2,.172,.028,d+.856,silver,.009)
      b.box(s*span,eave-.038,.446,.154,.228,.074,'5c5662')
      for(let i=.191;i<d;i+=1.028)b.box(s*span,eave-.065,-i,.224,.207,.044,'413c4b')
    }
    b.rod([0,eave+rise+.075,-d-.381],[0,eave+rise+.075,.451],.112,dark,8)
    b.box(0,.236,.018,w,.47,.069,repeat('b9b2ac','concrete',3.6,.52))
    b.box(0,.485,.029,w+.026,.071,.109,'a09b99')
    b.ao(0,.002,0,w*1.429,1.85,.547,true)
  })
}
export function neighboringHome(b:Kit,x:number,z:number,w:number,seed:number){
  const r=rng(seed),eave=5.096+r()*.648,d=5.176+r()*1.081
  const c=sample(['eee0d3','e6dfcc','eee9e2','f6ecdb','cee0e3'],r())
  b.at(x,0,z,0,()=>{
    gable(b,0,0,w,d,eave,1.283,c,'7f7881',r()>.4?'siding':'stucco')
    for(let i=0;i<2;i++){
      pane(b,-w*.245,1.42+i*2.538,0,w*.257,1.242,2,'9f9fa9',i===0?.176:.817,true,i>0)
      if(i)pane(b,w*.237,3.981,0,w*.26,1.381,2,'afa9a3',.193,true,true)
    }
    b.box(w*.24,1.267,.02,1.33,2.489,.153,paint('735345','wood'))
    b.box(w*.299,1.478,.153,.046,1.13,.062,silver)
    awning(b,w*.239,2.751,.002,2.07,.854,.16,'826e79')
    for(let s of [-1,1]){
      b.at(w*.5*s,0,-d*.5,s*half,()=>{
        pane(b,0,1.386,0,1.751,1.131,2,'9e9ba4',.575)
        pane(b,0,3.988,0,1.361,1.021,2,'b1ac9d',.075)
      })
      spout(b,(w*.5-.094)*s,.198,eave-.408,'827c83',s*.24)
    }
    pot(b,w*.035,.013,.395,.835,'ae7654')
    b.box(0,.073,.407,w+.471,.145,.922,paint('c9b8ad','pavement'))
  })
}
