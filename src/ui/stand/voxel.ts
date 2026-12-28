// Letters as solid blocks, built with the town's own materials so they take its light and shadow.
import type {Kit as Build} from '../../engine/geometry'
import type {Paint} from '../../engine/art'
import {bits, grow, type Bits, type Face} from '../pix'

/** Join lit cells into as few boxes as possible: runs first, then equal runs below each other. */
export function boxes(b: Bits) {
  const out: [number, number, number, number][] = [], open = new Map<string, [number, number, number, number]>()
  for (let y = 0; y < b.h; y++) {
    const seen = new Set<string>()
    for (let x = 0; x < b.w; x++) if (b.on[y * b.w + x]) {
      const x0 = x
      while (x < b.w && b.on[y * b.w + x]) x++
      const k = x0 + ',' + x, r = open.get(k)
      seen.add(k)
      if (r) r[3]++
      else { const n: [number, number, number, number] = [x0, y, x - x0, 1]; open.set(k, n); out.push(n) }
    }
    for (const k of open.keys()) if (!seen.has(k)) open.delete(k)
  }
  return out
}
export interface Solid { px: number, depth: number, paint: Paint, side?: Paint, edge?: Paint, fat?: number }
/** One word, centred on x = 0 and standing on y = 0. Returns its width and height in metres. */
export function word(b: Build, text: string, face: Face, s: Solid) {
  const m = bits(text, {trim: true, ...face}), fat = s.edge ? s.fat ?? 1 : 0, W = m.w * s.px, H = (m.h + fat * 2) * s.px
  const put = (r: [number, number, number, number][], w: number, h: number, z: number, d: number, p: Paint, pad: number) => {
    for (const [x, y, rw, rh] of r) b.box((x + rw / 2 - w / 2) * s.px, (h - y - rh / 2 + pad) * s.px, z, rw * s.px, rh * s.px, d, p)
  }
  // A bright face on a deeper body, and a thin dark plate behind for the contour.
  put(boxes(m), m.w, m.h, s.depth / 2, s.px * .8, s.paint, fat)
  put(boxes(m), m.w, m.h, 0, s.depth, s.side ?? s.paint, fat)
  if (s.edge) { const g = grow(m, fat); put(boxes(g), g.w, g.h, -s.depth / 2 - s.px * .4, s.px * 1.2, s.edge, 0) }
  return {w: W + fat * 2 * s.px, h: H}
}
