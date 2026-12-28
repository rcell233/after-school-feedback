// Runs in the page of the game: photographs the memories of one place where they are found, and draws each in its own few colours.
import {mango} from '../../src/scenes/venueProps.ts'

/** Cells of a picture. */
export const W = 152, H = 100
const wait = ms => new Promise(r => setTimeout(r, ms))
const paper = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const d = c.getContext('2d', {willReadFrequently: true}); d.imageSmoothingEnabled = true; d.imageSmoothingQuality = 'high'; return d }

/** A little more colour and contrast, then a palette by median cut and the nearest of it for every cell. What lies in one of the `faces` (left, top, right, bottom) counts eight times. */
function reduce(im, n, faces) {
  const px = im.data, all = []
  for (let i = 0; i < px.length; i += 4) {
    const l = px[i] * .3 + px[i + 1] * .59 + px[i + 2] * .11
    for (let c = 0; c < 3; c++) px[i + c] = Math.max(0, Math.min(255, 128 + (l + (px[i + c] - l) * 1.16 - 128) * 1.1))
    const x = i / 4 % W, y = i / 4 / W | 0, c = [px[i], px[i + 1], px[i + 2]]
    for (let k = faces.some(f => x >= f[0] && x <= f[2] && y >= f[1] && y <= f[3]) ? 8 : 1; k--;) all.push(c)
  }
  const boxes = [all]
  while (boxes.length < n) {
    let best = -1, axis = 0, wide = 0
    boxes.forEach((b, i) => {
      for (let k = 0; k < 3; k++) {
        let lo = 255, hi = 0
        for (const c of b) { if (c[k] < lo) lo = c[k]; if (c[k] > hi) hi = c[k] }
        const r = (hi - lo) * (k === 1 ? 1.2 : 1) * Math.pow(b.length, .28)
        if (b.length > 1 && r > wide) { wide = r; best = i; axis = k }
      }
    })
    if (best < 0) break
    const b = boxes[best].sort((p, q) => p[axis] - q[axis]), m = b.length >> 1
    boxes.splice(best, 1, b.slice(0, m), b.slice(m))
  }
  const palette = boxes.map(b => [0, 1, 2].map(k => Math.round(b.reduce((s, c) => s + c[k], 0) / b.length)))
  for (let i = 0; i < px.length; i += 4) {
    let best = palette[0], q = 1e9
    for (const c of palette) { const e = (c[0] - px[i]) ** 2 * .9 + (c[1] - px[i + 1]) ** 2 * 1.4 + (c[2] - px[i + 2]) ** 2 * .7; if (e < q) { q = e; best = c } }
    for (let c = 0; c < 3; c++) px[i + c] = best[c]
    px[i + 3] = 255
  }
  return im
}

/** What goes on the round lid if there are people: whoever is nearest to the middle, with a neighbour if both fit. */
function portrait(faces) {
  const at = faces.map(f => [(f[0] + f[2]) / 2, (f[1] + f[3]) / 2 - 2]).filter(([x, y]) => x > 8 && x < W - 8 && y > 8 && y < H - 8).sort((a, b) => Math.hypot(a[0] - W / 2, a[1] - H / 2) - Math.hypot(b[0] - W / 2, b[1] - H / 2))
  if (!at.length) return
  const near = at.slice(1).find(b => Math.abs(b[0] - at[0][0]) < 27 && Math.abs(b[1] - at[0][1]) < 20) ?? at[0]
  return [Math.max(21, Math.min(W - 21, Math.round((at[0][0] + near[0]) / 2))), Math.max(21, Math.min(H - 21, Math.round((at[0][1] + near[1]) / 2)))]
}

/** For those the usual view shows too little of: `wide` metres of the place across, `tilt`ed down so far, `turn`ed to the side (radians), looked at from `step` metres in front, and what is in the middle is so many metres to the right (`side`), closer (`near`) and higher (`up`); taken only `after` so many seconds; with whoever looks gone `back` far enough for a house that opened for them to close again; and the middle of its `lid`, in cells. */
export const views = {
  演出预告: {step: 3, wide: 4.4, side: -.7}, 小剧场的传单: {turn: 1.4, step: 1.8, up: .5, side: .3, wide: 6}, 演出日程: {step: 3, near: .8, side: -.3, wide: 4.6},
  企鹅集章: {turn: .35, tilt: .3, up: 1.6, step: 2.4, wide: 5}, 末班车: {tilt: .18, step: 1.8, wide: 4.4}, 背着琴的人: {tilt: .45, wide: 4.6}, 冰柜上的留言: {turn: -1.4, up: .4, wide: 4.8},
  校门外的岔路: {side: 3.3, near: 3, wide: 5}, 一只纸袋: {turn: -1.4, step: 1.8, up: .3}, 第一次赴约: {turn: 1.4, step: 1.8, up: .5, side: .5, wide: 4.6},
  一年二班的菜单: {turn: -1.57, tilt: .2, step: 1.8, up: .6}, 校庆的早晨: {turn: .3, step: 1.8, up: .3}, 会飞的纸片: {turn: -1.2, step: 1.8, wide: 5.8}, 秀华祭第一天: {wide: 6},
  试吃员: {turn: -1.4, step: 1.8, up: .3}, 唱针落下: {turn: 1.57, tilt: .25, step: 1.8, up: .3, wide: 6}, 街口: {tilt: .05, step: 4, up: 2.5, side: 3.4, wide: 9}, 四格样片: {turn: 1.6, step: 4, up: .5, side: .5, wide: 6},
  一行人: {tilt: .1, step: 4, up: 4.2, side: 1.7, wide: 6}, 轮辐节拍: {step: 3, wide: 7}, 沿海的灯: {tilt: .1, step: 2, up: 2.6, wide: 6.6}, 弁财天的琵琶: {turn: .7, step: 1.8, wide: 4.8},
  御守的结: {turn: 1.57, step: 3, up: .2, side: -.2, wide: 4.4}, 琥珀糖: {turn: -1.6, step: 4, up: .2, side: 1.2, wide: 6}, 闸机旁的岔路: {turn: 1.5, step: 2}, 欢迎来到后藤家: {turn: .7},
  第一次挂上徽章: {wide: 4.8, side: .4}, 车站里的水族箱: {turn: 1.2, step: 1.8, wide: 4.8}, 东滨海之家: {turn: 3.14, tilt: .2, step: -3, up: .6, wide: 6.4, back: true},
  弹珠汽水: {turn: 3.14, tilt: .2, step: -3, up: .6, wide: 6.4, back: true}, 参道的铜绿: {tilt: .12, step: 3, up: 3, side: 2, wide: 11}, 坡上的三岔路: {turn: .35, step: 1.8, wide: 5},
  林间的慢拍: {turn: 1.2, tilt: .4, step: 1.8, wide: 4.4}, 海之烛的旅程: {turn: -1.5, step: 2, up: 1.2, wide: 6.4}, 铁桥上的四个音: {turn: -1.5, step: 2}, 隔街的二手琴: {turn: 3.14, step: 2}, 指尖和低音: {turn: .7},
  放学后的小展览: {turn: 1.5, step: 1.8, up: .3}, 蓝色的纸屑: {turn: .8, step: 1.8}, 心意的折痕: {turn: 1.5, step: 1.8}, 红色的月台: {tilt: .3, step: 2, wide: 8}, 列车时刻表: {turn: -1.5, step: 1.8},
  二楼的南窗: {turn: 1.5, step: 1.8}, 回家的时间: {tilt: .3, step: 2, up: 1, wide: 8}, 站在列车上方: {turn: -.8, step: 1.8}, 企鹅乘车券: {turn: 1.5, step: 1.8}, 一日乘车券: {turn: 1.5, step: 1.8},
  告示板上的招募: {turn: -1.5, step: 1.8}, 演出申请表: {turn: 1.5, step: 1.8}, 开店准备: {turn: .8, step: 1.8}, 龙宫车票: {turn: 1.5, step: 1.8, side: .4, wide: 4.8}, 第十三级台阶: {turn: 3.14, step: 1.8},
  倒过来的路: {tilt: .25, up: 1.2, wide: 4.4}, 最后一朵烟花: {turn: .12, tilt: -.12, up: 1.1, wide: 5.2, after: 5.7, lid: [72, 38]}, 两座弁天桥: {tilt: .2, up: 1, wide: 11}, 弁天桥的风: {tilt: .12, up: 1.2, wide: 9},
  最后一拍: {lid: [76, 52]}, 一张长桌: {lid: [38, 66]}, 两个人的咖啡账单: {lid: [92, 54]}, 借我躺五分钟: {lid: [76, 44]}, 液态吉他手: {lid: [78, 58]}, 夏天的最后一天: {lid: [115, 46]}, 一颗深焙豆: {lid: [57, 56]}
}

export function photographer(g) {
  const s = g.screen, small = paper(W, H), half = paper(W * 2, H * 2)
  g.profile.quality = 1; g.autoMode = true; g.paused = true; s.lens.effects = false
  const read = () => { half.drawImage(s.canvas, 0, 0, W * 2, H * 2); small.drawImage(half.canvas, 0, 0, W, H); return small.getImageData(0, 0, W, H) }
  return async (id, only) => {
    if (g.w?.id !== id) g.enter(id)
    const until = performance.now() + 30000
    while ((g.busy || !g.ready || g.stream.busy) && performance.now() < until) await wait(20)
    const w = g.w, out = []
    g.panel = 'map'
    /** The thing itself in the middle, `wide` metres of the place across, and nobody in front of it but who belongs there. */
    const shoot = (key, title, kind, x, z, h, wide, tilt, show = () => false, panic = 0) => {
      if (only && !only.includes(key)) return
      const a = w.player, posed = kind === 'snap' && !!w.endPhoto, v = views[key] ?? {}
      if (!posed) { a.place(x, z); a.ground = a.pos.y = w.height(x, z) }
      s.photo = posed; s.reset(); s.track(w, 0, g.t, true)
      w.update(.016, g.t += 1, 0, s.yaw, s.pitch, panic)
      for (let t = 0; t < (v.after ?? 0); t += .05) w.update(.05, g.t += .05, 0, s.yaw, s.pitch, panic)
      if (g.area) g.area.update(.016, g.t, 0, s, panic, false)
      s.track(w, .016, g.t)
      const {cam} = s, yaw = s.yaw + (v.turn ?? 0), pitch = v.tilt ?? tilt ?? Math.max(.2, Math.min(.6, s.pitch * .86)), old = {fov: cam.fov, zoom: cam.zoom, distance: s.distance, focus: s.focus}
      cam.fov = 24; cam.zoom = 1; cam.updateProjectionMatrix()
      const far = (v.wide ?? wide) / cam.aspect / 2 / Math.tan(12 * Math.PI / 180), {side = 0, near = 0, up = 0, step = .7} = v, sin = Math.sin(yaw), cos = Math.cos(yaw), aim = s.aim.clone().set(x + cos * side + sin * near, h + up, z - sin * side + cos * near), people = []
      const cells = g.area ? [...g.area.cells.values()].filter(c => c !== w) : []
      for (const q of [w, ...cells].flatMap(c => c.actors.map(a => [a, c]))) { people.push([q[0], q[0].root.scale.x]); q[0].root.scale.setScalar(q[1] === w && show(q[0]) ? 1 : 1e-4) }
      s.distance = s.focus = far
      cam.position.setFromSphericalCoords(far, Math.PI / 2 - pitch, yaw).add(aim); cam.lookAt(aim); cam.updateMatrixWorld(); s.aim.copy(aim)
      // Looked at from a step in front of it, as in the game: whatever is in the way makes room, and not the thing itself. After a whole second nothing is half gone any more.
      if (!show(a)) a.place(x + sin * step, z + cos * step)
      // Some houses open for whoever stands right at them. They close again when the lens has stepped back.
      if (v.back) for (let t = 0; t < 1.5; t += .1) w.update(.1, g.t += .1, 0, yaw, pitch, panic)
      g.t += 1
      s.draw(w, g.t, 0); s.draw(w, g.t, 0)
      const faces = people.filter(([q]) => q.root.scale.x === 1).map(([q]) => {
        const [a, b] = [-.55, .55].map(k => cam.position.clone().set(q.x + cos * k, q.pos.y + (k < 0 ? 1.5 : 0), q.z - sin * k).project(cam))
        return [(a.x + 1) / 2 * W, (1 - a.y) / 2 * H, (b.x + 1) / 2 * W, (1 - b.y) / 2 * H]
      })
      small.putImageData(reduce(read(), faces.length ? 60 : 40, faces), 0, 0)
      out.push({id, key, title, kind, lid: v.lid ?? portrait(faces), url: small.canvas.toDataURL('image/png')})
      for (const [q, k] of people) q.root.scale.setScalar(k)
      cam.fov = old.fov; cam.zoom = old.zoom; cam.updateProjectionMatrix(); s.distance = old.distance; s.focus = old.focus
    }
    for (const q of w.spots.filter(q => q.stamp)) {
      if (only && !only.includes(q.stamp)) continue
      // A photograph has in it who poses for it.
      if (q.kind === 'snap') {
        const {x: u, z: v} = w.player
        if (q.bandPhoto && g.area && q.effect) g.area.poseBand(q.effect, q.bandPhoto === 'pair'); else q.effect?.()
        // Some are of the place alone: then the lens of the photograph is where it says.
        if (w.endPhoto && w.view.target && w.player.x === u && w.player.z === v) {
          const {target: [x, y, z], width, pitch} = w.view
          shoot(q.stamp, q.title, q.kind, x, z, y, Math.min(12, width), pitch * Math.PI / 180)
          w.endPhoto()
          continue
        }
        const four = w.endPhoto ? w.actors.filter(a => a.who < 4 && a.root.visible) : [], mid = k => (Math.min(...four.map(a => a[k])) + Math.max(...four.map(a => a[k]))) / 2
        if (four.length) {
          const x = mid('x'), z = mid('z'), across = Math.max(...four.map(a => Math.hypot(a.x - x, a.z - z))) * 2
          shoot(q.stamp, q.title, q.kind, x, z, Math.min(...four.map(a => a.ground)) + .72, Math.max(5, across + 2.4), undefined, a => four.includes(a))
          w.endPhoto?.()
          continue
        }
        w.endPhoto?.()
      }
      const talk = q.kind === 'talk', low = talk || ['cat', 'box', 'rest'].includes(q.kind)
      shoot(q.stamp, q.title, q.kind, q.x, q.z, w.spotHeight(q) + (talk ? -.1 : low ? -.06 : .26), q.kind === 'snap' ? 6.6 : q.kind === 'ride' ? 6.4 : 5.4, undefined,
        talk ? a => Math.hypot(a.x - q.x, a.z - q.z) < .7 && a !== w.player : undefined)
    }
    // The three concerts, with the band on its marks.
    const last = {stage: '最后一拍', festival: '秀华祭安可', bay: '第一张票'}[id]
    if (last && w.groupSpots?.size) {
      const band = w.actors.filter(a => w.groupSpots.get(a.who)), n = band.length
      for (const a of band) { if (id !== 'bay') a.wear('show'); a.place(...w.groupSpots.get(a.who)); a.dir = 0; a.play = true; a.walk(0); a.lift = a.who === 1 ? .3 : 0 }
      const x = band.reduce((s, a) => s + w.groupSpots.get(a.who)[0], 0) / n, z = band.reduce((s, a) => s + w.groupSpots.get(a.who)[1], 0) / n, {place} = w.player
      w.player.place = () => {}; w.show = true
      shoot(last, '合奏', 'play', x, z, w.height(x, z) + 1, id === 'bay' ? 5.4 : 7.2, .2, a => band.includes(a))
      w.player.place = place; w.show = false
    }
    // The box somebody hides in, and the time it was all too much.
    if (id === 'room') {
      const {x, z} = w.entry, box = w.moving(b => mango(b, 0, 0, 0, .13, .9))
      box.position.set(x, w.height(x, z), z)
      shoot('纸箱吉他手', '一里的纸箱', 'box', x, z, w.height(x, z) + .42, 4.4, .4)
      box.visible = false
      shoot('液态吉他手', '社恐大爆发', 'panic', x, z, w.height(x, z) + .5, 4.4, .4, a => a === w.player, 1)
    }
    return out
  }
}

/** One sheet of a part of the town, `columns` pictures in a row, and for each the round part that goes on its lid. */
export async function sheet(list, columns) {
  const g = paper(W * columns, H * Math.ceil(list.length / columns)), lids = []
  for (const [i, q] of list.entries()) {
    const m = new Image(), X = i % columns * W, Y = Math.floor(i / columns) * H
    m.src = q.url; await m.decode(); g.drawImage(m, X, Y)
    if (q.lid) { lids.push(q.lid); continue }
    if (q.key === '纸箱吉他手' || q.kind === 'cat') { lids.push([W / 2, H / 2 + (q.kind === 'cat' ? 8 : 0)]); continue }
    // Where the most is going on, near the middle.
    const px = g.getImageData(X, Y, W, H).data, busy = new Float32Array(W * H), at = (x, y, k) => px[(y * W + x) * 4 + k]
    for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
      let s = 0
      for (let k = 0; k < 3; k++) s += Math.abs(at(x + 2, y, k) - at(x - 2, y, k)) + Math.abs(at(x, y + 2, k) - at(x, y - 2, k))
      const c = [0, 1, 2].map(k => at(x, y, k))
      busy[y * W + x] = Math.min(260, s) + (Math.max(...c) - Math.min(...c)) * .35
    }
    let best = [W / 2, H / 2], top = -1
    for (let cy = 22; cy <= H - 22; cy += 2) for (let cx = 30; cx <= W - 30; cx += 2) {
      let s = 0, n = 0
      for (let y = -18; y <= 18; y += 2) for (let x = -18; x <= 18; x += 2) { const r = x * x + y * y; if (r > 330) continue; const w = 1 - r / 520; s += busy[(cy + y) * W + cx + x] * w; n += w }
      const v = s / n * Math.exp(-(((cx - W / 2) / 40) ** 2 + ((cy - H / 2) / 34) ** 2) * .75)
      if (v > top) { top = v; best = [cx, cy] }
    }
    lids.push(best)
  }
  return {lids, url: g.canvas.toDataURL('image/webp', 1)}
}
