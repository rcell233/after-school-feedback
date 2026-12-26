import * as T from 'three'
import {color,v3,type V3} from './math'
import type {World} from '../world/world'
import {Section} from '../world/sections'

export function glow(w:World,at:V3,size:number,c:string,power=.5,map='glow',parent:T.Object3D=w.scene){
  const mat=new T.SpriteMaterial({map:w.assets.get(map),color:color(c),blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:power})
  const sprite=new T.Sprite(mat)
  sprite.position.set(...at);sprite.scale.set(size,size,1);sprite.renderOrder=5
  let savedOpacity=power
  sprite.onBeforeRender=()=>{
    savedOpacity=mat.opacity
    const a=w.light.common.setAlpha.value
    mat.opacity=savedOpacity*(a>0?a<1?a:1:0)
  }
  sprite.onAfterRender=()=>{mat.opacity=savedOpacity}
  parent.add(sprite)
  return sprite
}
/** A tapered volume with a view-dependent edge. Light along the shaft is
 * integrated approximately, so geometry can occlude parts of the beam. */
export function beam(w:World,at:V3,to:V3,start:number,end:number,c:string,power:number,daylight=false){
  const m=new T.ShaderMaterial({
    uniforms:{tint:{value:color(c).clone()},gain:{value:power},time:w.light.common.clock,setAlpha:w.light.common.setAlpha},
    vertexShader:`varying vec2 q;varying vec3 n,p,axis;
    void main(){
      q=uv;
      vec3 rn=normalMatrix*normal;
      n=dot(rn,rn)>1e-8?normalize(rn):vec3(0.,1.,0.);
      vec3 ra=mat3(modelViewMatrix)*vec3(0.,1.,0.);
      axis=dot(ra,ra)>1e-8?normalize(ra):vec3(0.,1.,0.);
      vec4 eye=modelViewMatrix*vec4(position,1.);
      p=eye.xyz;
      gl_Position=projectionMatrix*eye;
    }`,
    fragmentShader:`varying vec2 q;varying vec3 n,p,axis;
    uniform vec3 tint;uniform float gain,time,setAlpha;
    void main(){
      vec3 nn=dot(n,n)>1e-8?normalize(n):vec3(0.,1.,0.);
      vec3 vv=dot(p,p)>1e-8?normalize(-p):vec3(0.,0.,1.);
      vec3 ax=dot(axis,axis)>1e-8?normalize(axis):vec3(0.,1.,0.);
      float side=smoothstep(.08,.92,abs(dot(nn,vv)));
      side=side*side*(.65+.35*side);
      // Softly dissolve both the near emitter origin (q.y=1) and far floor tip (q.y=0)
      // so the open cylinder rim never shows as a circular disc or ring from any angle.
      float nearFade=1.-smoothstep(.72,.98,q.y);
      nearFade*=nearFade;
      float farFade=smoothstep(.02,.32,q.y);
      float along=nearFade*farFade*mix(.34,1.,q.y);
      float endOn=1.-.85*smoothstep(.74,.96,abs(dot(ax,vv)));
      float strip=.92+.06*sin(q.x*62.83185+.3*time)+.02*sin(q.x*125.6637-.46*time);
      float alpha=clamp(gain*along*side*endOn*strip*clamp(setAlpha,0.,1.),0.,1.);
      #ifdef DAYLIGHT
        // Printed colour and ink take the same exposure. Only a small
        // fraction of airborne light lifts the darkest outline.
        gl_FragColor=vec4(1.+tint*alpha*2.18,alpha*.029);
      #else
        gl_FragColor=vec4(clamp(tint,0.,16.),alpha);
      #endif
    }`,blending:T.AdditiveBlending,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true
  })
  if(daylight){
    m.defines.DAYLIGHT=1
    m.blending=T.CustomBlending
    m.blendSrc=T.SrcAlphaFactor
    m.blendDst=T.SrcColorFactor
    m.blendSrcAlpha=T.ZeroFactor
    m.blendDstAlpha=T.OneFactor
  }
  const o=new T.Mesh(new T.CylinderGeometry(start,end,1,40,1,true),m)
  w.scene.add(o)
  const up=new T.Vector3(0,1,0),a=v3(at),vec=new T.Vector3()
  function aim(x:number,y:number,z:number){
    vec.set(x,y,z)
    o.position.copy(vec).lerp(a,.5)
    vec.subVectors(a,vec)
    o.scale.y=vec.length()
    o.quaternion.setFromUnitVectors(up,vec.normalize())
  }
  aim(...to)
  o.renderOrder=3
  return {aim,o,m,gain:m.uniforms.gain,tint:m.uniforms.tint}
}
export function dust(w:World,center:V3,span:V3,n=180,c='ffecce',power=.6,rain=false){
  const pts=[],data=[]
  for(let i=0;i<n;i++){
    pts.push(w.rng()-.5,w.rng()-.5,w.rng()-.5)
    data.push(w.rng(),w.rng(),w.rng())
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  geo.setAttribute('seed',new T.Float32BufferAttribute(data,3))
  const mat=new T.ShaderMaterial({
    defines:rain?{RAIN:1}:{},uniforms:{anchor:{value:new T.Vector2()},time:w.light.common.clock,setAlpha:w.light.common.setAlpha,tint:{value:color(c)},gain:{value:power},span:{value:v3(span)}},
    vertexShader:`
    attribute vec3 seed;
    uniform float time,gain,setAlpha;uniform vec3 span;uniform vec2 anchor;varying float opacity;
    void main(){
      vec3 p=position;float t=seed.x*30.+time;
      #ifdef RAIN
        p.y=fract(p.y-time*(1.+.25*seed.z))-.5;
        p.x+=p.y*.075;
        float size=9.+seed.x*16.;
        opacity=(.22+.78*seed.y)*gain*clamp(setAlpha,0.,1.);
      #else
        p.y=fract(p.y+time*(.007+.01*seed.z))-.5;
        p.x+=.047*sin(.42*t+seed.z*4.);
        p.z+=.064*cos(.33*t);
        float size=1.+seed.z*3.5;
        opacity=gain*(.43+.56*sin(t*.9+seed.y*11.))*(1.-smoothstep(.25,.5,abs(p.y)))*clamp(setAlpha,0.,1.);
      #endif
      if(any(notEqual(anchor,vec2(0.))))p.xz+=floor(anchor/span.xz-p.xz+.5);
      vec4 wp=modelViewMatrix*vec4(p*span,1.);
      gl_Position=projectionMatrix*wp;
      float diameter=size*16./max(.1,-wp.z);
      #ifdef RAIN
        gl_PointSize=clamp(diameter,1.,42.);
      #else
        opacity*=smoothstep(1.,4.8,-wp.z);
        gl_PointSize=clamp(diameter,1.,10.);
      #endif
    }`,
    fragmentShader:`uniform vec3 tint;varying float opacity;
    void main(){
      vec2 p=gl_PointCoord-.5;
      #ifdef RAIN
        p.x=(p.x-.18*p.y)*17.;
      #endif
      gl_FragColor=vec4(clamp(tint,0.,16.),clamp((1.-smoothstep(.08,.5,length(p)))*max(opacity,0.),0.,1.));
    }`,depthWrite:false,transparent:true,blending:T.AdditiveBlending
  })
  const points=new T.Points(geo,mat)
  points.position.set(...center);points.frustumCulled=false
  points.renderOrder=6;w.scene.add(points)
  return points
}
/** Anisotropic flare over the lamp, with a warm diffraction cross. */
export function star(w:World,at:V3,c:string,size:number,power=.6){
  const a=glow(w,at,size*1.8,c,power)
  const b=glow(w,at,size,c,power,'spark')
  const d=glow(w,at,size*.68,c,power*.6,'spark')
  b.material.rotation=.12;d.material.rotation=.93
  return (v:number)=>{a.material.opacity=power*v;b.material.opacity=power*v;d.material.opacity=.6*power*v}
}

/** Keep the light-blocking parts of cutaway buildings in the shadow camera. */
export function occluder(w:World,at:V3,size:V3,angles:V3=[0,0,0]){
  const o=new T.Mesh(new T.BoxGeometry(...size),new T.MeshBasicMaterial())
  o.position.set(...at);o.rotation.set(...angles)
  o.layers.set(1);w.scene.add(o)
  return o
}

/** Track a continuous aperture (including moving scenery) without sharing
 * it with other uses of the same paint in a World. Clones made after this
 * call share the aperture as well as the existing lighting uniforms. */
export function aperture(group:T.Group,span?:{value:T.Vector2}){
  const coverage={value:1}
  group.traverse(o=>{
    if(!(o instanceof T.Mesh)||!(o.material instanceof T.ShaderMaterial))return
    const m=o.material
    o.material=new T.ShaderMaterial({
      defines:{...m.defines,CUTAWAY:1,...(span?{BORE:1}:{})},
      uniforms:{...m.uniforms,coverage,...(span?{bore:span}:{})},
      vertexShader:m.vertexShader,fragmentShader:m.fragmentShader,
      transparent:m.transparent,side:m.side,depthWrite:m.depthWrite,forceSinglePass:true,
      polygonOffset:m.polygonOffset,polygonOffsetFactor:m.polygonOffsetFactor,polygonOffsetUnits:m.polygonOffsetUnits
    })
  })
  return coverage
}

/** Thin only the foreground element that crosses a doorway or a second roof.
 * Reuse the live lighting uniforms instead of allocating another light rig. */
export function cutaway(w:World,group:T.Group,shown:()=>number){
  const coverage=aperture(group)
  const tracked:{o:T.Object3D,l0:boolean,l3:boolean}[]=[]
  // A stationary observer anywhere in the threshold must see a complete
  // assembly. Use the same hysteresis as the room, with a faster clearance.
  const gate=new Section(.258,.156)
  let shownLayer=true
  group.traverse(o=>{
    if(o instanceof T.Mesh||o instanceof T.Points||o instanceof T.Sprite||o instanceof T.Line){
      tracked.push({o,l0:o.layers.isEnabled(0),l3:o.layers.isEnabled(3)})
    }
  })
  w.frames.push(dt=>{
    coverage.value=gate.update(shown(),dt,w.cameraCut)
    // Toggle camera/nearField layers only — keep layer 1 (shadow casters) active
    // so fading cutaway walls never cause sunlight/shadow jumps indoors.
    const visible=coverage.value>.005
    if(visible!==shownLayer){
      shownLayer=visible
      for(const item of tracked){
        if(visible){
          if(item.l0)item.o.layers.enable(0)
          if(item.l3)item.o.layers.enable(3)
        }else{
          item.o.layers.disable(0)
          item.o.layers.disable(3)
        }
      }
    }
  })
  return coverage
}
