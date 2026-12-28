// Lower left: whoever leads peeps out from behind a name plate. It is a button; the next one comes up in their place.
import {clamp, inked, type Kit} from './kit'
import {icon, pal, slab, type} from './pix'
import type {Box} from './marks'

const fingers = icon(['.KKKKK.', 'KsKsKsK', 'KsKsKsK', '.K.K.K.'], {K: pal.ink, s: pal.skin})
const WIDE = 74, DEEP = 30

export class Corner {
  private seen = -1
  /** How far they are up: 0 hidden behind the plate, 1 looking over it. */
  private up = 1
  private from = -9
  constructor(private kit: Kit) {}
  /** Its box on the stage. It never changes size, so a second quick click cannot miss. */
  draw(t: number, dt: number): Box {
    const {kit} = this, {S} = kit, x = 14, y = S.h - 36
    if (this.seen < 0) this.seen = kit.who
    if (this.seen !== kit.who) { this.up = Math.max(0, this.up - dt / .09); if (!this.up) { this.seen = kit.who; this.from = t } }
    else if (this.up < 1) { const k = clamp((t - this.from) / .2); this.up = k >= 1 ? 1 : Math.max(.01, 1 - (1 - k) ** 3 + Math.sin(k * Math.PI) * .1) }
    const who = this.seen, c = kit.tone(who), still = this.up === 1, hush = kit.hands.over === 'switch' && still ? 3 : 0
    const face = still && Math.floor(t * 2.4) % 9 === 8 ? 2 : Math.floor(t * 2) % 2, body = kit.sprite(kit.key(who), face, 8)
    // Only what is above the edge of the plate.
    const top = y + 3 - Math.round(DEEP * this.up) - hush, shown = Math.min(48, y + 4 - top)
    if (shown > 0) S.part(body, 0, 0, 48, shown, x + 13, top)
    S.put(slab(WIDE, 18, {fill: pal.cream, hi: '#ffffff', side: c[1], deep: 3, r: 3}), x, y + 2)
    S.mid(type(kit.names[who], inked), x + WIDE / 2, y + 4)
    if (this.up > .8) { S.put(fingers, x + 16, y); S.put(fingers, x + 51, y) }
    kit.hands.add('switch', 0, S.h - 70, x + WIDE + 6, 70, {label: '换人，现在是' + kit.names[kit.who], cmd: 'switch', still: true})
    return [0, y - 34, x + WIDE + 8, S.h]
  }
}
