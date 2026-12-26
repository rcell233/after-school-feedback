import * as T from 'three'
import type {World} from '../world/world'

/** The three permanent panes are a single, thin optical surface. The
 * frame can open on a corner without taking the entire cabin with it.
 * There is no front pane across the two sliding doors. */
export function liftGlass(w:World,parent:T.Group,coverage:{value:number}){
  const p:number[]=[],uv:number[]=[],indices:number[]=[]
  for(const [u,v,x,z] of [
    [-1.266,-1.156,1.292,-1.156],
    [1.292,-1.156,1.292,1.156],
    [1.292,1.156,-1.266,1.156]
  ]){
    const n=p.length/3
    p.push(u,.129,v, x,.129,z, x,2.602,z, u,2.602,v)
    uv.push(0,0,1,0,1,1,0,1)
    indices.push(n,n+2,n+1,n,n+3,n+2)
  }
  const geo=new T.BufferGeometry()
  geo.setIndex(indices)
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  const material=new T.ShaderMaterial({
    transparent:true,side:T.DoubleSide,forceSinglePass:true,depthWrite:false,
    uniforms:{coverage,room:w.light.common.setAlpha,illumination:{value:1}},
    vertexShader:`
      varying vec2 pane;
      varying vec3 eye;
      void main(){
        pane=uv;
        vec4 p=modelMatrix*vec4(position,1.);
        eye=cameraPosition-p.xyz;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      varying vec2 pane;
      varying vec3 eye;
      uniform float coverage,room,illumination;
      void main(){
        vec3 d=normalize(eye);
        vec2 v=min(pane,1.-pane);
        float rim=1.-smoothstep(.003,.012,min(v.x,v.y));
        float x=pane.x-.47*pane.y+.19*(d.x-d.z);
        float ray=step(.091,x)*step(x,.186)+step(.214,x)*step(x,.232);
        float band=1.-smoothstep(.004,.007,abs(pane.y-.288));
        float ink=max(band,rim);
        float shine=max(ink,.58*ray);
        vec3 tint=mix(vec3(.148,.469,.655),vec3(.84,.966,1.),shine);
        float opacity=(.086+.071*pane.y+.105*ray+.35*ink)*(gl_FrontFacing?.31:1.);
        gl_FragColor=vec4(tint*illumination,opacity*room*coverage);
      }`
  })
  const panes=new T.Mesh(geo,material)
  panes.name='Observation car • glazing'
  panes.renderOrder=4
  w.tune(m=>material.uniforms.illumination.value=m==='night'?.38:m==='rain'?.67:1)
  parent.add(panes)
}
