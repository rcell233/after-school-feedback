/**
 * Validate the same measured room, street and directed train routes used
 * by the live map. No renderer, teleport, or replacement route graph.
 */
import {withHost,root} from './atlas-host.mjs'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
export const checkRoutes=base=>withHost(base,async p=>{
 // A connected trace alone missed a visible “0 changes” on a two-change ticket.
 for(const [from,to,changes] of [['room','stage',2],['platform','guitars',2],['kk50','oe16',2]]){
   const text=await p.evaluate(async([from,to])=>{
     inspect(from);panel.external(to);panel.overview()
     await readyForCapture()
     return document.querySelector('.am-summary')?.innerText
   },[from,to])
   assert.ok(text?.includes('换乘 '+changes+' 次'),from+' → '+to+' '+text)
 }
 const result=await p.evaluate(async()=>{
   const A=Atlas,model=window.routes,{districtFor, districts}=geo
   const {nextStops,pathOf,isPlatform,ride,dockSide}=await import('/src/world/network.ts')
   const {pinsForSearch,localPins,cabinPins,destinationPin}=await import('/src/ui/cartographyPlaces.ts')
   const {survey}=await import('/src/city/surface.ts')
   const places=A.allPlaces().filter(id=>id!=='train')
   const errors=[],times=[],samples={},counts={carDoors:0,furniture:0,pairs:0,stations:0,counters:0,objects:0,doors:0,inspections:0,firstTargets:0,onboard:0}
   const portals=new Set(),streetChecks=new Set(),roomChecks=new Set()
   function bad(...s){if(errors.length<150)errors.push(s)}
   const walk=(id,points,layer)=>{
     const code=[id,layer,points[0],points.at(-1)].join('/')
     if(streetChecks.has(code)||roomChecks.has(code))return
     if(A.outside(id)){
       streetChecks.add(code)
       const d=A.groundFor(id)
       // Passage.accepts extends the collar across the final metre. Its
       // alignment with the correct side is checked below for each join.
       for(let i=1;i<points.length-1;i++)if(!d.clear(...points[i-1],...points[i]))bad('road',id,points[i-1],points[i])
     }else{
       roomChecks.add(code)
       const lower=layer===A.towerBase
       for(let i=1;i<points.length-1;i++){
         const [x,z]=points[i-1],[u,v]=points[i],n=Math.ceil(Math.hypot(x-u,z-v)/.057)
         for(let j=0;j<=n;j++){
           const p=A.local(id,[x+(u-x)*j/n,z+(v-z)*j/n])
           if(!A.inRoom(id,...p,lower)){bad('floor',id,p);break}
         }
       }
     }
   }
   function visit(a,b){
     const t=performance.now(),trace=model.atlasJourney(mock(a),{id:b}),ms=performance.now()-t
     times.push(ms);counts.pairs++
     if(trace.next)counts.firstTargets++
     if(!trace.available||!trace.reached&&!trace.next){bad('trace',a,b,trace.legs.filter(l=>!l.points?.length).map(l=>[l.from,l.to]));return}
     if(a==='room'&&['stage','school','candle','guitars2'].includes(b))samples[a+'-'+b]=trace.legs.map(l=>[l.from,l.to,l.mode,l.gate??l.line])
     for(const step of trace.legs){
       if(step.mode==='rail'){
         counts.stations++
         const r=pathOf(step.from)
         if(!nextStops(step.from).includes(step.to)){
           bad('no ticket',a,b,step)
           continue
         }
         const journey=ride(step.from,step.to)
         const legs=journey.sections
         if(r.line!==step.line||legs[0].from!==step.from||legs.at(-1).to!==step.to||
           legs.some(({route,from,to},i)=>!route.stops.includes(from)||!route.stops.includes(to)||
             i>0&&(legs[i-1].to!==from||legs[i-1].route.line===route.line||isPlatform(from)))){
           bad('disconnected rail',a,b,step)
         }
       }else if(step.points?.length){
         walk(step.from,step.points,step.layer)
         if(step.gate&&!['board','lift'].includes(step.gate)){
           const door=districtFor(step.from).joins.find(j=>j.id===step.gate)
           portals.add(door.id)
           if(A.gap([door.x,door.z],step.points.at(-1))>.025)bad('gate',door.id)
         }
       }
     }
   }
   for(const a of places)for(const b of places)visit(a,b)
   for(const pin of pinsForSearch(mock())){
     if(pin.kind==='place')continue
     if(pin.kind==='shop')counts.counters++
     if(pin.kind==='spot')counts.objects++
     if(pin.kind==='door'||pin.kind==='stair')counts.doors++
     const {id,at}=pin.target
     if(at&&id!=='train'){
       const good=A.outside(id)?A.groundFor(id).walkable(...A.global(id,at)):A.inRoom(id,...at,A.atBase(pin.target))
       if(!good)bad('interaction',pin.key,id,at)
       counts.inspections++
     }
   }
   // Warm-cache round trip. Every captured interaction is both a
   // source and a destination in each layout, then again after reset.
   for(const id of ['room','school'])for(const dressed of [false,true,false]){
     const g=mock(id)
     g.w[id==='room'?'welcoming':'cafeOpen']=dressed
     const q=A.planFor(id,g),spots=localPins(g,districtFor(id)).filter(p=>p.kind==='spot'&&p.target.id===id)
     if(spots.length!==q.spots.length||!A.inRoom(id,...q.at,false,q))bad('layout',id,dressed)
     const points=[{id,at:q.at},...spots.map(p=>p.target)]
     for(const a of points)for(const b of points){
       if(a===b)continue
       ;[g.w.player.x,g.w.player.z]=a.at
       const trace=model.atlasJourney(g,b)
       if(!trace.available||!trace.reached&&!trace.next)bad('layout trace',id,dressed,a.title,b.title)
       counts.furniture++
       for(const leg of trace.legs)for(let i=1;i<leg.points.length;i++){
         const u=A.local(id,leg.points[i-1]),v=A.local(id,leg.points[i])
         const n=Math.ceil(A.gap(u,v)/.023)
         for(let j=0;j<=n;j++){
           const x=u[0]+(v[0]-u[0])*j/n,z=u[1]+(v[1]-u[1])*j/n
           if(!A.inRoom(id,x,z,false,q)){bad('furniture',id,dressed,a.title,b.title,x,z);break}
         }
       }
     }
   }
   for(const id of places.filter(isPlatform))for(const to of nextStops(id)){
     const leg=ride(id,to)
     for(const phase of ['board','closing','running','alight']){
       const g=mock('train')
       g.traffic={signal:{phase,arrival:phase==='alight',at:phase==='alight'?to:id,leg,side:dockSide(phase==='alight'?to:id),progress:phase==='alight'?1:phase==='running'?.58:0}}
       g.w.player={x:1.428,z:-.583,seated:'bench'}
       g.w.seatExit=[1.428,-.105]
       const doors=cabinPins(g)
       if(doors.length!==4)bad('four doors',id,to,phase)
       for(const pin of doors){
         const trace=model.atlasJourney(g,pin.target)
         const leg=trace.legs.find(l=>l.gate==='alight'),first=leg?.points?.[0],last=leg?.points?.at(-1)
         if(!trace.available||!leg||!first||!last||A.gap(first,g.w.seatExit)>.001||
            Math.abs(last[0]-pin.mark[0])>.001||last[1]*pin.mark[1]<0||
            destinationPin(g,pin.target).key!==pin.key)bad('car door',id,to,phase,pin.key,first,last)
         counts.carDoors++
       }
       const next=model.atlasJourney(g,{id:'home'})
       counts.onboard++
       if(!next.available||!next.next||next.next.id!=='train')bad('aboard',id,to,phase)
     }
   }
   const n=times.length
   times.sort((a,b)=>a-b)
   return {counts,coverage:{places:places.length,streetRoutes:streetChecks.size,interiorRoutes:roomChecks.size,distinctDoors:portals.size},timing:{median:times[Math.floor(n/2)],p95:times[Math.floor(n*.95)],max:times.at(-1)},errors,samples}
 })
 await writeFile(root+'/routes.json',JSON.stringify(result,null,2))
 console.log(result.counts,result.coverage,result.timing,'errors',result.errors.length,result.errors.slice(0,5))
 assert.equal(result.errors.length,0)
})
