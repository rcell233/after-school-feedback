import * as T from 'three'
import type {World} from '../world/world'
import {northRun,southRun,underpassHeight} from '../city/shimoPorts'
import {club} from '../world/layout'
import {colourLayer} from './colourPass'

/**
 * The street and basement are independent depth fields. Across the
 * turn-back stair, a third, bounded field can bring the actual landing
 * above street level for a reverse view. It is allocated on demand.
 * Areas are rendered once each and a closed door never draws the stage
 * from the street. No screen-space hole is cut around the character.
 */
const crossSection=/* glsl */`
varying vec2 q;
uniform sampler2D street,streetZ,hall,hallZ,flight,flightZ;
uniform bool reverseView;
uniform mat4 toClub;
uniform float flightMix,down,fromInside,deck,hallMix;
vec3 positionAt(float z){
  vec4 p=toClub*vec4(2.*q-1.,z*2.-1.,1.);
  return p.xyz/p.w;
}
void main(){
  float a=texture2D(streetZ,q).x,b=texture2D(hallZ,q).x;
  vec3 exterior=texture2D(street,q).rgb,interior=texture2D(hall,q).rgb;
  vec3 pa=positionAt(a),pb=positionAt(b);
  if(deck>.5){
    // Cut each occupied shaft and its masonry out of the upper deck.
    // Inside a station both layers remain solid. A surface closer than the upper deck can still
    // appear in the shared opening without enlarging it.
    bool keep=b<a;
    bool floorHit=b<.999997&&pb.y>-.117;
    if(deck<1.5){
      float v=abs(pb.z);
      bool sub=pb.x>34.061&&pb.x<39.786&&v<3.692;
      float end=pb.z>0.?${northRun}:${southRun};
      float lift=clamp((v-3.497)/(end-3.497),0.,1.)*${underpassHeight};
      // A flat service slab under the run projects several metres onto
      // the pavement at the top. Elevate only real treads and stringers.
      bool shaft=abs(pb.x-37.)<1.314&&v<end+.012&&pb.y>=lift-.085;
      float grade=clamp((34.204-pb.x)/8.25,0.,1.)*${underpassHeight+1.05};
      bool ramp=pb.x>25.827&&pb.x<34.467&&v<1.245&&pb.y>=grade-.197;
      float extent=1.-smoothstep(.37,${underpassHeight-.126},down);
      float reach=pb.z*fromInside;
      float run=fromInside>0.?${northRun}:${southRun};
      float distance=reach-mix(run-2.12,-12.,extent);
      float opening=1.;
      if(down>.03)opening=smoothstep(-1.516,.148,distance);
      // At either surface entrance the real hole already sees the stair.
      // A wall or a person standing by its lip must win the depth test.
      if(down>0.)opening*=1.-smoothstep(${underpassHeight-.51},${underpassHeight-.045},down);
      // A wing wall behind the steps projects beyond the cut in the street.
      // Preserve both sidewalks up to the brick cheek. A passer-by standing
      // at the lip must not be sliced by the wing behind them.
      bool walk=abs(pa.z)>4.51&&abs(pa.x-37.)>1.37&&pa.y>${underpassHeight-.035};
      float section=floorHit&&!walk&&(shaft||sub||ramp)?opening:0.;
      float amount=(keep?1.:section)*hallMix;
      gl_FragColor=vec4(mix(exterior,interior,amount),1.);
      gl_FragDepth=amount>.5?b:a;
      return;
    }else{
      // Umezato. Follow the wall down two real 13-step flights. Slice the
      // upper pavement beside the handrail, never around the player. As the
      // lower flight turns into a concourse the cut widens into the room.
      float x=pb.x+15.982;
      float grade=4.628-(clamp(x,0.,3.809)+clamp(x-5.257,0.,3.809))*(2.314/3.809);
      bool valid=b<.999997;
      bool stair=x>-.24&&x<9.16&&abs(pb.z-9.472)<1.603&&pb.y>=grade-.349;
      // The upper pavement enters from the daylight end of the shaft.
      // Keep the room solid below the moving edge. Do not superimpose
      // two streets or project the lower steps on the sidewalk.
      float city=smoothstep(6.83,15.73,down);
      float lip=mix(-25.,2.46,city);
      float sx=valid?pb.x:pa.x;
      float lower=smoothstep(lip-2.2,lip+.34,sx)*(1.-smoothstep(12.68,14.72,down));
      float opening=1.-smoothstep(14.37,15.88,down);
      float reveal=1.-smoothstep(3.12,7.8,x-10.*(1.-city));
      float flight=valid&&stair?opening*reveal:0.;
      float section=max(flight,lower);
      float amount=(keep?1.:section)*hallMix;
      gl_FragColor=vec4(mix(exterior,interior,amount),1.);
      gl_FragDepth=amount>.5?b:a;
      return;
    }
  }
  // The music room is a single timed exposure. The landing, real door
  // and two flights remain physical surfaces at every point in the swing.
  // No screen radius or distance into the room determines what is visible.
  float f=texture2D(flightZ,q).x;
  vec3 pf=positionAt(f);
  vec3 stair=texture2D(flight,q).rgb;
  bool rim=pf.x>11.462&&pf.x<15.69&&pf.z>-.574&&pf.z<7.26&&pf.y>2.299;
  float grade=clamp((pf.z-2.393)*(.19/.321),0.,2.85);
  bool above=pf.y>=2.47+grade-.036;
  // In a reverse view only the street-side superstructure can close
  // the well. Pavement and pedestrians at the opening keep true depth.
  bool building=pa.z<7.219&&pa.y>5.07;
  if(f<a||(reverseView&&building&&rim&&above&&f<.999995)){
    a=f;exterior=stair;
  }
  // Show the entire adjacent stair when the leaf opens. Use its masonry
  // as the actual edge of the section, never the street sky or underfill.
  // The drinks counter and its canopy are beneath the outdoor run.
  // Their roof belongs to the *lower* section even where the ray meets
  // it first. At the shared landing the two occupants still test depth.
  bool underStair=pb.x>11.746&&pb.z>2.36&&pf.x>11.693&&pf.z>2.274;
  if((f<b||underStair)&&rim&&above&&f<.999995){
    interior=mix(interior,stair,flightMix);
    if(flightMix>.5)b=f;
  }
  gl_FragColor=vec4(mix(exterior,interior,hallMix),1.);
  gl_FragDepth=hallMix>.5?b:a;
}`

export class LightWell {
  private street:T.WebGLRenderTarget|null=null
  private hall:T.WebGLRenderTarget|null=null
  private flight:T.WebGLRenderTarget|null=null
  private plate:T.Mesh<T.PlaneGeometry,T.ShaderMaterial>
  private resolve:T.Mesh<T.PlaneGeometry,T.ShaderMaterial>
  private room=new T.OrthographicCamera(-1,1,1,-1,0,1)
  private inClub=new T.Matrix4()
  constructor(){
    this.plate=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
      vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:crossSection,
      uniforms:{
        flight:{value:null},flightZ:{value:null},reverseView:{value:false},
        street:{value:null},streetZ:{value:null},
        hall:{value:null},hallZ:{value:null},
        toClub:{value:this.inClub},deck:{value:0},hallMix:{value:1},flightMix:{value:1},down:{value:0},fromInside:{value:0}
      },depthTest:true,depthWrite:true,depthFunc:T.AlwaysDepth
    }))
    this.plate.frustumCulled=false
    // Reuse the main HDR samples for each physical level, then retain
    // its resolved colour and depth. Multisampling a final screen-sized
    // plane alone cannot smooth the stair edges already drawn into it.
    this.resolve=new T.Mesh(this.plate.geometry,new T.ShaderMaterial({
      vertexShader:this.plate.material.vertexShader,
      fragmentShader:`uniform sampler2D colour,z;
        void main(){
          ivec2 pixel=ivec2(gl_FragCoord.xy);
          gl_FragColor=texelFetch(colour,pixel,0);
          gl_FragDepth=texelFetch(z,pixel,0).r;
        }`,
      uniforms:{colour:{value:null},z:{value:null}},
      depthTest:true,depthWrite:true,depthFunc:T.AlwaysDepth,blending:T.NoBlending
    }))
    this.resolve.frustumCulled=false
  }
  /** A new view of a stair may need the compositor long after the city
   * was loaded. Link while the splash is up, without creating three
   * viewport-sized HDR buffers or holding any unseen floor in memory. */
  prepare(r:T.WebGLRenderer,offscreen:T.WebGLRenderTarget){
    const saved=r.getRenderTarget()
    try{
      r.setRenderTarget(offscreen)
      return Promise.all([r.compileAsync(this.plate,this.room),r.compileAsync(this.resolve,this.room)])
    }finally{r.setRenderTarget(saved)}
  }
  private ensure(current:T.WebGLRenderTarget|null,w:number,h:number){
    if(current){
      if(current.width!==w||current.height!==h)current.setSize(w,h)
      return current
    }
    return new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,
      depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType)})
  }
  private drop(rt:T.WebGLRenderTarget|null){
    if(!rt)return null
    rt.depthTexture?.dispose()
    rt.dispose()
    return null
  }
  /** Release offscreen HalfFloat+Depth targets whenever outside STARRY or multi-depth stations. */
  release(){
    this.street=this.drop(this.street)
    this.hall=this.drop(this.hall)
    this.flight=this.drop(this.flight)
    const u=this.plate.material.uniforms
    u.street.value=u.streetZ.value=u.hall.value=u.hallZ.value=u.flight.value=u.flightZ.value=null
  }
  station(w:World){
    if(w.id==='umeone'&&w.neighbours.some(a=>a.city))return w
    if(w.id==='ome')return w.neighbours.find(a=>a.id==='umeone')
    if(w.id==='westmb')return w
    // Only the west underpass intersects the running lines and pavement.
    // The central gate has no overlapping deck. Use its real geometry.
    if(w.id==='platform'||w.id==='station')return w.neighbours.find(a=>a.id==='westmb')
  }
  active(w:World){
    if(this.station(w))return w.neighbours.length>0
    if(w.id!=='steps'&&w.id!=='bar')return false
    // Approaching from the front uses the same depth buffer on the
    // pavement and the flight. Reserve a cut for a reverse view or an
    // open acoustic door.
    if(w.id==='steps')return Math.cos(w.streetYaw)<.94||w.neighbours.some(m=>m.id==='bar')
    return w.neighbours.some(m=>m.id==='steps')
  }
  draw(r:T.WebGLRenderer,out:T.WebGLRenderTarget,w:World,c:T.PerspectiveCamera,layers:readonly World[],more=false){
    if(!this.active(w)){
      if(this.street||this.hall||this.flight)this.release()
      return false
    }
    const street=this.street=this.ensure(this.street,out.width,out.height)
    const hall=this.hall=this.ensure(this.hall,out.width,out.height)
    const u=this.plate.material.uniforms
    u.street.value=street.texture;u.streetZ.value=street.depthTexture
    u.hall.value=hall.texture;u.hallZ.value=hall.depthTexture
    const concourse=this.station(w)
    const deck=concourse?.id==='westmb'?1:concourse?.id==='umeone'?3:0
    // Keep the shaft separate through the whole turn. The loft projects
    // over the landing even when the camera faces the entrance head-on.
    const split=!deck
    let flight:T.WebGLRenderTarget|null=null
    if(split){
      flight=this.flight=this.ensure(this.flight,out.width,out.height)
      u.flight.value=flight.texture;u.flightZ.value=flight.depthTexture
    }else{
      if(this.flight)this.flight=this.drop(this.flight)
      u.flight.value=street.texture;u.flightZ.value=street.depthTexture
    }
    u.deck.value=deck
    u.hallMix.value=concourse?.visibleMix??1
    if(deck){
      const [x,y,z]=w.frame.point(concourse!.frame,0,0,0)
      this.inClub.makeRotationY(w.frame.angle-concourse!.frame.angle).setPosition(x,y,z)
      const p=concourse!.player
      u.down.value=deck===3?(w.id==='umeone'?-p.x:16):w.city?underpassHeight:Math.abs(p.z)>3.44?p.ground:0
      u.fromInside.value=Math.sign(p.z)
    }else{
      u.reverseView.value=w.id==='steps'&&Math.cos(w.streetYaw)<.94
      u.hallMix.value=w.id==='bar'?1:w.neighbours.find(a=>a.id==='bar')?.visibleMix??0
      u.flightMix.value=w.id==='steps'?1:w.neighbours.find(a=>a.id==='steps')?.visibleMix??0
      const [x,y,z]=w.frame.point(club,0,0,0)
      this.inClub.makeRotationY(w.frame.angle-club.angle).setPosition(x,y,z)
    }
    this.inClub.multiply(c.matrixWorld).multiply(c.projectionMatrixInverse)
    const auto=r.autoClear,copy=this.resolve.material.uniforms
    copy.colour.value=out.texture;copy.z.value=out.depthTexture
    r.autoClear=false
    try{
      const targets=flight?[street,hall,flight]:[street,hall]
      for(const target of targets){
        const output=out.samples?out:target
        r.setRenderTarget(output)
        r.clear()
        // A physical level has a single consumer, the compositor below.
        // Choose the final draw on this level before submitting any layers.
        const level=layers.filter(area=>{
          const top=deck===3?!!area.city:deck?area!==concourse:area.id==='steps'||!!area.city
          if(flight&&area.id==='steps')return target===flight||target===street&&area.streetWall.length>0
          return target===(top?street:hall)
        })
        for(const [i,area] of level.entries()){
          const view=area===w?c:area.followCamera
          const last=i===level.length-1
          if(flight&&area.id==='steps'&&area.streetWall.length){
            // The wall, frame and handbills close the street. Only the
            // basement cuts the dividing plane when the door opens.
            if(target===street){
              const mask=view.layers.mask
              view.layers.set(4)
              try{colourLayer(r,output,area.scene,view,last)}finally{view.layers.mask=mask}
            }else{
              for(const node of area.streetWall)node.visible=false
              try{colourLayer(r,output,area.scene,view,last)}finally{for(const node of area.streetWall)node.visible=true}
            }
          }else colourLayer(r,output,area.scene,view,last)
        }
        if(out.samples){
          r.setRenderTarget(target)
          if(level.length)r.render(this.resolve,this.room)
          else r.clear()
        }
      }
      r.setRenderTarget(out)
      colourLayer(r,out,this.plate,this.room,!more)
    }finally{
      copy.colour.value=copy.z.value=null
      r.autoClear=auto
    }
    return true
  }
  dispose(){
    this.release()
    this.plate.geometry.dispose()
    this.plate.material.dispose()
    this.resolve.material.dispose()
  }
}
