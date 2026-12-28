// Small things that several pages share: a disc, solid letters, and the way back.
import {flat} from './icons'
import {brass, type Kit, type Tone} from './kit'
import {bake, chunk, measure, pal, type Pix} from './pix'

const discs = new Map<string, Pix>()
/** A disc, or a ring if it is given a width. */
export function disc(d: number, c: string, fat = 0): Pix {
  const id = d + c + fat
  let p = discs.get(id)
  if (!p) {
    const m = (d - 1) / 2, a = (d / 2) ** 2, b = (d / 2 - fat) ** 2
    discs.set(id, p = bake(d, d, (x, y) => { const r = (x - m) ** 2 + (y - m) ** 2; return r <= a && (!fat || r > b) ? c : 0 }))
  }
  return p
}

/** Solid letters, in two rows if one is too narrow for them. */
export function solid(text: string, size: number, room: number, c: Tone): Pix[] {
  let rows = [text]
  if (measure(text, {face: 'KuaiLe', size, gap: 1}) > room) {
    const per = Math.max(3, Math.floor(room / (size + 1))), n = Math.ceil(text.length / Math.ceil(text.length / per)), gap = text.indexOf(' '), at = gap > 0 && gap <= per ? gap + 1 : Math.min(per, n)
    rows = [text.slice(0, at).trim(), text.slice(at).trim()]
  }
  return rows.map(r => chunk(r, {face: 'KuaiLe', size, gap: 1, fill: pal.cream, side: c[1], deep: 2, fat: 1}))
}
/** The way back, in the same corner of every page. */
export function back(kit: Kit, label = '返回', cmd = 'esc') {
  const {S, hands} = kit
  if (S.tall) { kit.press('esc', S.w - 36, 12, {icon: flat('close', pal.ink), w: 23, h: 21, label, cmd, c: brass}); return }
  const p = kit.act('Esc', label, hands.down === 'esc'), over = hands.over === 'esc' ? 1 : 0
  S.put(p, S.w - 14 - p.width, S.h - 36 - over); hands.add('esc', S.w - 18 - p.width, S.h - 42, p.width + 18, 42, {label, cmd})
}
