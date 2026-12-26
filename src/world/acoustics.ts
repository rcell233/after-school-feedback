import {shimoPorts} from '../city/shimoPorts'
import {club} from './layout'
import {shoreAt} from './shore'
import type {World} from './world'
import type {Sound} from './sound'
import {clamp,lerp,smoothstep as curve} from '../engine/math'

export {stepAcousticsFor,type StepAcoustics,type StepSpace} from './stepAcoustics'

/** Distances follow air paths, not a sphere through five metres of concrete.
 * Values on each side of a passage meet before Web Audio's additional damping.
 */
export function monitor(w:World,sound:Sound,yaw:number){
  const {x,z}=w.player
  const [u,v]=w.frame.global(x,z)
  sound.shoreLevel(shoreAt(w,u,v))
  let volume=0,cutoff=135,music=1,space=0
  const open=(key:string)=>w.threshold(key)?.angle??0
  let [sx,sz]=club.global(0,-1.341)
  if(['fair','yard','gallery','festival'].includes(w.id)){
    sx=-82.585;sz=60.789
  }
  switch(w.id){
    case 'fair':{
      const approach=1-curve(Math.hypot(x+8.8,z-8.178),.277,8.162)
      volume=.055*approach;music=1-.263*approach
      cutoff=130+64*approach;space=.172*approach
      break
    }
    case 'gallery':{
      const ramp=curve(-x,0,15.249)
      const door=open('gymnasium')*curve(-x,11.153,14.904)
      volume=.055+.168*ramp+.258*door
      cutoff=194+256*ramp+5646*door
      music=.737-.723*ramp;space=.172+.224*ramp
      break
    }
    case 'yard':{
      const door=open('backsteps')*(1-curve(z,.151,4.193))
      volume=.024+.132*door;cutoff=156+177*door
      music=.918-.628*door;space=.117+door*.194
      break
    }
    case 'festival':{
      const lane=curve(Math.hypot(x-9.914,z-11.286),0,9.433)
      volume=.482+.169*lane
      cutoff=6096+11481*lane
      music=.014-.014*lane;space=.397-.177*lane
      break
    }
    case 'bend': {
      const d=Math.hypot(u-shimoPorts.club.x,v-shimoPorts.club.z)
      const street=1-curve(d,1.56,18.84),gate=1-curve(d,1.56,7.341)
      volume=.061*street+.112*gate
      cutoff=135+43*street+68*gate
      music=1-street*.33-gate*.46
      break
    }
    case 'steps':
    case 'bar': {
      // Leak the low end through the closed leaf. Opening it reveals
      // the landing. The high frequencies follow the *second* flight,
      // so opening the door while standing still can't put us on stage.
      const door=open('live')
      const sill=.304+.093*door,hz=616+804*door
      if(w.id==='steps'){
        // Air follows the stair's run, independent of individual treads.
        const descent=curve(3.487-z,0,4.815)
        const near=1-curve(Math.hypot(x+1.816,Math.max(0,Math.abs(z+2.721)-.775)),0,3.12)
        volume=.173+.09*descent+(sill-.263)*near
        cutoff=246+204*descent+(hz-450)*near
        music=.21*(1-descent)
        space=.167*descent+.097*near
      }else{
        const landing=curve(z,0,1.437)
        const down=Math.max(curve(x,-6.113,-2.453),curve(z,2.068,2.378))
        const hall=curve(z,2.378,5.1)
        volume=lerp(lerp(sill,.455,landing),.561,down)+.064*hall
        cutoff=lerp(lerp(hz,2530,landing),7207,down)+6682*hall
        space=.264+.127*down-.21*hall
        music=0
      }
      break
    }
    case 'stage': {
      const edge=curve(x,2.65,6.55)
      volume=.649-.024*edge;cutoff=18000-4111*edge
      music=0;space=.093+.088*edge
      break
    }
    case 'backstage': {
      const spill=open('wing')*(1-curve(x,-4.76,-1.117))
      volume=.236+.388*spill
      cutoff=437+13370*spill
      music=0;space=.329-.16*spill
      break
    }
    case 'studio':{
      const spill=open('rehearsal')*(1-curve(x,-4.759,-2.037))
      volume=.048+.188*spill;cutoff=197+247*spill
      music=1-spill;space=.317
      break
    }
  }
  const ang=yaw+w.frame.angle
  const toward=Math.atan2(sx-u,sz-v)
  sound.room(volume,cutoff,clamp(Math.sin(toward-ang)*.31,-.29,.29)*curve(Math.hypot(u-sx,v-sz),1,10),music,space)
}
