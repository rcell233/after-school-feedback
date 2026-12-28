// A stretch of road along the foot of the picture, with its kerb. Notes run along it, and the result gets up from it.
import type {Kit} from './kit'
import {pal, pen, sheet, type Pix} from './pix'

export const KERB = 9
const made = new Map<string, Pix>()
/** Kerb stones, one after another. */
function kerb(dark: boolean) {
  const id = 'kerb' + dark
  let p = made.get(id)
  if (!p) {
    made.set(id, p = sheet(48, KERB)); const d = pen(p), [top, face, low] = dark ? ['#8f93b8', '#6b7199', '#484a77'] : [pal.cream, pal.mist, pal.lilac]
    d.fillStyle = pal.ink; d.fillRect(0, 0, 48, KERB)
    for (const x of [0, 24]) { d.fillStyle = top; d.fillRect(x, 1, 23, 3); d.fillStyle = face; d.fillRect(x, 4, 23, 3); d.fillStyle = low; d.fillRect(x, 7, 23, 1); d.fillStyle = low; d.fillRect(x + 23, 1, 1, 7) }
  }
  return p
}
/** Draws it from `y` down to the lower edge. The surface moves with `run`. */
export function street(kit: Kit, y: number, run = 0) {
  const {S} = kit, off = ((Math.round(run) % 48) + 48) % 48
  S.within(0, y + KERB, S.w, S.h - y - KERB, () => kit.asphalt(-Math.round(run), y))
  for (let x = -off; x < S.w; x += 48) S.put(kerb(kit.dark), x, y)
  S.rect(0, y + KERB, S.w, 2, kit.dark ? '#2f3354' : '#565b86')
}
