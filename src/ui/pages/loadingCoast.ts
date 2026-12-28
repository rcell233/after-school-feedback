// The loading screen uses the same pixel grid as the walking sprites. The
// skyline, water and coping are separate so they can move at different speeds.
import {rng} from '../../engine/math'
import {pen, sheet, type Pix} from '../pix'

type Ink = CanvasRenderingContext2D
type Point = [number, number]
const round = Math.round
function rect(d: Ink, c: string, x: number, y: number, w = 1, h = 1) {
  d.fillStyle = c
  d.fillRect(round(x), round(y), round(w), round(h))
}
/** Fill under a broken skyline, one column at a time. */
function ridge(d: Ink, ink: string, bottom: number, points: Point[]) {
  d.fillStyle = ink
  for (let i = 1; i < points.length; i++) {
    const [a, b] = points[i - 1], [x, y] = points[i]
    for (let u = round(a); u < round(x); u++) {
      const v = round(b + (y - b) * (u - a) / (x - a))
      d.fillRect(u, v, 1, bottom - v)
    }
  }
}

const cloud = ['#b4c9f4', '#d0e2fc', '#ecf5ff', '#fffdf3', '#fff4d6']
/** Cloud banks. Give each billow its own light and shadow but paint
 * neighbouring wisps together, so their edges merge in the sun. */
function bank(d: Ink, seed: number, x: number, y: number, scale: number, lobes: [number, number, number][]) {
  const rand = rng(seed)
  function patch(cx: number, cy: number, a: number, b: number, ink: string) {
    const u = x + cx * scale, v = y + cy * scale, rx = a * scale, ry = b * scale
    const bottom = Math.min(round(y), round(v + ry))
    for (let row = round(v - ry); row <= bottom; row++) {
      const z = (row - v) / ry, dx = rx * Math.sqrt(Math.max(0, 1 - z * z))
      rect(d, ink, u - dx, row, dx * 2)
    }
  }
  for (const [u, v, r] of lobes) {
    const shapes = [[u, v, r, .84]]
    for (let j = 0; j < 10; j++) {
      const a = (j + .55 * rand()) * Math.PI / 5, distance = r * (.68 + .17 * rand())
      const X = u + distance * Math.cos(a), Y = v + .76 * distance * Math.sin(a)
      const radius = r * (.26 + rand() * .22)
      shapes.push([X, Y, radius, .84 + rand() * .21])
      for (let n = 0; n < 3; n++) {
        const t = a + rand() * 2.8 - 1.4
        shapes.push([X + radius * Math.cos(t) * .91, Y + radius * Math.sin(t) * .85, radius * (.18 + .33 * rand()), .82])
      }
    }
    for (const [X,Y,R,A] of shapes) patch(X, Y, R, R * A, cloud[0])
    for (const [X,Y,R,A] of shapes) {
      const light = (v - Y) / r + (u - X) / r * .43
      if (light > -.53) patch(X - R * .11, Y - R * .22, R * .94, R * A * .8, cloud[1])
    }
    for (const [X,Y,R,A] of shapes) {
      const light = (v - Y) / r + (u - X) / r * .43
      if (light > -.14) patch(X - R * .17, Y - R * .34, R * .81, R * A * .65, cloud[2])
      if (light > .12) patch(X - R * .12, Y - R * .27, R * .92, R * A * .77, cloud[3])
      if (light > .49) patch(X - R * .34, Y - R * .56, R * .54, R * A * .36, cloud[4])
    }
  }
  for (let i = 0; i < lobes.length * 2; i++) {
    const [a, b, r] = lobes[Math.floor(rand() * lobes.length)]
    const v = y + (b + r * (.2 + rand() * .8)) * scale
    if (v < y) rect(d, cloud[i % 3], x + (a - rand() * r * 2) * scale, v, (4 + r * rand()) * scale)
  }
}

function summer(w: number, h: number) {
  const c = sheet(w, h), d = pen(c), rand = rng(307)
  const sky = d.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, '#3281e2'); sky.addColorStop(.41, '#4dbbf5')
  sky.addColorStop(.78, '#9ce9ff'); sky.addColorStop(1, '#fff3de')
  d.fillStyle = sky; d.fillRect(0, 0, w, h)
  const n = Math.min(h / 145, w / 365)
  const main = Math.min(h / 145, w / 220)
  const tall = h > w * .69
  // High cirrus on the wind.
  for (const [x, y, length] of [[.06,.17,67],[.23,.39,17],[.66,.22,29]]) {
    for (let j = 0; j < length; j++) {
      const a = (rand() - rand()) * length, b = (rand() - rand()) * 3 - a * .14
      rect(d, b + a * .14 < 0 ? '#e7f9ff' : '#bce6ff', x * w + a, y * h + b, 1 + rand() * 8)
    }
  }
  bank(d, 492, w * .84, h * .82, main, [
    [73,-47,28], [41,-61,25], [24,-81,29], [-1,-62,21], [46,-32,34],
    [11,-28,22], [-28,-39,25], [-48,-21,14], [-71,-12,11], [-85,-7,6],
    [-51,-5,13], [-13,-9,23], [19,-3,18], [59,-8,30]
  ])
  bank(d, 291, w * .045, h * .69, n, [
    [-45, -15, 21], [-19, -33, 21], [7, -28, 16], [19, -13, 15], [43, -6, 10],
    [64,-3,7], [6,-4,17], [-15,-7,19]
  ])
  if (tall) bank(d, 60, w * .05, h * .41, n * 1.67, [[-20,-39,36],[2,-24,27],[24,-9,15],[44,-6,8],[61,-3,4]])
  bank(d, 715, w * .48, h * .93, n * .69, [[-43,-9,10],[-28,-12,16],[-7,-19,21],[14,-13,13],[32,-7,11],[51,-5,6]])
  for (let i = 0; i < w / 7; i++) {
    const x = rand() * w, y = h * (.75 + rand() * .2), l = rand() * 19 + 5
    rect(d, rand() > .65 ? '#f3f8ff' : '#cde7fe', x, y, l)
    if (rand() > .42) rect(d, '#fffef2', x + 3, y - 1, l * .46)
  }
  return c
}

/** The outline of Fuji across the bay, in three planes of blue. */
function coast(w: number, h: number) {
  const c = sheet(w, h), d = pen(c), r = rng(402), k = Math.min(w / 410, h / 135, 1.55)
  const peak = round(.217 * w), snow = h - round(45 * k)
  const mountain = (color: string, points: Point[]) => ridge(d, color, h, points.map(([u,v]) => [peak + u * k, snow + v * k]))
  // The snowline follows the ridges, with a longer blue face on the right.
  mountain('#fffdf0', [[-103,40],[-60,28],[-34,18],[-18,10],[-6,0],[5,0],[16,9],[33,18],[58,28],[103,40]])
  mountain('#c1dffc', [[-4,13],[2,1],[6,1],[14,8],[10,6],[19,13],[16,12],[27,18],[32,23],[-1,26]])
  mountain('#92c3f5', [[-103,40],[-60,28],[-34,18],[-17,10],[-20,13],[-9,7],[-14,13],[-5,6],[-8,12],
    [-3,8],[-5,15],[1,6],[0,11],[7,17],[6,12],[12,14],[11,10],[23,17],[18,12],[33,18],[58,28],[103,40]])
  mountain('#79a7e7', [[-4,29],[1,11],[8,18],[5,9],[15,17],[13,12],[27,20],[25,15],[33,18],[58,28],[103,40]])
  mountain('#85b6ee', [[-98,39],[-33,21],[-19,17],[-32,24],[-8,13],[-15,21],[-2,13],[-4,22],[1,16],
    [13,25],[9,18],[30,29],[30,26],[51,31],[38,25],[72,34],[93,38]])
  for (const [x,y,l] of [[-70,22,33],[-48,23,7],[-23,18,15],[23,24,29],[42,23,15],[49,25,16]])
    rect(d, '#bfddfb', peak + x * k, snow + y * k, l * k)
  for (const [y, a, color] of [[14, 7, '#749cdc'], [8, 5, '#5888c5'], [3, 3, '#477aaf']] as const) {
    const points: Point[] = []
    for (let x = -8; x < w + 10; x += 5) {
      const z = x / k + y * 21
      points.push([x, h - k * (y + a * (.52 * Math.sin(z / 33) + .24 * Math.cos(z / 12) + .16 * Math.sin(z / 7) + r() * .29))])
    }
    ridge(d, color, h, points)
  }
  // Sea Candle, beyond the tree-covered island and the row of harbour roofs.
  const mid = round(w * .842), mast = mid + round(4 * k), top = h - round(23 * k)
  // Pale observation deck above the canopy.
  rect(d, '#5383a5', mast - 2, top - 18, 5, 23)
  rect(d, '#fffbdd', mast - 2, top - 18, 1, 22)
  for (let y = top - 14; y < top; y += 4) {
    rect(d, '#96cad4', mast - 1, y, 2, 3)
    rect(d, '#d9ece7', mast - 2, y + 1, 4)
  }
  rect(d, '#45749d', mast - 4, top - 19, 9, 5)
  rect(d, '#fff5d4', mast - 5, top - 20, 11, 2)
  rect(d, '#82cdee', mast - 3, top - 18, 3, 2)
  rect(d, '#d6eef0', mast - 4, top - 15, 8)
  rect(d, '#527ea0', mast, top - 26, 1, 6)
  rect(d, '#f67889', mast, top - 27, 1, 2)
  // The windward slope catches the sun in small clumps of leaves.
  const trees = (x: number, y: number, light: string, shade: string) => {
    for (let j = 0; j < 4; j++) {
      const u = x + round(5 * r()), v = y + round(3 * r()), size = 2 + round(4 * r())
      rect(d, shade, u, v, size, 3)
      rect(d, light, u, v, size - 1)
      if (j % 2) rect(d, light, u + 1, v - 1, 2)
    }
  }
  for (let x = -round(59 * k); x < 67 * k; x += 3) {
    const u = x / k, f = Math.max(0, 1 - ((u + 1) / 55) ** 2)
    const y = h - round(k * (2 + f ** 1.5 * (19 + 2 * Math.cos(u / 7) + Math.sin(u / 3))))
    rect(d, '#327c93', mid + x, y, 4, h - y)
    trees(mid + x - 3, y - 2, u < 9 ? '#77bea7' : '#53a5a8', '#3a9c99')
    if (y < h - 8) trees(mid + x - 4, y + 3 + r() * 4, '#47a29e', '#348b94')
    if (y < h - 14) trees(mid + x - 4, h - 10, '#3b969a', '#33788f')
  }
  for (let x = 0; x < w;) {
    const near = Math.abs(x - mid) < 48 * k || x < w * .13
    const width = 2 + Math.floor(r() * (near ? 6 : 3)), height = 1 + Math.floor(r() * (near ? 7 : 2))
    if (near || r() > .5) {
      rect(d, near ? '#e5e2cf' : '#a4ceee', x, h - height, width, height)
      rect(d, near ? '#688ba7' : '#77a1ce', x + width - 2, h - height, 2, height)
      if (height > 3) {
        rect(d, r() > .6 ? '#db7e75' : '#456689', x - 1, h - height, width + 1)
        rect(d, '#6b8cad', x + 1, h - height + 2, 1, 2)
      }
    }
    x += width + Math.floor(3 * r())
  }
  rect(d, '#4178ac', 0, h - 1, w)
  return c
}

/** Horizontal islands of light get longer towards the shore. */
function water(w: number, h: number) {
  const c = sheet(w,h), d = pen(c), rand = rng(63)
  const blue = ['#559bd2','#358ed0','#2493d7','#1da4e4','#1ab4e3','#1fc4e1','#35d1e2','#51d9dd','#6cdee5','#78e4e0']
  const colors = (n: number) => blue[Math.max(0, Math.min(blue.length - 1, n))]
  for (let y = 0; y < h; y++) {
    const v = y / h, k = Math.floor(v * (blue.length - .01))
    rect(d, blue[k], 0, y, w)
    for (let j = 0; j < w / (12 + 31 * v); j++) {
      const x = rand() * w, length = (2 + rand() * 8) * (.56 + 2.7 * v)
      const light = rand() < .45 ? -1 : 1
      rect(d, colors(k + light), x, y, length, 1 + Math.floor(v * rand() * 2))
      if (j % 3 === 0) rect(d, colors(k + light * 2), x + length - 2, y, length * .42)
    }
    if (v < .67) {
      const center = w * (.17 - v * .076)
      for (let j = 0; j < (1 - v) ** 2 * w / 96; j++)
        rect(d, rand() < .27 ? '#ddfdf3' : '#70c8e9', center + w * (rand() - rand()) * .22, y, 1 + rand() * (1 + v * 9))
    }
  }
  return c
}

/** A short run of wingbeats, then a glide. */
function gull(d: Ink, x: number, y: number, t: number, span: number) {
  const bend = t % 4 < 1.4 ? Math.sin(t % 4 * 9) * 2 : 0
  for (const side of [-1, 1]) {
    for (let i = 1; i <= span; i++) {
      const a = i / span, u = x + side * i, v = y - 2 * Math.sin(a * 2.5) + a * bend
      rect(d, '#fffdf4', u, v, 1, i < 3 ? 2 : 1)
    }
  }
  rect(d, '#cee7fe', x - 1, y + 1, 3)
  rect(d, '#fffdf4', x - 2, y, 4)
}

function sail(d: Ink, x: number, y: number) {
  d.save()
  d.translate(round(x), round(y))
  rect(d, '#99f7f6', -9, 1, 21)
  rect(d, '#427397', -7, -1, 15, 2)
  rect(d, '#fff9e9', -8, -2, 17)
  rect(d, '#5979aa', 0, -21, 1, 19)
  rect(d, '#ff7c89', -4, -21, 4)
  for (let j = 0; j < 15; j++) {
    const span = 1 + Math.floor(j * .445)
    rect(d, '#fffdf2', -span, -18 + j, span)
    if (j > 4) rect(d, '#d9edfa', 2, -18 + j, Math.floor((j - 3) * .54))
  }
  rect(d, '#58d7ed', -5, 4, 9)
  d.restore()
}

/** Weathered, warm capstones above the painted double stripe. */
function coping(h: number) {
  const c = sheet(288, h), d = pen(c), r = rng(158)
  rect(d, '#c1c6e0', 0, 0, c.width, h)
  for (let i = 0; i < 4; i++) {
    const x = i * 72
    rect(d, '#eef0ed', x, 0, 71, 8)
    rect(d, '#fffbea', x, 0, 71, 4)
    rect(d, '#fbfaff', x, 0, 72)
    rect(d, '#d5d9e2', x, 7, 72)
    rect(d, '#8088b0', x, 8, 72, 2)
    rect(d, '#a3aaca', x, 10, 72, 4)
    rect(d, i % 2 ? '#d6d7e6' : '#dcdce6', x, 14, 72, h - 14)
    rect(d, '#9ca0be', x + 36, 10, 1, h)
    rect(d, '#efedf1', x + 37, 14, 1, h)
    for (const dx of [21, 51]) {
      rect(d, '#f6f2e9', x + dx, h - 15, 3, 3)
      rect(d, '#9098b6', x + dx, h - 15, 3, 2)
      rect(d, '#747da1', x + dx + 1, h - 16)
    }
    for (let j = 0; j < 23; j++) {
      const px = x + 66 * r(), py = 15 + r() * (h - 15)
      rect(d, j % 2 ? '#c4c8db' : '#eeebef', px, py, 1 + r() * 3)
      if (j % 4 === 0) rect(d, '#cacedb', px + 4, py - 1, 2)
    }
    rect(d, '#e5dfd6', x + 41, 2, 5)
    rect(d, '#fffcef', x + 6, 5, 24)
  }
  return c
}

/** Sparse clusters along the foot of the wall, below the progress stripe. */
function verge() {
  const c = sheet(560, 17), d = pen(c), r = rng(517)
  for (const [center, width, high] of [[15,44,10],[68,22,6],[187,14,5],[374,39,8],[418,28,13],[485,17,6]]) {
    for (let i = 0; i < width * 2; i++) {
      const delta = (r() - r()) * width, base = center + delta, lean = r() * 1.4 - .54
      const h = (1 - Math.abs(delta) / width) * (3 + high * r())
      const color = i < width ? '#539488' : r() > .45 ? '#7abd84' : '#aed779'
      for (let j = 0; j < h; j++) rect(d, color, base + lean * j, 16 - j, j < h * .6 ? 3 : 1)
    }
    if (high >= 8) for (let j = 0; j < 4; j++) {
      const x = center + (r() - r()) * width * .55, y = 15 - high * (.47 + .5 * r())
      rect(d, '#689e80', x, y, 1, 16 - y)
      rect(d, '#fffcec', x - 1, y, 3, 2)
      rect(d, '#ffe981', x, y - 1)
      rect(d, '#fcad57', x, y)
    }
  }
  return c
}

export class Coast {
  readonly top: number
  private horizon: number
  private clouds: Pix
  private land: Pix
  private sea: Pix
  private wall = coping(49)
  private grass = verge()
  private lights: {x: number, y: number, phase: number, reach: number}[]
  constructor(private w: number, h: number, private near: number) {
    this.top = h - Math.floor(this.wall.height * near)
    const horizon = this.horizon = this.top - round(Math.min(h * .28, 100 * near))
    this.clouds = summer(w + 24, horizon)
    this.land = coast(w, horizon)
    this.sea = water(w, h - horizon)
    const rand = rng(56)
    this.lights = Array.from({length: Math.ceil(w / 4)}, () => ({
      x: rand() * w, y: horizon + rand() ** 1.7 * (this.top - horizon), phase: rand() * 6.28, reach: 1 + rand() * 4
    }))
  }
  sky(d: Ink, t: number) {
    const {w, horizon} = this
    d.drawImage(this.clouds, -round(12 + 12 * Math.sin(t * .08)), 0)
    const x = w * .477 - Math.sin(t * .16) * w * .19, y = horizon * .445 + Math.cos(t * 1.7) * 2
    gull(d, x, y, t, 7)
    gull(d, x + 22, y - 11 + Math.sin(t * 1.5) * 2, t + .86, 4)
    d.drawImage(this.land, 0, 0)
    d.drawImage(this.sea, 0, horizon)
    sail(d, .77 * w + Math.sin(t * .064) * 13, horizon + 31 + Math.sin(t * 2) * .7)
    for (const q of this.lights) {
      const a = Math.sin(q.phase + t * 3.4)
      if (a < .47) continue
      const x = q.x - Math.cos(t * 1.7 + q.phase) * 2
      rect(d, a > .76 ? '#fffde9' : '#b5faff', x, q.y, a * q.reach)
      if (a > .96 && q.reach > 4) rect(d, '#fffde9', x + 2, q.y - 2, 1, 5)
    }
  }
  walk(d: Ink, t: number, y: number, progress: number) {
    // Foreground and feet move on the same grid, even on a narrow screen.
    const {wall, grass, near} = this, w = Math.ceil(this.w / near), length = round(w * progress)
    const shift = Math.floor(t * 30.75)
    d.save()
    d.translate(0, y)
    d.scale(near, near)
    for (let x = -(shift % wall.width); x < w; x += wall.width) d.drawImage(wall, x, 0)
    rect(d, '#b8b9d3', 0, 18, w, 6)
    rect(d, '#b8b9d3', 0, 26, w, 2)
    rect(d, '#f78cab', 0, 18, length, 6)
    rect(d, '#ffb4c4', 0, 18, length)
    rect(d, '#d96993', 0, 23, length)
    rect(d, '#f78cab', 0, 26, length, 2)
    for (let x = -(shift % grass.width); x < w; x += grass.width)
      d.drawImage(grass, x, wall.height - grass.height)
    d.restore()
  }
}
