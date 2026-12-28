// A line to type in. What is typed is drawn on the stage like every other word; the real field lies over it, unseen, so that any keyboard works.
import type {Kit} from './kit'
import {measure, pal, type} from './pix'

export class Field {
  readonly input = document.createElement('input')
  constructor(private kit: Kit, label: string, private hint: string) {
    const i = this.input
    i.type = 'search'; i.autocomplete = 'off'; i.spellcheck = false; i.setAttribute('aria-label', label); i.enterKeyHint = 'search'
    kit.root.append(i)
  }
  get text() { return this.input.value }
  get active() { return document.activeElement === this.input }
  draw(x: number, y: number, w: number, t: number, c: {text: string, hint: string} = {text: pal.cream, hint: '#c3c7e0'}) {
    const {S} = this.kit, {input} = this, {value} = input, css = `left:${x * S.u}px;top:${(y - 4) * S.u}px;width:${w * S.u}px;height:${22 * S.u}px;z-index:4;font-size:16px;color:transparent;caret-color:transparent`
    if (input.dataset.at !== css) { input.dataset.at = css; input.style.cssText = css }
    if (!w) return
    if (!value && !this.active) { S.put(type(this.hint, {fill: c.hint}), x, y); return }
    const caret = value ? measure(value.slice(0, input.selectionEnd ?? value.length)) : 0, off = Math.max(0, caret - w + 3)
    S.within(x, y - 2, w, 18, () => {
      if (value) S.put(type(value, {fill: c.text}), x - off, y)
      if (this.active && Math.floor(t * 2) % 2 === 0) S.rect(x + caret - off, y, 1, 13, c.text)
    })
  }
  drop() { this.input.remove() }
}
