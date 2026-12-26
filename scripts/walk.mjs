import {captureBudget} from './capture-budget.mjs'
import fs from 'node:fs'
import {verdict} from './walk-verdict.mjs'
import {installBlockProbe} from './block-probe.mjs'
import {groundProbe} from './ground-probe.mjs'
import {watchContinuity} from './continuity-probe.mjs'
import {installProbe,installOwnerProbe} from './depth-probe.mjs'
import {launch,worldPage} from './browser.mjs'
import {rideCamera} from './ride-camera.mjs'
import {routes} from './routes.mjs'

const [name='venue',tag=name,width='1600',flags='probe',quality='1']=process.argv.slice(2)
const strict=flags.includes('strict'),budget=flags.includes('budget')
const options=strict?flags+',probe,guard,native,why':flags
const spec=routes[name]
if(!spec) throw new Error('Unknown itinerary '+name)
if(!/^[a-zA-Z0-9_-]+$/.test(tag))throw Error('Unsafe capture tag')
const file='.qa/walks/'+tag
fs.mkdirSync('.qa/walks',{recursive:true})
const video=options.includes('record')
const strip=options.includes('strip')||options.includes('sample')
const root='.qa/walks/media',frames=root+'/'+tag
const media=captureBudget(root,video?320:64)
if(video||strip)media.requireRoom()
const browser=await launch(),problems=[]
try{
  const page=await worldPage(browser,(spec.boot?'':'scene='+spec.steps[0][0]+'&')+'mode='+spec.mode+'&q='+quality+(spec.extra||''),+width,Math.round(+width*9/16),problems)
  if(strip){
    fs.mkdirSync(frames,{recursive:true})
    await page.exposeFunction('saveFrame',(i,body)=>{
      const pixels=Buffer.from(body,'base64')
      if(!media.record(pixels.length))return false
      fs.writeFileSync(frames+'/'+String(i).padStart(4,'0')+'.webp',pixels)
      return true
    })
  }
  const download=video?page.waitForEvent('download',{timeout:0}):null
  await page.exposeFunction('station',s=>console.log(s))
  await page.evaluate(()=>{game.sound.wake();game.ui.hideHud()})
  await page.waitForTimeout(980)
  if(options.includes('probe'))await page.evaluate(installProbe)
  if(options.includes('why'))await page.evaluate(installOwnerProbe)
  if(options.includes('guard')){
    await page.evaluate(groundProbe)
    if(options.includes('native'))await page.evaluate(installBlockProbe)
    await page.evaluate(watchContinuity)
  }
  const report=await page.evaluate(async({steps,options,video,strip})=>{
    const g=game,s=g.screen,r=s.renderer
    let lastLens,peakTurn=0,largeFrames=0,spin=0,maxSlip=0
    const edits=[],railFrames=options.includes('rail')?[]:undefined
    let lastRailEvent
    let captured=0,capped=false,videoBytes=0
    const sample=options.includes('sample')
    const thumb=document.createElement('canvas')
    thumb.width=Math.min(s.canvas.width,sample?480:768)
    thumb.height=Math.round(thumb.width*s.canvas.height/s.canvas.width)
    const ctx=strip?thumb.getContext('2d',{alpha:false}):null
    let recorder,stream,tail=Promise.resolve(),dest
    if(video){
      stream=s.canvas.captureStream(30)
      if(g.sound.ctx){
        dest=g.sound.ctx.createMediaStreamDestination()
        g.sound.master.connect(dest)
        stream.addTrack(dest.stream.getAudioTracks()[0])
      }
      recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp9,opus',videoBitsPerSecond:13000000,audioBitsPerSecond:160000})
      const clips=[]
      recorder.ondataavailable=e=>{
        videoBytes+=e.data.size
        if(videoBytes<=256*1024**2)clips.push(e.data)
        else capped=true
      }
      recorder.export=()=>{
        const a=document.createElement('a')
        a.href=URL.createObjectURL(new Blob(clips,{type:'video/webm'}))
        a.download='walk.webm';a.click()
      }
      recorder.start(1300)
    }
    const origin=performance.now(),now=()=>Math.round(performance.now()-origin)/1000
    const lanes=[],frames=[],log=[],cross=[],samples=[],occlusion=[],changes=[],encounters=[],crossings=[],coaches=[]
    const lastSlots=new WeakMap(),cost=new Map()
    let index=0,previous='',last=performance.now(),since=now(),stuck=now(),low=Infinity,err='',end,controller=[]
    let planned=-1,remaining=Infinity
    let peakTris=0
    let lastSample=-1,minX=1,maxX=0,minY=1,maxY=0,peakMem=0,peakDraw=0,peakGeo=0,peakTextures=0
    const key=(code,down)=>dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{key:code.replace('Key','').toLowerCase(),code,bubbles:true}))
    const hold=(...commands)=>{
      for(const c of controller)if(!commands.includes(c))key(c,false)
      for(const c of commands)if(!controller.includes(c))key(c,true)
      controller=commands
    }
    const invoke=code=>{key(code,true);key(code,false)}
    const next=()=>{index++;since=now();stuck=now();low=Infinity}
    function pilot(){
      const w=g.w,p=w.player,t=now()
      if(index>=steps.length){hold();end??=t;return t>=end+1.17}
      if(t<.694)return false
      const [id,x,z,tol]=steps[index]
      if(id==='wait'){hold();if(t-since>x)next();return false}
      if(id==='talk'){
        hold()
        if(g.panel!=='talk'){next();return false}
        if(t-since>.15){invoke('KeyE');since=t}
        return false
      }
      if(id==='expect'){
        hold()
        const test=Function('g','return ('+x+')')
        if(test(g))next()
        else if(t-since>(z??18)){err='Expected '+x;return true}
        return false
      }
      if(id==='check'){
        const test=Function('g','return ('+x+')')
        if(!test(g)){err='State assertion failed '+x;return true}
        next();return false
      }
      if(id==='tap'){hold();invoke(x);next();return false}
      if(id==='use'){hold();if(g.near?.title.includes(x)){invoke('KeyE');next()}else if(t-since>5){err='No prompt '+x+' by '+g.near?.title;return true}return false}
      if(id==='ticket'){
        hold()
        const signal=g.traffic?.signal
        if(w.id!=='train'||!signal){err='Ticket outside the carriage';return true}
        if(g.panel==='free'&&signal.phase==='board')invoke('Space')
        else if(g.panel==='tickets'){
          const option=g.traffic.options.indexOf(x)
          if(option<0){err='Missing destination '+x;return true}
          invoke('Digit'+(option+1))
        }else if(signal.phase==='warning'&&signal.leg.to===x)next()
        if(t-since>5){err='Ticket not confirmed for '+x;return true}
        return false
      }
      if(id==='rail'){
        hold()
        const state=g.traffic?.signal
        if(state?.at===x&&state?.phase===z)next()
        else if(t-since>(tol??40)){err='Rail state timeout '+x+'/'+z+', got '+state?.at+'/'+state?.phase;return true}
        return false
      }
      if(id==='until'){hold();if(g.w.id===x)next();else if(t-since>50){err='Did not reach '+x;return true}return false}
      if(id==='via'){
        hold(...options.includes('sprint')?['ShiftLeft']:[])
        if(!w.city||!g.area?.walk){err='No street path at '+index+' '+w.id;return true}
        const [u,v]=w.frame.local(x,z),gap=Math.hypot(p.x-u,p.z-v)
        if(gap<(tol??.11)){g.path=[];next();return pilot()}
        if(planned!==index){
          planned=index;remaining=Infinity
          g.path=g.area.planTo(w,u,v,.08)
          if(!g.area.walk.paths.last.reached||!g.path.length){err='Unreachable street goal '+index+' '+x+','+z;return true}
        }
        let length=0,ax=p.x,az=p.z
        for(const [b,c] of g.path){length+=Math.hypot(b-ax,c-az);ax=b;az=c}
        if(length<remaining-.04){stuck=t;remaining=length}
        // Stop lines remain physical while the train occupies a crossing.
        // Only suspend the lack-of-progress timer while the barrier is down.
        if(w.waitingForTrain)stuck=t
        if(!g.path.length||t-stuck>1.88||t-since>65){
          const [u,v]=w.frame.global(p.x,p.z)
          const actors=[w,...w.neighbours].flatMap(cell=>cell.actors.filter(a=>a.root.visible&&a.solid&&a!==p)
            .map(a=>[cell.id,a.who,...cell.frame.global(a.x,a.z)])).filter(a=>Math.hypot(a[2]-u,a[3]-v)<1.3)
          err='Street path stalled at '+index+' '+w.id+' '+[u,v].map(a=>a.toFixed(3))+' toward '+[x,z]+
            ' '+JSON.stringify({actor:actors,remaining:g.path.length,wait:w.waitingForTrain,why:w.city.reason(u,v)})
          return true
        }
        return false
      }
      const ground=id==='ground'||id==='land'
      const target=ground?w:w.id===id?w:g.area.cells.get(id)
      if(!target){err='Missing destination '+id;return true}
      const [tx,tz]=ground?w.frame.local(x,z):target.frame.into(w.frame,x,z)
      const dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz)
      if((w.id===id||ground&&w.city||w.city&&target.city)&&d<(tol??.104)){next();return pilot()}
      if(d<low-.043){low=d;stuck=t}
      if(w.waitingForTrain)stuck=t
      if(t-stuck>1.88||t-since>30){
        err='stuck at '+index+' '+w.id+' '+[p.x,p.z].map(a=>a.toFixed(3))+' toward '+steps[index].join(' ')+' ('+g.panel+') '+controller.join(' ')
        return true
      }
      const yaw=g.keyboardAngle(),c=Math.cos(yaw),sn=Math.sin(yaw)
      // Walking a long platform, use the line painted beside the track
      // to correct lateral drift with normal key presses. Aiming only at
      // the extreme end of a 24-metre line walks into its middle benches.
      const lane=w.id==='platform'&&id===w.id&&Math.abs(tz)>1.36&&Math.abs(dx)>1.047
      // Follow the yellow paving at Meidai-dori instead of holding D
      // into the A-frame at the edge of the guitar shop. The viewing
      // bearing is oblique to this straight, north–south section.
      const sidewalk=ground&&w.city?.sites.has('meidai')&&Math.abs(dz)>1.92&&Math.abs(dx)<2.47
      // Keep the inspector centred on the tactile paving through the
      // staggered cones by the florist. Cross the rails with normal input.
      const kerb=ground&&w.id==='rotary'&&Math.abs(tx)<.671&&Math.abs(dz)>1.04&&Math.abs(dx)<1.89
      // Keep to the middle of the painted crossing. At an oblique
      // bearing a single key pointed 20m ahead drifts into the motors.
      const tracks=w.id==='station'&&id===w.id&&Math.abs(tx)<.75&&Math.abs(dz)>1.1&&Math.abs(dx)<3.1
      const along=lane?Math.sign(dx)*.904:dx,across=tracks?Math.sign(dz)*.973:sidewalk?Math.sign(dz)*1.812:kerb?Math.sign(dz)*.793:dz
      const span=Math.hypot(along,across)||d
      const u=(along*c-across*sn)/span,v=(along*sn+across*c)/span
      const keys=[]
      // A real person holds an arrow through small turns. Use a dead band on
      // the diagonal decision so the recorder will not switch facing every frame.
      const horiz=u>0?'KeyD':'KeyA',vert=v>0?'KeyS':'KeyW'
      const gate=key=>d<.396?.3827:controller.includes(key)?.267:.489
      if(Math.abs(u)>gate(horiz))keys.push(horiz)
      if(Math.abs(v)>gate(vert))keys.push(vert)
      if(options.includes('sprint'))keys.push('ShiftLeft')
      hold(...keys)
      return false
    }
    await new Promise(resolve=>{
      function step(){
        const clock=performance.now(),t=now(),w=g.w,p=w.player
        frames.push([t,Math.round((clock-last)*100)/100]);last=clock
        const pos=s.project(p.x,p.ground+.66,p.z)
        const nx=pos[0]/innerWidth,ny=pos[1]/innerHeight
        minX=Math.min(minX,nx);maxX=Math.max(maxX,nx);minY=Math.min(minY,ny);maxY=Math.max(maxY,ny)
        if(railFrames){
          const event=g.traffic?.history.at(-1)
          railFrames.push({ms:Math.round(t*1000),scene:w.id,world:(s.yaw+w.frame.angle)*180/Math.PI,
            local:w.id==='train'?s.yaw*180/Math.PI:undefined,
            change:event!==lastRailEvent&&event?.kind.startsWith('change/')?event.kind:undefined})
          lastRailEvent=event
        }
        const h=w.id==='train'?s.yaw:s.yaw+w.frame.angle
        if(lastLens&&lastLens.car===(w.id==='train')){
          const diff=Math.abs(Math.atan2(Math.sin(h-lastLens.h),Math.cos(h-lastLens.h)))*180/Math.PI
          const slip=Math.hypot((nx-lastLens.x)*innerWidth,(ny-lastLens.y)*innerHeight)
          if(s.lastEdit&&s.lastEdit.at===g.t){
            const [u,v]=w.frame.global(p.x,p.z)
            edits.push({t:+t.toFixed(3),scene:w.id,shot:s.framing.key,at:[+u.toFixed(2),+v.toFixed(2)],
              yaw:+(s.lastEdit.angle*180/Math.PI).toFixed(3),slip:+slip.toFixed(3),held:controller.join('+')})
            maxSlip=Math.max(maxSlip,slip)
          }else if(diff>1e-5){
            peakTurn=Math.max(peakTurn,diff/Math.max(.002,t-lastLens.t))
            spin+=diff
            if(diff>2)largeFrames++
          }
        }
        lastLens={h,x:nx,y:ny,t,car:w.id==='train'}
        // Capture the actual frame before any QA-only GPU passes.
        const outdoor=!!w.city||w.neighbours.some(cell=>!!cell.city)
        const id=w.id,key=id+'/'+Number(outdoor),{calls,triangles}=r.info.render
        const m=cost.get(key)??{id,outdoor,calls:0,tris:0}
        if(calls>m.calls){m.calls=calls;m.callAt=t}
        if(triangles>m.tris){m.tris=triangles;m.triAt=t}
        cost.set(key,m)
        peakDraw=Math.max(peakDraw,calls)
        peakTris=Math.max(peakTris,triangles)
        window.continuity?.step(t,index)
        if(t-lastSample>(options.includes('dense')?.032:.122)){
          const [x,z]=w.frame.global(p.x,p.z)
          const ys=s.yaw+w.frame.angle
          const heap=performance.memory?.usedJSHeapSize??0
          peakMem=Math.max(peakMem,heap)
          peakGeo=Math.max(peakGeo,r.info.memory.geometries)
          peakTextures=Math.max(peakTextures,r.info.memory.textures)
          p.body.updateWorldMatrix(true,false)
          const pos=p.body.position.clone()
          const y0=p.body.localToWorld(pos.set(0,-.458,0)).project(s.cam).y
          const y1=p.body.localToWorld(pos.set(0,.396,0)).project(s.cam).y
          const span=(y1-y0)*50,metres=2*s.distance*s.cam.aspect*Math.tan(Math.PI/360*s.cam.fov)/s.cam.zoom
          samples.push([t,index,w.id,x,p.ground+w.frame.y,z,ys,s.pitch,s.distance,nx,ny,heap/1e6,calls,w.neighbours.length,p.who,p.phase,span,metres,s.cam.fov,s.cam.zoom,triangles].map(v=>typeof v==='number'?Math.round(v*1000)/1000:v))
          if(options.includes('rail')&&g.traffic?.signal){
            const {signal:q,car}=g.traffic
            const sight=car.kit.sight
            coaches.push([samples.length-1,q.at,q.phase,q.offset,q.side,q.doors,car.player.x,car.player.z,car.streetYaw,
              ...sight.slots.slice(0,5).map(v=>v.weight)].map(v=>typeof v==='number'?+v.toFixed(3):v))
          }
          if(strip&&!capped&&(!sample||samples.length%8===1)){
            // Capture the current WebGL framebuffer before swap. Let Chrome
            // encode asynchronously so the recorder doesn't steer the walk.
            const n=samples.length-1
            ctx.drawImage(s.canvas,0,0,thumb.width,thumb.height)
            const body=new Promise((resolve,reject)=>thumb.toBlob(blob=>{
              if(!blob){reject(Error('Empty frame '+n));return}
              const reader=new FileReader()
              reader.onload=()=>resolve(reader.result.split(',')[1])
              reader.onerror=()=>reject(reader.error)
              reader.readAsDataURL(blob)
            },'image/webp',.83))
            tail=tail.then(async()=>{if(!capped){
              if(await saveFrame(n,await body))captured++
              else capped=true
            }})
          }
          if(window.probe)occlusion.push([t,index,w.id,+p.x.toFixed(3),+p.z.toFixed(3),...window.probe()])
          if(options.includes('crowd')){
            const team=g.area?.bandmates?.team??[]
            for(const m of team){
              const a=m.w.companySlot(m.role).actor,[x,z]=m.w.frame.global(a.x,a.z)
              const [u,v]=w.frame.global(p.x,p.z),[rx,rz]=m.route??[x,z]
              const k=a.ground+m.w.frame.y-p.ground-w.frame.y
              lanes.push([samples.length-1,m.role,m.w.id,g.panel,a.x,a.z,x-rx,z-rz,a.dir,a.phase]
                .map(q=>typeof q==='number'?+q.toFixed(4):q))
              if(m.w.city)crossings.push([samples.length-1,m.role,u,v,rx,rz,x,z,s.yaw+w.frame.angle,k,
                m.lane?.side??0,+!!m.waiting,+!!m.bend,+m.w.city.walkable(x,z)].map(n=>+n.toFixed(4)))
            }
          }
          const pedestrians=options.includes('pedestrians')
          if(pedestrians||options.includes('why')&&occlusion.at(-1)?.[6]>.06){
            const actors=[]
            for(const cell of [w,...w.neighbours]){
              for(const a of cell.actors){
                if(a===p||!a.root.visible||a.selected)continue
                const [x,h,z]=cell.frame.point(w.frame,a.x,a.ground,a.z)
                const dx=x-p.x,dz=z-p.z,c=Math.cos(s.yaw),sn=Math.sin(s.yaw)
                if(Math.hypot(dx,dz)>5)continue
                actors.push([cell.id,a.who,a.x,a.z,dx*c-dz*sn,dx*sn+dz*c,h-p.ground,a.solid].map(v=>typeof v==='number'?+v.toFixed(3):v))
              }
            }
            if(actors.length||occlusion.at(-1)?.[6]>.06)encounters.push([samples.length-1,actors,window.probeHit,
              occlusion.at(-1)?.[6]>=.1?window.probeOwners?.():undefined])
          }
          lastSample=t
        }
        for(const a of [w,...w.neighbours]){
          const slots=a.light?.sight?.slots
          if(!slots?.length)continue
          for(let j=0;j<slots.length;j++){
            const q=slots[j],last=lastSlots.get(q)
            if(q.revisions!==last){
              if(last!==undefined||q.hidden)changes.push([t,w.id,a.panel||a.id,j,q.definition.label,+q.hidden,+q.inside,q.revisions,last===undefined?1:0])
              lastSlots.set(q,q.revisions)
            }
          }
        }
        if(w.id!==previous){
          cross.push([t,w.id,index,p.who,w.mode])
          station(t.toFixed(2)+' s  '+w.id+'  '+index+' / '+steps.length)
          previous=w.id
        }
        if(g.busy||g.panel==='arrival')log.push([t,g.panel])
        try{if(!pilot()){requestAnimationFrame(step);return}}catch(e){err=e.stack}
        hold();resolve()
      }
      requestAnimationFrame(step)
    })
    const duration=now()
    await tail
    if(recorder){
      const stopped=new Promise(resolve=>recorder.onstop=resolve)
      recorder.stop();await stopped;recorder.export()
      stream.getTracks().forEach(t=>t.stop());if(dest)g.sound.master.disconnect(dest)
    }
    const stats=rows=>{
      const ms=rows.map(r=>r[1]).sort((a,b)=>a-b)
      const mean=ms.reduce((a,b)=>a+b,0)/ms.length
      const p=n=>ms[Math.floor(n*(ms.length-1))]
      return {frames:ms.length,mean:+mean.toFixed(3),fps:Math.round(10000/mean)/10,p50:p(.5),p95:p(.95),p99:p(.99),worst:p(1),over16:ms.filter(d=>d>16.88).length,over33:ms.filter(d=>d>33.5).length}
    }
    const gl=r.getContext(),ex=gl.getExtension('WEBGL_debug_renderer_info')
    return {captured,capped,videoBytes,railFrames,summary:{err,duration,index,view:[innerWidth,innerHeight],buffer:[s.canvas.width,s.canvas.height],renderer:ex?gl.getParameter(ex.UNMASKED_RENDERER_WEBGL):'unknown',browser:navigator.userAgent,
      motion:stats(frames.slice(2)),seams:stats(frames.filter(f=>cross.slice(1).some(c=>Math.abs(c[0]-f[0])<.335))),
      camera:{edits:edits.length,peakTurn,spin,largeFrames,maxSlip},
      cost:[...cost.values()],peakTris,peakMem,peakDraw,peakGeo,peakTextures,minX,maxX,minY,maxY,hard:log.length,transfers:g.area?.transfers,error:g.area?.crossingError,audio:g.sound.ctx?.state},
      continuity:window.continuity?.report,edits,cross,samples,lanes,occlusion,changes,encounters,crossings,coaches,log,frames,trains:g.traffic?.history,build:g.traffic?.buildTimes,faults:g.survey?.faults}
  },{steps:spec.steps,options,video,strip})
  if(report.railFrames){
    report.summary.camera.ride=rideCamera(report.railFrames)
    delete report.railFrames
  }
  if(download){
    const result=await download
    const length=fs.statSync(await result.path()).size
    if(!report.capped&&media.allow(length,true)&&media.record(length))await result.saveAs(frames+'.webm')
    else report.capped=true
    await result.delete()
  }
  if(report.capped)problems.push('Media capture incomplete · '+(media.reason||'256 MiB video limit'))
  report.capture={path:frames,bytes:media.used,frames:report.captured,complete:!report.capped}
  for(const [i,item] of (report.continuity?.incidents??[]).entries()){
    item.path=tag+'-incident-'+i+'.png'
    fs.writeFileSync('.qa/walks/'+item.path,Buffer.from(item.image,'base64'))
    delete item.image
  }
  for(const [i,item] of (report.continuity?.native?.crops??[]).entries()){
    item.path=tag+'-native-'+i+'.png'
    fs.writeFileSync('.qa/walks/'+item.path,Buffer.from(item.image,'base64'))
    delete item.image
  }
  if(strict||budget){
    report.verdict=verdict({...report,problems},spec,{visual:strict,budget})
    console.log(JSON.stringify(report.verdict))
    if(!report.verdict.ok)process.exitCode=1
  }
  console.log(JSON.stringify(report.summary,null,1))
  fs.writeFileSync(file+'.json',JSON.stringify({...report,problems}))
  if(problems.length||report.summary.err||report.faults?.length)process.exitCode=1
}finally{await browser.close()}
