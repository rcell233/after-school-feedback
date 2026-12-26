import type {Builder,Rect,Facing,PlotKind} from './blueprint.ts'
import {occupied} from './parcelSpace.ts'
import {lanes,neighborhood,type Lane} from './koenjiSurvey.ts'
import {clearSpace} from './koenjiSites.ts'

/** The corner parcels determine the window sightlines that matter on foot.
 * In particular, the two gables beyond the play equipment and the shallow
 * homes to the west have public backs, and therefore full elevations. */
type Front=[Rect,Facing,PlotKind,string?,boolean?]
const anchors:Front[]=[
  [[-54.13,-47.883,25.576,30.929],'S','house'],
  [[-46.635,-39.218,24.035,30.814],'S','row'],
  [[-60.88,-55.73,30.453,37.678],'E','house'],
  [[-60.904,-55.738,38.932,45.018],'E','row'],
  [[-54.232,-46.13,50.714,55.014],'N','house'],
  [[-44.97,-39.137,50.715,54.864],'N','house'],
  [[-30.132,-23.234,28.698,33.736],'W','house'],
  [[-29.84,-23.127,42.742,49.062],'W','row'],
  [[-30.114,-23.673,50.292,56.887],'W','house'],
  [[-30.209,-23.36,58.091,65.983],'W','house'],
  [[-21.996,-17.644,28.541,37.217],'E','row'],
  [[-21.91,-17.597,38.401,45.066],'E','house'],
  [[-21.919,-17.625,46.217,52.183],'E','house'],
  // Paired metro kiosks have their own structure, signs and service access.
  [[-15.81,-8.735,4.908,7.573],'N','mart','駅売店'],
  [[-15.863,-8.727,-20.587,-17.535],'S','mart','薬のアサヒ'],
  [[-15.83,-8.731,-30.442,-24.358],'W','apartments'],
  [[-7.538,-.758,-28.879,-17.764],'S','food','牛めし 中村'],
  // Keep ome's south-east corner 1-storey so it never towers over the default ome camera.
  [[-7.417,-.896,6.2,15.781],'N','repair','青梅サイクル'],
  [[-22.682,-16.975,-35.295,-27.243],'W','tea','大泉園',false],
  [[-38.719,-31.416,-25.814,-17.802],'S','clinic','南口薬局'],
  [[-38.668,-31.169,-35.772,-27.012],'E','food','自家製麺 小路'],
  [[-45.315,-39.926,-25.862,-17.819],'S','records','初回盤の店',false],
  [[-43.976,-36.859,4.928,9.292],'N','books','青梅 文庫',false],
  [[-56.932,-52.519,5.065,13.676],'N','apartments'],
  // North shopping street. Closed parallax-window storefronts frame LOOK street.
  [[-38.928,-30.934,-48.242,-41.619],'E','records','コーエン盤店',false],
  [[-39.067,-30.802,-56.967,-49.338],'E','studio','青い写真室',false],
  [[-21.792,-14.618,-48.53,-41.622],'W','bakery','二つの角食',false],
  [[-21.538,-14.631,-55.98,-49.681],'W','mart','小川 ボタン店'],
]
const homes:PlotKind[]=['house','row','house','house','row','apartments','house','house','row','house','clinic','laundry','house','row']
const urban:PlotKind[]=['apartments','mart','food','studio','apartments','clinic','bakery','apartments','florist','records','cafe','apartments']
const village:PlotKind[]=['house','row','repair','books','row','house','food','bakery','house','tea','florist','mart']
const titles:Partial<Record<PlotKind,string[]>>={
  bakery:['西町ブール','長いパン','窓辺のパン屋','朝の食卓','麦と種','桜あん','三時のおやつ','焼きたて高円寺','こむぎ軒','朝の角食','松ノ木ベーカリー','梅里パン工房'],
  books:['文庫とりい','ポケット古書','星座書房','背表紙','五十冊','栞堂','野原堂','高南書林','青梅古書店','紙と栞','杉並文庫','古書 みどり'],
  food:['かき揚げ丼','定食 佐野','炒飯のハナ','七味屋','きつね庵','喫飯店','風味亭','おむすび若葉','手打ち 高野','カレー屋ミナミ','そば処 梅里','洋食 アカネ'],
  tea:['まどか茶寮','梅の里','抹茶の山口','丸いお茶','本町茶舗','茶屋 緑音','若草園','杉並茶房','香り茶舗','一番茶 佐藤','高南園','茶の葉堂'],
  cafe:['南口コーヒー','星と喫茶','珈琲まめ','六畳の喫茶','紅色カフェ','黒い森','路地裏珈琲','喫茶 ひだまり','ルック珈琲','珈琲 きのこ'],
  records:['サイドＢ','音と歌','円盤堂','針の音','33回転','アナログ舎','高円寺音盤','溝と針','レコード棚','円盤小路'],
  clinic:['たまき医院','歯科 森田','遠山内科','三沢耳鼻科','矢野医院','川田内科','伊藤歯科','佐野眼科','谷町薬局','磯部薬局','向日葵歯科','山中医院'],
  florist:['花籠','根と葉','花のいしい','ガーベラ','藤原生花','坂の花屋','梅里生花店','花のこみち','季節の花 彩','すみれ花店','花屋 わかば','つぼみ生花'],
  repair:['坂井自転車','高木電機','佐久間輪業','車輪の松井','新井自転車','山本電器','花田商会','松ノ木サイクル','青梅輪業','高南自転車'],
  studio:['白黒写真','ポートレート室','にじ色写真館','写場 江藤','さくら撮影所','高円寺写真館','光と影写真室','駅前フォト'],
  mart:['日々の雑貨','彩の店','梅里青果','野菜 杉原','見本市','くらし金物','高南衣料','日用商店','西口酒店','松ノ木青果','生活雑貨 ほし','青梅米店'],
  laundry:['ランドリー藤','洗濯室 24','白い泡','青空洗濯','南口ドライ','洗い処','朝日ランドリー','南町クリーニング','梅里ドライ','ひかり洗濯']
}
export function blocks(d:Builder){
  const {available,reserve}=occupied(d,neighborhood,lanes,clearSpace)
  let seed=1709411
  const rnd=()=>{seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/4294967296}
  const counts:Record<string,number>={}
  function title(kind:PlotKind){
    const list=titles[kind]
    if(!list)return undefined
    const id=counts[kind]??0
    counts[kind]=id+1
    return list[id]
  }
  function fill([area,face,kind,name]:Front){
    let plotKind=kind,caption=name??title(kind)
    if(titles[plotKind]&&!caption){
      plotKind=Math.floor(rnd()*3)===0?'apartments':Math.floor(rnd()*2)?'row':'house'
      caption=undefined
    }
    d.shop(plotKind,face,146+Math.floor(rnd()*12671),area,caption)
    const lot=d.plan.lots.at(-1)!
    // Eliminate all unmanned open shop booths: Koenji has no counter() shops,
    // so every storefront renders as a solid closed parallax-window facade.
    lot.entry=false
    reserve(area,1.068)
  }
  for(const row of anchors)fill(row)
  function plots(q:Lane,side:number,retreat:number){
    const {dx,dz,at,length}=q
    const northSouth=Math.abs(dz)>Math.abs(dx)
    const face:Facing=northSouth?(dz*side>0?'E':'W'):(dx*side<0?'S':'N')
    const commercial=q.key==='ome'||q.key==='look'
    const program=retreat?homes:commercial?urban:['westhill','books','north','plum','itsuka','rear'].includes(q.key)?village:homes
    let a=1.437+rnd()*2.661
    while(a<length){
      const streetWidth=q.width/2+(q.key==='ome'?4.338:q.key==='itsuka'?1.756:0)
      const gap=(commercial?.556:.802)+rnd()*(commercial?.337:.634)+retreat
      const width=5.314+rnd()*(commercial?3.813:2.602)
      const depth=5.959+rnd()*(commercial?3.776:2.465)
      let span=1.125
      for(const scale of [1,.884,.786]){
        const u=(northSouth?depth:width)*scale/2,v=(northSouth?width:depth)*scale/2
        const out=streetWidth+gap+Math.abs(dz)*u+Math.abs(dx)*v
        const [x,z]=at(a+width*scale*.5,side*out)
        const h:Rect=[x-u,x+u,z-v,z+v]
        if(!available(h))continue
        const kind=program[Math.floor(rnd()*program.length)]
        fill([h,face,kind,undefined,retreat===0])
        span=Math.max(2.81,width*scale+1.098)
        break
      }
      a+=span
    }
  }
  // Street-front buildings only; outer rings are framed by low-poly distantBlocks.
  for(const retreat of [0])for(const q of lanes){
    if(q.length<6.289||q.road==='link'||q.road==='curve'&&q.length<12)continue
    for(const side of [-1,1])plots(q,side,retreat)
  }
}
