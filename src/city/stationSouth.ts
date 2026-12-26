import type {Builder} from './blueprint.ts'
import {footRoad} from './hakkeiRoads.ts'

/** Return to the back of the arcade along the outer edge of the bike park.
 * The racks and the tracks behind them remain fenced. This is a through lane,
 * not a second station entrance or a new destination. */
export function southLane({plan,line,wall,prop,pad,mask,shop}:Builder){
  line('brick',1.15,.22,[-93,3.342],[-93,-19.224])
  wall('fence',1.283,.143,[-100.24,3.342],[-93,3.342])
  wall('fence',1.427,.16,[-100.24,22.64],[-100.24,3.342])
  wall('stone',.763,.43,[-69.547,22.64],[-100.24,22.64])
  // The last two raised beds at the south end of cycleParking().
  for(const x of [-98.49,-94.624])mask('station planting',[x-1.144,x+1.144,3.566,5.022])
  const west=shop('house','N',1441,[-95.115,-86.245,10.968,16.971])
  west.singleStorey=true
  pad('garden',[-95.537,-85.793,7.86,17.41],.008,'889961')
  pad('stone',[-92.02,-90.083,7.728,11.19],.022,'d3c5ac')
  pad('gravel',[-89.792,-85.889,8.145,11.026],.017,'bcae96')
  line('brick',.629,.237,[-95.46,16.94],[-95.46,7.983],[-92.19,7.983])
  line('hedge',.721,.392,[-89.86,7.986],[-85.951,7.986],[-85.951,16.98])
  prop('bloom',-94.11,8.56,0,.946,undefined,[2.192,.473])
  prop('bike',-87.33,9.016,-.112,.976,'486770',[1.824,.779])
  prop('pot',-89.678,10.42,.12,1,undefined,.363)
  const east=shop('house','W',1454,[-79.108,-73.923,10.371,16.89])
  east.singleStorey=true
  pad('garden',[-80.987,-73.431,7.855,17.345],.011,'839864')
  pad('stone',[-81.424,-79.087,11.689,14.148],.029,'c8b6a5')
  line('stone',.457,.282,[-80.907,11.452],[-80.907,7.988],[-73.593,7.988],[-73.593,16.887])
  wall('hedge',.789,.453,[-80.86,16.998],[-80.86,14.361])
  prop('hose',-79.582,15.959,1.562,.873,undefined,.49)
  prop('bloom',-75.944,8.586,.069,1.11,undefined,[2.573,.636])
  prop('pot',-79.879,10.577,.33,1,undefined,.41)
  prop('lamp',-95.967,17.607,0,1,undefined,.181)
  prop('mirror',-85.884,17.277,2.263,1,undefined,.198)
  prop('lamp',-73.361,17.43,Math.PI,.967,undefined,.189)
  plan.nodes.push([-97.133,6.829],[-97.133,footRoad],[-83.412,footRoad],[-71.523,footRoad],[-56.86,footRoad],[30.19,-29.51])
}
