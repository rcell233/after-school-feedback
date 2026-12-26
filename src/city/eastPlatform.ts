import {lit,metal,paint,repeat,sticker} from '../engine/art'
import {half,PI} from '../engine/math'
import type {World} from '../world/world'
import {localTrain} from '../scenes/rail'
import {kkTracks,kqBase} from './railWiring'
import {islandCentre,islandOrigin,islandPitch} from './seasideCourse'

const iron=metal('4b5364'),rail=metal('7f8190',.62),red='c7294e',pale=lit('ffefdc',-1.671)
/** Southbound island. Its cross section and marker positions line up with
 * tracks 1 and 2 while the walking route uses the larger 3/4 island. */
export function eastPlatform(w:World,b=w.kit){
  b.at(islandCentre,1.612,islandOrigin,half,()=>{
    b.box(0,-.867,0,41.964,1.672,2.766,repeat('a59999','concrete',21.47,1.127))
    b.flat(0,.005,0,41.988,2.824,repeat('baafb1','paver',19.616,1.58,.13))
    for(const s of [-1,1]){
      b.box(0,-.18,s*1.306,42.023,.375,.252,'c8c7bd')
      b.box(0,.024,s*1.301,42.021,.034,.064,'edeacb')
      b.flat(0,.035,s*1.159,42,.086,red)
      b.flat(0,.028,s*.95,42,.274,repeat('efbd58','mesh',84,2))
      for(let i=-7;i<=7;i++){
        b.box(i*2.891,-.333,s*1.394,.162,.044,.062,pale)
        const x=i*2.891+.711
        b.flat(x,.026,s*.872,.431,.884,repeat('666983','blinds',2,1))
      }
    }
    for(let i=-3;i<=4;i++){
      const x=i*islandPitch
      if(i===-1){
        b.box(x,1.716,0,.746,3.441,.649,paint('b6ada3','concrete'),.031)
        b.box(x,3.322,0,1.588,.424,1.096,iron)
        b.box(x,.139,0,.799,.278,.713,iron)
        b.box(x,1.344,0,.761,.228,.664,red)
      }else{
        b.box(x,1.667,0,.209,3.342,.244,'ccccbf')
        b.box(x,.139,0,.322,.278,.332,iron)
        b.box(x,1.344,0,.219,.228,.252,red)
      }
      b.box(x,3.041,0,.258,.191,3.418,iron)
      b.box(x,3.134,0,.346,.067,3.544,rail)
      for(const side of [-1,1]){
        b.rod([x,2.259,0],[x,3.044,side*1.327],.069,iron,5)
        b.box(x+1.248,3.028,side*.647,1.995,.062,.132,pale)
      }
    }
    for(let s of [-1,1]){
      b.box(2.321,3.384,s*.789,36.282,.134,1.774,repeat('6d6b73','steel',38,2),0,[s*-.088,0,0])
      b.box(2.321,3.349,s*1.617,36.288,.21,.119,rail)
      b.box(2.321,3.315,s*1.689,36.262,.047,.061,'dddcd1')
      b.at(1.664,1.791,.063*s,s>0?0:PI,()=>{
        b.box(0,0,0,2.728,.996,.123,iron)
        b.label(.003,.083,.068,2.637,.715,'金 沢 八 景','272636','e9e6d1',.432)
        b.label(.013,-.314,.069,2.618,.183,'Kanazawa-hakkei  ·  KK50','fff4d2','bd2e4e',.436)
      })
    }
    b.box(0,3.474,0,36.314,.135,.174,iron)
    for(let u of [-10.721,-2.011,10.82]){
      b.box(u,.782,0,1.829,1.578,.197,rail)
      for(const s of [-1,1])b.face(u,1.141,s*.101,1.707,.81,sticker(u>0?2:8),s>0?0:PI)
    }
  })
  // The train on the near pair is bound south. At both ends the last car
  // runs beyond the built-up district before that run is recycled.
  const train=localTrain(w,'bc2845',4)
  train.rotation.y=-half
  train.position.y=kqBase;train.position.x=kkTracks[2]
  w.frames.push((dt,t)=>{
    const sec=(t+14.76)%73.81
    train.position.z=sec<16?-21.671-.638*(16-sec)**2:sec<=32?-21.671:sec<48?
      -21.671+.604*(sec-32)**2:132.953+(sec-48)*19.328
  })
}
