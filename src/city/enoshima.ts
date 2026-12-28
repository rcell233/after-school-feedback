import type {World} from '../world/world'
import {water} from '../engine/water'
import {seaY} from './enoshimaSite'
import {kataseGround} from './enoshimaGround'
import {mainland} from './enoshimaMainland'
import {bentenCrossing} from './enoshimaBridge'
import {forestHeadland} from './enoshimaSlope'
import {candleShell} from './enoshimaSpire'

export {islandTown,enoshimaY} from './enoshimaSite'

/** One continuous district. Water is below all three bridges. The road
 * tunnel has a waterproof liner below mean sea level. Its footprint is
 * excluded explicitly so that the water never crosses the stair treads. */
export function enoshimaFabric(w:World){
  kataseGround(w)
  mainland(w)
  bentenCrossing(w)
  forestHeadland(w)
  candleShell(w)
  const mat=water(w,seaY,52,'strait',[724,465]).material
  w.surf=mat.uniforms.festival.value
}
