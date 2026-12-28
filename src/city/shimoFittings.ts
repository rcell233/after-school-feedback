import type {Builder} from './blueprint.ts'
import {theatreWalk} from './theatreWalk.ts'

/** Clear the thresholds, the foreground of the three photos and the
 * sightline along each lane before placing furniture at the edges. */
export function fittings(d:Builder){
  const {prop,wall,pad}=d
  // Planting strips behind the railway fence. The garden gates and the
  // section cabinet occupy different sides of the service path.
  pad('garden',[-92.67,-66.51,-7.34,-4.36])
  pad('garden',[-92.67,-66.51,4.36,7.02])
  pad('mews',[-69.34,-66.51,-18.64,-7.34])
  pad('mews',[-91.52,-67.25,7.02,8.54])
  wall('brick',.68,.16,[-77.37,-8.11],[-69.33,-8.11])
  wall('hedge',.88,.51,[-78.63,6.82],[-70.74,6.82])
  wall('hedge',.74,.58,[-92.28,-7.01],[-79.48,-7.01])
  for(const [x,z,k] of [[-68.3,-6.34,.85],[-72.42,-7.05,1.16],[-77.73,-18.42,1.34],
    [-84.24,-5.71,.72],[-68.12,10.67,.95],[-73.77,5.89,.82],[-79.94,8.55,1.12],
    [-88.23,6.44,1.05]])prop('tree',x,z,x*.32,k)
  // The alley terminates in a small shared courtyard, visible through
  // the break in the row from the two-person photo at the south post.
  pad('garden',[-70.53,-64.83,-23.42,-18.71])
  wall('hedge',1.084,.559,[-69.45,-18.95],[-64.81,-18.95])
  prop('tree',-66.23,-20.462,.443,1.314)
  prop('tree',-69.12,-21.592,-.73,.91)
  prop('bloom',-68.13,-5.07,0,.837)
  prop('bloom',-73.01,-5.11,0,.913)
  prop('bike',-70.73,8.04,Math.PI,.936,'526678')
  for(const [a,b] of [[-15.83,-14],[-14,-10],[-10,-.89]])wall('parkMesh',1.4,.079,[a,-28.212],[b,-28.212])
  wall('parkMesh',1.31,.078,[-16.131,-40.37],[-16.131,-28.23])
  prop('bench',-8.055,-28.91,Math.PI,.912,undefined,[1.84,.647])
  prop('tap',4.31,-29.084,Math.PI/2,.924,undefined,.411)
  for(const [x,z,s] of [[-14.02,-38.18,.95],[-10.4,-38.37,1.15],[-1.07,-39.25,1.14],[1.71,-38.82,.92],
    [11.38,-38.1,1.1],[-13.87,-25.84,.931],[55.624,-32.726,.811],[59.29,-20,.967]]){
    prop('tree',x,z,(x+z)*.221,s,undefined,.421)
  }
  for(const [x,z,s] of [[-64,-8.426,.99],[-49.13,8.466,.81],[-34.86,-8.542,1.01],
    [-20.11,7.5,.829],[-11.257,7.62,.94],[-6.223,36.59,.87],[-11.134,37.374,1.096],
    [23.71,-14.42,.893],[33.36,-14.094,.81],[53.309,7.413,.845],[64.83,35.72,.832],
    [37.736,42.378,.741],[14.113,42.344,.831],[2.133,42.49,.837]]){
    prop('tree',x,z,x*.64,s,undefined,.446)
  }
  for(const side of [-1,1]){
    pad('garden',[-53.11,-11.94,...(side<0?[-8.816,-7.422]:[6.351,8.016])] as [number,number,number,number])
    for(let i=0;i<7;i++)prop('bloom',-50.29+i*5.74,side<0?-8.077:7.368,side<0?Math.PI:0,.982,undefined,[2.046,.613])
  }
  for(const [x,z,a] of [[-59.57,14.344,0],[-48.76,-13.923,0],[-27.62,14.253,-.16],[-6.79,16.124,1.55],
    [1.327,-4.428,0],[42.42,36.61,.06],[43.43,-14.623,0],[12.94,-28.56,1.585]]){
    prop('bike',x,z,a,.91,'734951',Math.abs(a)>1&&Math.abs(a)<1.88?[.693,1.778]:[1.78,.782])
  }
  for(const [x,z] of [[-53.61,8.77],[-36.49,8.67],[-18.41,8.652],[-48.33,-8.51],[-26.872,-8.55],
    [2.284,6.724],[8.918,26.067],[33.231,26.536],[44.328,13.47],[44.21,29.21],
    [33.821,37.047],[66.41,28.78],[66.38,13.187],[39.671,-16.629],[23.127,-16.221],
    [53.62,-8.399],[18.721,-8.537],[-3.079,-17.436],[-11.294,-26.156]]){
    prop('lamp',x,z,0,.837,undefined,.259)
  }
  prop('bench',-3.455,6.643,0,1,undefined,[1.811,.65])
  prop('lockers',-6.161,6.804,0,.927,undefined,[2.159,.791])
  theatreWalk(d)
  prop('cutFlowers',1.277,28.164,Math.PI,1,undefined,[1.786,.678])
  prop('bloom',-3.776,28.135,Math.PI,.914,undefined,[2.127,.713])
  prop('sandwich',2.458,17.128,0,.815,'USED VINYL',.48)
  prop('pot',-5.368,17.106,0,.911,undefined,.504)
  prop('pot',45.891,-13.495,0,.76,undefined,.414)
  prop('bench',50.48,-13.472,0,.961,undefined,[1.822,.672])
  prop('pot',42.138,16.97,.03,.748,undefined,.427)
  prop('pot',49.486,28.691,-.41,.961,undefined,.478)
  prop('bloom',52.789,29.235,0,.841,undefined,[1.863,.557])
  prop('sandwich',60.977,29.833,0,.749,'B1F LIVE',.448)
}
