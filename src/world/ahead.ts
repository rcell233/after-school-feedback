// The next place is put together while the way there is on screen.
// The game builds it in one go, which holds the picture still for one to three seconds. Here the geometry comes from the game's own worker,
// programs are linked in the background, and what is left for this thread is done in small steps, a few milliseconds a frame.
import {needsExteriors} from '../city/altitude'
import {code, owner, streetJobs, tag, type Request} from '../city/pages'
import type {V2} from '../engine/math'
import {replay, type SceneData} from '../engine/packet'
import {scenes} from '../scenes'
import {Neighbourhood} from './district'
import type {Arrival, Game} from './game'
import {landingPoint} from './landingPoint'
import {districtFor} from './layout'
import {isPlatform} from './network'
import {houseRooms} from './sections'
import {atlas, route} from './stops'
import {nearby, streetOpenings} from './stream'
import type {Work} from './survey'
import {Traffic} from './traffic'
import type {Mode, Place} from './types'
import {enclosedRooms, World} from './world'

/** Milliseconds of work a frame may be given. One step can still take longer than that. */
const BUDGET = 4

export class Ahead {
  /** The place itself, as soon as it stands. It is not shown before `go`. */
  main?: World
  private made = new Map<string, World>()
  private asked = new Set<string>()
  private queue: Request[] = []
  private jobs: {q: Request, work: Work}[] = []
  private linking: World[] = []
  private linked: World[] = []
  private pass?: Generator<void, void, unknown>
  private next: (() => void)[] = []
  private rest = 0
  private listed = false
  private readonly from: Place
  readonly mode: Mode
  /** Lets the interface set up its own things in the new place, so that they are warmed up along with it. */
  onMain?: (w: World) => void
  /** `arrival` is a journey chosen on the map. A fresh walk comes from nowhere: nobody is waiting at a door. */
  constructor(private readonly game: Game, readonly id: Place, private readonly spawn?: V2, private readonly arrival?: Arrival, private readonly fresh = false) {
    const g = game as any, from = this.from = game.w.id
    const usual: Mode = id === 'train' && (from === 'katase' || from === 'island' || from === 'bay') ? 'sunset' : atlas[id].mode
    this.mode = arrival?.mode ?? (game.autoMode ? usual : g.startMode ?? game.profile.mode ?? usual)
    game.stream.reset()
    this.ask(id)
    // Doors that lead out of it are known before it stands.
    const plan = this.plan
    if (plan) { for (const q of nearby(plan, this.origin, 1)) if (scenes[q]) this.ask(q); if ((Object.keys(plan.frames) as Place[]).some(isPlatform)) this.ask('train') }
  }
  private get origin(): Place { return this.id === 'train' ? this.arrival?.station ?? 'kk50' : this.id }
  private get plan() { return this.game.params.has('solo') ? undefined : districtFor(this.origin) }
  private ask(q: Request) { const k = code(q); if (!this.asked.has(k)) { this.asked.add(k); this.queue.push(q) } }
  get ready() { return this.listed && !this.queue.length && !this.jobs.length && !this.linking.length && !this.linked.length && !this.pass && !this.next.length }

  tick() {
    const t = performance.now()
    while (this.queue.length && this.jobs.length < 3) {
      const q = this.queue.shift()!, g = this.game
      this.jobs.push({q, work: g.survey.request(owner(q), this.mode, g.quality, g.profile.who, tag(q))})
    }
    // A step that took its time is followed by an easy frame.
    if (this.rest) { this.rest--; return }
    while (performance.now() - t < BUDGET && this.step());
    if (performance.now() - t > 9) this.rest = 1
  }
  private step() {
    const s = this.game.screen, own = this.next.shift()
    if (own) { own(); return true }
    if (this.pass) { if (this.pass.next().done) this.pass = undefined; return true }
    const w = this.linked.shift()
    if (w) { this.pass = s.stage(w); return true }
    if (this.jobs[0]?.work.ready) { this.build(this.jobs.shift()!); return true }
    return false
  }
  private build({q, work}: {q: Request, work: Work}) {
    const g = this.game, first = !this.main, make = (data?: SceneData) => first ? data ? replay(data, () => this.raise()) : this.raise() : g.construct(owner(q), this.mode, data, tag(q))
    let w: World
    try { w = make(work.data) } catch (e) { if (!work.data) throw e; w = make() }
    this.made.set(code(q), w); this.linking.push(w)
    const link = () => void g.screen.link(w).catch(() => {}).then(() => { this.linking = this.linking.filter(o => o !== w); if (this.off) w.dispose(); else this.linked.push(w) })
    if (!first) return void this.next.push(link)
    this.main = w; this.list(w)
    this.next.push(() => this.onMain?.(w), link)
  }
  /** As the game does it on arrival. */
  private raise() {
    const g = this.game, {id, spawn, arrival} = this, from = this.fresh ? undefined : this.from, w = new World(g.assets, id, this.mode, g.quality)
    w.arrivalsFrom = from; w.pluck = g.w.pluck; w.playNote = g.w.playNote
    scenes[id]!(w); w.finish(g.profile.who, from, spawn)
    if (arrival && spawn) {
      // The floor of a tower has to be there before anyone is put on it. A seat may not override the pin.
      if (id === 'candle') w.onArrival?.(arrival.base ? 'summit' : undefined)
      const at = landingPoint(w, spawn)
      if (!at) { w.dispose(); throw Error('No clear landing near ' + id) }
      w.player.place(...at); w.player.pos.y = w.player.ground = w.terrain(...at)
    }
    if (!w.player.seated && !w.inside(w.player.x, w.player.z) && w.inside(w.entry.x, w.entry.z)) w.player.place(w.entry.x, w.entry.z)
    return w
  }
  /** Everything that can be seen from where the player will stand. */
  private list(w: World) {
    this.listed = true
    for (const q of this.around(w)) this.ask(q)
  }
  private around(w: World): Request[] {
    const {plan, origin, id} = this, out: Request[] = []
    if (!plan) return out
    for (const q of nearby(plan, origin, 1)) if (q !== id && scenes[q]) out.push(q)
    const house = houseRooms.has(origin)
    if (plan.town && (w.city || house || needsExteriors(origin) && !enclosedRooms.has(origin)) && !this.game.params.has('plain')) {
      const [x, z] = (id === 'train' ? plan.frames[origin]! : w.frame).global(w.player.x, w.player.z)
      if (w.city) for (const q of streetOpenings(plan, x, z, 22.27)) if (scenes[q]) out.push(q)
      for (const q of streetJobs(plan.town, x, z, house ? 13.85 : id === 'train' ? 31.12 : 22.271)) if (typeof q !== 'string' || scenes[q]) out.push(q)
    }
    return out
  }

  private off = false
  /** Not needed after all. A place whose programs are still being linked goes when they are done. */
  drop() {
    this.off = true
    for (const {work} of this.jobs) this.game.survey.cancel(work)
    for (const w of this.made.values()) if (!this.linking.includes(w)) w.dispose()
    this.made.clear()
  }

  /** The change itself: the second half of the game's `enter`. Returns what is left of the old place, to be cleared away later. */
  go(): World[] {
    const g = this.game as any, w = this.main!, {id, plan, origin, made, mode} = this
    const cell = (q: Request): World => made.get(code(q)) ?? g.construct(owner(q), mode, undefined, tag(q))
    g.path = []; g.requested = g.near = undefined; g.stepMeter = 0; g.gig = undefined; g.stress = 0; g.collapse = 0
    g.stream.reset(); g.traffic?.reset(); g.traffic = undefined
    // Whoever walked along in the same district is there as well.
    const mates = this.arrival && this.spawn && (g.area as Neighbourhood | undefined)?.plan.name === districtFor(id)?.name ? (g.area as Neighbourhood).bandmates?.team.map(m => m.role) : undefined
    const old = g.area as Neighbourhood | undefined, left: World[] = old ? [...old.panels.values(), ...old.cells.values()] : [g.w]
    if (old) { old.gates.length = 0; old.cells.clear(); old.panels.clear() }
    // The lead may have been handed over on the way.
    for (const c of made.values()) if (c.player.who !== g.profile.who) c.switchTo(g.profile.who, true)
    g.w = w; g.area = undefined; g.targetWorld = undefined
    if (plan) {
      const area: Neighbourhood = g.area = new Neighbourhood(plan, w, g.sound)
      area.onCross = (a, b, end) => g.seam(a, b, end)
      for (const q of this.around(w)) if (typeof q !== 'string' || !area.cells.has(q)) area.add(cell(q))
      const platform = (Object.keys(plan.frames) as Place[]).find(isPlatform)
      if (platform) {
        const car = area.cells.get('train') ?? cell('train')
        if (!area.cells.has('train')) area.add(car)
        const service: Traffic = g.traffic = new Traffic(g, car)
        if (id === 'train') {
          service.couple(isPlatform(origin) ? origin : platform, 1)
          const q = service.signal!
          q.phase = 'board'; q.doors = 1; q.showCar = true
          for (const p of service.doors) p.angle = p.target = 1
        } else if (isPlatform(id)) service.board(w)
      }
      area.prepare()
    }
    for (const [k, c] of made) if (c !== w && g.area?.cells.get(c.id) !== c && ![...g.area?.panels.values() ?? []].includes(c)) { c.dispose(); made.delete(k) }
    g.box = undefined; g.boxShown = false
    if (!g.profile.visited.includes(id)) { g.profile.visited.push(id); g.save() }
    g.selected = id; g.selectedGroup = route.findIndex(r => r.includes(id))
    g.sound.set(w)
    const s = g.screen
    s.recenter(); s.reset(); s.photo = false; s.arrival(w); s.track(w, 0, g.t, true)
    if (this.arrival && this.spawn) (g.area as Neighbourhood | undefined)?.bandmates?.arrive(s.yaw, mates)
    g.panel = 'free'; g.near = g.nearest(); g.ui.clearPing(); g.ui.scene(); g.ui.panel()
    g.frames = []; g.fadeAt = g.t
    return left
  }
}
