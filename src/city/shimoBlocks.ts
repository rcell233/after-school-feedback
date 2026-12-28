import type {Builder,PlotKind,Facing,Rect,Lot} from './blueprint.ts'

/** Each row has a specific address. An open shop receives a bespoke interior,
 * a clerk and a real interaction in the host street. No random infill and
 * no open door on a blind facade. */
export function shimoBlocks(d:Builder){
  function building(seed:number,kind:PlotKind,face:Facing,bounds:Rect,text?:string,singleStorey=false){
    const lot:Lot={seed,kind,face,bounds,text,entry:false,singleStorey}
    d.plan.lots.push(lot)
    return lot
  }
  // West siding. Low houses below the crossing, not a second empty station.
  // Behind the rail fence are the backs of the two neighbourhoods.
  // Leave the gap by the signal cabin open to the cab, not a shop door.
  building(6391,'house','E',[-76.62,-69.73,-16.87,-9.02])
  building(6392,'row','S',[-90.71,-78.54,-15.33,-7.75])
  building(6395,'house','S',[-79.02,-70.98,-25.69,-19.48])
  building(6397,'row','N',[-78.93,-68.98,8.59,15.67])
  building(6399,'apartments','N',[-91.42,-80.69,9.72,18.09])
  building(6413,'row','S',[-64.73,-53.65,-23.1,-14.93])
  building(6418,'studio','S',[-53.41,-45.55,-22.28,-14.42],'小さな音楽室')
  building(6424,'house','S',[-44.69,-37.47,-21.27,-14.34])
  building(6435,'apartments','S',[-36.68,-23.43,-23.02,-14.44])
  building(6439,'laundry','S',[-22.96,-15.11,-21.56,-14.49],'コインランドリー')
  building(6445,'house','N',[-64,-55.57,15.33,21.94])
  building(6452,'row','N',[-54.27,-43.06,14.81,23.35])
  building(6455,'house','N',[-42.26,-34.81,14.88,23.07])
  building(6461,'warehouse','N',[-33.74,-22.04,14.76,22.71])
  building(6464,'row','N',[-21.35,-13.77,15.41,22.71])
  // The old record store opens onto the theatre lane. From inside the
  // shop the same pavement, bicycle and theatre marquee remain in view.
  const shop=building(22405,'records','S',[-6.36,3.02,12.611,17.81],'B面レコード',true)
  const [west,east,loading]=shop.bounds
  // A low planted forecourt continues the station garden around the
  // record shop. The alley and the entrance each have a separate frontage.
  const edge=9.462
  d.prop('vinylBeds',(west+east)*.5,(loading+edge)*.5,0,1,undefined,[east-west,loading-edge])
  shop.entry=.056
  shop.host='street'
  shop.interior={depth:4.975,counter:3.155,wings:[.754,.817],clerk:11}
  // Give the street and the stage entrance room for a foreground without
  // tearing off a roof as the player walks. The passage opposite Honda
  // replaces a blind residential lot. Keep the far hedge below the skyline.
  building(6474,'row','E',[-19.7,-12.09,23.32,40.72])
  building(6488,'florist','N',[-6.09,3.43,28.67,35.98],'北沢生花店',true)
  building(6491,'studio','S',[9.28,16.95,29.31,36.41],'音合わせの部屋',true)
  building(6508,'row','N',[1.3,14.92,50.18,58.13],undefined,true)
  building(6513,'house','N',[16.77,24.78,50.1,57.75],undefined,true)
  building(6519,'row','N',[29.12,40.74,50.32,57.84],undefined,true)
  building(6521,'house','N',[51.82,60,44.3,51.52],undefined,true)
  // The bend at STARRY is open towards both tea house and theatre.
  building(6525,'studio','S',[32.621,40.452,4.3,8.28],'本多稽古場',true)
  building(6528,'row','E',[40.761,44.18,4.37,8.19])
  building(6546,'mart','S',[49.887,61.713,12.343,15.091],'下北沢南口',true)
  building(6547,'house','W',[68.51,77.46,12.12,19.69])
  building(6549,'row','W',[68.18,79.52,20.25,34.92])
  // North of the railway. The cues at each junction are distinct even
  // when walking back: a bakery clock, bicycle repair, strings and records.
  building(211698,'bakery','E',[-6.51,-1.268,-16.995,-13.689],'パン工房',true)
  // Its roof is right below the lens of somebody in the park.
  building(194798,'repair','W',[-6.478,-1.018,-23.71,-21.69],'北沢輪店',true).yields=[[-16,3.7,-40,-28.3]]
  building(6557,'row','E',[-14.861,-12.187,-25.28,-16.17])
  building(6567,'house','S',[-16.21,-8.1,-49.41,-42.41])
  building(6571,'nursery','S',[-6.71,4.85,-51.31,-42.21],'小さな庭')
  building(6576,'row','S',[14.11,21.46,-40.14,-28.21])
  building(6582,'apartments','S',[24.05,36.8,-42.38,-33.44])
  building(220900,'shutter','W',[31.25,38.91,-30.57,-21.79],'赤い弦')
  building(6601,'house','S',[52.94,60.26,-31.42,-22.42])
  building(6609,'row','W',[62.62,72.35,-29.16,-17.36])
  building(6613,'apartments','W',[62.66,71.95,-16.34,-7.73])

}
