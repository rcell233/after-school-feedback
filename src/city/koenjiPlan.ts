import {builder,type StreetPlan} from './blueprint.ts'
import {fieldSurvey} from './koenjiSurvey.ts'
import {koenjiY} from './koenjiTerrain.ts'
import {sites} from './koenjiSites.ts'
import {blocks} from './koenjiBlocks.ts'
import {buffer,furniture} from './koenjiFittings.ts'

const d=builder([-133,67,-92,134],koenjiY)
fieldSurvey(d)
sites(d)
blocks(d)
buffer(d)
furniture(d)
export const koenjiTown:StreetPlan=d.plan
