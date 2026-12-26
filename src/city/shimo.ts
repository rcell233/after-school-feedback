import {builder,type StreetPlan} from './blueprint.ts'
import {shimoSites} from './shimoSites.ts'
import {shimoY} from './shimoTerrain.ts'
import {frontage} from './shimoFronts.ts'
import {fittings} from './shimoFittings.ts'
import {shimoBlocks} from './shimoBlocks.ts'
export {shimoY} from './shimoTerrain.ts'
export {shimoFrames,shimoPorts} from './shimoPorts.ts'
export {shimoFabric} from './shimoFabric.ts'

const d=builder([-81,82,-54,62],shimoY)
shimoSites(d)
frontage(d)
shimoBlocks(d)
fittings(d)
export const shimoTown:StreetPlan=d.plan
