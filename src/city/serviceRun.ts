import type {V2,V3} from '../engine/math'
import type {StreetPlan} from './blueprint'

// Mast heads and the actual insulator centres share these measurements.
export const crossarmDrop=.437,armSpacing=1.716,porcelainTop=.236,porcelainZ=.022
export const livePins=[-.962,-.455,.962] as const
export function mastHeading([x,,z]:V3,[u,,v]:V3){
  // Keep the hardware on the same face when a run is built in reverse.
  const a=Math.atan2(u-x,v-z)
  return Math.abs(a)>Math.PI/2?a-Math.sign(a)*Math.PI:a
}
export function insulator([x,h,z]:V3,angle:number,pin:number,level=0):V3{
  const c=Math.cos(angle),s=Math.sin(angle)
  return [x+c*pin+s*porcelainZ,h-crossarmDrop-armSpacing*level+porcelainTop,z-s*pin+c*porcelainZ]
}
export function conductor(a:V3,b:V3,sag:number):V3[]{
  return [0,.25,.5,.75,1].map((k):V3=>[
    a[0]*(1-k)+b[0]*k,
    a[1]*(1-k)+b[1]*k-4*k*(1-k)*sag,
    a[2]*(1-k)+b[2]*k
  ])
}

/** District concrete poles use a narrower three-pin head. The centre
 * of each line clamp is also the first or last point of its span. */
export const pinDrop=.319
const feeds={
  home:{upper:8.353,lower:6.228},
  ome:{upper:8.048,lower:5.941},
  ochano:{upper:6.318,lower:null}
}
export function serviceHeight(id:string){
  return id==='ome'?feeds.ome:id==='ochano'?feeds.ochano:feeds.home
}
type Span={a:V3,b:V3,sag:number,count:number,overHouse:boolean}
export function utilityGrid(plan:StreetPlan,routes:V2[][]){
  const id=plan.marks[0].id,poles=plan.street.filter(p=>p.style==='pole')
  const {upper,lower}=serviceHeight(id),spans:Span[]=[]
  // A line references existing supports. A retired roadside prop can never
  // leave one end hanging in a different (still visible) streaming tile.
  function join(i:number,j:number,sag:number,count=3,second=false,overHouse=false){
    const a=poles[i],b=poles[j]
    if(!a||!b||a===b)throw Error('Unpaired street pole in '+id+' '+i+' to '+j)
    function run(h:number,sag:number,count:number){
      spans.push({a:[a.x,h,a.z],b:[b.x,h,b.z],sag,count,overHouse})
    }
    run(upper,sag,count)
    if(second&&lower!=null)run(lower,id==='ome'?.343:sag*1.27,1)
  }
  if(id==='home'){
    const link=(i:number,j:number,count:number,sag:number)=>join(i,j,sag,count,(i+j)%3!==0&&i!==6,i===6&&j===7)
    for(let i=0;i<11;i++)link(i,i+1,3,.459)
    for(const [i,j] of [[4,12],[12,13],[14,13],[14,1],[4,15],[15,16],[16,21],[5,16],
        [12,5],[17,18],[18,19],[4,21],[20,21],[21,22],[22,7]])link(i,j,2,.674)
  }else if(id==='ochano'){
    for(const side of [-1,1]){
      const run=poles.filter(p=>p.x*side>0).sort((a,b)=>a.z-b.z)
      for(let j=1;j<run.length;j++)join(poles.indexOf(run[j-1]),poles.indexOf(run[j]),.317)
    }
  }else if(id==='ome'){
    const at=([x,z]:V2)=>poles.findIndex(p=>p.x===x&&p.z===z)
    for(const route of routes)for(let j=1;j<route.length;j++)join(at(route[j-1]),at(route[j]),.492,3,j%2===1)
  }
  return {poles,spans}
}
export function utilityPin([x,top,z]:V3,index:number):V3{
  return [x+(index-1)*.634,top-pinDrop,z+.1*index]
}
