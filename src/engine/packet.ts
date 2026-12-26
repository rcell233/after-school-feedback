/** Worker-owned vertex buffers become Three attributes without a second copy.
 * The live set still builds its switches, actor paths and lights on the main
 * thread. The index of each merged draw is deterministic for a given set. */
export type DrawData={
  position:Float32Array,normal:Float32Array,uv:Float32Array,pigment:Float32Array,surface:Float32Array,
  root?:Int16Array,index:Uint16Array|Uint32Array,sphere:[number,number,number,number],tile:string,noShadow:boolean,blend:boolean
}
export type Paper={height:number,rgba:Uint8Array}
export type SceneData={rows:DrawData[][],signs?:Paper,sections:string[]}
export const buffers=(data:SceneData)=>data.rows.flatMap(row=>row.flatMap(v=>
  [v.position.buffer,v.normal.buffer,v.uv.buffer,v.pigment.buffer,v.surface.buffer,v.index.buffer,...(v.root?[v.root.buffer]:[])] as ArrayBuffer[])).concat(data.signs?[data.signs.rgba.buffer as ArrayBuffer]:[])
let track:SceneData|undefined
let cursor=0,section=0
let drawing:SceneData|undefined
export const ahead=()=>!!track
export const paper=()=>track?.signs
export function recordSigns(ctx:CanvasRenderingContext2D,height=ctx.canvas.height){
  if(!drawing)return
  const {width}=ctx.canvas
  const image=ctx.getImageData(0,0,width,height)
  drawing.signs={height,rgba:new Uint8Array(image.data.buffer)}
}
export function recordBatch(row:DrawData[]){drawing?.rows.push(row)}
/** A replayed draw references channels by number. Omitting one registration
 * can keep every following roof visible, even with the right draw count.
 * Fail before publishing the cell. The streamer can rebuild it locally. */
export function checkSection(slot:number,label:string){
  if(!drawing&&!track)return
  const key=slot+' '+label
  if(drawing)drawing.sections.push(key)
  if(track&&track.sections[section++]!==key)
    throw new Error('Expected section '+(track.sections[section-1]??'<end>')+', got '+key)
}
export const recording=()=>!!drawing
export function nextBatch(){
  if(!track||!track.rows[cursor])throw new Error('Scene buffer count mismatch at group '+cursor)
  return track.rows[cursor++]
}
export function record(f:()=>void){
  const data:SceneData={rows:[],sections:[]}
  drawing=data
  try{f()}finally{drawing=undefined}
  return data
}
export function replay<T>(data:SceneData,f:()=>T){
  track=data;cursor=0;section=0
  try{
    const w=f()
    if(cursor!==data.rows.length)throw new Error('Live set consumed '+cursor+' of '+data.rows.length+' batches')
    if(section!==data.sections.length)throw new Error('Missing section '+data.sections[section])
    return w
  }finally{track=undefined;cursor=0;section=0}
}
