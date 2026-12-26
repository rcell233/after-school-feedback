import * as T from 'three'
import {wearFavour} from '../engine/partyFavour'
import type {Lighting} from '../engine/lighting'
import {clamp,TAU} from '../engine/math'
import {detailColumns,sheetKey,type Costume,type detailLayout} from '../engine/castLayout'

export const names=['后藤一里','伊地知虹夏','山田凉','喜多郁代','伊地知星歌','PA 桑','广井菊里','同学','后藤二里','后藤美智代','后藤直树','上班族','游客','路人','紫藤花浴衣的少女','绿浴衣的少女']
export const accent=['ff91bc','ffd962','83b1ff','ff7477','f9b971','bb9cf0','d877ac','cdb2c0','ffb0c8','dca3b1','c78e9b','9f9bb4','c49868','b38a76','d598e3','88ca93']
export const parts=['吉他','鼓手','贝斯','主唱','店长','调音','贝斯','同学','妹妹','妈妈','爸爸','乘客','游客','街坊','听众','听众']
// 41 pixels from crown to soles. Both styles reserve the last 2/48 for padding.
const CELL=48,FOOT_MARGIN=2,TEXEL=1.22/41,SEAT_COMP=.28,COUNTER_COMP=.30
let serial=0
export class Actor {
  root=new T.Group()
  body:T.Mesh<T.PlaneGeometry,T.ShaderMaterial>
  contact:T.Mesh<T.PlaneGeometry,T.MeshBasicMaterial>
  dir=0
  phase=0
  play=false
  resting=false
  /** A standing visitor who stays on a fixed mark, including platform queues. */
  waiting=false
  costume:Costume=''
  indoor=false
  seated:'mat'|'bench'|'nap'|false=false
  breakdown=-1
  private readonly serialId=serial++
  private artKey=''
  private layout?:ReturnType<typeof detailLayout>
  private frameRow=0
  private frameCol=0
  moving=false
  sync=0
  seed=this.serialId%13
  scale=1
  ground=0
  lift=0
  /** Top of the upholstery above the floor, for surveyed low benches. */
  benchTop?:number
  tone=1
  favourUntil=0
  private favour?:ReturnType<typeof wearFavour>
  selected=false
  solid=true
  constructor(public rig:Lighting,public who:number,x:number,z:number,dir=0){
    this.root.position.set(x,0,z);this.dir=dir
    this.body=new T.Mesh(new T.PlaneGeometry(1,1),this.material())
    this.body.layers.enable(1)
    this.body.name='actor/'+names[who]
    this.contact=new T.Mesh(new T.PlaneGeometry(.84,.46),new T.MeshBasicMaterial({
      map:rig.assets.get('ao'),color:0x0c051c,opacity:.56,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2
    }))
    this.contact.rotation.x=-Math.PI/2;this.contact.position.y=.014
    this.contact.renderOrder=2
    // The actor casts a directional silhouette on layer 1, plus contact at the feet.
    this.root.add(this.body,this.contact)
    this.frame(0)
  }
  get x(){return this.root.position.x}
  get z(){return this.root.position.z}
  get pos(){return this.root.position}
  material(){
    this.artKey=sheetKey(this.who,this.costume)
    return this.rig.material('cast'+this.artKey,false,'actor'+this.serialId)
  }
  wear(clothes:Actor['costume']){
    if(this.costume===clothes||this.who>=4&&clothes!=='junior'&&this.costume!=='junior')return
    this.costume=clothes;this.change(this.who)
  }
  change(who:number){
    // Lighting caches materials per outfit. Release this reference so an
    // evicted original texture can also release its decoded image.
    this.body.material.uniforms.tex.value=this.rig.assets.get('cast'+this.artKey)
    this.who=who;this.body.name='actor/'+names[who];this.body.material=this.material()
    this.frame(0)
  }
  place(x:number,z:number){this.pos.x=x;this.pos.z=z}
  face(dx:number,dz:number){
    if(Math.abs(dx)+Math.abs(dz)>.0001)this.dir=((Math.round(Math.atan2(dx,dz)*8/TAU)%8)+8)%8
  }
  frame(f:number){
    const u=this.body.material.uniforms
    let row=this.dir
    if(this.breakdown>=0&&this.who===0){
      row+=16;f=8+this.breakdown
    }else if(!this.moving&&this.seated==='mat'){
      row+=this.play?16:8
      f=this.play?4+(f%4):12+(f%4)
    }else if(!this.moving&&(this.seated==='bench'||this.seated==='nap')){
      row+=16;f%=4
      if((this.seated==='nap'&&this.who===0&&this.dir===0)||(this.play&&(this.who!==0||this.dir!==0)))f+=12
    }else if(!this.play&&this.indoor)row+=8
    this.frameRow=row;this.frameCol=f
    const assets=this.rig.assets
    const extra=this.root.parent&&this.root.visible?assets.originals.get(this.artKey):undefined
    this.layout=extra?.texture?extra.layout:undefined
    u.tex.value=extra?.texture??assets.get('cast'+this.artKey)
    this.crop(u.region.value,row)
  }
  private crop(rect:T.Vector4,row:number){
    const f=this.frameCol
    if(!this.layout){rect.set(f/16,1-(row+1)/24,1/16,1/24);return}
    const {rows,frames}=this.layout,ref=frames[16*row+f],i=Math.abs(ref)-1
    rect.set(((i%detailColumns)+(ref<0?1:0))/detailColumns,
      1-(Math.floor(i/detailColumns)+1)/rows,Math.sign(ref)/detailColumns,1/rows)
  }
  reflection(rect:T.Vector4,direction?:number){
    const d=this.frameRow%8
    this.crop(rect,this.frameRow-d+(direction??(12-d)%8))
    return this.body.material.uniforms.tex.value
  }
  walk(dist:number){
    this.phase=(this.phase+dist/1.14)%1
    this.moving=dist>.0001
  }
  update(t:number,yaw:number,pitch:number,beat:number,stress=0){
    const worn=this.favourUntil>t&&this.selected&&this.body.layers.isEnabled(0)
    if(worn&&!this.favour)this.favour=wearFavour(this.body,this.rig.assets.get('favour'))
    this.favour?.(this.dir,worn)
    const id=this.who,time=t+this.seed*.417
    let f=Math.sin(time*3.5)>.42?1:0
    if((time%(3.4+this.seed*.121))<.128)f=2
    if(time%7.1>6.65)f=3
    if(this.moving)f=4+Math.floor(this.phase*8)%8
    else if(this.play)f=12+(Math.floor(beat*2+(id===1?.28:this.seed*.04))%4+4)%4
    const panic=this.selected?stress:0
    this.breakdown=panic<.205?-1:clamp(Math.floor((panic-.205)*4.92),0,3)
    if(this.resting&&this.seated&&!this.play)f=2
    this.frame(f)
    const sx=TEXEL*this.scale
    const sy=sx*(1+.42*(1/Math.cos(pitch)-1))*(1-panic*.072)
    this.body.scale.set(CELL*sx*(1+panic*.038),CELL*sy,1)
    this.root.rotation.y=yaw
    // 48px chibi sprites have lower hip/chin heights than the legacy rig that
    // scene furniture lifts were authored for. Compensate seated and behind-counter
    // sprites so full heads and upper torsos clear desks, tables and counters.
    // The hip is 9–11 texels above the sole in the 48px seated art.
    // Anchor that texel after foreshortening, including the cushion lift
    // already applied to the root. This also keeps the knees off the ledge.
    const seatLift=this.seated==='bench'&&this.benchTop!==undefined
      ? this.benchTop-this.lift-(this.selected?8.7:11)*sy
      : (this.seated==='bench'||this.seated==='nap'&&this.lift>.08)
      ? clamp(SEAT_COMP-Math.max(0,this.lift-.15)*.25,.18,SEAT_COMP)*this.scale
      : (!this.seated&&!this.contact.visible&&this.lift>=.45)
        ? COUNTER_COMP*this.scale
        : 0
    // The 48px frames already breathe around a fixed sole. Translating
    // the whole plane as well makes the nearest-filtered outline shimmer.
    const floatY=this.layout ? .008*Math.sin(time*3.7) : 0
    this.body.position.set(panic*.12*Math.sin(t*51),(CELL/2-FOOT_MARGIN)*sy+.005+seatLift+floatY,0)
    this.body.rotation.z=(this.resting&&this.seated?-.044+.016*Math.sin(t*2.039):0)+panic*Math.sin(28*t)*.12+(this.play?.016*Math.cos(beat*TAU):0)
    this.contact.scale.setScalar(this.scale)
    this.body.material.uniforms.tint.value.setScalar(this.tone)
    this.pos.y=this.ground+this.lift
  }
  dispose(){
    this.body.geometry.dispose()
    this.contact.geometry.dispose()
    this.contact.material.dispose()
  }
}
