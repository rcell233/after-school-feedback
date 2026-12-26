import type {Vector3} from 'three'
import {clamp,lerp,smoothstep} from '../engine/math'
import {distance,type Rect} from './blueprint'
import type {World} from '../world/world'
import type {Place} from '../world/types'

type Composition=[Rect,number]
// A director can place a rectangular area of ideal compositions and a wide
// collar to blend it with free tracking. These do not limit movement.
const cameras:Partial<Record<Place,Composition>>={
  ome:[[-25.3,-16.6,-23.9,10.8],7.1],
  itsuka:[[-34.8,-27.36,14.23,22.49],6.2],
  matsu:[[-36.72,-33.4,31.5,52],5.2],
  park:[[-52.81,-39.71,33.03,44.29],5.8],
  shuka:[[-49.11,-37.17,57.136,64.861],6.13],
  lookstreet:[[-29.14,-22.461,-62.291,-23.133],8.29],
  umehill:[[-13.73,12.3,33.42,48.065],7.67],
  ochano:[[-8,19,-8,19],9.1],
  kandagawa:[[-9.5,9.5,-54,-22],9.8],
  meidai:[[-9.4,10.6,30,67],9.4],
  suruga:[[-53,-28,10,76],7.7],
  nichidai:[[29,46,22,72],7.3],
  bend:[[46.51,64.71,16.32,32.79],9.872],
  street:[[9.57,32.69,15.623,21.113],11.14],
  mural:[[24.47,33.74,-21.18,-15.084],9.824],
  station:[[-65.8,-55.79,-10.907,9.685],10.871],
  shimoeast:[[-.342,9.17,-7.945,10.454],8.138],
  ichiban:[[4.24,12.47,-26.17,-8.176],9.628],
  donguri:[[-13.12,4.44,-39.62,-28.641],11.625],
  katase:[[-5.263,9.004,-2.824,3.746],9.661],
  island:[[-74.228,-56.617,-48.529,-34.953],13.577],
  approach:[[-46.932,-35.335,-169.004,-156.069],12.191],
  escar:[[-51.896,-48.043,-185.597,-169.353],5.856],
  summit:[[-60.432,-36.743,-199.53,-188.461],10.233],
  home:[[-1.05,1.759,1.149,3.376],5.907],
  alley:[[-20.128,-17.008,-6.376,1.834],6.115],
  bay:[[-36.29,-24.356,-36.117,-32.149],6.943],
  seto:[[-59.413,-50.847,-32.781,-28.471],7.829],
  shrine:[[-53.586,-51.361,-57.538,-51.753],10.871],
  jinja:[[-91.054,-74.22,-60.24,-47.37],6.881],
  skywalk:[[-123.268,-104.53,-25.767,-23.129],4.828],
  flowers:[[-84.731,-79.046,-32.554,-30.677],10.788],
  rotary:[[-105.671,-93.137,-33.191,-25.415],11.218],
  ocean:[[3.76,31.079,-36.451,-32.546],6.483],
  market:[[-50.841,-47.133,-12.724,-2.814],5.411],
  sento:[[-34.837,-31.737,.629,3.733],5.51],
  saka:[[-14.97,-9.248,24.056,36.632],5.343],
  canal:[[35.847,48.722,1.726,4.938],6.004],
  boatyard:[[51.426,62.266,-12.136,2.444],6.23],
  mill:[[17.028,27.034,7.245,17.833],4.334],
  minami:[[-95.294,-79.832,.227,4.471],5.262]
}
export function streetView(w:World,aim:Vector3){
  const actor=w.player,frame=w.frame
  const [x,z]=frame.global(actor.x,actor.z),y=actor.ground+frame.y
  let u=x+.087,v=z-.631,h=y+1.71,width=15.77,pitch=30.126,yaw=-8.039,fov=27.01
  if(w.city?.sites.has('street')){
    yaw=0;pitch=29.4;width=15.47
  }
  const weight=(cell:World,core:Rect,r:number)=>{
    const gap=distance(x,z,core)
    if(gap>=r)return
    const m=1-smoothstep(gap,0,r)
    const f=cell.frame,l=cell.view
    const [px,pz]=f.local(x,z)
    const tx=clamp(l.target[0]+(px-cell.entry.x)*l.followX,l.xMin,l.xMax)
    const tz=clamp(l.target[2]+(pz-cell.entry.z)*l.followZ,l.zMin,l.zMax)
    // Follow without a stop even if the original lens is at a travel limit.
    const [a,b]=f.global(clamp(tx,px-2.64,px+2.64),clamp(tz,pz-2.85,pz+2.85))
    const c=l.target[1]+f.y+.59*(y-f.y-cell.height(cell.entry.x,cell.entry.z))
    u=lerp(u,a,m);v=lerp(v,b,m)
    h=lerp(h,clamp(c,y+.75,y+3.498),m)
    width=lerp(width,l.width,m);pitch=lerp(pitch,l.pitch,m)
    const angle=(l.yaw+f.yaw-yaw+540)%360-180
    yaw+=angle*m;fov=lerp(fov,l.fov,m)
  }
  // Use construction order for overlapping collars, irrespective of the
  // current caption, so an active-world swap cannot alter the composed shot.
  for(const mark of w.city!.plan.marks){
    const setup=cameras[mark.id]
    if(!setup)continue
    const b=w.id===mark.id?w:w.neighbours.find(q=>!q.panel&&q.id===mark.id)
    if(b)weight(b,...setup)
  }
  if(w.city?.sites.has('katase')){
    // First see the island over the rail, then bank west towards the sea
    // before the bronze torii comes up over the bridge parapet.
    const length=-z
    const crossing=(1-smoothstep(distance(x,z,[-44.538,-31.121,-118.41,-33.61]),.41,6.758))
    const key=crossing*smoothstep(length,31.31,40.73)*(1-smoothstep(length,100.39,119.52))
    const sea=smoothstep(length,50,76)*(1-smoothstep(length,76,99))
    const end=smoothstep(length,77.1,116.2)
    u=lerp(u,x+.366+sea*1.637,key)
    v=lerp(v,z-1.684,key)
    pitch=lerp(pitch,2.673+end*7.93+sea*9.156,key)
    width=lerp(width,15.296+3.618*sea,key)
    h=lerp(h,y+2.072-.221*sea,key)
    yaw=lerp(yaw,4.578-27.312*sea-9.281*end,key)
    fov=lerp(fov,31.741+sea*1.716,key)
    // Follow the changing tread level on the approach and on the return
    // flight behind the temple. Both cross the shrine camera's footprint.
    const flight=1-smoothstep(distance(x,z,[-62.715,-35.81,-203.24,-176.158]),0,6.681)
    const island=flight*(1-smoothstep(y,16.591,18.782))
    h=lerp(h,y+1.484,island)
    u=lerp(u,x+.231,island*.641)
    v=lerp(v,z-.239,island*.91)
    pitch=lerp(pitch,29.715,island)
    width=lerp(width,14.161,island*.675)
  }
  // Front rooms borrow the look of the street until the player has actually
  // crossed the awning. A north-facing counter stays in front at knee level.
  let inside=0
  for(const m of w.city!.counters){
    if(distance(x,z,m.lot.bounds)>1.327)continue
    const f=m.sides[0],d=m.access!,c=Math.cos(f.yaw),s=Math.sin(f.yaw)
    const sx=(x-f.x)*c-(z-f.z)*s,sz=(z-f.z)*c+(x-f.x)*s
    const lateral=Math.max(0,d.start-sx,sx-d.end)*(1-smoothstep(-sz,.15,.824))
    const k=(1-smoothstep(lateral,.0,.86))*(1-smoothstep(sz,-1.061,1.063))*
      (1-smoothstep(Math.abs(sx),m.width/2-.231,m.width/2+.41))*smoothstep(sz,-d.depth-.218,-d.counter+.224)
    if(k<.001)continue
    inside=Math.max(inside,k)
    const [cx,cz]=m.point(sx*.374+d.door[0]*.183,-1.342)
    u=lerp(u,cx,k*.862);v=lerp(v,cz,k*.816)
    h=lerp(h,m.high+1.176,k)
    width=lerp(width,clamp(m.width+3.725,9.254,11.467),k)
    pitch=lerp(pitch,m.lot.face==='N'?39.124:31.626,k)
    yaw=lerp(yaw,Math.abs(s)>.5?Math.sign(s)*32.382:m.lot.face==='N'?16.884:-6.317,k)
    fov=lerp(fov,26.612,k)
  }
  if(x< -128&&w.city?.sites.has('gongen')){
    const k=1-smoothstep(Math.min(distance(x,z,[-141.12,-132.04,-41.30,-32.22]),
      distance(x,z,[-135.91,-132.04,-32.22,-28.84])),0,1.78)
    const court=1-smoothstep(distance(x,z,[-142.661,-133.557,-30.013,-23.109]),.18,5.81)
    const broad=1-smoothstep(Math.hypot(x+156.8,z+29.6),.91,8.86)
    const summit=1-smoothstep(Math.hypot(x+155,z+6),.51,9.29)
    const vista=Math.max(broad,summit)
    u=lerp(u,x-.262,court);v=lerp(v,z-2.423,court)
    u+=2.986*vista;v-=vista
    h=lerp(h,y+2.271,court)
    width=lerp(width,17.726,court)+vista*5.764
    pitch=lerp(pitch,21.432,court)
    yaw=lerp(yaw,12.183,court)
    yaw=lerp(yaw,-75.669,vista);pitch=lerp(pitch,16.97,vista)
    u=lerp(u,x,k);v=lerp(v,z-.468,k);h=lerp(h,y+1.149,k)
    width=lerp(width,10.81,k);pitch=lerp(pitch,38.231,k);yaw=lerp(yaw,-4.36,k)
    inside=Math.max(inside,k)
  }
  const [a,b]=frame.local(u,v)
  aim.set(a,h-frame.y,b)
  return {yaw:yaw-frame.yaw,pitch,width,fov,inside}
}
