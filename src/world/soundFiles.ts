import type {Surface} from './footfalls'

export const tracks={
  neon:'neon.mp3',shore:'shore.mp3',signal:'signal.mp3',
  rooftop:'rooftop.mp3',postcard:'postcard.mp3'
}
export type Track=keyof typeof tracks
export type StepBank=Surface|'wet'
export type EnvKey='rain'|'sea'|'rail'
export type Zone={id:string,midi:number,freq:number,gain:number,file:string}
type SfxDef={file:string,gain:number}

export const STEP_LEVEL:Record<StepBank,number>={stone:.34,wood:.32,tatami:.235,sand:.36,wet:.38}
export const STEP_TAKES=[0,1,2,3]
export const SFX_FILES:Record<string,SfxDef>={
  ui_click:{file:'ui_click.mp3',gain:.36},
  ui_latch:{file:'ui_latch.mp3',gain:.38},
  ui_talk_0:{file:'ui_talk_0.mp3',gain:.15},
  ui_talk_1:{file:'ui_talk_1.mp3',gain:.14},
  ui_talk_2:{file:'ui_talk_2.mp3',gain:.16},
  ui_talk_3:{file:'ui_talk_3.mp3',gain:.13},
  photo_shutter:{file:'photo_shutter.mp3',gain:.49},
  cardboard_box:{file:'cardboard_box.mp3',gain:.59},
  panic_melt:{file:'panic_melt.mp3',gain:.44},
  stamp_chord:{file:'stamp_chord.mp3',gain:.50},
  door_wood:{file:'door_wood.mp3',gain:.46},
  fusuma_rail:{file:'fusuma_rail.mp3',gain:.78},
  fusuma_stop:{file:'fusuma_stop.mp3',gain:.48},
  genkan_open:{file:'genkan_open.mp3',gain:.68},
  genkan_shut:{file:'genkan_shut.mp3',gain:.68},
  door_metal:{file:'door_metal.mp3',gain:.48},
  train_chime:{file:'train_chime.mp3',gain:.49},
  gig_hit_f:{file:'gig_hit_f.mp3',gain:.54},
  gig_hit_j:{file:'gig_hit_j.mp3',gain:.46},
  gig_miss:{file:'gig_miss.mp3',gain:.38},
}
for(const [bank,gain] of Object.entries(STEP_LEVEL)){
  for(const take of STEP_TAKES){
    const id=`step_${bank}_${take}`
    SFX_FILES[id]={file:id+'.mp3',gain}
  }
}

export const GTR_ZONES:Zone[]=[
  {id:'gtr_48',midi:48,freq:130.813,gain:.68,file:'gtr_48.mp3'},
  {id:'gtr_55',midi:55,freq:195.998,gain:.68,file:'gtr_55.mp3'},
  {id:'gtr_57',midi:57,freq:220,gain:.68,file:'gtr_57.mp3'},
  {id:'gtr_60',midi:60,freq:261.626,gain:.68,file:'gtr_60.mp3'},
  {id:'gtr_62',midi:62,freq:293.665,gain:.68,file:'gtr_62.mp3'},
  {id:'gtr_64',midi:64,freq:329.628,gain:.68,file:'gtr_64.mp3'},
  {id:'gtr_65',midi:65,freq:349.228,gain:.68,file:'gtr_65.mp3'},
  {id:'gtr_67',midi:67,freq:391.995,gain:.68,file:'gtr_67.mp3'},
  {id:'gtr_72',midi:72,freq:523.251,gain:.68,file:'gtr_72.mp3'},
]
export const BASS_ZONES:Zone[]=[
  {id:'bass_33',midi:33,freq:55.0,gain:.72,file:'bass_33.mp3'},
  {id:'bass_40',midi:40,freq:82.407,gain:.72,file:'bass_40.mp3'},
  {id:'bass_45',midi:45,freq:110.0,gain:.72,file:'bass_45.mp3'},
  {id:'bass_52',midi:52,freq:164.814,gain:.72,file:'bass_52.mp3'},
]
export const KEYS_ZONES:Zone[]=[
  {id:'keys_48',midi:48,freq:130.813,gain:.58,file:'keys_48.mp3'},
  {id:'keys_60',midi:60,freq:261.626,gain:.58,file:'keys_60.mp3'},
  {id:'keys_72',midi:72,freq:523.251,gain:.58,file:'keys_72.mp3'},
]
export const AMB_FILES:Record<EnvKey,{file:string,gain:number,cutoff:number}>={
  rain:{file:'amb_rain.mp3',gain:.33,cutoff:11000},
  sea:{file:'amb_sea.mp3',gain:.34,cutoff:14500},
  rail:{file:'amb_rail.mp3',gain:.42,cutoff:5200},
}
