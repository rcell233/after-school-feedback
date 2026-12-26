import type {Volume} from './mass'
import type {PlotKind} from './blueprint'
import {metal,paint,repeat} from '../engine/art'
import {rng,sample} from '../engine/math'
import {trade,tenantSign} from './interiorTrade'

export const iron=metal('565267',.385),tin=metal('afa9a3',.431),cream='fcf1d5',shade='393442',cypress=paint('815945','wood',.218)
export const dark=paint('4a3834','wood',.162),ink='252237'
export const signs:Partial<Record<PlotKind,[string,string,string,string,string]>>={
  food:['d06038','663c37','eacb9a','御','お 持 ち 帰 り'],
  bakery:['a35037','5d4236','fedda6','麦','BAKERY'],
  bath:['2c5970','543836','ecd7bc','ゆ','銭 湯'],
  studio:['305368','5f4847','e4dccc','写','PHOTO  STUDIO'],
  boathouse:['106979','383f4e','e9d6a9','釣','FISHING'],
  nursery:['678759','54574a','d9e9c6','苗','GARDEN'],
  books:['345f5a','6a4b41','e2cea8','本','古 本 / 買 取'],
  warehouse:['346879','4f5361','b4c1be','港','平潟'],
  repair:['b54438','344650','e1d7bc','輪','CYCLE  SERVICE'],
  shutter:['505476','414151','d6cfc3','弦','楽 器 修 理'],
  fish:['1d6382','2a495a','c4d5ca','魚','地 魚 入 荷'],
  tea:['647648','524037','e4d4ae','茶','香 り の お 茶'],
  cafe:['236965','583f38','ffe4b9','珈','COFFEE & TOAST'],
  inn:['7f4c39','523d3a','e8d9c1','宿','旅 館'],
  records:['8d4051','3e3446','d5c09b','音','RECORDS'],
  clinic:['4a9493','677378','e4e6e3','＋','内 科・小 児 科'],
  laundry:['2290af','6a7782','e4ebe6','白','クリーニング'],
  mart:['bf4540','675040','e9e0c4','米','精 米 店'],
  florist:['347966','614139','e5dabc','花','花 屋']
}
const houses=[
  ['f7efdd','647387','beb8a9','946040','siding'],
  ['ead3ba','a05349','95634d','78493b','stucco'],
  ['eeebdf','5c5a71','73757e','5b4b48','siding'],
  ['d2dee2','58627b','d9c8b6','795045','stucco'],
  ['f1dcaf','735665','85614d','644e3e','siding'],
  ['e8e2d3','53655f','827c7b','9e6243','stucco'],
  ['e2d4bf','635357','a39478','745049','stucco'],
  ['d9cec9','554759','7b7478','563847','siding']
]
const names=['井上','小林','小川','木村','三浦','松本','今井','伊藤','杉山','坂井','池田','長谷川','柴崎','高橋','高山','田中']
const suffixes:Partial<Record<PlotKind,string>>={
  food:'食堂',bakery:'ベーカリー',bath:'湯',studio:'写真館',boathouse:'釣具店',
  nursery:'園芸',books:'書房',warehouse:'倉庫',repair:'輪業',shutter:'楽器工房',
  fish:'鮮魚店',tea:'茶舗',cafe:'珈琲店',inn:'旅館',records:'音盤堂',
  clinic:'医院',laundry:'クリーニング',mart:'商店',florist:'生花店'
}
export function colours(m:Volume){
  const {lot:{seed,kind,text}}=m
  const r=rng(seed*907+5)
  const [base,ridge,frame,timber,cover]=sample(houses,r())
  let [accent,trim,plaster,badge,second]=signs[kind]??[ridge,timber,base,'','']
  const tenant=trade(m.lot),sign=tenantSign[tenant]
  if(sign)[badge,second,accent]=sign
  if(tenant==='sound'&&text?.includes('録音'))second='RECORDING  STUDIO'
  if(tenant==='marine'&&text?.includes('倶楽部'))second='YACHT  CLUB'
  if(tenant==='marine'&&text?.includes('魚網'))second='魚 網 修 理'
  let roof=ridge,cladding=m.isShop?sample(['siding','stucco','mosaic'],r()):cover
  if(kind==='bath'){roof='495668';cladding='stucco'}
  if(kind==='cafe'){roof='7f5246';cladding='stucco'}
  if(kind==='warehouse'||kind==='boathouse'){roof='4e7a80';cladding='siding'}
  if(kind==='tea'){roof='595765';cladding='stucco'}
  if(kind==='studio'||kind==='clinic'||kind==='laundry'||kind==='apartments')cladding='mosaic'
  if(kind==='inn'&&seed===823){
    accent='363d62';trim='624332';plaster='d2b991';roof='4e515f';cladding='stucco'
  }else if(kind==='inn'&&seed===821){
    accent='206173';trim='4a5666';plaster='e1dcc5';roof='426470';cladding='mosaic'
  }
  if(seed===2126){accent='854033';trim='633c36';plaster='ebd9aa';second='JAZZ  &  COFFEE';badge='珈琲'}
  if(seed===2136){accent='254554';trim='795034';plaster='d8b476';second='古楽譜と洋書';badge='楽譜'}
  if(seed===2176){accent='2c6671';trim='4e4549';plaster='b8c8bd';second='調整・修理';badge='修理';roof='3e5365'}
  if(seed===2199){accent='423c57';trim='604955';plaster='d4b47c';second='古地図・図版'}
  if(seed===2209){accent='6d4634';plaster='cba98a';second='古書買取'}
  if(kind==='food'&&seed===57){accent='d99a2c';second='た ま ご 焼 き';badge='卵'}
  if(kind==='food'&&seed===151){accent='36556a';second='漁 師 飯';badge='浜'}
  if(kind==='bakery'&&seed===415){accent='376689';second='BAKERY • 1974'}
  if(kind==='fish'&&seed===376){accent='1b7474';second='お さ し み'}
  const name=text??(sample(names,r())+(suffixes[kind]??''))
  const header=paint(trim,'wood',.217)
  const surface=(w:number,h:number)=>repeat(plaster,cladding,w/(cladding==='mosaic'?1.967:2.416),h/(cladding==='siding'?1.551:2.192),.056)
  return {accent,trim,plaster,badge,second,name,header,surface,roof,frame,cladding,tenant}
}
export type Colours=ReturnType<typeof colours>

/** Use the same jamb positions for a facade and its exposed plan. */
export function apartmentBays(m:Volume){
  const {kind,seed}=m.lot
  const multiple=kind==='apartments'||kind==='row'||kind==='inn'
  const w=m.width-.318,count=multiple?Math.max(2,Math.round(w/3.227)):1
  const span=w/count,side=seed%2?1:-1
  return Array.from({length:count},(_,k)=>{
    const center=(k-(count-1)/2)*span,entrance=center+(multiple?-.242:side*.211)*span
    return {k,center,entrance,span,side,multiple}
  })
}
