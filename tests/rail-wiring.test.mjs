import assert from 'node:assert/strict'
import test from 'node:test'
import {jr,normalContact,kkTracks,kkContact,kqBase,kqPortals,jrPortals,inPortals,terminalPortals,wireSpan} from '../src/city/railWiring.ts'
import {seasideZ,seasideBed,seasidePiers,islandCentre,islandOrigin,islandPitch} from '../src/city/seasideCourse.ts'
import {railAxis,platformX} from '../src/city/shimoPorts.ts'
import {baseDeck} from '../src/city/westPassSite.ts'

for(const [line,portals] of Object.entries({keikyu:kqPortals,keio:inPortals,jr:jrPortals,odakyu:terminalPortals(4.34)})){
  test(line+' contact, hangers and crossbeam endpoints follow the track centres',()=>{
    for(const [i,p] of portals.entries()){
      assert.ok(p.tracks.every(z=>z-p.left>1.84&&p.right-z>1.84))
      if(!i)continue
      const prev=portals[i-1]
      assert.ok(p.x>prev.x)
      for(const j of p.tracks.keys()){
        const span=wireSpan(prev,p,j,line==='keikyu')
        for(const [anchor,t] of [[prev,span[0]],[p,span.at(-1)]]){
          assert.equal(t.x,anchor.x)
          assert.equal(t.z,anchor.tracks[j])
          assert.ok(Math.abs(t.h-(anchor.underDeck?.lift??.547))<.0001)
        }
        if(line==='keio'){
          for(let k=0;k<=32;k++){
            const x=prev.x+(p.x-prev.x)*k/32,z=prev.tracks[j]+(p.tracks[j]-prev.tracks[j])*k/32
            assert.ok(Math.abs(z-railAxis(platformX-x,j?1:-1))<.5,'wire misses shoe on curve')
          }
        }
      }
    }
  })
}
test('two overhead crossings and the station piers leave room for the current collector',()=>{
  const footing=seasidePiers.find(p=>p.transfer)
  assert.equal(footing.x,islandCentre)
  assert.equal(footing.z,islandOrigin+islandPitch)
  for(const p of seasidePiers.filter(p=>p.station)){
    for(const x of kkTracks)assert.ok(Math.abs(p.x-x)>1.67+p.width/2,'column on running line')
  }
  for(const [i,p] of kqPortals.entries()){
    if(!p.underDeck)assert.ok(Math.abs(-p.x-seasideZ)>6.11,'mast in upper station')
    if(!i)continue
    for(const point of wireSpan(kqPortals[i-1],p,0,true)){
      const height=kqBase+kkContact+point.h+.032
      if(point.x>=12.57&&point.x<=28.37)assert.ok(height<baseDeck-.758)
      if(Math.abs(-point.x-seasideZ)<6.01)assert.ok(height<seasideBed-.912)
    }
  }
})

test('no JR gantry, anchor or messenger breaks the Ochanomizu road surface',()=>{
  const {halfWidth,z,soffit,top,length}=jr.deck
  const line=jr.y+jr.rail+normalContact
  const under=x=>Math.abs(jr.x+x)<halfWidth
  let anchors=0
  for(const [i,p] of jrPortals.entries()){
    if(under(p.x)){
      const clamp=p.underDeck
      assert.ok(clamp,'a normal truss would breach the zebra crossing')
      assert.ok(line+clamp.top>=soffit&&line+clamp.top<top)
      assert.ok(clamp.top>clamp.lift+.13)
      for(const t of p.tracks){
        assert.ok(Math.abs(jr.z+t-z)+.10<length*.5,'unanchored dropper')
        anchors++
      }
    }else assert.ok(!p.underDeck&&Math.abs(jr.x+p.x)>halfWidth+.28)
    if(i)for(const lane of p.tracks.keys()){
      for(const q of wireSpan(jrPortals[i-1],p,lane,false)){
        if(under(q.x))assert.ok(line+q.h+.033<soffit)
      }
    }
  }
  assert.equal(anchors,2)
})
