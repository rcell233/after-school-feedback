// The whole line: the country from the hills to the sea with the five towns in it. The map ends here when one goes far enough up, and the trains leave from here.
import type {V2} from '../engine/math'
import {districtFor, districts, type District} from '../world/layout'
import {currentPart, isPlatform, nodes, ride, type NodeId, type Section, type Signal, type StopId} from '../world/network'
import type {AtlasLeg} from './atlasRoute'
import {districtNames, districtOf} from './cartography'
import {clamp, type Kit, type P2} from './kit'
import {looks, tones} from './mapInk'
import {march} from './minimap'
import type {Paper} from './paper'
import {type} from './pix'
import {fetchTowns, region} from './region'
import {disc} from './signs'

const junctions = ['shinjuku', 'shibuya', 'yokohama', 'fujisawa'] as const
/** A platform lies in a town, and any other stop stands for itself. */
const place = (n: NodeId): string => isPlatform(n) ? districtFor(n)!.name : n
export class Overview {
  private lift = new Map<string, number>()
  constructor(private kit: Kit) { const {S} = kit; fetchTowns(S.w, S.h, S.tall) }
  private get region() { const {S} = this.kit; return region(S.w, S.h, S.tall) }
  /** Where a town lies on the stage. */
  seat(d: District): P2 { return this.region.seat(d.name) }
  private get seats() { const {region} = this; return districts.filter(d => region.has(d.name)).map(d => ({d, at: this.seat(d), box: region.bounds(d.name), word: region.word(d.name)})) }
  hit([x, y]: P2) { return this.seats.find(({box: [l, r, t, b], word: [u, v]}) => x > l && x < r && y > t && y < b || Math.abs(x - u) < 46 && y > v - 4 && y < v + 24)?.d }
  near([x, y]: P2) { return this.seats.reduce((a, b) => Math.hypot(b.at[0] - x, b.at[1] - y) < Math.hypot(a.at[0] - x, a.at[1] - y) ? b : a).d }
  /** The next town in that direction. */
  next(from: string, dx: number, dy: number, only: (d: District) => boolean = () => true): District | undefined {
    const all = this.seats, cur = all.find(q => q.d.name === from)
    if (!cur) return all.find(q => only(q.d))?.d
    return all.filter(q => q !== cur && only(q.d)).map(q => { const x = q.at[0] - cur.at[0], y = q.at[1] - cur.at[1]; return {q, along: x * dx + y * dy, off: Math.abs(x * dy - y * dx)} }).filter(o => o.along > 8).sort((a, b) => a.along + a.off * 1.4 - b.along - b.off * 1.4)[0]?.q.d
  }
  /** The way of a ride over the stage. */
  private path(from: StopId, to: StopId): V2[] { return from === to ? [] : ride(from, to).sections.flatMap(s => this.along(s)) }
  private along(s: Section) { const all = s.route.stops as NodeId[], out: V2[] = []; for (let i = all.indexOf(s.from); all[i] !== s.to; i += s.direction) out.push(...this.region.way(place(all[i]), place(all[i + s.direction]))); return out }
  /** Where the train is on its way. */
  private train(s: Signal): V2 {
    const {part, progress} = currentPart(s.leg, s.progress), p = this.along(part), long = (i: number) => Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); let left = 0; for (let i = 1; i < p.length; i++) left += long(i)
    left *= s.phase === 'running' ? progress : s.arrival ? 1 : 0
    for (let i = 1; i < p.length; i++) { const l = long(i); if (left <= l) return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * left / (l || 1), p[i - 1][1] + (p[i][1] - p[i - 1][1]) * left / (l || 1)]; left -= l }
    return p[p.length - 1]
  }
  /** The country on the sheet, larger or smaller about a point of the stage. */
  lay(paper: Paper, at: P2 = [0, 0], k = 1, alpha = 1) { paper.put(this.region.drawn(this.kit.mode), [at[0] * (1 - k), at[1] * (1 - k)], k, alpha) }
  /** Names, the way that is meant, and whoever leads, in the town they are in. */
  draw(t: number, dt: number, o: {hover?: string, goal?: string, legs?: Pick<AtlasLeg, 'mode' | 'from' | 'to'>[], pick?: (d: District, i: number) => void, enter?: (d: District, i: number) => void, wheel?: (e: WheelEvent) => void, only?: (d: District) => boolean, foot?: (d: District) => string}) {
    const {kit} = this, {S, hands} = kit, g = kit.game, home = districtOf(g, g.w.id), signal = g.traffic?.signal
    for (const l of o.legs ?? []) if (l.mode === 'rail' && isPlatform(l.from) && isPlatform(l.to)) { const pts = this.path(l.from, l.to); if (pts.length) march(S.d, pts, t * 1.4, 3, undefined, kit) }
    // Where one changes stays to be seen on the way.
    if (o.legs?.length) for (const k of junctions) { const [x, y] = this.region.seat(k); S.put(disc(9, looks[kit.mode][tones.rail]), x - 4, y - 4); S.put(disc(5, looks[kit.mode][tones.mark]), x - 2, y - 2) }
    for (const [text, [x, y]] of this.region.seas) { const q = type(text, {fill: looks[kit.mode][tones.water + 1], gap: 6}); S.put(q, Math.max(10, x - q.width / 2), y) }
    for (const k of junctions) { const [x, y] = this.region.seat(k), p = type(nodes[k][1], kit.ink); const over = k === 'shinjuku' || k === 'fujisawa'; S.put(p, over ? Math.max(6, x - p.width / 2) : x + 8, over ? y - 21 : y - 8) }
    for (const {d, at: [x, y], box: [l, r, top, low], word: [u, v]} of this.seats) {
      const id = d.name, i = districts.indexOf(d), can = !o.only || o.only(d), on = can && (hands.over === 'city-' + i || o.hover === id || o.goal === id), was = this.lift.get(id) ?? 0, up = kit.calm ? +on : was + ((on ? 1 : 0) - was) * Math.min(1, dt * 14)
      this.lift.set(id, up)
      const p = on ? kit.name(districtNames[id], kit.tone(), 19, 2) : type(districtNames[id], {...kit.ink, face: 'KuaiLe', size: 19, gap: 1, trim: true}), foot = Math.round(v), X = Math.round(u - p.width / 2), more = o.foot?.(d)
      S.put(p, X, foot + (on ? -1 : 0) - Math.round(up * 2))
      if (more) {
        // Under the name, or beside it where the stage ends.
        const rows = more.split('\n').map(line => type(line, kit.ink)), beside = foot + 24 + rows.length * 16 > S.h
        rows.forEach((s, n) => S.put(s, beside ? X + p.width + 9 : clamp(u - s.width / 2, 6, S.w - 6 - s.width), beside ? foot - 6 + n * 16 : foot + 22 + n * 16))
      }
      if (id === home.name && g.w.id !== 'train') kit.figure(x, y + 3, t)
      if (can && o.pick) hands.add('city-' + i, Math.min(l, X), top, Math.max(r, X + p.width) - Math.min(l, X), Math.max(low, foot + 22) - top, {label: districtNames[id] + (more ? '，' + more.replace('\n', '，') : ''), map: 'city-' + i, act: () => o.pick!(d, i), enter: () => o.enter?.(d, i), wheel: o.wheel})
    }
    if (g.w.id === 'train' && signal) { const [x, y] = signal.leg ? this.train(signal) : this.seat(districtFor(signal.at)!); kit.figure(x, y + 3, t) }
  }
}
