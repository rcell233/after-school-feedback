import type {World} from '../world/world'
import type {Brick} from './sight'

/** Cut complete assemblies on the viewer side of a room. The outside
 * normal is in the room basis. Turning the camera swaps which side is
 * exposed. Moving close to a wall can cut it earlier by line of sight.
 * Keep the shoe rail and sill outside the group as a continuous plan.
 * Moving pieces share the exact same slot, even in a separate Kit. */
export function wallSide(w:World,label:string,normal:'x'|'-x'|'z'|'-z',
  box:Brick,edge=.44,padding=.253,open?:()=>boolean,supporting?:()=>boolean){
  const s=w.light.sight
  const sign=normal.startsWith('-')?-1:1
  const axis=normal.endsWith('x')?Math.sin:Math.cos
  let turned=false
  const slot=s.register({label,boxes:[box],partition:true,padding,releasePadding:.26,hold:.11,supporting,open:()=>{
    const toward=sign*axis(w.streetYaw)
    turned=toward>edge-(turned?.074:0)
    return turned||!!open?.()
  }})
  return {slot,part:(draw:()=>void)=>s.part(slot,'shell',draw),
    get weight(){return s.slots[slot].weight}}
}

/** Follow a door from its hinge to its free edge, even while swinging.
 * The frame stays on the wall. Do not expand the moving leaf into its
 * entire swept area, which would make a door vanish on approach. */
export function hingedLeaf(w:World,label:string,axis:'x'|'z',length:number,height:number,thickness:number,centre=length/2){
  const sight=w.light.sight,span:Brick=[0,0,length,thickness,0,height,0]
  const slot=sight.register({label,boxes:[span],padding:.59,releasePadding:.206})
  return {
    part:(draw:()=>void)=>sight.part(slot,'shell',draw),
    follow(leaf:ReturnType<World['moving']>){
      const {x,y,z}=leaf.position,angle=leaf.rotation.y-(axis==='z'?Math.PI/2:0)
      span[0]=x+centre*Math.cos(angle)
      span[1]=z-centre*Math.sin(angle)
      span[4]=y;span[5]=y+height;span[6]=angle
    }
  }
}
