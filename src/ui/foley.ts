// Sounds of the interface: whatever is seen moving, heard close and dry.
// Nothing here has a pitch. Passing over a choice is one low, soft stroke of a few hundredths of a second, the same everywhere.
import type {Game} from '../world/game'

type Kind = 'move' | 'go' | 'open' | 'trip'
/** How loud each kind may get before the mix, as the loudest hundredth of a second: the whole sound, and what lies above the music. */
const aim: Record<Kind, [number, number]> = {move: [-15.5, -25], go: [-13.5, -22], open: [-14, -21], trip: [-14, -21]}
const files = import.meta.glob<string>('./audio/*.{mp3,wav}', {query: '?url', import: 'default', eager: true})

export class Foley {
  private bank = new Map<string, {data: AudioBuffer, gain: number}>()
  private last = new Map<string, number>()
  constructor(private game: Game) { void this.warm() }
  /** Decode ahead: the browser only lets sound start with the first key press. */
  private async warm() {
    if (typeof OfflineAudioContext === 'undefined') return
    const c = new OfflineAudioContext(1, 1, 48000)
    await Promise.all(Object.entries(files).map(async ([path, url]) => {
      const id = path.slice(path.lastIndexOf('/') + 1, -4)
      try {
        const data = await c.decodeAudioData(await (await fetch(url)).arrayBuffer())
        this.bank.set(id, {data, gain: this.weigh(data, id as Kind)})
      } catch { /* silence is fine */ }
    }))
  }
  /** Recordings come at all levels. This brings each to the one its kind should have, short of clipping. */
  private weigh(b: AudioBuffer, kind: Kind) {
    const x = b.getChannelData(0), w = Math.round(b.sampleRate * .012), k = Math.exp(-2 * Math.PI * 1500 / b.sampleRate)
    let all = 0, high = 0, top = 0, a = 0, h = 0, l1 = 0, l2 = 0
    const hs = new Float32Array(x.length)
    for (let i = 0; i < x.length; i++) {
      l1 += (x[i] - l1) * (1 - k); const u = x[i] - l1; l2 += (u - l2) * (1 - k); hs[i] = u - l2
      a += x[i] * x[i] - (i >= w ? x[i - w] ** 2 : 0); h += hs[i] ** 2 - (i >= w ? hs[i - w] ** 2 : 0)
      all = Math.max(all, a); high = Math.max(high, h); top = Math.max(top, Math.abs(x[i]))
    }
    const db = (v: number) => 10 * Math.log10(v / w + 1e-9), [wide, over] = aim[kind] ?? aim.go
    return Math.min(10 ** (Math.min(wide - db(all), over - db(high)) / 20), 1.2 / top)
  }
  play(name: Kind, gain = 1) {
    const s = this.game.sound as unknown as {ctx?: AudioContext, muted: boolean, sfxBus?: AudioNode, master: AudioNode}, c = s.ctx, b = this.bank.get(name)
    if (!c || s.muted || !b) return
    const gap = c.currentTime - (this.last.get(name) ?? -9)
    // A held key or a quick sweep must not turn into a rattle.
    if (gap < (name === 'move' ? .1 : .06)) return
    this.last.set(name, c.currentTime)
    const src = c.createBufferSource(), level = c.createGain()
    src.buffer = b.data; src.playbackRate.value = .97 + Math.random() * .06
    level.gain.value = gain * b.gain * (gap < .16 ? .6 : 1) * (.92 + Math.random() * .16)
    src.connect(level).connect(s.sfxBus ?? s.master)
    src.onended = () => level.disconnect()
    src.start()
  }
}
