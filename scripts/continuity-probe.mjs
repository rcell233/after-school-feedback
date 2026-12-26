// Offline, QA-only readback. Do not use this run to estimate frame rate.
// We test displayed pixels, including the HDR finish, not the scene input.
// Two flanking frames distinguish a transient from a lasting camera change.
export function watchContinuity(){
  const width=224,height=126,n=width*height
  const canvas=document.createElement('canvas')
  canvas.width=width;canvas.height=height
  const ctx=canvas.getContext('2d',{willReadFrequently:true,alpha:false})
  // Average the native footprint. A nearest pair of texels from a
  // moving white keyline alternates with its dark outline at 1:5 scale.
  // The independent native probe below keeps small solid defects visible.
  ctx.imageSmoothingQuality='high'
  let oldest=new Uint8Array(n),middle=new Uint8Array(n),latest=new Uint8Array(n)
  const q={view:[width,height],frames:0,incidents:[],dark:[],bright:[],flashes:[],sections:[],maxJump:0,worst:{dark:0,bright:0,darkTile:0,brightTile:0},local:[],support:[],duplicates:[],ground:{samples:0,fading:0,roles:{}}}
  let lastLuma=0,last,previous,atRest=0,issue=''
  const tw=8,cols=width/tw
  const tiles=new Uint8Array(cols*Math.ceil(height/tw)),high=new Uint8Array(tiles.length)
  const save=(list,item)=>{if(list.length<180)list.push(item)}
  let prevData,midData
  // Keep a three-frame contact sheet for each jump. This costs nothing in
  // normal play and pinpoints which side of the seam actually moved.
  function snapshot(marker,data,reason){
    if(!midData||!prevData||q.incidents.length>=16)return
    const sheet=document.createElement('canvas')
    sheet.width=width*3;sheet.height=height
    const pen=sheet.getContext('2d')
    for(const [i,pixels] of [prevData,midData,data].entries())
      pen.putImageData(new ImageData(pixels,width,height),i*width,0)
    const context=[]
    if(window.probePixel&&(reason==='bright'||reason==='black')){
      // Pick a real offending pixel. Report neighbouring samples in the
      // following frame (the suspect frame has already left the GPU).
      const {canvas:c}=game.screen
      let peak=0,j=-1
      for(let i=0;i<n;i++){
        const delta=reason==='bright'?middle[i]-Math.max(oldest[i],latest[i]):
          Math.min(oldest[i],latest[i])-middle[i]
        if(delta>peak){j=i;peak=delta}
      }
      if(j>=0)for(const dy of [-1,0,1]){
        const x=Math.floor((j%width+.5)*c.width/width)
        const y=Math.floor((Math.floor(j/width)+dy+.5)*c.height/height)
        if(y<0||y>=c.height)continue
        const {at,owners}=window.probePixel(x,y)
        context.push({x,y,at,owner:owners[0]})
      }
    }
    q.incidents.push({marker,reason,context,states:[previous.sites,last.sites,sites()],
      image:sheet.toDataURL('image/png').split(',')[1]})
  }
  function sites(){
    const w=game.w
    return [w,...w.neighbours].map(a=>[a.panel||a.id,+a.visibleMix.toFixed(4),a.light.common.surfacePass.value,
      a.light.sight.transient?1:0,a.castShadows?1:0])
  }
  function step(t,index){
    const {screen:s,w}=game,p=w.player
    const block=window.probeBlocks?.([t,index,w.id,+p.x.toFixed(2),+p.z.toFixed(2)],q)
    if(!window.probeThumbnail)ctx.drawImage(s.canvas,0,0,width,height)
    const data=window.probeThumbnail?.(width,height)??ctx.getImageData(0,0,width,height).data
    let luma=0,up=0,down=0,peak=0,cell=0,hot=0,flare=0
    tiles.fill(0);high.fill(0)
    for(let i=0,j=0;i<n;i++,j+=4){
      const v=latest[i]=(data[j]*54+data[j+1]*183+data[j+2]*19)>>8
      luma+=v
      if(q.frames<2)continue
      const a=oldest[i],b=middle[i]
      if(Math.abs(a-v)>27)continue
      // Large, nearly black single-frame patches, or blown point sources.
      if(b<29&&Math.min(a,v)-b>46){
        const k=(Math.floor(i/width)>>3)*cols+((i%width)>>3)
        if(++tiles[k]>peak){peak=tiles[k];cell=k}
        down++
      }
      if(b>219&&b-Math.max(a,v)>53){
        const k=(Math.floor(i/width)>>3)*cols+((i%width)>>3)
        if(++high[k]>hot){hot=high[k];flare=k}
        up++
      }
    }
    luma/=n
    const jump=Math.abs(luma-lastLuma)
    if(q.frames>=2){
      const marker=[last.t,last.index,last.id,last.x,last.z]
      q.worst.dark=Math.max(q.worst.dark,down);q.worst.bright=Math.max(q.worst.bright,up)
      q.worst.darkTile=Math.max(q.worst.darkTile,peak);q.worst.brightTile=Math.max(q.worst.brightTile,hot)
      // Keep the old whole-frame counters even on a camera sweep. Mark
      // a coherent patch separately from isolated high-contrast outlines.
      if(peak>=8||hot>=8)save(q.local,[...marker,peak,hot,last.panel])
      if(peak>=8||down>=26)save(q.dark,[...marker,down,peak,cell%cols*tw,Math.floor(cell/cols)*tw])
      if(up>=24||hot>=8)save(q.bright,[...marker,up,hot,flare%cols*tw,Math.floor(flare/cols)*tw])
      if(jump>5||Math.abs(lastLuma-(previous.luma+luma)*.5)>3.5)
        save(q.flashes,[...marker,+previous.luma.toFixed(2),+lastLuma.toFixed(2),+luma.toFixed(2)])
      if(block||jump>5||peak>=8||down>=26||up>=24||hot>=8)
        snapshot(marker,data,block?'native '+block:jump>5?'jump':up>=24||hot>=8?'bright':'black')
      q.maxJump=Math.max(q.maxJump,+jump.toFixed(3))
    }
    const cam=s.cam
    // A passenger can stand still while the platform is moving away.
    // Any fade that actually stops between endpoints is still an error.
    const away=game.traffic?.signal?.away??0
    const carriage=game.traffic?.signal?.offset??0
    if(!last||w.id!==last.id||Math.abs(away-last.away)>1e-6||Math.abs(carriage-last.carriage)>.00001||last.panel!==game.panel||Math.hypot(last.px-p.x,last.pz-p.z)>.001||
      last.eye.distanceToSquared(cam.position)>.000003||cam.quaternion.angleTo(last.turn)>.00021)atRest=t
    previous=last;lastLuma=luma
    prevData=midData;midData=data
    last={t,index,id:w.id,away,carriage,eye:cam.position.clone(),turn:cam.quaternion.clone(),px:p.x,pz:p.z,panel:game.panel,sites:sites(),x:+p.x.toFixed(2),z:+p.z.toFixed(2),luma}
    const buf=oldest;oldest=middle;middle=latest;latest=buf
    q.frames++
    // Hold tests are meaningful only after stopping, with no rotation or
    // moving doors. Half-faded props would be missed by route completion.
    if(p.moving||s.yawCut||[...w.exits].some(e=>Math.abs(e.passage.angle-e.passage.target)>.002))atRest=t
    window.probeFeet?.(t,index,q)
    // A stage, a memory or a passenger carriage can share a cast member
    // with its neighbour. Check physical colour submissions, including
    // seated guests. Shadow-only player proxies are deliberately excluded.
    const seen=new Map()
    for(const site of [w,...w.neighbours]){
      if(site.panel||site.visibleMix<.005)continue
      for(const a of site.actors){
        if(a.who>3||!a.root.visible||!a.body.visible||!a.body.layers.isEnabled(0))continue
        const pos=[site.id,+a.x.toFixed(3),+a.z.toFixed(3),a.seated]
        if(seen.has(a.who))save(q.duplicates,[t,index,w.id,a.who,seen.get(a.who),pos])
        else seen.set(a.who,pos)
      }
    }
    // An actor standing beyond a cut on a neighbouring floor must not
    // be more opaque than the floor. Test during motion, including reversals.
    for(const b of w.neighbours)if(!b.city&&!b.panel&&b.visibleMix>0){
      const {floorPlane,sectionTop}=b.light.common
      const plane=floorPlane.value
      for(const a of b.actors){
        if(!a.root.visible||!a.body.visible||!a.body.layers.isEnabled(0))continue
        if(plane.w===1&&a.x*plane.x+a.z*plane.y>plane.z+.015&&sectionTop.value>=a.ground+1.427)
          save(q.support,[t,index,w.id,b.id,a.who,a.x,a.z,plane.toArray()])
      }
    }
    // The rear streets have full interiors, including the service aisle.
    // When leaving a shop facing backwards the roof may stay peeled,
    // but a blank foundation must never replace a habitable floor.
    for(const site of w.neighbours)if(site.panel&&site.counterSections?.length){
      const sight=site.light.sight
      for(const {owner,actor} of site.counterSections){
        const exposure=sight.visibility(owner,'store')
        if(exposure<.999||sight.visibility(owner,'cap')>.001||!Number.isInteger(actor.frameRow))
          save(q.support,[t,index,w.id,site.panel,sight.slots[owner].definition.label,exposure,actor.frameRow])
      }
    }
    if(t-atRest<.59||q.frames%6!==0)return
    const partial=[]
    for(const site of [w,...w.neighbours]){
      const key=site.panel||site.id,mid=v=>v>.018&&v<.982
      if(!site.city&&mid(site.visibleMix))partial.push([key,'room',site.visibleMix])
      for(const slot of site.light.sight.slots)if(mid(slot.weight))partial.push([key,slot.definition.label,slot.weight])
      site.scene.traverseVisible(o=>{
        if(!o.isMesh)return
        const value=o.material?.uniforms?.coverage?.value
        if(mid(value))partial.push([key,o.name||o.id,value])
      })
    }
    const next=partial.map(a=>a[0]+'/'+a[1]).join()
    if(next&&next!==issue)save(q.sections,[t,index,w.id,last.x,last.z,partial])
    issue=next
  }
  window.continuity={step,report:q}
}
