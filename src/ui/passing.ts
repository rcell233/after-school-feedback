// The train on the other track. It goes by so close to the lens that it hides everything for a moment, and that is when the lines are changed.
import type {Kit} from './kit'
import {pal, pen, sheet, type Pix} from './pix'

/** One stretch of the side of a car: two windows and a door. */
const LONG = 300
const made = new Map<string, Pix>()
function side(kit: Kit, h: number, hex: string) {
  const id = [h, hex, kit.dark].join(); let p = made.get(id)
  if (p) return p
  if (made.size > 8) made.clear()
  made.set(id, p = sheet(LONG, h))
  const d = pen(p), c = kit.hue(hex), dark = kit.dark, box = (x: number, y: number, w: number, k: number, f: string) => { d.fillStyle = f; d.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(k)) }, at = (v: number) => Math.round(h * v)
  const [body, lit, low] = dark ? ['#8f93b8', '#b9bddb', '#6b7199'] : ['#d8d6f2', '#fffdf4', '#a195c7'], glass = dark ? ['#ffda69', '#fff5bc', '#e99e45'] : ['#256d9d', '#52d8ff', '#1c507d']
  box(0, 0, LONG, h, body); box(0, 0, LONG, at(.05), '#484a77'); box(0, at(.05), LONG, 3, pal.ink); box(0, at(.05) + 3, LONG, 3, lit)
  // The colour of the line, over and under the windows.
  box(0, at(.115), LONG, at(.03), c[1]); box(0, at(.145), LONG, 2, c[2]); box(0, at(.655), LONG, at(.075), c[1]); box(0, at(.655), LONG, 2, c[0]); box(0, at(.73), LONG, 3, c[2])
  const window = (x: number, w: number, y0: number, y1: number) => {
    box(x - 3, y0 - 3, w + 6, y1 - y0 + 6, pal.ink); box(x, y0, w, y1 - y0, glass[0])
    // A sky in slanting bands, or the lamps inside, and a row of straps.
    for (let y = y0; y < y1; y += 1) { const s = Math.round((y1 - y) * .5); box(Math.max(x, Math.min(x + w, x + s + 6)), y, Math.max(0, Math.min(16, x + w - (x + s + 6))), 1, glass[1]); box(Math.max(x, Math.min(x + w, x + s + 28)), y, Math.max(0, Math.min(5, x + w - (x + s + 28))), 1, glass[1]) }
    box(x, y1 - at(.07), w, at(.07), glass[2]); box(x, y0, w, 3, glass[2])
    for (let i = x + 10; i < x + w - 8; i += 17) { box(i, y0 + 3, 2, 9, pal.ink); box(i - 2, y0 + 12, 6, 6, pal.cream); box(i, y0 + 14, 2, 2, glass[0]) }
  }
  window(16, 78, at(.2), at(.58)); window(108, 78, at(.2), at(.58))
  // The door, its two leaves shut.
  box(206, at(.12), 84, at(.76), pal.ink); box(209, at(.12) + 3, 78, at(.76) - 3, low)
  for (const x of [211, 249]) { box(x, at(.12) + 5, 36, at(.76) - 7, body); box(x, at(.12) + 5, 36, 2, lit); box(x, at(.655), 36, at(.075), c[1]) }
  window(218, 22, at(.2), at(.56)); window(256, 22, at(.2), at(.56)); box(247, at(.12) + 3, 2, at(.76) - 3, pal.ink)
  for (const x of [0, 100, 196, 294]) box(x, at(.8), 1, at(.07), low)
  // Below the floor: boxes and pipes, going by too fast to see.
  box(0, at(.88), LONG, 3, pal.ink); box(0, at(.88) + 3, LONG, h, '#2d2543'); box(20, at(.91), 70, at(.05), '#484a77'); box(120, at(.9), 40, at(.07), '#3b3f63'); box(210, at(.92), 64, at(.04), '#484a77'); box(0, h - 3, LONG, 3, pal.ink)
  return p
}
/** `left` is where the car begins, in hundredths of the width of the picture. It is a little over two pictures long. */
export function passing(kit: Kit, left: number, hex: string) {
  const {S} = kit, p = side(kit, S.h, hex), x0 = Math.round(left / 100 * S.w), n = Math.ceil(2.2 * S.w / LONG), end = x0 + n * LONG
  if (x0 > S.w || end < 0) return
  for (let i = 0; i < n; i++) { const x = x0 + i * LONG; if (x < S.w && x > -LONG) S.put(p, x, 0) }
  for (const x of [x0 - 3, end]) S.rect(x, Math.round(S.h * .05), 3, Math.round(S.h * .87), pal.ink)
  // Streaks of light along the side: at this speed nothing has an edge.
  S.d.globalAlpha = .35
  for (let i = 0; i < 9; i++) { const y = Math.round(S.h * (.08 + i * .1)), k = (i * 137 + Math.round(x0 * 1.7)) % 420; S.rect(Math.max(x0, k - 60), y, Math.min(120, end - k), 1, pal.cream) }
  S.d.globalAlpha = 1
}
