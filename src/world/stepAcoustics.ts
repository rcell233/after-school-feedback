import type {Place} from './types'

export type StepSpace='cozy_indoor'|'hall_indoor'|'live_indoor'|'station_indoor'|'outdoor_open'|'outdoor_wet'
export type StepAcoustics={
  space:StepSpace
  cutoff:number
  warmth:number
  level:number
  spread:number
  wallGain:number
}

// The same enclosure determines the shoe, rain exposure and early reflections.
// A street named after a building (e.g. sento) is still open air.
const rooms:Partial<Record<Place,StepSpace>>={
  room:'cozy_indoor',closet:'cozy_indoor',living:'cozy_indoor',genkan:'cozy_indoor',
  upstairs:'cozy_indoor',upperhall:'cozy_indoor',clinic:'cozy_indoor',kaomise:'cozy_indoor',lachic:'cozy_indoor',
  school:'hall_indoor',hall:'hall_indoor',foyer:'hall_indoor',flight:'hall_indoor',
  gallery:'hall_indoor',guitars:'hall_indoor',guitars2:'hall_indoor',kurosawa:'hall_indoor',
  stage:'live_indoor',bar:'live_indoor',backstage:'live_indoor',studio:'live_indoor',festival:'live_indoor',
  train:'station_indoor',m03:'station_indoor',westmb:'station_indoor',eastin:'station_indoor',ochagate:'station_indoor'
}

const profiles:Record<StepSpace,StepAcoustics>={
  cozy_indoor:{space:'cozy_indoor',cutoff:1480,warmth:1.1,level:.82,spread:.048,wallGain:.036},
  hall_indoor:{space:'hall_indoor',cutoff:1720,warmth:.8,level:.86,spread:.056,wallGain:.087},
  live_indoor:{space:'live_indoor',cutoff:1620,warmth:.9,level:.84,spread:.057,wallGain:.055},
  station_indoor:{space:'station_indoor',cutoff:1820,warmth:.6,level:.80,spread:.061,wallGain:.095},
  outdoor_open:{space:'outdoor_open',cutoff:2020,warmth:0,level:.76,spread:.045,wallGain:0},
  outdoor_wet:{space:'outdoor_wet',cutoff:2150,warmth:0,level:.80,spread:.048,wallGain:0}
}

export function stepAcousticsFor(id:Place,wet:boolean):StepAcoustics{
  return profiles[rooms[id]??(wet?'outdoor_wet':'outdoor_open')]
}
