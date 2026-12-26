// Browser-only regression probe. Read back both colour passes after a real
// frame. Do not infer the presence of a floor from the navigation surface.
export function groundProbe(){
  const {screen:s}=game,l=s.lens,r=s.renderer
  const RT=l.beauty.constructor,Shader=l.reduce.constructor,Mesh=l.quad.constructor
  const output=new RT(16,16,{depthBuffer:false})
  const matrix=()=>s.cam.matrixWorld.clone()
  const probe=new Mesh(l.quad.geometry,new Shader({
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
      varying vec2 v;
      uniform sampler2D solid,front,alpha,sprite;
      uniform vec4 region;
      uniform mat4 actor,ground;
      uniform vec2 clip;
      uniform bool layered;
      float distanceToEye(float d){return clip.x*clip.y/(clip.y-d*(clip.y-clip.x));}
      void main(){
        // Top half samples the visible face and torso. Bottom half samples
        // pavement on either side of the feet, including the toe and heel.
        bool body=v.y>.5;
        vec2 uv=vec2(v.x,fract(v.y*2.));
        vec2 p=(uv-.5)*vec2(1.37,.94);
        if(body&&texture2D(sprite,region.xy+uv*region.zw).a<.5)discard;
        if(!body&&abs(p.x)<.126&&abs(p.y)<.296)discard;
        vec4 h=body?actor*vec4(uv-.5,0.,1.):ground*vec4(p.x,0.,p.y,1.);
        vec3 screen=.5+.5*h.xyz/h.w;
        if(h.w<=0.||min(min(screen.x,screen.y),min(1.-screen.x,1.-screen.y))<.002)discard;
        float want=distanceToEye(screen.z);
        float b=distanceToEye(texture2D(solid,screen.xy).r)-want;
        float f=layered?distanceToEye(texture2D(front,screen.xy).r)-want:100.;
        float a=layered?texture2D(alpha,screen.xy).a:0.;
        float tolerance=body?.046:.224;
        float support=b< -tolerance?0.:abs(f)<tolerance?a:0.;
        if(abs(b)<tolerance)support=max(support,f< -tolerance?1.-a:1.);
        float deeper=b>tolerance?(f>tolerance?1.:1.-a):0.;
        gl_FragColor=vec4(support,deeper,0.,1.);
      }`,
    uniforms:{
      solid:{value:l.beauty.depthTexture},front:{value:l.nearField.depthTexture},alpha:{value:l.nearField.texture},
      clip:{value:l.finish.uniforms.clip.value},sprite:{value:null},region:{value:null},
      actor:{value:matrix()},ground:{value:matrix()},layered:{value:true}
    },depthTest:false,depthWrite:false
  }))
  probe.frustumCulled=false
  const bytes=new Uint8Array(1024),vp=matrix(),home=new Set(['home','genkan','upstairs','upperhall','living','room','closet'])
  const colour=new l.finish.uniforms.tint.value.constructor()
  window.probeFeet=(t,index,q)=>{
    const w=game.w
    if(!home.has(w.id))return
    const previous=r.getRenderTarget(),opacity=r.getClearAlpha(),u=probe.material.uniforms
    let drawing=false
    r.getClearColor(colour)
    try{
      for(const b of [w,...w.neighbours]){
        if(b.panel||!home.has(b.id)||b.visibleMix<.015)continue
        const cam=w===b?s.cam:b.followCamera
        vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
        for(const a of b.actors){
          if(a===b.player||a.who>3||a.seated||!a.root.visible||!a.body.visible||!a.body.layers.isEnabled(0))continue
          const pos=a.body.position.clone().set(a.x,a.ground+.614,a.z).applyMatrix4(vp)
          if(Math.abs(pos.x)>1.12||Math.abs(pos.y)>1.19||Math.abs(pos.z)>1)continue
          if(!drawing){r.setRenderTarget(output);r.setClearColor(0,0);drawing=true}
          a.body.updateWorldMatrix(true,false)
          u.actor.value.multiplyMatrices(vp,a.body.matrixWorld)
          u.ground.value.makeTranslation(a.x,a.ground,a.z).premultiply(vp)
          const m=a.body.material.uniforms
          u.region.value=m.region.value;u.sprite.value=m.tex.value
          u.layered.value=l.finish.uniforms.front.value
          r.clear();r.render(probe,l.cam)
          r.readRenderTargetPixels(output,0,0,16,16,bytes)
          const z=bytes
          let person=0,land=0,hole=0,count=0,n=0
          for(let i=0;i<1024;i+=4){
            if(!z[i+3])continue
            if(i<512){land+=z[i];hole+=z[i+1];count++}
            else{person+=z[i];n++}
          }
          if(person<255*3||count<14)continue
          const seen=person/(255*n),support=land/(255*count),voids=hole/(255*count)
          q.ground.samples++
          if(b.visibleMix<.999)q.ground.fading++
          q.ground.roles[a.who]=(q.ground.roles[a.who]||0)+1
          if(voids>.45&&support<seen*.238&&q.support.length<180)
            q.support.push([t,index,w.id,b.id,a.who,a.x,a.z,seen,support,voids,b.visibleMix].map(v=>typeof v==='number'?+v.toFixed(4):v))
        }
      }
    }finally{
      if(drawing){r.setRenderTarget(previous);r.setClearColor(colour,opacity)}
    }
  }
}
