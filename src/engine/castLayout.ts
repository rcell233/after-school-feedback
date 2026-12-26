// The preload list and costume lookup must agree, including NPC-only outfits.
const band=[0,1,2,3]
const outfits={
  trip:band,show:band,park:[0,1],sea:band,cafe:band,commute:[0],
  junior:[0,7,13],pins:[0],visit:[1,3]
}
export type Costume=''|keyof typeof outfits
export function sheetKey(who:number,costume:Costume){
  return (costume&&outfits[costume].includes(who)?costume:'')+who
}
export const sheetKeys=[
  ...Object.entries(outfits).flatMap(([name,ids])=>ids.map(id=>name+id)),
  ...Array.from({length:16},(_,id)=>String(id))
]

// Frame order in the detailed WebP sheets. The source drawings
// have five views per row. Left poses keep ponytails and hair clips on the correct side.
export const detailColumns=8,detailCell=288
export function detailLayout(key:string){
  const n=Number(key.match(/\d+$/)![0])
  const band=n<4||n===6
  const bag=['0','2','park0','pins0','commute0'].includes(key)
  const plain=['0','1','2','3','park0'].includes(key)
  const stage=key.startsWith('show')
  const train=key.startsWith('sea')
  const slots:{pose:string,index:number}[]=[]
  const add=(pose:string,count:number)=>{
    const i=slots.length
    for(let index=0;index<count;index++)slots.push({pose,index})
    return i
  }
  function poses(light:boolean){
    const far=light?plain:plain||bag
    const still=add(light?'indoor':'street',5)
    const stride=add(light?'step':'walk',5)
    const opposite=add(light?'stepBack':'walkBack',2)
    const left=far?add(light?'indoorLeft':'streetLeft',3):-1
    const leftStride=far?add(light?'stepLeft':'walkLeft',3):-1
    const blink=far?add(light?'indoorBlink':'streetBlink',3):-1
    return {still,stride,opposite,left,leftStride,blink}
  }
  const street=poses(false),inside=bag?poses(true):street
  const seat=add('seat',5),floor=add('mat',5)
  const rest=train?add('rest',3):-1
  const play=band?add('play',5):street.still
  const seated=band?add('jam',5):seat
  const seatedLow=band?add('floor',5):floor
  const beats=plain||stage?add('beats',4):-1
  const melt=n===0?add('melt',4):-1
  const nap=['0','cafe0','commute0'].includes(key)?add('special',4):-1
  const rows=Math.ceil(slots.length/detailColumns)
  // Each entry is a signed, 1-based cell number. A negative sign reflects
  // a right-facing pose horizontally. Zero is never a valid cell.
  const frames=Array.from({length:16*24},(_,i)=>{
    const row=i>>4,col=i%16,f=col%4,dir=row%8,d=Math.min(dir,8-dir)
    const look=(start:number)=>(start+d+1)*(dir>4?-1:1)
    if(row>=16){
      if(col<4)return f===2&&rest>=0&&d<=2?look(rest):look(seat)
      if(col<8)return look(seatedLow)
      if(col<12&&melt>=0)return melt+f+1
      if(col>=12)return dir===0&&nap>=0?nap+f+1:look(seated)
    }else if(col>=12){
      if(row>=8)return look(floor)
      return beats>=0&&dir===0?beats+f+1:look(play)
    }
    const p=row>=8&&row<16?inside:street
    if(col>=4&&(f===0||f===1)){
      if(dir>4&&p.leftStride>=0)return p.leftStride+d
      if(col>=8&&(d===0||d===4))return p.opposite+(d===0?1:2)
      return look(p.stride)
    }
    if(dir>4&&p.left>=0)return p.left+d
    if(col===2&&p.blink>=0&&d<=2)return look(p.blink)
    return look(p.still)
  })
  return {slots,rows,frames}
}
