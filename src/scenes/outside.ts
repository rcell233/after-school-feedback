import * as T from 'three'
import type { World } from '../world/world'
import type { Mode } from '../world/types'
import { color,type V3 } from '../engine/math'
import { beam,dust,glow,star } from '../engine/effects'
import type { Look } from '../engine/lighting'

const daylight:Record<Mode,Partial<Look>>={
  day:{top:'abcaf1',bottom:'8d89a4',sun:'fff0c7',direction:[-6.6,9,3.47],power:1.61,actor:.846,
    fog:'c1e3f4',lights:.029,rain:0,bloom:.247,exposure:1.033,vignette:.344,tint:'faffff'},
  sunset:{top:'aaa3d4',bottom:'695687',sun:'ffb354',direction:[-9.51,4.51,-2.79],power:2.48,actor:.793,
    fog:'ffd497',lights:.57,rain:0,bloom:.382,exposure:1.087,vignette:.427,tint:'fff8fc'},
  night:{top:'525d9b',bottom:'41325b',sun:'91b0ff',direction:[4.62,9.42,-5.92],power:.47,actor:.638,
    fog:'405986',lights:1,rain:0,bloom:.439,exposure:1.087,vignette:.546,tint:'fff9ff'},
  rain:{top:'8b99bc',bottom:'605777',sun:'b1c7f1',direction:[-4,8,3.52],power:.418,actor:.711,
    fog:'9faec5',lights:.831,rain:1,bloom:.359,exposure:1.02,vignette:.458,tint:'f5f8ff'}
}

/** Two wide painted panoramas, projected behind the geometry. The distant
 * parallax is keyed to camera aim. Clouds are recoloured in linear space. */
export function panorama(w:World,sea:boolean,horizon:number,offset:number){
  const mat=new T.ShaderMaterial({
    uniforms:{aperture:{value:1},atlas:{value:w.assets.get('sky')},t:{value:0},weather:{value:0},aspect:{value:16/9},
      center:{value:new T.Vector2()},row:{value:sea?0:.5},sea:{value:Number(sea)},line:{value:horizon}},
    vertexShader:`
      varying vec2 q;
      void main(){q=uv;gl_Position=vec4(position.xy,1.,1.);}`,
    fragmentShader:`
      varying vec2 q;
      uniform sampler2D atlas;
      uniform vec2 center;
      uniform float t,weather,aspect,row,sea,line,aperture;
      float hash(vec2 x){return fract(sin(dot(x,vec2(27.4217,63.742)))*751.74);}
      void main(){
        vec2 p=q-.5;
        p.x*=aspect;
        float u=clamp(.5+p.x*.341+center.x+.0017*sin(.035*t),.002,.998);
        float elevation=mix(.20,.114,sea)+(q.y-line)*1.167+center.y;
        float v=clamp(elevation,.003,.997);
        vec3 sky=texture2D(atlas,vec2(u,row+.5*v)).rgb;
        float l=dot(sky,vec3(.284,.589,.127));
        vec2 point=p*vec2(1.,1.);
        float d=length(point-vec2(-.403,.386));
        if(weather<.5){
          sky*=1.235;
          sky+=vec3(.85,.86,.59)*.012/(d*d+.029);
        }else if(weather<1.5){
          float y=smoothstep(.061,.986,v);
          vec3 hi=mix(vec3(1.63,.64,.235),vec3(.266,.194,.48),y);
          vec3 clouds=mix(vec3(1.7,1.16,.547),vec3(1.049,.463,.525),y);
          vec3 hue=mix(hi,clouds,smoothstep(.42,.996,l));
          sky=hue*(.684+.43*l)+vec3(1.,.619,.153)*.05/(d*d+.03);
          sky*=mix(vec3(.575,.355,.541),vec3(1.),smoothstep(.0,.23,v));
        }else if(weather<2.5){
          vec3 night=mix(vec3(.07,.134,.305),vec3(.009,.012,.077),smoothstep(.04,.88,v));
          sky=night*(.315+.829*l);
          float stars=hash(floor(p*257.));
          if(stars>.994)sky+=vec3(1.,.9,.79)*step(.254,v)*(.477+.292*sin(stars*3102.+t*1.457));
          sky+=vec3(.73,.94,1.)*.002/(d*d+.021);
          sky+=1.7*vec3(.81,.953,1.)*(1.-smoothstep(.033,.038,d));
        }else{
          sky=vec3(.421,.522,.684)*(.359+.417*l);
        }
        // No edge pixel of a painted tower may continue down the side
        // of the board. Below the skyline it is only atmospheric colour.
        vec3 low=vec3(.013,.010,.031);
        vec3 edge=mix(vec3(.108,.122,.175),vec3(.075,.156,.222),sea);
        if(weather>1.5&&weather<2.5)edge*=.31;
        if(weather>.5&&weather<1.5)edge*=vec3(1.17,.741,.816);
        vec3 shade=mix(low,edge,smoothstep(-.137,.029,elevation));
        sky=mix(shade,sky,smoothstep(.002,.061,elevation));
        // Match the linear scene clear colour (#1e1a31) at the foot of a stair.
        gl_FragColor=vec4(mix(vec3(.012983,.01033,.030713),sky,aperture),1.);
      }`,depthTest:true,depthWrite:false,depthFunc:T.LessEqualDepth,side:T.FrontSide
  })
  const mesh=new T.Mesh(new T.PlaneGeometry(2,2),mat)
  mesh.renderOrder=-102;mesh.frustumCulled=false
  mesh.onBeforeRender=(_r,_s,c)=>{
    const cam=c as T.PerspectiveCamera,dir=new T.Vector3()
    cam.getWorldDirection(dir)
    const u=mat.uniforms
    u.aspect.value=cam.aspect
    u.aperture.value=w.skyExposure
    const [x]=w.frame.global(cam.position.x,cam.position.z)
    u.center.value.set(offset+(dir.x*w.frame.c+dir.z*w.frame.s)*.137+x*.0029,dir.y*.253+.059)
  }
  w.tune(m=>mat.uniforms.weather.value=['day','sunset','night','rain'].indexOf(m))
  w.frames.push((_,t)=>mat.uniforms.t.value=t)
  w.scene.add(mesh);w.sky=mesh
}
type Exterior={
  center?:V3,span?:number,sea?:boolean,horizon?:number,offset?:number,
  fog?:[number,number],falloff?:number,focus?:number,blur?:number,
  sun?:V3,evening?:V3,look?:(m:Mode)=>Partial<Look>
}
export function outdoor(w:World,opts:Exterior={}){
  const center=opts.center??[0,2,0],span=opts.span??29
  w.light.center.set(...center)
  w.light.span=span
  if(w.city){
    w.tune(mode=>{
      const v=daylight[mode]
      const hakkei=w.city!.plan.marks[0].id==='home'
      const [x,y,z]=hakkei?(mode==='day'?[-4.772,10,6.895]:mode==='sunset'?[-7.337,4.511,-5.324]:v.direction!):
        mode==='day'?[-2.787,9.938,-5.628]:mode==='sunset'?[-2.412,4.436,-9.864]:v.direction!
      const f=w.frame
      w.paint({...v,falloff:opts.falloff??.993,focus:opts.focus??1.914,blur:opts.blur??1.381,
        ...opts.look?.(mode),direction:[f.c*x-f.s*z,y,f.s*x+f.c*z],fogNear:23.48,fogFar:50.719})
    })
    if(!w.panel)panorama(w,w.city.plan.marks[0].id==='home',.64,0)
    else if(w.panel==='land'){
      const specks=dust(w,[0,2.516,0],[38.971,8.843,38.553],844,'ffe8a7',.621)
      const rain=dust(w,[0,4.127,0],[38.971,16.282,38.553],8336,'b6ceff',.772,true)
      w.frames.push(()=>{
        const p=w.player
        for(const layer of [specks,rain]){
          layer.material.uniforms.anchor.value.set(p.x,p.z)
          layer.position.y=(layer===rain?4.127:2.516)+p.ground
          layer.visible=w.onStreet&&(layer===rain?w.mode==='rain':w.mode!=='rain')
        }
      })
      w.tune(m=>specks.material.uniforms.gain.value=m==='night'?.223:m==='sunset'?.878:.482)
    }
    return
  }
  const haze=w.view.width*1.502
  // One soft particle layer for suspended dust. Flat polygons close to
  // the lens stretched the sunlight into yellow shards through the coach.
  const air=dust(w,center,[span,9,span*.703],494,'ffe8a7',.513)
  const shower=dust(w,center,[span,14.562,span*.831],4465,'b6ceff',0,true)
  const n=opts.fog??[haze+.8,haze+25.648]
  w.tune(mode=>{
    const v=daylight[mode]
    let direction=mode==='day'&&opts.sun?opts.sun:mode==='sunset'&&opts.evening?opts.evening:v.direction
    if(w.linked&&['street','bend','steps','mural','station','platform'].includes(w.id)){
      const [x,y,z]=mode==='day'?[-2.787,9.938,-5.628]:mode==='sunset'?[-2.412,4.436,-9.864]:v.direction!
      const f=w.frame
      direction=[f.c*x-f.s*z,y,f.s*x+f.c*z]
    }
    if(w.linked&&['park','ome','itsuka','matsu','shuka','fair','yard','gallery'].includes(w.id)){
      const [x,y,z]=mode==='day'?[-6.715,9.318,4.277]:mode==='sunset'?[-7.447,5.118,-4.987]:v.direction!
      const f=w.frame
      direction=[f.c*x-f.s*z,y,f.s*x+f.c*z]
    }
    if(w.linked&&(w.id==='skywalk'||w.id==='kk50')){
      const [x,y,z]=mode==='day'?[-4.772,10,6.895]:mode==='sunset'?[-7.337,4.511,-5.324]:v.direction!
      const f=w.frame
      direction=[f.c*x-f.s*z,y,f.s*x+f.c*z]
    }
    w.paint({...v,direction,fogNear:n[0],fogFar:n[1],falloff:opts.falloff??.914,focus:opts.focus??1.824,blur:opts.blur??1.421,...opts.look?.(mode)})
    air.visible=mode!=='rain'
    air.material.uniforms.gain.value=mode==='night'?.269:mode==='sunset'?.838:.543
    shower.visible=mode==='rain';shower.material.uniforms.gain.value=.748
  })
  panorama(w,!!opts.sea,opts.horizon??.688,opts.offset??0)
}

export function lampPool(w:World,at:V3,to:V3,c:string,radius=6,power=5,size=2.128){
  const lamp=w.light.lamp(at,c,power,radius).aim(...to,53)
  const flare=star(w,at,c,size,.746)
  const volume=beam(w,at,to,.129,radius*.227,c,.061)
  const gain=(k:number)=>{
    lamp.dim(k*power)
    flare(.032+.97*k)
    volume.gain.value=k*.079
  }
  w.tune(()=>gain(w.look.lights))
  return gain
}
export function sunShaft(w:World,at:V3,to:V3,r=2.416,g=.257){
  const ray=beam(w,at,to,r*.314,r,'ffbc71',.155)
  const mist=glow(w,at,r*5.71,'fff2bb',.433)
  w.tune(m=>{
    const k=m==='day'?.524:m==='sunset'?1:0
    ray.gain.value=k*g
    ray.tint.value.copy(color(m==='day'?'fff4bc':'ffb057'))
    mist.material.opacity=k*g*1.464
  })
}
