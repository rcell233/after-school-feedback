/** Ground contact between two actors. The first actor can only lose
 * motion into the footprint. No contact ever translates the other actor.
 * Starting inside a footprint (e.g. resuming a save) still allows exit. */
export function stepsInto(x:number,z:number,u:number,v:number,px:number,pz:number,r:number){
  const dx=u-x,dz=v-z,ax=px-x,az=pz-z
  const along=ax*dx+az*dz
  if(along<=0)return false
  const t=Math.min(1,along/(dx*dx+dz*dz))
  return (ax-dx*t)**2+(az-dz*t)**2<r*r-1e-9
}

export const footSpace=.395
export function animalSpace(size:number){return .223+size*.322}
