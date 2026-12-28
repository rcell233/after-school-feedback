import {test} from 'node:test'
import assert from 'node:assert/strict'
import {loadModules} from './modules.mjs'
// Letters are measured on a canvas as soon as they are loaded. Nothing is painted here.
globalThis.document={createElement:()=>({getContext:()=>({})})}
const [{Region},{routes,isPlatform},{districtFor,districts}]=await loadModules('ui/region','world/network','world/layout')
const place=n=>isPlatform(n)?districtFor(n).name:n,far=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])

for(const [w,h,tall] of [[960,540,false],[683,384,false],[864,540,false],[1260,540,false],[300,650,true],[300,400,true]])test(`the map of the country has a way for every stretch of rail at ${w} × ${h}`,()=>{
  const r=new Region(w,h,tall,false)
  for(const route of routes)route.stops.slice(1).forEach((to,i)=>{
    const a=place(route.stops[i]),b=place(to),way=r.way(a,b),name=a+'-'+b
    assert.ok(way.length>1,name)
    // Trains leave from one station and come to the other.
    assert.ok(far(way[0],r.seat(a))<2&&far(way.at(-1),r.seat(b))<2,name)
    for(let j=1;j<way.length;j++)assert.ok(far(way[j],way[j-1])<w*.14,name)
  })
  for(const d of districts)if(r.has(d.name))for(const [x,y] of [r.seat(d.name),r.word(d.name)])assert.ok(x>0&&x<w&&y>0&&y<h-14,d.name)
})
