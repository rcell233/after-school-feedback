import test from 'node:test'
import assert from 'node:assert/strict'
import {platforms,ride,nextStops,transferTime,isPlatform,railNames,currentPart,nodes,destinations} from '../src/world/itinerary.ts'
import {landingFor,restoreScrapbook} from '../src/world/legacy.ts'
import {ids} from '../src/world/types.ts'

test('Only the five walkable destinations can be chosen from the car',()=>{
  assert.deepEqual(Object.keys(railNames),['kk50','platform','m03','jc03','oe16'])
  for(const id of platforms){
    assert.ok(ids.includes(id))
    assert.ok(destinations[id])
    const menu=nextStops(id)
    assert.deepEqual(new Set(menu),new Set(platforms.filter(k=>k!==id)))
    assert.equal(menu.length,4)
    assert.throws(()=>ride(id,id))
    for(const interchange of ['yokohama','shibuya','shinjuku','fujisawa']){
      assert.equal(isPlatform(interchange),false)
      assert.ok(!ids.includes(interchange))
      assert.throws(()=>ride(id,interchange))
    }
  }
})

test('Changes happen aboard, in order, and cease before the doors open in both directions',()=>{
  for(const a of platforms)for(const b of nextStops(a)){
    const leg=ride(a,b),back=ride(b,a),parts=leg.sections
    assert.equal(leg.departure,a)
    assert.equal(leg.to,b)
    assert.equal(currentPart(leg,0).part.from,a)
    assert.equal(currentPart(leg,1).part.to,b)
    assert.equal(currentPart(leg,1).change,undefined)
    assert.deepEqual(parts.map(s=>s.route.line),back.sections.map(s=>s.route.line).reverse())
    assert.deepEqual(leg.via,[...back.via].reverse())
    assert.ok(Math.abs(leg.seconds-back.seconds)<.001)
    const seen=[]
    for(const [i,s] of parts.entries()){
      const t=back.sections.at(-1-i)
      assert.deepEqual(s.via,[...t.via].reverse())
      assert.equal(s.from,t.to)
      assert.equal(s.to,t.from)
      assert.equal(s.direction,-t.direction)
      if(i){
        const prev=parts[i-1]
        assert.equal(prev.to,s.from)
        assert.equal(isPlatform(s.from),false)
        assert.notEqual(s.route,prev.route)
        assert.ok(Math.abs(s.start-prev.start-prev.seconds-transferTime)<1e-6)
        for(const f of [.1,.48,.52,.94]){
          const q=currentPart(leg,(s.start-transferTime*f)/leg.seconds)
          assert.equal(q.change,s)
          assert.equal(q.part,f>.5?prev:s)
        }
        seen.push(nodes[s.from][1])
      }
    }
    assert.deepEqual(leg.via,seen)
  }
  assert.deepEqual(ride('kk50','m03').via,['横滨','新宿'])
  assert.deepEqual(ride('kk50','platform').via,['横滨','涩谷'])
  assert.deepEqual(ride('jc03','oe16').via,['新宿','藤泽'])
})

test('Retired bookmarks have safe landings without crediting unvisited streets',()=>{
  const retired={"kk37":"kk50","js13":"kk50","yokohama":"kk50","js19":"platform","in01":"platform","markcity":"platform","shibuya":"platform","js20":"m03","oh01":"platform","m08":"m03","jc05":"jc03","shinjuku":"m03","eastgate":"jc03","westgate":"platform","passage":"m03","oe13":"oe16","en13":"oe16","fujihall":"oe16","oh07":"platform","ohgate":"shimoeast","ohbase":"platform","overpass":"shimoeast","m03b":"m03","under":"m03","umetwo":"umeone","jc03b":"jc03","shimosouth":"shimoeast"}
  for(const [old,to] of Object.entries(retired)){
    assert.equal(landingFor(old),to)
    assert.ok(ids.includes(to)&&!ids.includes(old))
  }
  for(const id of ids)assert.equal(landingFor(id),id)
  for(const fake of [null,'','constructor','toString','__proto__','oops'])assert.equal(landingFor(fake),undefined)
  const proof=restoreScrapbook(['room','kk37','m08','room','under','toString'],{
    'kk37#切符':'切符','m08#切符':'切符','room#耳机':'耳机','invalid':null,
  })
  assert.deepEqual(proof,{visited:['room'],stamps:{'train#kk37#切符':'切符','train#m08#切符':'切符','room#耳机':'耳机'}})
  assert.deepEqual(restoreScrapbook(proof.visited,proof.stamps),proof)
})
