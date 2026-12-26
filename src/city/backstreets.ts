import type {Builder} from './blueprint.ts'

/** The street across from the morning market carries the deliveries. A
 * trolley can go around the shutter or out by the street tree. Leave the
 * centre of the apron and the whole alley alongside it unobstructed. */
export function backstreets({shop,line,wall,prop,pad}:Builder){
  shop('warehouse','E',1466,[-54.266,-48.791,10.32,16.755],'朝市 貨物受取')
  pad('gravel',[-55.048,-47.93,6.563,17.922],.009,'b5ad9f')
  pad('stone',[-49.01,-47.816,9.863,17.048],.019,'bdb8a9')
  line('brick',.639,.25,[-50.717,17.038],[-54.924,17.038],[-54.924,7.008])
  wall('hedge',.66,.384,[-54.63,6.632],[-51.682,6.632])
  prop('crate',-53.88,8.957,-.094,.965,undefined,[.797,1.054])
  prop('crate',-52.821,8.89,.046,1,undefined,[.811,1.057])
  prop('handcart',-49.35,9.173,-.056,1,undefined,[1.411,.819])
  prop('hose',-48.353,15.913,Math.PI*.5,.928,undefined,.518)
  prop('loadingBay',-46.059,12.672,0,1)
  // The washhouse faces the bath. Towels hang in its sun court. The
  // footpath east of it meets the narrow paved path up the hillside.
  shop('house','N',1492,[-38.072,-32.897,11.452,17.163]).singleStorey=true
  pad('stone',[-38.628,-32.311,6.882,17.849],.023,'c2b2a2')
  pad('garden',[-32.265,-29.466,8.55,17.736],.008,'8b985e')
  pad('gravel',[-31.864,-30.287,6.371,18.118],.015,'cebda1')
  line('concrete',.544,.234,[-38.584,17.543],[-38.584,6.945],[-36.456,6.945])
  line('hedge',.73,.317,[-32.494,17.41],[-32.494,7.093],[-34.106,7.093])
  prop('laundry',-37.874,9.019,Math.PI*.5,.87,undefined,[.724,3.265])
  prop('tap',-33.533,10.761,Math.PI,.897,undefined,.497)
  prop('pot',-33.381,7.574,-.048,.897,undefined,.362)
  prop('bike',-29.836,10.04,1.57,.908,'62637e',[.677,1.706])
  prop('tree',-29.924,16.855,0,.73,undefined,.365)
  // Rear yard behind the private house by the corner mirror.
  pad('gravel',[-27.333,-21.526,-13.498,-6.283],.014,'c6b39a')
  wall('hedge',.67,.352,[-21.653,-13.526],[-21.653,-10.717])
  prop('laundry',-25.016,-12.62,0,.914,undefined,[3.409,.754])
  prop('hose',-26.775,-7.014,.188,.988,undefined,.528)
  prop('pot',-22.23,-11.595,.238,.967,undefined,.439)

  // The seedling frames belong to the glazed nursery. Keep both ends of
  // the strip open from the waterwheel road, including its narrow rear path.
  pad('garden',[6.602,11.738,6.806,17.729],.009,'8c9f65')
  pad('gravel',[8.09,9.881,6.93,17.934],.022,'cbb397')
  wall('brick',.409,.264,[6.844,6.701],[6.844,17.691])
  for(const [x,z] of [[7.556,10.14],[7.556,15.181],[10.714,8.145],[10.714,13.219]])
    prop('seedlings',x,z,Math.PI*.5,1,undefined,[.978,3.153])
  prop('hose',10.978,16.642,0,.937,undefined,.492)
  prop('bloom',-5.857,12.52,0,.987,undefined,[2.524,.619])
  prop('bloom',-5.857,14.21,0,.987,undefined,[2.524,.619])
  prop('pot',-7.674,17.04,0,1.123,undefined,.474)
  // Keep the cafe corner open from the coastal service road to the
  // waterwheel park. The rear houses have their own shared laundry yard.
  shop('row','N',1488,[17.251,23.633,-13.041,-8.207])
  pad('gravel',[16.648,24.157,-13.921,-6.839],.012,'baafa3')
  pad('garden',[25.99,28.641,-13.881,-2.227],.011,'8c9d63')
  pad('stone',[24.03,25.941,-13.944,-1.089],.023,'c9bba4')
  line('brick',.71,.214,[26.14,-13.764],[28.532,-13.764],[28.532,-9.366])
  wall('hedge',.643,.421,[28.419,-2.528],[28.419,-6.107])
  prop('laundry',27.246,-11.215,1.574,1,undefined,[.825,3.756])
  prop('bike',27.452,-5.349,1.498,1,'9f5c69',[.761,1.923])
  prop('bloom',27.218,-3.263,0,.897,undefined,[2.088,.733])
  prop('pot',24.181,-1.691,-.307,1.096,undefined,.447)
  prop('tree',16.724,-7.403,0,.748,undefined,.39)
  // Quayside boards lead from the slip to the working gate. No break
  // across the bridge threshold or the side street out of the park.
  for(const [n,s] of [[-14.039,-2.675],[6.836,17.766]]){
    pad('wood',[33.842,37.297,n,s],.014,'ba9174')
    prop('mooring',36.796,n+.774,Math.PI*.5,1,undefined,[.482,.682])
    prop('mooring',36.796,s-.748,Math.PI*.5,1,undefined,[.482,.682])
  }
  prop('crate',34.495,-11.431,-.086,1,undefined,[.746,.603])
  prop('crate',34.283,-12.105,.129,1,undefined,[.769,.614])
}
