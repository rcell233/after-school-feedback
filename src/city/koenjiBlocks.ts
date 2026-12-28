import type {Builder,Rect,Facing,PlotKind} from './blueprint.ts'
import {distance,offset} from './blueprint.ts'
import {occupied} from './parcelSpace.ts'
import {lanes,outerLanes,neighborhood,type Lane} from './koenjiSurvey.ts'
import {clearSpace} from './koenjiSites.ts'

/** The corner parcels determine the window sightlines that matter on foot.
 * In particular, the two gables beyond the play equipment and the shallow
 * homes to the west have public backs, and therefore full elevations.
 * The number of a parcel settles its roof, its windows and its colours. */
type Parcel=[Rect,Facing,PlotKind,seed:number,name?:string,low?:boolean]
const parcels:Parcel[]=[
  // Round the playground: two gables beyond the swings, shallow homes to the west.
  [[-54.13,-47.883,25.576,30.929],'S','house',9300],
  [[-46.635,-39.218,24.035,30.814],'S','row',3851],
  [[-65.38,-60.39,30.453,37.678],'E','house',8661],
  [[-65.38,-60.39,38.932,45.018],'E','row',10928],
  [[-65.38,-59.93,50.68,55.27],'N','house',4127,undefined,true],
  // Beyond the gate the school field leaves room for shallow lots only.
  [[-71.53,-66.79,50.63,54.93],'N','row',6247,undefined,true],
  [[-84.13,-77.31,50.67,54.89],'N','house',10334,undefined,true],
  // East of the school lane. Two of them stay low: their roofs filled the
  // picture of whoever stood at the letter box or in front of the school.
  [[-65.38,-60.39,20.33,28.99],'E','house',10132,undefined,true],
  [[-22.174,-17.714,22.637,29.725],'E','row',7629],
  [[-30.114,-23.673,50.544,56.887],'W','house',9683,undefined,true],
  [[-30.209,-23.36,58.091,65.983],'W','house',8617],
  // The temple side of the same block, and the houses across from the temple.
  [[-22.174,-17.714,34.834,39.819],'E','row',5353],
  [[-22.174,-17.714,40.913,44.968],'E','house',2597],
  [[-22.174,-17.714,50.544,57.187],'E','house',12299],
  [[-22.066,-17.337,61.038,65.804],'S','house',10888],
  [[6.152,11.109,8.783,13.998],'W','house',12570,undefined,true],
  [[6.194,11.035,23.556,28.741],'W','apartments',934],
  [[6.221,11.192,30.964,36.361],'W','row',7218],
  // The south side of Umesato. Whoever walks its two lanes looks north, so
  // the first row is low.
  [[-10.74,-4.21,50.574,55.221],'W','house',5683],
  [[-2.63,4.17,50.574,55.021],'N','house',2914,undefined,true],
  [[5.71,11.63,50.574,55.021],'N','row',9047,undefined,true],
  [[-10.79,-4.37,56.93,65.47],'W','row',3389],
  [[-30.43,-23.72,72.26,79.63],'N','house',6671,undefined,true],
  [[-22.31,-16.24,72.41,79.18],'N','row',11823,undefined,true],
  [[-14.71,-5.12,72.23,79.77],'N','house',7758,undefined,true],
  // The avenue. A newsstand over the metro stairs has one floor.
  [[-15.81,-8.735,4.908,7.573],'N','mart',5204,'駅売店',true],
  [[-15.863,-8.727,-20.587,-17.535],'S','mart',1972,'薬のアサヒ'],
  [[-15.83,-8.731,-30.442,-24.358],'W','apartments',10512],
  [[-7.538,-0.758,-28.879,-17.764],'S','food',2717,'牛めし 中村'],
  [[0.429,8.29,-25.611,-17.77],'S','records',6409,'サイドＢ'],
  [[-7.417,-0.896,6.2,15.781],'N','repair',11441,'青梅サイクル'],
  [[-38.719,-31.416,-25.814,-17.802],'S','clinic',4904,'南口薬局'],
  [[-45.315,-39.926,-25.862,-17.819],'S','records',4544,'初回盤の店'],
  [[-56.808,-49.815,-25.593,-17.637],'S','food',4021,'かき揚げ丼'],
  [[-43.976,-36.859,4.928,9.292],'N','books',6945,'青梅 文庫'],
  [[-56.932,-52.519,5.065,9.292],'N','apartments',1583],
  // LOOK street, from its gate to the north end.
  [[-22.682,-16.975,-35.295,-27.243],'W','tea',6757,'大泉園'],
  [[-38.668,-31.169,-35.772,-27.012],'E','food',2909,'自家製麺 小路'],
  [[-38.928,-30.934,-48.242,-41.619],'E','records',12415,'コーエン盤店'],
  [[-39.067,-30.802,-56.967,-49.338],'E','studio',12781,'青い写真室'],
  [[-21.792,-14.618,-48.53,-41.622],'W','bakery',1947,'二つの角食'],
  [[-21.538,-14.631,-55.98,-49.681],'W','mart',4688,'小川 ボタン店'],
  [[-38.94,-30.93,-64.71,-58.22],'E','cafe',7346,'ルック珈琲'],
  [[-21.61,-14.68,-64.27,-57.13],'W','florist',8216,'花屋 わかば'],
]
const homes:PlotKind[]=['house','row','house','house','row','apartments','house','house','row','house','clinic','laundry','house','row']
const urban:PlotKind[]=['apartments','mart','food','studio','apartments','clinic','bakery','apartments','florist','records','cafe','apartments']
const village:PlotKind[]=['house','row','repair','books','row','house','food','bakery','house','tea','florist','mart']
const titles:Partial<Record<PlotKind,string[]>>={
  bakery:['西町ブール','長いパン','窓辺のパン屋','朝の食卓','麦と種','桜あん','三時のおやつ','焼きたて高円寺','こむぎ軒','朝の角食','松ノ木ベーカリー','梅里パン工房'],
  books:['文庫とりい','ポケット古書','星座書房','背表紙','五十冊','栞堂','野原堂','高南書林','青梅古書店','紙と栞','杉並文庫','古書 みどり'],
  food:['定食 佐野','炒飯のハナ','七味屋','きつね庵','喫飯店','風味亭','おむすび若葉','手打ち 高野','カレー屋ミナミ','そば処 梅里','洋食 アカネ'],
  tea:['まどか茶寮','梅の里','抹茶の山口','丸いお茶','本町茶舗','茶屋 緑音','若草園','杉並茶房','香り茶舗','一番茶 佐藤','高南園','茶の葉堂'],
  cafe:['南口コーヒー','星と喫茶','珈琲まめ','六畳の喫茶','紅色カフェ','黒い森','路地裏珈琲','喫茶 ひだまり','珈琲 きのこ'],
  records:['音と歌','円盤堂','針の音','33回転','アナログ舎','高円寺音盤','溝と針','レコード棚','円盤小路'],
  clinic:['たまき医院','歯科 森田','遠山内科','三沢耳鼻科','矢野医院','川田内科','伊藤歯科','佐野眼科','谷町薬局','磯部薬局','向日葵歯科','山中医院'],
  florist:['花籠','根と葉','花のいしい','ガーベラ','藤原生花','坂の花屋','梅里生花店','花のこみち','季節の花 彩','すみれ花店','つぼみ生花'],
  repair:['坂井自転車','高木電機','佐久間輪業','車輪の松井','新井自転車','山本電器','花田商会','松ノ木サイクル','青梅輪業','高南自転車'],
  studio:['白黒写真','ポートレート室','にじ色写真館','写場 江藤','さくら撮影所','高円寺写真館','光と影写真室','駅前フォト'],
  mart:['日々の雑貨','彩の店','梅里青果','野菜 杉原','見本市','くらし金物','高南衣料','日用商店','西口酒店','松ノ木青果','生活雑貨 ほし','青梅米店'],
  laundry:['ランドリー藤','洗濯室 24','白い泡','青空洗濯','南口ドライ','洗い処','朝日ランドリー','南町クリーニング','梅里ドライ','ひかり洗濯']
}
// Where one can stand. Beyond the first rows round it the air takes over.
const walk:Rect[]=[[-58.8,12.5,-27.8,22.8],[-41.5,-13,-65.4,-27.8],[-66,12.5,4.6,55.6],[-38,-3.4,55.6,80.9],[-73,-60,74,91]]
const horizon=33.7,vista=45.2
/** Koenji goes on past the gates. The same houses, on lots of their own
 * along the outer lanes, make up what one sees over the garden walls and
 * down the avenue. Their doors are shut and nobody can get to them. */
function surroundings(d:Builder){
  const edge:Rect=[-109,58,-99,121]
  const avenue=([['W',-109,-59.6],['E',13.4,58]] as const).map(([key,a,b]):Lane=>{
    const at=(run:number,t=0):[number,number]=>[a+run,-6.5+t]
    return {key:'ome',road:'avenue',start:key,end:key,a:[a,-6.5],b:[b,-6.5],width:12.218,length:b-a,dx:1,dz:0,at,apron:offset([a,-6.5],[b,-6.5],21.3)}
  })
  const roads=[...avenue,...outerLanes]
  const {available,reserve}=occupied(d,[[edge[0],edge[2]],[edge[1],edge[2]],[edge[1],edge[3]],[edge[0],edge[3]]],[...lanes,...roads],[...clearSpace,neighborhood])
  let seed=1709411
  const rnd=()=>{seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/4294967296}
  const counts:Record<string,number>={}
  const title=(kind:PlotKind)=>{const list=titles[kind];return list&&list[counts[kind]=((counts[kind]??-1)+1)%list.length]}
  for(const q of roads)for(const side of [-1,1]){
    const {dx,dz,at,length}=q,northSouth=Math.abs(dz)>Math.abs(dx),wide=q.road==='main'
    const face:Facing=northSouth?(dz*side>0?'E':'W'):(dx*side<0?'S':'N')
    const busy=q.key==='ome'||q.key==='look',program=busy?urban:wide?village:homes
    let a=.6+rnd()*1.7
    while(a<length){
      const out=q.width/2+(q.key==='ome'?side<0?5.04:5.56:wide?2.31:q.key==='look'?.93:.71)+rnd()*.5
      const width=5.614+rnd()*(busy?3.413:2.302),depth=6.159+rnd()*(busy?2.876:1.965)
      let span=1.125
      for(const scale of [1,.884,.786]){
        const w=width*scale,k=depth*scale,u=(northSouth?k:w)/2,v=(northSouth?w:k)/2
        const [x,z]=at(a+w*.5,side*(out+(northSouth?u:v))),h:Rect=[x-u,x+u,z-v,z+v]
        if(!available(h)||Math.min(...walk.map(([l,r,n,s])=>distance(Math.max(l,Math.min(r,x)),Math.max(n,Math.min(s,z)),h)))>(busy?vista:horizon))continue
        const kind=program[Math.floor(rnd()*program.length)]
        d.shop(kind,face,146+Math.floor(rnd()*12671),h,title(kind)).entry=false
        reserve(h,.931)
        span=w+.96
        break
      }
      a+=span
    }
  }
}
export function blocks(d:Builder){
  for(const [area,face,kind,seed,name,low] of parcels){
    const lot=d.shop(kind,face,seed,area,name)
    // Eliminate all unmanned open shop booths: Koenji has no counter() shops,
    // so every storefront renders as a solid closed parallax-window facade.
    lot.entry=false
    if(low)lot.singleStorey=true
  }
  surroundings(d)
}
