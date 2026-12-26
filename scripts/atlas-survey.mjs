import {ids} from '../src/world/types.ts'
import {chromium} from 'playwright-core'
import {writeFile,readFile,mkdir,readdir} from 'node:fs/promises'
import {root} from './atlas-host.mjs'

// Regenerate floor plans only when the caller explicitly requests an update.
export async function surveyAtlas(base,update){
 const url=new URL('atlas-survey',base).href
 const name='src/ui/cartographyFloors.ts'
 const photos=(await readdir('public/views')).filter(n=>n.endsWith('.webp')).map(n=>n.slice(0,-5)).sort()
 const missing=ids.filter(id=>!photos.includes(id)),retired=photos.filter(id=>!ids.includes(id))
 if(retired.length||missing.length)throw Error('Mismatched postcards '+JSON.stringify({retired,missing}))
 const cardIndex='export const viewCards=new Set<string>('+JSON.stringify(photos)+')'
 const browser=await chromium.launch({channel:process.env.TEST_BROWSER||'chrome',headless:true,args:['--disable-gpu','--no-first-run']})
 try{
  const page=await browser.newPage()
  await page.route(url,r=>r.fulfill({contentType:'text/html',body:'<!doctype html><title>Floor survey</title>'}))
  await page.goto(url)
  const survey=await page.evaluate(async()=>{
    const {scenes}=await import('/src/scenes/index.ts')
    const {Assets}=await import('/src/engine/art.ts')
    const {World}=await import('/src/world/world.ts')
    const {districtFor,districts}=await import('/src/world/layout.ts')
    const {Passage,End}=await import('/src/world/seam.ts')
    const assets=new Assets()
    await assets.load(()=>{})
    const result={},report={},plan={}
    const round=n=>+n.toFixed(4),rect=r=>r.map(round)
    const count=(rows,kind)=>rows.reduce((q,v)=>(q[v[kind]]=(q[v[kind]]||0)+1,q),{})
    for(const district of districts){
      const town=district.town
      plan[district.name]={joins:district.joins.map(q=>[q.id,q.from,q.to,q.type]),frames:Object.keys(district.frames)}
      if(town)Object.assign(plan[district.name],{land:town.land,extent:town.extent,marks:town.marks.map(m=>[m.id,m.focus]),paving:count(town.paving,'kind'),masks:count(town.solids,'kind'),lots:count(town.lots,'kind'),props:count(town.street,'style')})
    }
    for(const [id,make] of Object.entries(scenes)){
      const world=new World(assets,id,'day',0)
      world.active=false
      make(world)
      world.finish()
      const w=world
      const at=rect([w.entry.x,w.entry.z])
      const b=rect(w.bounds)
      const outdoor=!!w.city
      const data={at}
      if(!outdoor){
        data.b=b
        const blocks=w.barriers.map(rect).filter(([x,u,z,v])=>u>b[0]&&x<b[1]&&v>b[2]&&z<b[3])
        if(blocks.length)data.blocks=blocks
        if(w.restrict){
          const stripsAtLevel=()=>{
          // Merge horizontal strips with identical ends into rectangles.
          // Rectangular rooms stay exact. Curved outlines are sampled at 6 cm.
          const [l,r,n,s]=b,nx=Math.ceil((r-l)/.06),nz=Math.ceil((s-n)/.06)
          const dx=(r-l)/nx,dz=(s-n)/nz
          const strips=[]
          let previous=new Map()
          for(let j=0;j<nz;j++){
            const row=new Map(),z=n+(j+.5)*dz
            let k=-1
            for(let i=0;i<=nx;i++){
              const inside=i<nx&&w.restrict(l+(i+.5)*dx,z)
              if(inside&&k<0)k=i
              if(!inside&&k>=0){
                const key=k*10000+i
                let strip=previous.get(key)
                if(!strip){strip=[l+k*dx,l+i*dx,n+j*dz,0];strips.push(strip)}
                strip[3]=n+(j+1)*dz
                row.set(key,strip)
                k=-1
              }
            }
            previous=row
          }
          return strips.map(rect)
          }
          if(id==='candle'){
            data.ground=stripsAtLevel()
            w.onArrival(undefined)
          }
          data.floor=stripsAtLevel()
        }
      }
      const reachable=w.inside(...at)
      const movable=id==='room'||id==='school'
      const surveySpots=()=>w.spots.filter(q=>q.r>0&&!q.suppressed&&!['talk','cat','ride','door'].includes(q.kind))
        .map(q=>[q.title,round(q.x),round(q.z),q.kind,...(movable?[q.id]:[])])
      const spots=surveySpots()
      if(spots.length)data.spots=spots
      // A threshold is allowed to extend the walkable floor. Once beyond
      // that strip a through stride must land on the actual room geometry,
      // even at the edges. Don't attach the ends to w.exits while probing.
      const doors=(districtFor(id)?.joins??[]).filter(q=>(q.from===id||q.to===id)&&
        (q.type==='leaf'||q.type==='slide')).map(q=>new End(new Passage(q),w,w.frame,q.from===id?1:-1))
      const landings=()=>{
        for(const end of doors)for(let i=-60;i<=60;i++)for(const step of [.001,.048,.11]){
          const inset=(end.passage.spec.trim??.614)+step
          const pos=end.at(inset,(end.span-.00001)*i/60)
          if(!w.inside(...pos))throw Error('Blocked landing from '+end.id+' into '+id+' at '+rect(pos))
        }
      }
      landings()
      if(movable){
        if(id==='room')w.arrange(true)
        else w.openCafe(true)
        if(!w.cafeOpen&&!w.welcoming)throw Error('Could not survey '+id+' furniture')
        const blocks=w.barriers.map(rect).filter(([x,u,z,v])=>u>b[0]&&x<b[1]&&v>b[2]&&z<b[3])
        const entrance=id==='room'?[1.54,.194]:[-1.163,-2.676]
        if(!w.inside(...entrance))throw Error('Furniture blocks alternate landing in '+id)
        landings()
        data.dressed={at:entrance,blocks,spots:surveySpots()}
      }
      result[id]=data
      report[id]={at,outdoor,reachable,restrictions:data.floor?.length,blocks:data.blocks?.length,spots:spots.length,b:outdoor?undefined:b,attached:Boolean(districtFor(id))}
      world.dispose()
    }
    return {result,report,plan}
  })
  const out=['// Generated by scripts/atlas-survey.mjs. Local metres in each world frame.',
    "import type {Place} from '../world/types'",
    "import type {Rect} from '../city/blueprint'",
    "import type {V2} from '../engine/math'",
    "type Interior={blocks?:Rect[],spots?:[string,number,number,string,string?][]}",
    "export type RoomSurvey=Interior&{at:V2,b?:Rect,floor?:Rect[],ground?:Rect[],dressed?:Interior&{at:V2}}",
    cardIndex,
    'export const roomSurvey:Partial<Record<Place,RoomSurvey>>={',
    ...Object.entries(survey.result).map(([id,record])=>'  '+id+':'+JSON.stringify(record)+','),
    '}',''].join('\n')
  if(!update){
    if((await readFile(name,'utf8')).replace(/\r\n/g,'\n')!==out)throw Error('Survey is stale. Run npm run atlas:survey')
  }else await writeFile(name,out)
  await mkdir(root,{recursive:true})
  await writeFile(root+'/survey.json',JSON.stringify({report:survey.report,plan:survey.plan},null,2))
  console.log('Surveyed',Object.keys(survey.result).length,'locations',out.length,'characters')
  for(const [id,w]of Object.entries(survey.report))if(!w.reachable||id!=='train'&&!w.attached)throw Error('Inaccessible scene: '+id)
 }finally{await browser.close()}
}
