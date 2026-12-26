import {test} from 'node:test'
import assert from 'node:assert/strict'
import {rideCamera} from '../scripts/ride-camera.mjs'

const frame=(ms,world,local,change)=>({ms,world,local,change,scene:local==null?'platform':'train'})

test('one coach transfer and one invisible district rebase',()=>{
  const c=rideCamera([frame(0,0),frame(1,0,-90),frame(2,90,0,'change/shinjuku'),
    frame(3,0,0),frame(4,0)])
  assert.deepEqual(c,{onFoot:0,aboard:90,unmasked:0,changes:[{ms:2,degrees:90,change:'change/shinjuku'}],
    rebases:[{ms:3,degrees:-90}]})
})
test('catch a camera jump on either sill, between changes, and on a rotating grid',()=>{
  const c=rideCamera([frame(0,180),frame(1,-179,179),frame(2,-177,-179),
    frame(3,-84,-176),frame(4,-90)])
  assert.equal(c.onFoot,7)
  assert.equal(c.aboard,5)
  assert.equal(c.unmasked,5)
  assert.deepEqual(c.rebases,[{ms:3,degrees:90}])
})
test('unmeasured car yaw is unknown, never assumed steady',()=>{
  const first=frame(1,0,0)
  assert.equal(rideCamera([first,{...first,local:undefined}]),null)
})
