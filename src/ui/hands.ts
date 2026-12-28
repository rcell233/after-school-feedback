// What is drawn on the grid gets real buttons laid over it: for the mouse, for fingers, for the Tab key and for screen readers.
import type {Stage} from './pix'

export interface Grip {
  /** What a screen reader says. */
  label: string
  act?: () => void
  /** A command of the game, or of the map, instead of an action. */
  cmd?: string
  map?: string
  /** Someone has come over it. */
  enter?: () => void
  /** No sound when the mouse passes. */
  still?: boolean
  off?: boolean
  pressed?: boolean
  wheel?: (e: WheelEvent) => void
  /** Pulled along: steps in cells, from a press that has moved and is therefore not a click. */
  drag?: (dx: number, dy: number, at: [number, number]) => void
}
interface Held { el: HTMLButtonElement, seen: boolean, box: string, tag: string, grip: Grip }

export class Hands {
  /** The button under the mouse, and the one being pressed. */
  over = ''
  down = ''
  /** What is drawn now can no longer be pressed. */
  still = false
  private all = new Map<string, Held>()
  /** Where the mouse last moved to. What only appears beneath it has not been pointed at. */
  private mouse = [-1, -1]
  constructor(private root: HTMLElement, private S: Stage, private hum: () => void) {
    addEventListener('pointerup', () => { this.down = '' })
    addEventListener('blur', () => { this.down = '' })
    addEventListener('pointermove', e => { this.mouse = [e.clientX, e.clientY] }, true)
  }
  begin() { for (const h of this.all.values()) h.seen = false }
  /** A button over a box on the stage. The box is given in cells. */
  add(id: string, x: number, y: number, w: number, h: number, grip: Grip) {
    if (this.still) return
    let b = this.all.get(id)
    if (!b) {
      const el = document.createElement('button')
      el.type = 'button'; el.dataset.hand = id
      const own: Held = b = {el, seen: true, box: '', tag: '', grip}
      el.addEventListener('pointerenter', e => { if (e.pointerType === 'touch') return; this.over = id; if (e.clientX === this.mouse[0] && e.clientY === this.mouse[1]) return; if (!own.grip.still && !own.grip.off) this.hum(); own.grip.enter?.() })
      el.addEventListener('pointerleave', () => { if (this.over === id) this.over = '' })
      let from: [number, number] | undefined, pulled = false
      el.addEventListener('pointerdown', e => { if (own.grip.off) return; this.down = id; pulled = false; if (own.grip.drag) { from = [e.clientX, e.clientY]; el.setPointerCapture(e.pointerId) } })
      el.addEventListener('pointermove', e => {
        if (!from || !own.grip.drag) return
        const dx = e.clientX - from[0], dy = e.clientY - from[1]
        if (!pulled && Math.hypot(dx, dy) < 6) return
        pulled = true; from = [e.clientX, e.clientY]; this.down = ''
        own.grip.drag(dx / this.S.u, dy / this.S.u, this.S.at([e.clientX, e.clientY]))
      })
      for (const n of ['pointerup', 'pointercancel'] as const) el.addEventListener(n, () => { from = undefined })
      el.addEventListener('focus', () => { if (el.matches(':focus-visible')) own.grip.enter?.() })
      el.addEventListener('click', e => { if (pulled) { pulled = false; e.stopImmediatePropagation(); e.stopPropagation(); return } if (own.grip.off) return; own.grip.act?.(); if (!el.matches(':focus-visible')) el.blur() })
      el.addEventListener('wheel', e => { if (own.grip.wheel) { e.preventDefault(); e.stopPropagation(); own.grip.wheel(e) } }, {passive: false})
      this.root.append(el); this.all.set(id, b)
    }
    b.seen = true; b.grip = grip
    const {u} = this.S, box = [x * u, y * u, w * u, h * u].map(v => v.toFixed(1)).join()
    if (box !== b.box) { b.box = box; const [l, t, W, H] = box.split(','); b.el.style.cssText = `left:${l}px;top:${t}px;width:${W}px;height:${H}px` }
    const tag = [grip.label, grip.cmd, grip.map, grip.off, grip.pressed].join('\u0001')
    if (tag !== b.tag) {
      b.tag = tag
      b.el.setAttribute('aria-label', grip.label)
      b.el.disabled = !!grip.off
      if (grip.cmd) b.el.dataset.cmd = grip.cmd; else delete b.el.dataset.cmd
      if (grip.map) b.el.dataset.map = grip.map; else delete b.el.dataset.map
      if (grip.pressed === undefined) b.el.removeAttribute('aria-pressed'); else b.el.setAttribute('aria-pressed', String(grip.pressed))
    }
  }
  /** Whatever has not been drawn again is gone. */
  end() {
    for (const [id, h] of this.all) if (!h.seen) {
      h.el.remove(); this.all.delete(id)
      if (this.over === id) this.over = ''
      if (this.down === id) this.down = ''
    }
  }
  has(id: string) { return this.all.has(id) }
  /** Move the Tab key's place to a button. */
  focus(id: string) { this.all.get(id)?.el.focus({preventScroll: true}) }
}
