// After the last note: the result gets up from the road in one piece, and the band stands on it. What the hands did is written beside it.
import {atlas} from '../../world/stops'
import {clamp, spring, type Kit, type Page} from '../kit'
import {table} from '../mapInk'
import {bits, chunk, pal, topAt, type} from '../pix'
import {street} from '../road'
import {back, solid} from '../signs'
import {climb, Curtain} from '../stand/props'

const SIZE = 104
export class Score implements Page {
  private came: number
  private cast: Curtain
  constructor(private kit: Kit) { this.came = kit.now; this.cast = new Curtain(kit) }
  /** The four are on the letters, so they are not on the stage as well. */
  stand() { this.cast.show(); this.cast.hide() }
  leave() { this.cast.show() }
  key(e: KeyboardEvent) { if (e.code !== 'KeyR' || e.repeat) return false; this.repeat(); return true }
  private repeat() { this.kit.foley.play('go'); this.kit.game.command('again') }
  draw(t: number) {
    const {kit} = this, {S, hands} = kit, g = kit.game.gig
    if (!g) return
    const {tall} = S, bay = kit.w.id === 'bay', k = t - this.came, w = tall ? S.w : Math.min(212, Math.round(S.w * .36)), h = tall ? 236 : S.h, Y = tall ? S.h - h - 46 : S.h - 84, slide = Math.round(Math.pow(1 - clamp(k / .3), 3) * (tall ? h : w)), x = S.w - w + (tall ? 0 : slide), y = S.h - h + (tall ? slide : 0)
    street(kit, Y)
    // The number, letter after letter. Whoever stands on one goes up with it.
    const text = g.percent + '%', size = tall ? 78 : SIZE, face = {face: 'KuaiLe', size, trim: true}, c = kit.tone(), glyphs = [...text].map(ch => ({ch, b: bits(ch, face)})), gap = 4
    const wide = glyphs.reduce((s, q) => s + q.b.w + gap + 6, -gap), room = tall ? S.w : S.w - w, foot = Y + 34
    let u = Math.round((room - wide) / 2)
    const spots: [number, number][] = []
    glyphs.forEach((q, i) => {
      const e = climb(clamp((k - .1 - i * .09) / .46)), p = chunk(q.ch, {...face, fill: pal.cream, side: c[1], deep: 10, fat: 3}), up = Math.round(p.height * e)
      if (up > 0) S.part(p, 0, 0, p.width, up, u - 4, foot - up)
      const lift = foot - 10 - (p.height - up)
      for (const at of glyphs.length < 4 && i === glyphs.length - 1 ? [.2, .78] : [.5]) spots.push([u + q.b.w * at, up > 4 ? lift - topAt(q.b, q.b.w * at) - 3 : foot])
      u += q.b.w + gap + 6
    })
    // Two or three letters are not enough for four: the rest stand in front of them.
    const order = [1, 0, 3, 2], beat = t * kit.w.tempo / 60, happy = g.percent >= 60
    order.forEach((who, i) => {
      const s = spots[i] ?? [room / 2 + (i - 1.5) * 70, foot + 16], hop = happy ? Math.round(Math.max(0, Math.sin((beat + who * .5) * Math.PI)) * 3) : 0
      const f = Math.floor(t * 6 + who) % 4, pose = happy ? kit.sprite(kit.key(who), 12 + f, 0) : kit.idle(who, t)
      S.put(pose, s[0] - 24, s[1] - 45 - hop)
    })
    // One plain sheet, as in the settings.
    const ink = {...kit.ink, fat: 0}, soft = {...ink, fill: kit.soft}, lit = {...ink, fill: kit.lit}, edge = kit.dark ? '#4a5890' : '#ffffff', X = x + 18, W = w - 36
    S.rect(x, y, w + 2, h, table[kit.mode]); if (tall) S.rect(x, y - 2, w, 2, edge); else S.rect(x - 2, y, 2, h, edge)
    let v = y + (tall ? 14 : 20)
    for (const q of solid(g.song.title, tall ? 21 : 23, W, c)) { S.put(q, X - 1, v); v += q.height + 1 }
    S.put(type(atlas[kit.w.id].title + '　' + g.song.bpm + ' BPM', soft), X, v + 3); v += tall ? 28 : 34
    const miss = Math.max(0, g.notes.length - g.perfect - g.good), rows: [string, number][] = [['PERFECT', g.perfect], ['GOOD', g.good], ['MISS', miss], ['最大连击', g.best]]
    rows.forEach(([name, n], i) => {
      const half = tall ? Math.round(W / 2) - 8 : W, L = X + (tall ? i % 2 * (half + 16) : 0), V = v + (tall ? Math.floor(i / 2) : i) * 22, late = clamp((k - .5 - i * .1) / .3)
      const m = type(String(Math.round(n * late)), ink)
      S.put(type(name, soft), L, V); S.put(m, L + half - m.width, V - Math.round(Math.sin(spring(late) * Math.PI) * 2))
    })
    v += (tall ? 2 : 4) * 22 + 12
    const f = kit.fold(bay ? '观众慢慢围了过来。两个穿浴衣的女孩举起了手。' : g.percent >= 85 ? '虹夏举起了鼓棒。台下有人在喊「再来一首」！' : '最后一个音落下，大家都在笑。下次也一起弹吧。', W, 17)
    S.para(f, X, v, {fill: ink.fill}); v += f.height + 8
    const {best} = kit.game.profile, top = g.percent > 0 && g.percent >= best
    S.put(type(top ? '这是到现在最好的一次' : `最好的一次　${best} %`, top ? lit : soft), X, v)
    const p = kit.act('R', '再来一遍', hands.down === 'again'), over = hands.over === 'again' ? 1 : 0, px = tall ? X : S.w - 14 - p.width, py = S.h - (tall ? 36 : 66)
    S.put(p, px + (tall ? 0 : slide), py - over + (tall ? slide : 0)); hands.add('again', px - 4, py - 4, p.width + 18, 30, {label: '再来一遍', act: () => this.repeat()})
    back(kit, bay ? '回到海堤' : '回到舞台')
  }
}
