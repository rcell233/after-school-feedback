// The maps: towns and their rooms from straight above, drawn cell by cell from the real ones (scripts/atlas-pictures/maps.mjs) at several sizes, so that a cell of a map is always a cell of the stage.
import type {V2} from '../engine/math'
import type {District} from '../world/layout'
import type {Mode, Place} from '../world/types'
import {street, towerTop} from './cartography'
import {looks} from './mapInk'
import {edition, floorSheets, sheets} from './mapSheets'
import {sheet, type Pix} from './pix'

/** A map at one size: cells to a metre, its upper left corner in metres of the map, and how many cells it has. */
export interface Size { k: number, x: number, y: number, w: number, h: number }
/** What is on it reaches so far, in metres of the map: left, right, top, bottom. Long platforms are turned by a quarter. */
export interface Chart { name: string, town: boolean, box: readonly [number, number, number, number], sizes: readonly Size[], cs: number, sn: number }

const charts = new Map<string, Chart>()
function chart(name: string): Chart {
  let c = charts.get(name)
  if (!c) { const {side, box, at} = sheets[name]; charts.set(name, c = {name, town: !name.startsWith('in-'), box, sizes: at.map(([k, x, y, w, h]) => ({k, x, y, w, h})), cs: [1, 0, -1, 0][side], sn: [0, 1, 0, -1][side]}) }
  return c
}
export const chartOf = (d: District, layer: string) => { const id = floorSheets[layer]; return chart(layer === street || !id ? d.name : 'in-' + id) }
/** Metres of the town to metres of the map. */
export const onto = (c: Chart, X: number, Z: number): V2 => [X * c.cs - Z * c.sn, X * c.sn + Z * c.cs]
/** And back. */
export const from = (c: Chart, x: number, y: number): V2 => [x * c.cs + y * c.sn, y * c.cs - x * c.sn]
/** Which eighth of a turn someone shows on the map who looks along `a` in the town. */
export const facing = (c: Chart, a: number) => Math.round(Math.atan2(...onto(c, Math.sin(a), Math.cos(a))) * 4 / Math.PI) & 7

/** `missed`: when it could not be fetched. */
const held = new Map<string, {pix?: Pix, used: number, cells: number, missed?: number}>()
let clock = 0
const file = (c: Chart, s: Size) => `${import.meta.env.BASE_URL}maps/${c.name}-${s.k}.webp?${edition}`
/** Towns are stored as numbers of tones and coloured here for the time of day. Rooms have their own colours. */
function coloured(img: HTMLImageElement, s: Size, look?: readonly string[]) {
  const p = sheet(s.w, s.h), d = p.getContext('2d', {willReadFrequently: !!look})!
  d.drawImage(img, 0, 0)
  if (look) {
    const im = d.getImageData(0, 0, s.w, s.h), px = new Uint32Array(im.data.buffer), ink = Uint32Array.from({length: 64}, (_, i) => { const n = parseInt((look[i] ?? look[1]).slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0 })
    for (let i = 0; i < px.length; i++) px[i] = ink[(px[i] & 255) >> 2]
    d.putImageData(im, 0, 0)
  }
  return p
}
/** A map at one of its sizes, as soon as it is there. Without `fetch` only if it is there already. */
export function drawn(c: Chart, s: Size, mode: Mode, fetch = true): Pix | undefined {
  const id = c.name + '-' + s.k + (c.town ? mode : '')
  let f = held.get(id)
  // Asked for again after a while, not in every picture.
  if (f?.missed && performance.now() - f.missed > 4000) f = undefined
  if (!f) {
    if (!fetch) return
    held.set(id, f = {used: 0, cells: s.w * s.h})
    const own = f, img = new Image()
    img.src = file(c, s)
    img.decode().then(() => { own.pix = coloured(img, s, c.town ? looks[mode] : undefined) }, () => { own.missed = performance.now() })
    // What has not been looked at for longest goes.
    let sum = [...held.values()].reduce((n, q) => n + q.cells, 0)
    while (sum > 1.8e7) {
      const old = [...held].filter(q => q[1] !== own).sort((a, b) => a[1].used - b[1].used)[0]
      if (!old) break
      held.delete(old[0]); sum -= old[1].cells
    }
  }
  f.used = ++clock
  return f.pix
}
const asked = new Set<string>()
/** Fetch the sizes next to one that is being looked at, but do not unpack them yet. */
export function ahead(c: Chart, n: number) { for (const s of [c.sizes[n + 1], c.sizes[n - 1]]) if (s && !asked.has(file(c, s))) { asked.add(file(c, s)); new Image().src = file(c, s) } }

/** A house one can look into: what it is called, its floors from the top down, the place one means by it, and the one its name stands over if that is another. */
export interface House { name: string, town: string, floors: readonly string[], at: Place, word: readonly string[], door?: Place }
export const houses: readonly House[] = [
  {name: '后藤家', town: 'hakkei', floors: ['后藤家 · 2F', '后藤家 · 1F'], at: 'home', word: ['2F', '1F']},
  {name: '京急月台', town: 'hakkei', floors: ['京急月台'], at: 'kk50', word: ['']},
  {name: 'STARRY', town: 'shimokita', floors: ['STARRY · B1'], at: 'stage', word: [''], door: 'steps'},
  {name: '下北线街', town: 'shimokita', floors: ['下北线街 · 2F'], at: 'lachic', word: ['']},
  {name: '居酒屋', town: 'shimokita', floors: ['居酒屋 · 1F'], at: 'kaomise', word: ['']},
  {name: '下北泽站', town: 'shimokita', floors: ['京王 · 2F', '京王 · 1F', '西口地下道'], at: 'eastin', word: ['月台', '中央口', '西口']},
  {name: '秀华高校', town: 'koenji', floors: ['秀华 · 天台', '秀华 · 2F', '秀华 · 1F'], at: 'school', word: ['天台', '2F', '1F']},
  {name: '丸之内线', town: 'koenji', floors: ['丸之内线 · B1'], at: 'm03', word: ['']},
  {name: '乐器街', town: 'ochano', floors: ['乐器店 · 2F', '乐器街 · 1F'], at: 'guitars', word: ['2F', '1F']},
  {name: '御茶之水站', town: 'ochano', floors: ['JR 检票口', '中央线月台'], at: 'ochagate', word: ['检票口', '月台']},
  {name: '海之烛', town: 'enoshima', floors: [towerTop, '灯塔门厅'], at: 'candle', word: ['展望层', '门厅']},
  {name: '片濑江之岛站', town: 'enoshima', floors: ['车站月台'], at: 'oe16', word: ['']},
]
export const houseOf = (layer: string) => houses.find(h => h.floors.includes(layer))
