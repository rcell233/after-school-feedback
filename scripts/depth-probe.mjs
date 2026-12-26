// Only installed by the offline QA browser. Render the opaque, animated
// character texels once more into a 24 x 32 probe. Compare predicted
// depths with the actual completed beauty and transitioning object buffers.
// This is independent of all walk graph, loading and camera angle tests.
export function installProbe(){
  const {screen:s}=game,l=s.lens,r=s.renderer
  const RT=l.beauty.constructor,Shader=l.reduce.constructor,Mesh=l.quad.constructor
  const target=new RT(24,32,{depthBuffer:false})
  const plane=new Mesh(l.quad.geometry,new Shader({
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
    varying vec2 v;
    uniform sampler2D sprites,beauty,glass,glassDepth;
    uniform vec4 frame;
    uniform mat4 bodyVP;
    uniform vec2 range;
    uniform bool layered;
    float metres(float d){return range.x*range.y/(range.y-d*(range.y-range.x));}
    void main(){
      vec4 point=bodyVP*vec4(v-.5,0.,1.);
      vec3 d=point.xyz/point.w*.5+.5;
      if(texture2D(sprites,frame.xy+v*frame.zw).a<.5) discard;
      float seen=metres(texture2D(beauty,d.xy).r);
      float here=metres(d.z);
      float blocked=float(seen+.035<here);
      float layers=layered&&metres(texture2D(glassDepth,d.xy).r)+.035<here?texture2D(glass,d.xy).a:0.;
      float off=float(min(min(d.x,d.y),min(1.-d.x,1.-d.y))<0.);
      // Blue stores a depth separation for diagnostic backprojection.
      // Reserve the two endpoint codes for visible and background pixels.
      float delta=here-(layers>blocked?metres(texture2D(glassDepth,d.xy).r):seen);
      float code=max(layers,blocked)>0.?clamp(sqrt(max(delta,0.)/24.),.004,.996):float(abs(seen-here)<.036);
      gl_FragColor=vec4(max(off,blocked),max(blocked,layers),code,1.);
    }`,uniforms:{
      frame:{value:null},sprites:{value:null},beauty:{value:l.beauty.depthTexture},
      glass:{value:l.nearField.texture},glassDepth:{value:l.nearField.depthTexture},
      range:{value:l.finish.uniforms.clip.value},layered:{value:true},bodyVP:{value:s.cam.matrixWorld.clone()}
    },depthTest:false,depthWrite:false
  }))
  plane.frustumCulled=false
  const buf=new Uint8Array(target.width*target.height*4)
  const round=x=>+x.toFixed(3)
  window.probe=(minContact=.055)=>{
    const c=s.cam,b=game.w.player.body,m=b.material.uniforms,u=plane.material.uniforms
    b.updateWorldMatrix(true,false)
    u.bodyVP.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse).multiply(b.matrixWorld)
    u.sprites.value=m.tex.value;u.frame.value=m.region.value
    u.layered.value=l.finish.uniforms.front.value
    const saved=r.getRenderTarget(),black=r.getClearColor(new l.finish.uniforms.tint.value.constructor()),alpha=r.getClearAlpha()
    r.setRenderTarget(target);r.setClearColor(0,0);r.clear();r.render(plane,l.cam)
    r.readRenderTargetPixels(target,0,0,target.width,target.height,buf)
    r.setRenderTarget(saved);r.setClearColor(black,alpha)
    let n=0,blocked=0,cover=0,visible=0,head=0,headPixels=0
    let nearest=0,priority=Infinity,hit=null
    for(let j=0;j<buf.length;j+=4){
      if(buf[j+3]===0)continue
      n++;blocked+=buf[j];cover+=buf[j+1];visible+=Number(buf[j+2]===255)*255
      const ix=j/4,x=ix%24-11.5,y=Math.floor(ix/24)-15.5
      // Prefer a genuinely opaque hit to a faint foreground overprint,
      // then prefer the stronger partial and the nearest central pixel.
      // Preserve both independent sums above. This only locates a cause.
      const score=(buf[j]?0:2048)+Math.floor((255-buf[j+1])/36)*192+x*x+y*y
      if(buf[j+1]>12&&buf[j+2]<255&&score<priority){
        priority=score;nearest=j
      }
      if(j>buf.length*.52){headPixels++;head+=buf[j+1]}
    }
    if(!n)throw Error('No sprites pixels')
    if(priority<Infinity&&cover>255*n*minContact){
      const k=nearest/4
      const q=b.position.clone().set(((k%24)+.5)/24-.5,(Math.floor(k/24)+.5)/32-.5,0)
      b.localToWorld(q)
      const dist=-q.clone().applyMatrix4(c.matrixWorldInverse).z
      q.lerp(c.position,24*(buf[nearest+2]/255)**2/dist)
      hit=q.toArray().map(round)
    }
    window.probeHit=hit
    return [round(blocked/(255*n)),round(cover/(255*n)),round(visible/(255*n)),round(head/Math.max(1,255*headPixels)),n]
  }
}

// Locate a failed fragment in the actual visible hierarchy. Offline meshes
// assembled from templates include props that have moved or been put away.
// Use cell and model transforms from this frame. A near match is a lead,
// never the criterion for accepting or rejecting an occlusion sample.
export function installOwnerProbe(){
  const s=game.screen,l=s.lens,r=s.renderer
  const target=new l.beauty.constructor(1,1,{depthBuffer:false})
  const plane=new l.quad.constructor(l.quad.geometry,new l.reduce.constructor({
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
      uniform sampler2D base,veil,veilZ;
      uniform vec2 uv0;
      uniform bool hasVeil;
      void main(){
        float a=hasVeil?texture2D(veil,uv0).a:0.;
        float z=texture2D(base,uv0).r;
        float f=a>.012?texture2D(veilZ,uv0).r:1.;
        if(f>=z)a=0.;
        float n=floor(min(z,f)*16777215.+.5);
        gl_FragColor=vec4(mod(n,256.)/255.,mod(floor(n/256.),256.)/255.,floor(n/65536.)/255.,a);
      }`,uniforms:{base:{value:l.beauty.depthTexture},veil:{value:l.nearField.texture},
      veilZ:{value:l.nearField.depthTexture},uv0:{value:[0,0]},hasVeil:{value:false}},
    depthTest:false,depthWrite:false
  }))
  const pixel=new Uint8Array(4)
  window.probePixel=(u,v,trace=true)=>{
    const saved=r.getRenderTarget(),x=(u+.5)/r.domElement.width,y=1-(v+.5)/r.domElement.height
    plane.material.uniforms.hasVeil.value=l.finish.uniforms.front.value
    plane.material.uniforms.uv0.value=[x,y]
    try{
      r.setRenderTarget(target);r.render(plane,l.cam)
      r.readRenderTargetPixels(target,0,0,1,1,pixel)
    }finally{r.setRenderTarget(saved)}
    const z=(pixel[0]+256*pixel[1]+65536*pixel[2])/16777215
    const pos=s.cam.position.clone().set(2*x-1,2*y-1,2*z-1).unproject(s.cam).toArray()
    return {at:pos.map(n=>+n.toFixed(3)),front:pixel[3],owners:trace?window.probeOwners(pos):[]}
  }
  // Project seven rays through the paving just ahead of the toes. A
  // protected sprite can read as standing on a roof even at 0% occlusion.
  window.probeFooting=(trace=true)=>{
    const {w,screen:s}=game,a=w.player,c=s.cam,axis=c.matrixWorld.elements
    const hits=[],pos=a.pos.clone(),{width,height}=s.renderer.domElement
    for(const dx of [-.51,-.31,-.15,0,.15,.31,.51]){
      const dz=Math.abs(dx)<.2?.345:.255
      pos.set(a.x+dx*axis[0]+dz*Math.sin(s.yaw),a.ground+.016,
        a.z+dx*axis[2]+dz*Math.cos(s.yaw)).project(c)
      const x=Math.floor((.5+.5*pos.x)*width),y=Math.floor((.5-.5*pos.y)*height)
      if(x<0||y<0||x>=width||y>=height)continue
      const {at}=window.probePixel(x,y,false)
      if(at[1]>a.ground+.61){
        const o=trace?window.probeOwners(at)?.[0]:undefined
        hits.push([dx,...at,o?.site,o?.name])
      }
    }
    return hits
  }
  window.probeBackdrop=()=>{
    const hit=window.probeHit
    const contact=window.probeFooting(false)
    const [,coverage,,head]=window.probe()
    const risk=coverage>=.45||head>.54||contact.length>=4
    const owner=risk?window.probeOwners()?.[0]:undefined
    const floor=contact.length>=4?window.probeOwners(contact[contact.length>>1].slice(1,4))?.[0]:undefined
    window.probeHit=hit
    return {coverage,head,contact:contact.length,owner,floor,risk}
  }
  window.probeOwners=(point=window.probeHit)=>{
    if(!point)return []
    const {w}=game,p=w.player.pos.clone(),v=()=>p.clone()
    const local=v(),a=v(),b=v(),c=v(),n=v(),k=v(),u=v(),lo=v(),hi=v()
    const mm=x=>Math.round(x*1000),xyz=v=>v.toArray().map(q=>mm(q)/1000)
    const candidates=[]
    for(const site of [w,...w.neighbours]){
      if(site.visibleMix<.01)continue
      p.set(...w.frame.point(site.frame,...point))
      site.scene.traverseVisible(node=>{
        if(!node.isMesh||!(node.layers.isEnabled(0)||node.layers.isEnabled(3))||!node.material.depthWrite)return
        const g=node.geometry,t=g?.attributes.position
        if(!t||node===w.player.body)return
        if(!g.boundingBox)g.computeBoundingBox()
        node.worldToLocal(local.copy(p))
        if(g.boundingBox.distanceToPoint(local)>.21)return
        const f=g.attributes.footing,idx=g.index?.array,m=idx?.length??t.count
        let distance=.21,match
        for(let j=0;j+2<m;j+=3){
          const i=idx?idx[j]:j
          a.fromBufferAttribute(t,i);b.fromBufferAttribute(t,idx?idx[j+1]:j+1);c.fromBufferAttribute(t,idx?idx[j+2]:j+2)
          lo.copy(a).min(b).min(c);hi.copy(a).max(b).max(c)
          const d=k.copy(local).clamp(lo,hi).distanceTo(local)
          if(d>=distance)continue
          n.crossVectors(k.subVectors(b,a),u.subVectors(c,a)).normalize()
          const gap=Math.max(d,Math.abs(n.dot(k.subVectors(local,a))))
          if(gap>=distance)continue
          const tag=f&&Array.from(f.array.subarray(4*i,4*i+4))
          const s=site.light.sight,id=tag?.[3]===-300?tag[0]/100:-1,part=s.slots[id]
          if(part&&s.opacity(4*id+tag[1]/100)<.01)continue
          match={site:site.panel??site.id,name:part?.definition.label||node.name||'mesh',tag,alpha:part?.weight,cut:node.material.uniforms?.coverage?.value,mm:mm(gap),lo:xyz(lo),hi:xyz(hi),local:xyz(local)}
          distance=gap
        }
        if(match)candidates.push(match)
      })
    }
    return candidates.sort((a,b)=>a.mm-b.mm).slice(0,4)
  }
}
