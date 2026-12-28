// The interface: words that stand in the street, blocks that lie on the picture, and one coarse grid for all of it.
// The game asks for a page by name. Everything here is drawn, once a frame, onto a single stage; what can be pressed gets a real button on top.
import './style.css'
import type {V2} from '../engine/math'
import type {Ahead} from '../world/ahead'
import type {Game, Panel} from '../world/game'
import type {Place} from '../world/types'
import {AtlasPanel, layOut} from './atlasPanel'
import {art} from './icons'
import {ease, el, Kit, type P2, type Page} from './kit'
import {Loading} from './pages/loading'
import {Marks} from './marks'
import {passing} from './passing'
import {fine} from './paper'
import {Concert} from './pages/concert'
import {Deck} from './pages/deck'
import {Journal} from './pages/journal'
import {Photo} from './pages/photo'
import {Roam} from './pages/roam'
import {Score} from './pages/score'
import {Settings} from './pages/settings'
import {Talk} from './pages/talk'
import {Tickets} from './pages/tickets'
import {Title} from './pages/title'
import {HUD as ROWS} from './pix'
import {fetchTowns, region} from './region'
import {ClickMark} from './stand/clickMark'
import type {World} from '../world/world'
import {Names} from './stand/names'
import {Ground, Lean} from './stand/props'
import {Trip} from './stand/trip'
import {Veil} from './stand/veil'

/** Pages that fill the whole picture. They come up from below, and the game rests behind them. */
const whole = new Set<Panel>(['journal'])
/** Pages the mouse has all to itself. Elsewhere it reaches the street between the buttons. */
const taken = new Set<Panel>(['title', 'talk', 'pause', 'map', 'journal', 'settings', 'tickets', 'score', 'concert', 'arrival'])

export class HUD {
  readonly kit: Kit
  private readonly words: Ground
  private readonly names: Names
  private readonly veil: Veil
  private readonly trip: Trip
  private readonly lean: Lean
  private readonly marks: Marks
  private readonly roam: Roam
  private readonly loader: Loading
  private readonly dusk = el('<div id="dusk"></div>')
  private readonly catcher = el('<div id="catch"></div>')
  private readonly live = el('<p id="live" role="status" aria-live="polite"></p>')
  private readonly world: HTMLCanvasElement
  private shown: Panel = 'free'
  private page?: Page
  private came = -9
  /** A page on its way out. */
  private going?: {page: Page, at: number, rows?: number}
  private deck?: Deck
  private title?: Title
  private hidden = false
  /** To be done as soon as a picture has been drawn, while it can still be read. */
  private due?: () => void
  private settle = 0
  constructor(readonly g: Game, readonly root: HTMLElement) {
    this.world = g.screen.canvas
    const skin = el('<div id="skin"></div>'), hands = el('<div id="hands"></div>')
    root.replaceChildren(skin, this.live)
    const kit = this.kit = new Kit(g, skin, hands)
    this.veil = new Veil(skin)
    this.marks = new Marks(kit)
    skin.prepend(this.dusk); skin.append(this.catcher, hands)
    this.words = new Ground(); this.names = new Names(kit, this.words); this.trip = new Trip(kit, this.veil); this.lean = new Lean(kit, 38)
    this.roam = new Roam(kit, this.names, this.marks)
    this.loader = new Loading(root)
    root.addEventListener('pointerdown', () => g.sound.wake())
    root.addEventListener('click', e => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-cmd]')
      if (b) { b.blur(); g.command(b.dataset.cmd!) }
    })
    this.listen()
  }
  /** The mouse and fingers, handed to whatever page is up. */
  private listen() {
    const at = (e: MouseEvent): P2 => this.kit.S.at([e.clientX, e.clientY]), {catcher} = this
    catcher.addEventListener('contextmenu', e => e.preventDefault())
    catcher.addEventListener('pointerdown', e => { if (this.g.busy || !this.g.ready) return; if (this.page?.up) catcher.setPointerCapture(e.pointerId); this.page?.down?.(at(e), e) })
    catcher.addEventListener('pointermove', e => this.page?.move?.(at(e), e))
    for (const n of ['pointerup', 'pointercancel'] as const) catcher.addEventListener(n, e => this.page?.up?.(at(e), e))
    catcher.addEventListener('wheel', e => { e.preventDefault(); this.page?.wheel?.(at(e), e) }, {passive: false})
  }
  loading(n: number) { this.loader.set(n); if (!n) fetchTowns(...this.kit.S.size(fine()), this.kit.S.tall) }
  reveal() { this.loader.leave() }
  /** The first pictures are drawn behind the loading screen. */
  warm() {
    const {S} = this.kit, p = art('star2')
    this.veil.warm(this.world, this.kit.now)
    this.roam.map.fetch(this.g.w.id, this.kit.mode)
    S.d.globalAlpha = .5; S.put(p, 0, 0); S.d.globalAlpha = 1
    // The country is a large picture: it is drawn now, not when it is first looked at.
    region(...S.size(fine()), S.tall).drawn(this.kit.mode)
  }

  // ——— Places.
  /** Someone else leads, the weather has changed, or the walkers are somewhere new. */
  scene(crossing = false) {
    // The control cell changes at the sill. The name of a room only changes once the visitor has stayed on the other side for a moment.
    if (crossing && this.kit.here !== this.g.w.id) this.settle = this.kit.now + .387
    else this.place()
  }
  private place() {
    const {kit, names} = this
    this.settle = 0; kit.here = this.g.w.id
    const {title} = kit.atlas[kit.here]
    if (title === names.title) return
    if (this.shown === 'title') { names.title = title; return }
    names.announce(title, this.trip.on ? .6 : .3); this.live.textContent = title
  }
  /** The walk to another place begins. Returns the seconds until the old one is out of sight. */
  travel(id: Place, title?: string, next?: Ahead) {
    if (this.title) {
      this.kit.foley.play('go')
      this.title.leaving = true
    }
    this.names.away(); this.trip.go(id, title, next)
    this.roam.map.fetch(id, next?.mode ?? this.kit.mode)
    return this.trip.cover
  }
  /** Out of sight: the old place, and all that stood in it, makes way. To be called while the last picture can still be read. */
  swap(same = false) {
    this.names.forget(); this.words.clear(); this.deck?.drop(); this.deck = undefined
    if (this.title) { this.title.drop(); this.title = undefined; this.names.title = '' }
    if (this.trip.on) { this.veil.keep(this.world, this.trip.shore!.lane); if (same) this.veil.lift(this.kit.now) }
  }
  arrived() { this.trip.arrive(); this.place() }
  /** Everything of ours in a scene that is about to be thrown away. */
  strike() { this.clearPing(); this.names.forget(); this.words.clear(); this.deck?.drop(); this.deck = undefined; this.title?.drop(); this.title = undefined; this.trip.drop() }
  get walking() { return this.trip.on }

  // ——— Pages.
  panel() {
    const {g, kit} = this, p = g.panel, was = this.shown, {now} = kit
    if (p === was) { this.page?.again?.(); return }
    this.shown = p
    const old = this.page
    this.page = undefined
    old?.leave?.()
    if (old && whole.has(was)) this.going = whole.has(p) ? undefined : {page: old, at: now}
    if (p !== 'free') this.names.away()
    this.came = now
    switch (p) {
      case 'title': this.due = () => { this.veil.keep(this.world); this.veil.lift(kit.now); this.deck?.drop(); this.deck = undefined; this.lean.rest(); if (g.panel === 'title') this.page = this.title = new Title(kit, this.words) }; break
      case 'pause': this.deck?.drop(); this.page = this.deck = new Deck(kit, this.lean); break
      case 'talk': this.page = new Talk(kit); break
      case 'map': this.page = new AtlasPanel(kit); break
      case 'journal': this.page = new Journal(kit); break
      case 'settings': this.page = new Settings(kit); break
      case 'photo': this.page = new Photo(kit); break
      case 'tickets': this.page = new Tickets(kit); break
      case 'concert': this.page = new Concert(kit); break
      case 'score': this.page = new Score(kit); break
    }
    if (was !== 'title' && ['map', 'journal', 'settings', 'tickets'].includes(p)) kit.foley.play('open')
    this.catcher.style.pointerEvents = taken.has(p) ? 'auto' : 'none'
    this.dusk.classList.toggle('on', p === 'talk')
  }
  /** Pages hear the keys first. */
  key(e: KeyboardEvent) { return this.page?.key?.(e) ?? false }

  // ——— Once a frame.
  private owed = 0
  private pace = 1 / 60
  /** The next place is put together while they walk along the wall. What a slow frame costs is made up for over the ones that follow, so that nobody leaps ahead. */
  private even(dt: number) {
    this.pace += (Math.min(dt, this.pace * 2) - this.pace) * .08
    if (!this.trip.on) { this.owed = 0; return dt }
    this.owed += dt
    const step = Math.min(this.owed, this.pace * 1.35)
    this.owed -= step
    return step
  }
  /** Between the camera's step and the picture. */
  before(dt: number) {
    const {kit} = this
    dt = this.even(dt)
    kit.now += dt; kit.dt = dt
    if (this.deck?.turned) { this.deck.drop(); this.page = this.deck = new Deck(kit, this.lean) }
    if (this.deck) { this.deck.stand(kit.now, dt); if (this.deck.gone) this.deck = undefined } else this.lean.step(false, dt, kit.game.screen.distance * .5)
    this.page !== this.deck && this.page?.stand?.(kit.now, dt)
    this.click?.step(kit.now, this.visible)
    this.trip.stand()
    this.veil.step(kit.now)
  }
  /** After the picture. */
  frame(still = 0) {
    const {kit, g} = this, {S, hands} = kit
    if (still) { kit.now += still; kit.dt = still }
    const {now, dt} = kit, due = this.due
    if (due) { this.due = undefined; due() }
    if (this.settle && now >= this.settle) this.place()
    this.words.step(now); this.title?.live(); this.trip.step()
    this.names.step(g.panel === 'free')
    S.fit(this.page?.rows ?? ROWS); S.clear(); hands.begin()
    const cursor = this.page?.cursor ?? ''
    if (this.catcher.style.cursor !== cursor) this.catcher.style.cursor = cursor
    const free = g.panel === 'free' && !this.hidden && !this.trip.on
    if (free) { this.roam.draw(now, dt); this.think(now) } else this.roam.rest()
    if (this.page) {
      const k = whole.has(this.shown) ? 1 - ease((now - this.came) / .26) : 0
      if (k > 0) S.d.translate(0, Math.round(k * S.h * S.m) / S.m)
      this.page.draw(now, dt)
      S.d.setTransform(S.m, 0, 0, S.m, 0, 0)
    }
    const out = this.going
    if (out) {
      const k = (now - out.at) / .17
      if (k >= 1) this.going = undefined
      else { hands.still = true; S.d.translate(0, Math.round(k * k * S.h * S.m) / S.m); out.page.draw(now, dt); S.d.setTransform(S.m, 0, 0, S.m, 0, 0); hands.still = false }
    }
    // The train on the other track also passes when the interface is hidden: it covers the change of lines.
    const ride = g.traffic?.hint
    if (ride?.passing !== undefined) passing(kit, ride.passing, '#' + ride.color)
    if (!free && this.shown !== 'title') this.roam.over(now)
    hands.end()
  }

  private stood = {x: 0, z: 0, at: 0, id: ''}
  /** While they stand still there is time to lay out the map of this place. */
  private think(now: number) {
    const {x, z} = this.g.w.player, id = this.g.w.id + this.kit.mode, s = this.stood
    if (s.x !== x || s.z !== z) { s.x = x; s.z = z; s.at = now }
    if (s.id !== id && now - s.at > .9) { s.at = now; if (layOut(this.kit)) s.id = id }
  }

  // ——— What the game tells the pages.
  toast(label: string, icon = '') {
    // The portrait shows who has taken over, so that needs no notice.
    if (icon === 'swap') return
    this.roam.toast(label, ({star: art('star2'), cam: art('camera', '#ff98b9', '#d75c8e'), box: art('box'), heart: art('heart'), rail: art('rail', '#8db5ff', '#506bc8'), pin: art('pin', '#ff9b9b', '#f34c58')} as Record<string, ReturnType<typeof art>>)[icon])
    this.live.textContent = label
  }
  selectTicket(_index: number) { this.kit.foley.play('move') }
  private get map() { return this.page instanceof AtlasPanel ? this.page : undefined }
  mapShift(dx: number, dz: number) { this.map?.shift(dx, dz) }
  mapConfirm() { this.map?.confirm() }
  mapTravel() { this.map?.travel() }
  toggleMap() { this.roam.map.off = !this.roam.map.off }
  get touch() { return this.kit.touch }
  get visible() { return !this.hidden && this.g.panel === 'free' && !this.trip.on }
  finishText() { return this.page instanceof Talk && this.page.finish() }
  hideHud() { this.hidden = !this.hidden }
  restorePhotoControls() { if (this.page instanceof Photo) this.page.clean = false }
  /** The picture is on the canvas for the length of this call. */
  photographed() { if (this.page instanceof Photo) this.page.take(this.world) }
  cleanPhoto() { if (this.page instanceof Photo) this.page.clean = !this.page.clean }
  private click?: ClickMark
  ping(cell: World, x: number, z: number) { (this.click ??= new ClickMark(this.kit)).set(cell, x, z, this.kit.now) }
  clearPing() { this.click?.clear() }
  get pingTarget() { return this.click?.target(this.g.w) ?? null }
  joy(p?: V2, d?: V2) { this.roam.stick = p && d ? {at: p, to: d} : undefined }
}
