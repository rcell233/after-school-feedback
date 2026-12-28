// The colours of the maps. A map is drawn once, every cell of it as the number of a tone; what a tone looks like depends on the time of day.
import type {Mode} from '../world/types'

/** First number of each tone. Behind it follow: its shadow; for the trace of the city a house, its other side and a street, three times, paler and paler; for water the shore, a wave and its shadow; for trees and hedges light, body, shade and edge; for roofs light, body, shade and lip of four kinds, the last for houses one can go into. */
export const tones = {none: 0, land: 1, ghost: 3, road: 12, walk: 14, green: 16, water: 18, sand: 22, bed: 24, sleeper: 26, rail: 27, mark: 28, tree: 29, hedge: 33, line: 35, roof: 36, deck: 52} as const
const mix = (a: string, b: string, k: number) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')
interface Look { land: string, ghost: [string, string, string], road: string, walk: string, green: string, water: [string, string, string], sand: string, bed: string, sleeper: string, rail: string, mark: string, tree: string[], hedge: [string, string], line: string, roofs: string[][], deck: [string, string], shade: string, deep: number }
const row = (l: Look): string[] => {
  const dark = (c: string) => mix(c, l.shade, l.deep), two = (c: string) => [c, dark(c)]
  return [l.land, ...two(l.land), ...[0, .4, .7].flatMap(k => l.ghost.map(c => mix(c, l.land, k))), ...two(l.road), ...two(l.walk), ...two(l.green), ...l.water, dark(l.water[0]), ...two(l.sand), ...two(l.bed), l.sleeper, l.rail, l.mark, ...l.tree, ...l.hedge, l.line, ...l.roofs.flat(), ...l.deck]
}
const day: Look = {
  land: '#c9e8ae', ghost: ['#c1e2a6', '#badd9f', '#d3edbb'], road: '#fbf1da', walk: '#f3e4c3', green: '#a9d98d', water: ['#84d0ee', '#c6eefa', '#a9e1f5'], sand: '#f7e2a6', bed: '#ddd6e2', sleeper: '#bdb2cd', rail: '#81799d', mark: '#ffffff',
  tree: ['#93d779', '#76c870', '#5fb868', '#3f935d'], hedge: ['#86cf74', '#4fa562'], line: '#8b7a94', shade: '#5a5a9c', deep: .17, deck: ['#f6eff3', '#cfe3f3'],
  roofs: [['#fffcf4', '#fbf3e5', '#eadccb', '#e6d8c6'], ['#f6f4fb', '#e9e6f3', '#d5cfe4', '#d3cde2'], ['#fff6e8', '#fcecd6', '#eed8bd', '#eedbc2'], ['#ffbdd0', '#ff9dbb', '#e87ba0', '#ee86a9']],
}
/** What rooms lie on. */
export const table: Record<Mode, string> = {day: '#dcdff3', sunset: '#a99cbd', night: '#263163', rain: '#aebaca'}
const light = (c: string) => { const [r, g, b] = [1, 3, 5].map(i => { const v = parseInt(c.slice(i, i + 2), 16) / 255; return v <= .04 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }); return .2126 * r + .7152 * g + .0722 * b }
/** A colour moved along the way to others until it can be read on what lies below: `least` is the usual measure of contrast, 1 to 21. */
export function legible(way: readonly string[], below: string, least: number): string {
  const b = light(below) + .05
  for (let i = 1; i < way.length; i++) for (let k = 0; k < 1; k += .1) { const c = mix(way[i - 1], way[i], k), a = light(c) + .05; if (Math.max(a, b) / Math.min(a, b) >= least) return c }
  return way[way.length - 1]
}
export const looks: Record<Mode, string[]> = {
  day: row(day),
  sunset: row({...day, land: '#988cae', ghost: ['#9084a6', '#877b9e', '#a499b8'], road: '#ecc9bb', walk: '#dcb2ae', green: '#84968a', water: ['#797fbe', '#f3bcb4', '#9a9acd'], sand: '#e8c3a4', bed: '#b5a3bf', sleeper: '#9385a9', rail: '#65558a', mark: '#fff0e0', tree: ['#a9b183', '#84997a', '#668070', '#4a6062'], hedge: ['#8fa07c', '#5b7468'], line: '#5a4672', shade: '#43306e', deep: .2, deck: ['#ecd6da', '#c4b1cc'], roofs: [['#ffeed8', '#fbdcc4', '#dfb2a6', '#d8a9a1'], ['#eedae2', '#dfc8d6', '#bca3bf', '#b79ebb'], ['#ffdcb4', '#f8c89e', '#db9f86', '#d69982'], ['#ffa58c', '#fb877b', '#d3606d', '#db6670']]}),
  night: row({...day, land: '#263163', ghost: ['#222c5a', '#1e2751', '#2d396e'], road: '#5f70ae', walk: '#4e5e9a', green: '#28516a', water: ['#17508f', '#4f95cf', '#2769a9'], sand: '#75759c', bed: '#434e84', sleeper: '#6a76b0', rail: '#a3afe0', mark: '#b4c0ee', tree: ['#4f9688', '#3a7d79', '#2a6168', '#1b4356'], hedge: ['#3f857e', '#245562'], line: '#141a40', shade: '#0b1030', deep: .36, deck: ['#8390c8', '#5b6aa8'], roofs: [['#b0badf', '#9fa9d3', '#7680b2', '#737dae'], ['#9cabdf', '#8a99d0', '#6573ac', '#6370a8'], ['#bab0d4', '#a79cc5', '#8074a2', '#7d719f'], ['#ffe594', '#ffd06a', '#eea34c', '#f0ab50']]}),
  rain: row({...day, land: '#98b5ab', ghost: ['#90ada4', '#87a49b', '#a5c0b6'], road: '#ced7de', walk: '#bbc6d0', green: '#78a390', water: ['#5f98b8', '#a4cadb', '#80b2ca'], sand: '#c9c2a6', bed: '#b0b4c6', sleeper: '#9396af', rail: '#626482', mark: '#f0f6fa', tree: ['#7bb08a', '#5b987b', '#437e6c', '#2f605a'], hedge: ['#6ba380', '#3e756a'], line: '#575a7c', shade: '#34406e', deep: .2, deck: ['#d5dbe5', '#a9c0d0'], roofs: [['#e6eaee', '#d6dce2', '#b9c1cc', '#b7bfca'], ['#d3d8e7', '#c3c9db', '#a6adc6', '#a4abc4'], ['#e0d7ca', '#d1c6b7', '#b6aaa0', '#b6aaa0'], ['#f0958f', '#e07a7a', '#bd606c', '#c1656f']]}),
}
