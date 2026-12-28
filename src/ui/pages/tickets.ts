// Where to go by train: the whole line, the same as on the map. The way to the town that is meant runs along it, and the train leaves from here.
import {districtFor, type District} from '../../world/layout'
import {destinations, railNames, ride, type StopId} from '../../world/network'
import {Overview} from '../atlasOverview'
import {clamp, ease, type Kit, type Page} from '../kit'
import {looks, tones} from '../mapInk'
import {fine, Paper} from '../paper'
import {type} from '../pix'
import {back} from '../signs'

export class Tickets implements Page {
  private born: number
  private paper: Paper
  private over: Overview
  constructor(private kit: Kit) { this.born = kit.now; this.paper = new Paper(kit); this.over = new Overview(kit) }
  get rows() { return fine() }
  leave() { this.paper.drop() }
  private get trip() { return this.kit.game.traffic }
  /** The station a town is reached at, among those that the trains go to from here. */
  private to(d?: District) { return this.trip?.options.findIndex(id => districtFor(id) === d) ?? -1 }
  private choose(i: number) {
    const {trip} = this
    if (!trip || i < 0 || i === trip.cursor) return false
    trip.cursor = i; this.kit.foley.play('move')
    return true
  }
  /** The arrow keys go from town to town, the way they lie. Everything else the game knows by itself. */
  key(e: KeyboardEvent) {
    const {trip} = this, d = {ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1]}[e.code]
    if (d && trip) { this.choose(this.to(this.over.next(districtFor(trip.options[trip.cursor])!.name, d[0], d[1], d => this.to(d) >= 0))); return true }
    if (!e.repeat && ['Space', 'KeyE', 'Enter'].includes(e.code)) this.kit.foley.play('go')
    return false
  }
  draw(t: number, dt: number) {
    const {kit, trip, over, paper} = this, {S, hands} = kit
    if (!trip?.signal) return
    const from = trip.signal.at, to = trip.options[trip.cursor], goal = districtFor(to)!, rise = kit.calm ? 1 : ease((t - this.born) / .3)
    paper.begin(looks[kit.mode][tones.water]); over.lay(paper); paper.end(clamp(rise * 1.5))
    S.d.globalAlpha = clamp(rise * 1.6 - .6)
    S.put(kit.name('想去哪里？', kit.tone(), 27, 3), 16, 14)
    over.draw(t, dt, {
      goal: goal.name, legs: [{mode: 'rail', from, to}], only: d => this.to(d) >= 0, foot: d => trip.recommended && districtFor(trip.recommended) === d ? '导航' : '',
      // The mouse points one out; a click on it sends the train off. A finger points first.
      enter: d => { if (!kit.touch) this.choose(this.to(d)) }, pick: d => { if (!this.choose(this.to(d))) this.go(to) },
    })
    const act = kit.act('E', '出发', hands.down === 'go'), x = S.tall ? Math.round((S.w - act.width) / 2) : S.w - 14 - kit.act('Esc', '返回').width - 12 - act.width, y = S.h - 36
    // What is there, and where one changes, stands by the button, clear of the map.
    const {via} = ride(from, to)
    ;[destinations[to], via.length ? via.join('、') + '换乘' : '直达'].forEach((q, i) => { const p = type(q, kit.ink); S.put(p, S.tall ? Math.round((S.w - p.width) / 2) : S.w - 14 - p.width, y - 44 + i * 18) })
    S.put(act, x, y - (hands.over === 'go' ? 1 : 0))
    hands.add('go', x - 4, y - 6, act.width + 8, 42, {label: `出发去${railNames[to][1]}`, act: () => this.go(to)})
    back(kit)
    S.d.globalAlpha = 1
  }
  private go(to: StopId) { this.kit.foley.play('go'); this.trip?.depart(to) }
}
