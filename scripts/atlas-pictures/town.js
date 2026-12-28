// Runs in the page of the game: builds a whole district and photographs it from above with the game's own materials and light.
// The ground keeps its true scale on both axes; what stands on it leans back, as on the maps of old role-playing games.
import * as T from 'three'
import {Batch} from '../../src/world/stream.ts'
import {streetJobs, tag, owner} from '../../src/city/pages.ts'
import {Kit} from '../../src/engine/geometry.ts'
import {tree} from '../../src/scenes/green.ts'
import {islandTown, seaY, blend} from '../../src/city/enoshimaSite.ts'
import {bounds} from '../../src/city/blueprint.ts'

export function town(g) {
  const r = g.screen.renderer, wait = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0) })
  g.panel = 'map'
  async function build(plan, jobs) {
    const own = []
    if (plan.name === 'enoshima') own.push(await island(jobs))
    if (plan.name === 'koenji') own.push(await bare(jobs))
    const job = new Batch(g, plan, jobs), t0 = performance.now()
    while (!job.complete && performance.now() - t0 < 50000) { job.tick(); await wait() }
    if (!job.complete) throw Error('not built: ' + job.next)
    return [...own, ...job.cells]
  }
  /** The far blocks round Koenji are stand-ins for the view down its streets. They have no place on a map. */
  async function bare(jobs) {
    const P = Kit.prototype, at = jobs.splice(jobs.findIndex(j => typeof j !== 'string'), 1)[0], was = P.at
    // Far blocks are set at x, z of the district, outside the streets.
    P.at = function (x, y, z, turn, draw, k) { if (draw.toString().includes('!band')) return; return was.call(this, x, y, z, turn, draw, k) }
    let w
    try { w = g.construct(owner(at), g.w.mode, undefined, tag(at)) } finally { P.at = was }
    await g.screen.link(w); const pass = g.screen.stage(w); while (!pass.next().done);
    return w
  }
  /** The woods on the island are crossed cards, made to be seen from the path. From above they are streaks, so the hill gets the round trees of the streets instead. */
  async function island(jobs) {
    const q = jobs.findIndex(j => typeof j !== 'string'), at = jobs.splice(q, 1)[0], P = Kit.prototype, was = {section: P.section, rooted: P.rooted}
    P.section = function (label, draw, o) { if (/grove|canopy/i.test(label)) draw = () => {}; return was.section.call(this, label, draw, o) }
    P.rooted = function (x, y, z, r, draw) { if (r > 0 && /foliage/.test(draw.toString()) && z < -120) return; return was.rooted.call(this, x, y, z, r, draw) }
    let w
    try { w = g.construct(owner(at), g.w.mode, undefined, tag(at)) } finally { Object.assign(P, was) }
    const strips = islandTown.paving.map(q => bounds(q.area)).filter(q => q[3] <= -106)
    const clearance = (x, z) => { let d = 100; for (const r of strips) { const u = Math.max(r[0] - x, 0, x - r[1]), v = Math.max(r[2] - z, 0, z - r[3]); d = Math.min(d, u * u + v * v) } return Math.sqrt(d) }
    const wave = (x, z) => .61 * Math.sin(x * .223 + z * .151) + .53 * Math.cos(x * .096 - z * .18) + .21 * Math.sin(x * .833 - z * .41)
    const crest = (x, z) => { const v = wave(x, z), m = Math.hypot((x + 29.78) / 69.6, (z + 193.327) / 64.906), outer = blend((1.076 - m + .029 * v) / .412), folds = wave(z * .56 - 11, x * .694), ridge = outer * (.967 + .093 * folds) * (.21 + .79 * blend((-z - 128) / 48.6)), natural = seaY - 3.156 + ridge * 25.704 + v * .731, gap = clearance(x, z)
      const limit = z > -138.22 ? .113 : z > -155.41 ? -.222 + 2.234 * blend((-z - 138) / 15.079) : z > -168.032 ? 1.994 : z > -187.726 ? 1.161 + 5.561 * blend((-z - 171.143) / 19.742) : z > -195.011 ? 8.165 : z > -205.7 ? 8.516 + 3.385 * blend((-z - 195.011) / 10.69) : x < -40.881 ? 13.471 : 17.411
      const back = .276 - .529 + 2.834 * blend((-z - 163.228) / 6.131) + 3.411 * blend((-z - 171.439) / 6.334) + 3.185 * blend((-z - 181.976) / 6.226), lowRoad = limit + Math.min(0, back - limit) * blend((-x - 52.608) / 1.984), cap = lowRoad + Math.max(0, gap - 1.896) * .822, anchorage = blend((-x - 83.841) / 2.418) * blend((z + 169.412) / 6.617)
      return Math.min(cap, natural, (1 - anchorage) * 25 - 2.293) }
    let s = 20261; const rnd = () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, s | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 }
    const spots = []
    for (let i = 0; i < 26000; i++) {
      const x = -104.4 + rnd() * 147.8, z = -126 - rnd() * 133.4, d = clearance(x, z), y = crest(x, z)
      if (y < -.2 || d < 2.2) continue
      const h = Math.min(9.4, 3.4 + d * .62) * (.8 + rnd() * .34), gap = h * .5
      if (spots.every(q => Math.hypot(q.x - x, q.z - z) > (gap + q.gap) * .5)) spots.push({x, y, z, h, gap})
    }
    for (let i = 0; i < spots.length; i += 60) w.moving(b => { for (const q of spots.slice(i, i + 60)) tree(b, q.x, q.y - .3, q.z, q.h, Math.round(q.x * 7 + q.z * 3), Math.abs(Math.round(q.x)) % 2, 1.04) })
    await g.screen.link(w); const pass = g.screen.stage(w); while (!pass.next().done);
    return w
  }
  const half = T.DataUtils.fromHalfFloat, H16 = new Float32Array(65536); for (let i = 0; i < 65536; i++) { const v = half(i); H16[i] = v > 0 ? Math.min(v, 400) : 0 }
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({uniforms: {d: {value: null}}, vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 q;uniform sampler2D d;void main(){gl_FragColor=vec4(texture2D(d,q).r,0.,0.,1.);}', depthTest: false, depthWrite: false}))
  const flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false
  const sm = 4096, shadow = new T.WebGLRenderTarget(sm, sm, {depthTexture: new T.DepthTexture(sm, sm, T.UnsignedIntType)})
  const FAR = 700, STAND = 350
  /** One picture: x0, z0 is its upper left corner in metres of the district. Colour (as displayed, 0–1), coverage, and height over the floor, at `ppm` cells per metre.
   * `cutout` is the outline of the piece of town that is wanted. What stands outside it is left out, also where it would lean into the picture. */
  function photo(cells, {x0, z0, mw, mh, ppm, pitch, SS = 4, tile = 26, cut, look, floor = 0, cutout, rooms, keep, front, lowest = -1e9, sun = cut === undefined}) {
    const W = Math.round(mw * ppm), H = Math.round(mh * ppm), rgb = new Float32Array(W * H * 3), a = new Float32Array(W * H), high = new Float32Array(W * H).fill(-99)
    const phi = pitch * Math.PI / 180, sin = Math.sin(phi), cos = Math.cos(phi), steep = pitch > 89, exposure = look.exposure, tint = new T.Color('#' + look.tint)
    const n = Math.max(1, Math.min(Math.floor(tile * ppm), Math.floor(4000 / SS))), south = front ?? (cutout ? Math.max(...cutout.map(p => p[1])) : z0 + mh + 400), deep = south - z0 + 90
    const within = rooms ? (x, z) => rooms.some(([l, h, n, s]) => x > l && x < h && z > n && z < s) : cutout && ((x, z) => { let c = false; for (let i = 0, j = cutout.length - 1; i < cutout.length; j = i++) { const [u, v] = cutout[i], [p, q] = cutout[j]; if (v > z !== q > z && x < (p - u) * (z - v) / (q - v) + u) c = !c } return c })
    for (const c of cells) {
      const u = c.light.common
      u.mist.value.set(1e5, 2e5); u.setAlpha.value = 1; u.surfacePass.value = 0; u.multisample.value = true; u.floorY.value = -1e3; u.sectionTop.value = cut === undefined ? 999 : cut - (c.frame.y - floor)
      for (const q of c.actors) q.root.visible = false
      c.scene.traverse(o => {
        if (o.isSprite || o.isPoints) o.visible = false
        const m = o.material
        if (m && m.blending === T.AdditiveBlending) o.visible = false
        if (keep && !keep(o, c)) o.visible = false
      })
    }
    const X = x0 + W / ppm / 2, Z = z0 + H / ppm / 2, HW = W / ppm / 2, HH = H / ppm / 2 * sin
    for (let ty = 0; ty < H; ty += n) for (let tx = 0; tx < W; tx += n) {
      const w = Math.min(n, W - tx), h = Math.min(n, H - ty), PW = w * SS, PH = h * SS, cx = x0 + (tx + w / 2) / ppm, cz = z0 + (ty + h / 2) / ppm
      if (within && !rooms) { let any = false; for (let y = 0; y <= 24 && !any; y++) for (let x = 0; x <= 8 && !any; x++) any = within(x0 + (tx + w * x / 8) / ppm, z0 + (ty + h * y / 8) / ppm); if (!any) continue }
      const rt = new T.WebGLRenderTarget(PW, PH, {type: T.HalfFloatType, samples: 4, depthTexture: new T.DepthTexture(PW, PH, T.UnsignedIntType)}), dt = new T.WebGLRenderTarget(PW, PH, {type: T.FloatType, minFilter: T.NearestFilter, magFilter: T.NearestFilter})
      // One light for all, as the game has it out of doors, with a wider frame.
      r.autoClear = true
      if (sun) for (const c of cells) {
        const rig = c.light, [mx, mz] = c.frame.local(cx, cz + 5), win = rig.window()
        for (const s of win.source) s.w = 0
        rig.span = Math.max(74, w / ppm * 1.7 + 30); rig.center.set(mx, 3 + floor - c.frame.y, mz); rig.cast(r, c.scene, shadow, {collect() {}, reset() {}})
        r.autoClear = false
      }
      const cam = c => {
        const f = c.frame, cam = new T.OrthographicCamera(-HW, HW, HH, -HH, 1, FAR), at = (X, Y, Z) => { const [p, q] = f.local(X, Z); return new T.Vector3(p, Y - f.y, q) }
        cam.position.copy(at(X, floor + sin * STAND, Z + cos * STAND)); if (steep) cam.up.copy(at(X, 0, Z - 1).sub(at(X, 0, Z))); cam.lookAt(at(X, floor, Z)); cam.setViewOffset(W, H, tx, ty, w, h); cam.updateMatrixWorld(); cam.updateProjectionMatrix()
        if (!steep) {
          // Depth runs north from the southern edge: whatever stands south of it is in front of the picture and gone.
          const m = cam.matrixWorld.elements, nx = -f.s, nz = f.c, k = i => nx * m[i] + nz * m[i + 2], b = f.z + nx * m[12] + nz * m[14], e = cam.projectionMatrix.elements
          e[2] = -2 * k(0) / deep; e[6] = -2 * k(4) / deep; e[10] = -2 * k(8) / deep; e[14] = 2 * (south - b) / deep - 1
          cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
        }
        return cam
      }
      r.setRenderTarget(rt); r.setClearColor(0, 0); r.clear(); r.autoClear = false
      const order = [...cells].sort((p, q) => Number(q.panel === 'land') - Number(p.panel === 'land'))
      for (const c of order) {
        if (!sun) {
          const [mx, mz] = c.frame.local(cx, cz), b = c.bounds, q = [Math.min(b[1], Math.max(b[0], mx)), Math.min(b[3], Math.max(b[2], mz))]
          c.light.select(q[0], 1.4, q[1]); c.light.span = Math.max(16, Math.min(44, Math.max(b[1] - b[0], b[3] - b[2]) + 8)); c.light.center.set((b[0] + b[1]) / 2, 1, (b[2] + b[3]) / 2)
          r.autoClear = true; c.light.cast(r, c.scene, shadow); r.autoClear = false; r.setRenderTarget(rt)
        }
        r.render(c.scene, cam(c))
      }
      quad.material.uniforms.d.value = rt.depthTexture; r.setRenderTarget(dt); r.render(quad, flat); r.autoClear = true
      const px = new Uint16Array(PW * PH * 4), dp = new Float32Array(PW * PH * 4)
      r.readRenderTargetPixels(rt, 0, 0, PW, PH, px); r.readRenderTargetPixels(dt, 0, 0, PW, PH, dp); r.setRenderTarget(null)
      const tone = v => { v = Math.max(0, v) * exposure; v = v * (2.51 * v + .03) / (v * (2.43 * v + .59) + .14); return Math.pow(Math.min(1, Math.max(0, v)), 1 / 2.2) }
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        let R = 0, G = 0, B = 0, A = 0, top = -99
        for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) {
          const k = ((PH - 1 - (y * SS + j)) * PW + x * SS + i) * 4, z = dp[k]
          if (z >= 1) continue
          const px0 = x0 + (tx + x + (i + .5) / SS) / ppm, zp = z0 + (ty + y + (j + .5) / SS) / ppm, zt = steep ? zp : south - z * deep, up = steep ? STAND - 1 - z * (FAR - 1) : (zt - zp) * sin / cos
          if (up < lowest || within && !within(px0, zt)) continue
          R += tone(H16[px[k]] * tint.r); G += tone(H16[px[k + 1]] * tint.g); B += tone(H16[px[k + 2]] * tint.b); A++; top = Math.max(top, up)
        }
        const o = (ty + y) * W + tx + x
        if (A > 0) { rgb[o * 3] = R / A; rgb[o * 3 + 1] = G / A; rgb[o * 3 + 2] = B / A }
        a[o] = A / SS / SS; high[o] = top
      }
      rt.depthTexture.dispose(); rt.dispose(); dt.dispose()
    }
    return {W, H, rgb, a, high}
  }
  /** Several pictures of the same stretch laid over each other: what stands further forward hides the rest. */
  function merge(list, pitch, ppm) {
    const cot = 1 / Math.tan(pitch * Math.PI / 180), {W, H} = list[0], out = {W, H, rgb: new Float32Array(W * H * 3), a: new Float32Array(W * H), high: new Float32Array(W * H).fill(-99)}
    for (let i = 0; i < W * H; i++) {
      let best = -1e9, from
      for (const p of list) if (p.a[i] > .4 && p.high[i] * cot > best) { best = p.high[i] * cot; from = p }
      if (!from) continue
      out.a[i] = from.a[i]; out.high[i] = from.high[i]; for (let k = 0; k < 3; k++) out.rgb[i * 3 + k] = from.rgb[i * 3 + k]
    }
    return out
  }
  // ——— From a photograph to a picture in cells: few colours, flat patches, and a dark contour round everything that stands up.
  const lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, gam = v => v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055
  const lab = (r, g, b) => { r = lin(r); g = lin(g); b = lin(b); const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b); return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s] }
  const rgbOf = (L, A, B) => { const l = (L + .3963377774 * A + .2158037573 * B) ** 3, m = (L - .1055613458 * A - .0638541728 * B) ** 3, s = (L - .0894841775 * A - 1.291485548 * B) ** 3; return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map(v => gam(Math.min(1, Math.max(0, v)))) }
  /** To Lab with a little more colour and contrast, then flattened inside its own edges. */
  function flatten({W, H, rgb, a}, {sat = 1.16, con = 1.08, rounds = 1} = {}) {
    let p = new Float32Array(W * H * 3)
    for (let i = 0; i < W * H; i++) { const [L, A, B] = lab(rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2]); p[i * 3] = Math.min(1, Math.max(0, .62 + (L - .62) * con)); p[i * 3 + 1] = A * sat; p[i * 3 + 2] = B * sat }
    for (let n = 0; n < rounds; n++) {
      const q = new Float32Array(p.length)
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        // Of the four little squares that share this cell, the calmest gives the colour.
        let best = 1e9, bl = 0, ba = 0, bb = 0
        for (let v = 0; v < 4; v++) {
          const sx = v & 1 ? 0 : -1, sy = v & 2 ? 0 : -1
          let l = 0, l2 = 0, A = 0, B = 0, k = 0
          for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const X = Math.min(W - 1, Math.max(0, x + sx + i)), Y = Math.min(H - 1, Math.max(0, y + sy + j)), o = (Y * W + X) * 3; l += p[o]; l2 += p[o] * p[o]; A += p[o + 1]; B += p[o + 2]; k++ }
          const d = l2 / k - (l / k) ** 2
          if (d < best) { best = d; bl = l / k; ba = A / k; bb = B / k }
        }
        const o = (y * W + x) * 3
        q[o] = p[o] * .45 + bl * .55; q[o + 1] = p[o + 1] * .3 + ba * .7; q[o + 2] = p[o + 2] * .3 + bb * .7
      }
      p = q
    }
    return p
  }
  /** Where the contour runs: beside anything that rises from what lies next to it. */
  function contour({W, H, high, a}, ppm, pitch) {
    const h = new Float32Array(high), step = Math.tan(pitch * Math.PI / 180) / ppm, r = 1
    const pass = (s, f) => { const o = new Float32Array(s.length); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = s[y * W + x]; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const X = x + i, Y = y + j; if (X >= 0 && Y >= 0 && X < W && Y < H) v = f(v, s[Y * W + X]) } o[y * W + x] = v } return o }
    const slim = pass(pass(h, Math.min), Math.max), c = pass(pass(slim, Math.max), Math.min), e = new Uint8Array(W * H)
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const o = y * W + x, v = c[o]
      if (a[o] < .3) continue
      const l = x ? c[o - 1] : v, q = x < W - 1 ? c[o + 1] : v, d = y < H - 1 ? c[o + W] : v, u = y ? c[o - W] : v
      const side = Math.max(l, q) - v, below = d - v
      if (side > 1.1 || below > step * 1.6 + .75) e[o] = 2
      else if (side > .45 || below > step * 1.4 + .3) e[o] = 1
    }
    return e
  }
  /** Colours by repeated averaging, with a say for the few strong ones. */
  function palette(list, n, seed = 7) {
    let s = seed; const rnd = () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0, (s >>> 0) / 4294967296)
    const pts = [], N = 26000, all = list.reduce((t, p) => t + p.length / 3, 0)
    for (const p of list) for (let i = 0, k = N * p.length / 3 / all; i < k; i++) { const o = Math.floor(rnd() * p.length / 3) * 3; pts.push([p[o], p[o + 1], p[o + 2], 1 + 9 * Math.hypot(p[o + 1], p[o + 2])]) }
    const dist = (p, c) => (p[0] - c[0]) ** 2 * 1.15 + ((p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2) * 3.2
    const cs = [pts[0].slice(0, 3)], near = new Float32Array(pts.length).fill(1e9)
    while (cs.length < n) { let sum = 0; pts.forEach((p, i) => { near[i] = Math.min(near[i], dist(p, cs[cs.length - 1])); sum += near[i] * p[3] }); let t = rnd() * sum, i = 0; while (i < pts.length - 1 && (t -= near[i] * pts[i][3]) > 0) i++; cs.push(pts[i].slice(0, 3)) }
    for (let it = 0; it < 14; it++) {
      const acc = cs.map(() => [0, 0, 0, 0])
      for (const p of pts) { let b = 0, d = 1e9; for (let j = 0; j < n; j++) { const v = dist(p, cs[j]); if (v < d) { d = v; b = j } } const q = acc[b]; q[0] += p[0] * p[3]; q[1] += p[1] * p[3]; q[2] += p[2] * p[3]; q[3] += p[3] }
      acc.forEach((q, j) => { if (q[3]) cs[j] = [q[0] / q[3], q[1] / q[3], q[2] / q[3]] })
    }
    return cs.sort((p, q) => p[0] - q[0])
  }
  function snap(p, W, H, cs, edge, ink = [.27, .035, -.055]) {
    const n = cs.length, idx = new Uint8Array(W * H), memo = new Map(), dist = (a, b, c, q) => (a - q[0]) ** 2 * 1.15 + ((b - q[1]) ** 2 + (c - q[2]) ** 2) * 3.2
    const pick = (a, b, c) => { const k = Math.round(a * 128) << 16 | Math.round((b + .4) * 160) << 8 | Math.round((c + .4) * 160); let v = memo.get(k); if (v === undefined) { let d = 1e9; for (let j = 0; j < n; j++) { const e = dist(a, b, c, cs[j]); if (e < d) { d = e; v = j } } memo.set(k, v) } return v }
    for (let i = 0; i < W * H; i++) { const e = edge ? edge[i] : 0, k = e === 2 ? .7 : e === 1 ? .34 : 0; idx[i] = pick(p[i * 3] * (1 - k) + ink[0] * k, p[i * 3 + 1] * (1 - k) + ink[1] * k, p[i * 3 + 2] * (1 - k) + ink[2] * k) }
    // A single cell that agrees with nobody takes the colour around it.
    for (let n = 0; n < 2; n++) { const was = idx.slice(); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const o = y * W + x, v = was[o]; if (edge && edge[o] === 2) continue; const l = was[o - 1], r = was[o + 1], u = was[o - W], d = was[o + W]; if (v !== l && v !== r && v !== u && v !== d) { if (l === r && (l === u || l === d)) idx[o] = l; else if (u === d && (u === l || u === r)) idx[o] = u } } }
    return idx
  }
  function draw({W, H, a}, idx, cs, clip = .5) { const c = document.createElement('canvas'), pal = cs.map(q => rgbOf(...q).map(v => Math.round(v * 255))); c.width = W; c.height = H; const d = c.getContext('2d'), im = d.createImageData(W, H); for (let i = 0; i < W * H; i++) { const q = pal[idx[i]]; im.data[i * 4] = q[0]; im.data[i * 4 + 1] = q[1]; im.data[i * 4 + 2] = q[2]; im.data[i * 4 + 3] = a[i] >= clip ? 255 : 0 } d.putImageData(im, 0, 0); return c }
  return {build, photo, merge, streetJobs, flatten, contour, palette, snap, draw, plan: g.area.plan}
}
