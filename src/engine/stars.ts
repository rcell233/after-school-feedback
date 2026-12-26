import * as T from 'three'
import type {World} from '../world/world'
import {reflect} from './water'
import {color,rng,type V3} from './math'
import {glow} from './effects'

/** Each trail is sampled at earlier times on a damped ballistic path, so it
 * stays connected to its spark even when the render interval changes. */
export function fireworks(w:World,origin:V3,seed=42,pools?:T.Vector4[]){
  const r=rng(seed),pos:number[]=[],properties:number[]=[],colour:number[]=[],order:number[]=[]
  const palette=['ff6834','ffd159','ff4879','61edfc','c9f79e','ffdb96','cda3ff']
  const bursts=[
    [0,-5,8,1.04,0],[1.47,8.61,6.743,.79,5],[1.93,5.821,8.056,.87,2],
    [4.516,1.316,9.873,1.16,3],[6.26,-6.844,5.943,.71,4],
    [6.814,-3.433,6.287,.717,1],[7.336,-.76,6.715,.638,6],
    [9.48,7.299,10.07,1.256,5],[10.667,-4.387,8.718,1.295,2]
  ]
  const interval=13.537
  for(const [at,x,y,size,p] of bursts){
    const z=-r()*8.733
    const tint=color(palette[p])
    for(let i=0;i<151;i++){
      const lat=1-2*(i+.5)/151,rad=Math.sqrt(1-lat*lat),a=2.3999632*i+r()*.23
      const vel=(r()<.242?3.134:5.917+r()*.944)*size
      const c=tint.clone().lerp(color('ffcb78'),r()**2.521)
      const variation=.5+r()*.5
      for(let j=0;j<13;j++){
        pos.push(x,y,z)
        properties.push(Math.sin(a)*rad*vel,lat*vel,Math.cos(a)*rad*vel,at)
        colour.push(c.r,c.g,c.b)
        order.push(j/12,variation,i)
      }
    }
    for(let i=0;i<71;i++){
      pos.push(x,y,z)
      properties.push(0,0,0,at);colour.push(1,.588,.238)
      order.push(i/71,-1,i)
    }
  }
  const geo=new T.BufferGeometry()
  for(const [k,data,n] of [['position',pos,3],['velocity',properties,4],['rgb',colour,3],['order',order,3]] as const)
    geo.setAttribute(k,new T.Float32BufferAttribute(data,n))
  const material=new T.ShaderMaterial({
    uniforms:{time:{value:0},period:{value:interval},resolution:{value:1}},
    vertexShader:`
    attribute vec4 velocity;attribute vec3 rgb,order;
    uniform float time,period,resolution;
    varying vec3 tint;
    varying float opacity;
    void main(){
      float age=mod(time-velocity.w+1.,period)-1.;
      float u=order.x;
      bool launch=order.y<0.;
      bool off=launch?(age>=.131||age<-.847):(age<0.||age>2.65);
      if(off){gl_Position=vec4(3.,3.,0.,1.);gl_PointSize=1.;return;}
      vec3 p=position;
      float sz=1.;
      if(launch){
        float t=clamp(1.+age/.843-u*.303,0.,1.);
        p.y*=t*(1.394-.394*t);
        p.x+=.072*sin(t*8.)+cos(order.z)*.032;
        opacity=(1.-u)*.933;sz=mix(3.39,1.204,u);tint=rgb*1.97;
      }else{
        float t=max(0.,age-u*(.128+.121*order.y));
        float s=1.-exp(-1.889*t);
        p+=velocity.xyz*s*.753;
        p.y-=.879*t*t;
        p.x+=.242*t+sin(t*4.+order.z)*.057;
        float life=1.-smoothstep(.683,1.721+.902*order.y,age);
        opacity=life*(1.-.899*u)*(.81+.19*cos(order.z*38.+t*33.));
        tint=(mix(rgb,vec3(1.,.957,.581),smoothstep(.27,1.957,t))*3.862+vec3(1.,.657,.353)*3.53*exp(-age*9.));
        sz=(2.049+3.713*(1.-u))*life*order.y;
      }
      vec4 eye=modelViewMatrix*vec4(p,1.);
      gl_PointSize=clamp(sz*resolution*61./max(10.,-eye.z),1.,12.);
      gl_Position=projectionMatrix*eye;
    }`,
    fragmentShader:`
      varying vec3 tint;varying float opacity;
      void main(){
        float d=length(gl_PointCoord-.5);
        gl_FragColor=vec4(tint,opacity*(1.-smoothstep(.056,.5,d)));
      }`,
    depthWrite:false,blending:T.AdditiveBlending,transparent:true
  })
  const shell=new T.Points(geo,material)
  shell.position.set(...origin);shell.frustumCulled=false;shell.renderOrder=5
  w.scene.add(shell);reflect(shell)
  const halos=bursts.map(([,x,y,s,p])=>glow(w,[origin[0]+x,origin[1]+y,origin[2]-3.05],16*s,palette[p],0))
  let clock=.677,active=false
  const eye=new T.Vector3()
  w.tune(m=>{
    shell.visible=m==='night'
    if(!shell.visible)halos.forEach(h=>h.visible=false)
  })
  w.beforeDraw.push((r,c)=>{material.uniforms.resolution.value=Math.max(.57,r.domElement.height/880);eye.copy(c.position)})
  w.frames.push(dt=>{
    pools?.forEach(v=>v.set(0,0,0,0))
    if(!shell.visible)return
    let pool=0
    const last=clock
    clock=(clock+dt)%interval
    material.uniforms.time.value=clock
    bursts.forEach(([at,,,,p],i)=>{
      const age=(clock-at+interval)%interval
      if(pools&&pool<pools.length&&age<1.84){
        const hue=color(palette[p]),intensity=2.157*Math.exp(-1.893*age)
        const u=(origin[0]+bursts[i][1]-eye.x)/Math.max(3,eye.z-origin[2])
        pools[pool++].set((hue.r+.56)*intensity,(hue.g+.389)*intensity,(hue.b+.337)*intensity,u)
      }
      halos[i].visible=age<1.99
      halos[i].material.opacity=.482*Math.exp(-age*2.83)
      if(active&&age>=.34&&age<.34+dt&&last!==clock){
        w.playNote(27+p,.683,.211)
        w.playNote(46+p,.38,.055)
      }
    })
  })
  return (play:boolean)=>{active=play;if(play)clock=1.78}
}
