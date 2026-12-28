// node scripts/atlas-pictures/memories.mjs
// Photographs everything that can be remembered, where it is found: public/memories, one sheet for each part of the town, and the list that goes with them in src/ui/memories.ts.
// To run after a memory has been added, moved or renamed, or after its surroundings have changed. It takes a few minutes and wants a real graphics card.
import {mkdir,writeFile} from 'node:fs/promises'
import {studio,bytes} from './studio.mjs'

const COLUMNS=8,PAGES=4,SCALE=4
/** What can be found at several places is kept where it belongs. */
const home={'猫的散步路线':'mill','下一班':'oe16','纸箱吉他手':'room'}
const s=await studio()
try{
  const pages=await Promise.all(Array.from({length:PAGES},()=>s.open('scene=room&mode=day&q=1',152*SCALE,100*SCALE)))
  const ids=await pages[0].evaluate(async()=>{
    const {route}=await import('/src/world/stops.ts'),{districtFor}=await import('/src/world/layout.ts')
    return route.flat().map(id=>[id,districtFor(id)?.name??'enoshima'])
  })
  const found=new Map(),waiting=ids.map(q=>q[0])
  await Promise.all(pages.map(async page=>{
    await page.evaluate(async()=>{const {photographer}=await import('/scripts/atlas-pictures/snaps.js');window.snap=photographer(window.game)})
    for(let id;id=waiting.shift();){
      found.set(id,await page.evaluate(id=>window.snap(id),id))
      s.log(id,found.get(id).length)
    }
  }))
  const towns={}
  for(const [id,town] of ids){
    const seen=new Set
    for(const q of found.get(id)){
      if(home[q.key]&&home[q.key]!==id||seen.has(q.key))continue
      seen.add(q.key);(towns[town]??=[]).push(q)
    }
  }
  await mkdir('public/memories',{recursive:true})
  const text=v=>"'"+v.replace(/[\\']/g,'\\$&')+"'",out=[]
  for(const town of ['shimokita','koenji','hakkei','enoshima','ochano']){
    const list=towns[town],{lids,url}=await pages[0].evaluate(async([list,n])=>{const {sheet}=await import('/scripts/atlas-pictures/snaps.js');return sheet(list,n)},[list,COLUMNS])
    await writeFile(`public/memories/${town}.webp`,bytes(url))
    out.push(`  ${town}: [`)
    let line='   '
    for(const [i,q] of list.entries()){
      const item=` [${text(q.id)}, ${text(q.key)}, ${text(q.title)}, ${lids[i].join(', ')}],`
      if(line.length+item.length>211){out.push(line);line='   '}
      line+=item
    }
    out.push(line,'  ],')
    s.log(town,list.length)
  }
  await writeFile('src/ui/memories.ts',[
    '// Written by scripts/atlas-pictures/memories.mjs. Every memory there is to find: where, by what name, at which thing, and which round part of its picture is on the lid.',
    '// The pictures are in public/memories, one sheet for each part of town, eight in a row, in this order.',
    "import type {Place} from '../world/types'",
    'export type Memory = readonly [place: Place, name: string, thing: string, x: number, y: number]',
    'export const memories: Record<string, readonly Memory[]> = {',...out,'}',''
  ].join('\n'))
}finally{
  await s.close()
}
