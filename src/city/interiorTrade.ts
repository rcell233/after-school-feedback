import type {Lot} from './blueprint'

// Street plans classify the structure (e.g. a workshop with a roller bench).
// Shop graphics, notices and stock have to describe the actual tenant.
export function trade({kind,text='',seed}:Lot){
  switch(kind){
    case 'repair':
      if(/楽器|ギター|弦/.test(text))return 'luthier'
      if(/電機|電器/.test(text))return 'electric'
      if(/マリン|ヨット/.test(text))return 'rigging'
      return 'cycles'
    case 'studio':return /録音|練習|バンド/.test(text)?'sound':'photo'
    case 'boathouse':return /船具|魚網|ヨット/.test(text)?'marine':'fishing'
    case 'clinic':
      if(/薬/.test(text))return 'pharmacy'
      if(/耳鼻/.test(text))return 'ear'
      if(/歯科/.test(text))return 'dentist'
      return 'clinic'
    case 'mart':
      if(/米|つきたて/.test(text))return 'rice'
      if(/薬/.test(text))return 'pharmacy'
      if(/青果|野菜/.test(text))return 'produce'
      if(/衣料/.test(text))return 'clothes'
      if(/酒店/.test(text))return 'sake'
      if(/ボタン/.test(text))return 'buttons'
      if(/金物/.test(text))return 'hardware'
      if(/雑貨|日用/.test(text))return 'homeware'
      return 'general'
    case 'food':
      if(seed===57||/たまご/.test(text))return 'egg'
      if(/天むす|おにぎり|おむすび/.test(text))return 'onigiri'
      if(/カレー/.test(text))return 'curry'
      if(/ラーメン|タンメン|製麺/.test(text))return 'ramen'
      if(/焼き|やきそば/.test(text))return 'grill'
      if(/餃子|炒飯/.test(text))return 'dumplings'
      if(/うどん|手打ち|きつね|そば/.test(text))return 'soba'
      if(/しらす|島|鯵|浜の小屋/.test(text))return 'kaisendon'
      if(/牛めし/.test(text))return 'gyudon'
      return 'shokudo'
    case 'laundry':return /ランドリー|洗濯室/.test(text)?'wash':'dry'
    case 'warehouse':return /ボート/.test(text)?'boats':/貨物/.test(text)?'cargo':'fisheries'
    default:return kind
  }
}
export type Trade=ReturnType<typeof trade>
export const tenantSign:Partial<Record<Trade,[string,string,string]>>={
  sound:['音','REHEARSAL  STUDIO','734158'],
  luthier:['弦','INSTRUMENT  REPAIR','97553a'],
  rigging:['帆','SAIL  &  RIGGING','3a6a86'],
  marine:['船','MARINE  SUPPLIES','1c5f71'],
  electric:['電','家 電・電 気 工 事','2e6185'],
  pharmacy:['薬','く す り・調 剤','447448'],
  dentist:['歯','歯 科・小 児 歯 科','447c9c'],
  ear:['耳','耳 鼻 咽 喉 科','47807e'],
  produce:['青','野 菜・果 物','588145'],
  clothes:['服','洋 品・衣 料','a45062'],
  buttons:['釦','ボ タ ン・手 芸','9a5d77'],
  sake:['酒','地 酒・ビ ー ル','485c7a'],
  general:['店','食 品・日 用 品','af5641'],
  hardware:['金','金 物・工 具','385e74'],
  homeware:['雑','暮 ら し の 道 具','52766a'],
  curry:['辛','CURRY  &  RICE','af4c32'],
  onigiri:['米','手 づ く り','60794a'],
  ramen:['麺','自 家 製 麺','9d4333'],
  grill:['焼','鉄 板・串 焼','97433a'],
  dumplings:['中','中 華 料 理','bd3d34'],
  soba:['麺','そ ば・う ど ん','60564b'],
  kaisendon:['魚','海 鮮 料 理','3d667d'],
  gyudon:['丼','丼・定 食','af4f2a'],
  shokudo:['食','お 食 事 処','9a4b30'],
  wash:['洗','COIN  LAUNDRY','378ca6'],
  boats:['舟','貸 し ボ ー ト','38617b'],
  cargo:['荷','貨 物 取 扱 所','4d6970'],
  fisheries:['港','漁 業 倉 庫','346879']
}

export const menu:Partial<Record<Trade,string[]>>={
  egg:['厚焼き','出し巻き','しらす','青のり'],
  onigiri:['天むす','おにぎり','お弁当'],
  curry:['キーマ','ポーク','カツカレー','辛口'],
  soba:['天せいろ','ざる','きつね','かけ'],
  grill:['ねぎま','つくね','やきそば','塩焼き'],
  dumplings:['焼餃子','炒飯','水餃子','麻婆豆腐'],
  kaisendon:['地魚丼','焼き魚','しらす','刺身'],
  gyudon:['牛めし','玉子','豚汁','特盛'],
  shokudo:['定食','かき揚げ','みそ汁','しょうが焼']
}
