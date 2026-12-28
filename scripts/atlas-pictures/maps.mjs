// node scripts/atlas-pictures/maps.mjs [rooms] [town …]      `rooms`: only the floors, not the streets
// The maps, drawn from the real streets and rooms: public/maps, and where everything lies on them in src/ui/mapSheets.ts.
// <town>-<cells to a metre> holds a number for every cell, and so does <town>-s<cells to a metre>, the town in the map of the country; its colours are in src/ui/mapInk.ts, one set for each time of day. in-<floor>-<cells to a metre> are the rooms, in their own colours.
// To run after anything in the streets or the rooms has changed. It takes a few minutes and wants a real graphics card.
import {createHash} from 'node:crypto'
import {mkdir,readFile,readdir,unlink,writeFile} from 'node:fs/promises'
import {cuts,start,open,floors} from './plan.mjs'
import {studio,bytes} from './studio.mjs'

const sizes=[1,1.5,2,3,4,6,8],tiny=[.62,.5,.42,.34],near=[4,6,8,10,12,16,20,24,32]
const said=process.argv.slice(2),inner=said.includes('rooms'),only=said.filter(n=>n!=='rooms'),names=Object.keys(cuts).filter(n=>!only.length||only.includes(n)),s=await studio(),dir='public/maps',found={},towns={}
try{
  await mkdir(dir,{recursive:true})
  const put=async(name,side,{box,all,small=[]})=>{
    for(const f of await readdir(dir))if(f.startsWith(name+'-')&&/^-[\d.]+\.webp$/.test(f.slice(name.length)))await unlink(`${dir}/${f}`)
    let sum=0;for(const q of all){const b=bytes(q.url);sum+=b.length;await writeFile(`${dir}/${name}-${q.k}.webp`,b)}
    found[name]={side,box:box.map(v=>+v.toFixed(2)),at:all.map(q=>[q.k,...q.at.map(v=>+v.toFixed(3))])}
    for(const q of small)await writeFile(`${dir}/${name}-s${q.k}.webp`,bytes(q.url))
    if(small.length)towns[name]=small.map(q=>[q.k,...q.at.map(v=>+v.toFixed(3))])
    s.log(name,all.map(q=>q.k+': '+q.at[2]+'×'+q.at[3]).join(', '),Math.round(sum/1024)+' KB')
  }
  // Two towns at a time are as much as a graphics card can hold.
  const queue=[...names],work=async()=>{for(let name;name=queue.shift();)await town(name)},town=async name=>{
    const page=await s.open(`scene=${start[name]}&mode=day&q=2`,320,180)
    if(!inner)await put(name,0,await page.evaluate(async({name,cut,inside,sizes,tiny})=>{
      const c=await import('/scripts/atlas-pictures/above.js'),f=await import('/scripts/atlas-pictures/flat.js')
      return f.townSheets(await c.above(window.game,await c.built(window.game,inside),{cut,name}),sizes,tiny)
    },{name,cut:cuts[name],inside:open[name],sizes,tiny}))
    for(const f of floors.filter(f=>f.at===name))await put('in-'+f.id,f.side??0,await page.evaluate(async([f,name,near])=>{
      const c=await import('/scripts/atlas-pictures/above.js'),{floorSheets}=await import('/scripts/atlas-pictures/flat.js'),g=window.game,{districts}=await import('/src/world/layout.ts'),rooms=new Set(f.rooms),d=districts.find(d=>d.name===name)
      return floorSheets(await c.above(g,await c.storey(g,f)),near,f.side??0,f.id==='car'?[]:d.joins.filter(j=>rooms.has(j.from)||rooms.has(j.to)).map(j=>[j.x,j.z]),f.asIs)
    },[f,name,near]))
    await page.context().close()
  }
  await Promise.all([work(),work()])
  // Towns that were not asked for keep what is known of them.
  const file='src/ui/mapSheets.ts',old=said.length?await readFile(file,'utf8').catch(()=>''):'',all=JSON.parse(old.match(/^export const sheets[^=]*=(\{[\s\S]*?\n\})$/m)?.[1]??'{}')
  Object.assign(all,found)
  const few=JSON.parse(old.match(/^export const stamps[^=]*=(\{[\s\S]*?\n\})$/m)?.[1]??'{}');Object.assign(few,towns)
  // Files keep their names when a map changes, so their addresses carry this.
  const sum=createHash('sha1');for(const f of (await readdir(dir)).sort())sum.update(f).update(await readFile(`${dir}/${f}`))
  const rows=o=>Object.entries(o).sort((a,b)=>a[0]<b[0]?-1:1).map(([k,v])=>`"${k}":${JSON.stringify(v)}`).join(',\n')
  await writeFile(file,[
    '// Written by scripts/atlas-pictures/maps.mjs. Which stretch of a town or a floor each map shows.',
    '/** Quarter turns against the town; how far the streets or the rooms reach, in metres of the map: left, right, top, bottom; and for each size the cells to a metre, the upper left corner in metres, and its cells. */',
    'export interface Sheets{side:number,box:readonly [number,number,number,number],at:readonly (readonly [k:number,x:number,y:number,w:number,h:number])[]}',
    '/** Floors, by the name the map gives them. */',
    `export const floorSheets:Record<string,string>={${floors.map(f=>`'${f.name}':'${f.id}'`).join()}}`,
    'export const sheets:Record<string,Sheets>={',
    rows(all),
    '}',
    '/** The towns as they stand in the map of the country, at each size: cells to a metre, the upper left corner in metres, and the cells. */',
    'export const stamps:Record<string,readonly (readonly [k:number,x:number,y:number,w:number,h:number])[]>={',
    rows(few),
    '}',
    '/** It changes whenever one of the files does. */',
    `export const edition='${sum.digest('hex').slice(0,8)}'`,''
  ].join('\n'))
}finally{
  await s.close()
}
