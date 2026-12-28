// Small drawings, a letter for every cell. K is the ink round everything, w paper, y brass; a and b take the colour that is asked for.
import {bake, icon, pal, type Pix} from './pix'

const base = {K: pal.ink, w: pal.cream, m: pal.mist, l: pal.lilac, y: pal.lemon, Y: pal.butter, o: '#e99e45', s: pal.sky, S: pal.sea, r: '#f34c58', R: '#c32c46', g: '#6fc04a', G: '#3f8a45', t: pal.tan, n: pal.brown, k: pal.skin}

const rows = {
  // The arrow that hangs over every door.
  tip: 'KKKKKKKKK/KyyyyyyyK/.KyyyyyK./..KyyyK../...KyK.../....K....',
  star: '...K.../..KyK../.KywyK./KywwwyK/.KywyK./..KyK../...K...',
  star2: '....K..../...KyK.../...KYK.../KKKYYyKKK/KyYYYYyoK/.KyYYyoK./.KyyyyoK./KyoKKKyoK/KKK...KKK',
  rail: '..KKKKKKK../.KwwwwwwwK./.KKKKKKKKK./.KsssKsssK./.KsssKsssK./.KKKKKKKKK./.KaaaaaaaK./.KyaaaaayK./.KKKKKKKKK./..KK...KK../.KK.....KK.',
  camera: '...KKKK..../.KKKwwKKKK./KaaaaaaaayK/KaaKKKKaaaK/KaKwssSKaaK/KaKsssSKaaK/KaKssSSKaaK/KaaKKKKaabK/KbbbbbbbbbK/.KKKKKKKKK.',
  pin: '..KKKKK../.KaaaaaK./KaawwaaaK/KaawwaaaK/KaaaaaabK/.KaaaabK./..KaabK../...KbK.../....K....',
  glass: '..KKKK..../.KK..KK.../KK....KK../K......K../K......K../KK....KK../.KK..KKK../..KKKKKKK./......KKKK/.......KK.',
  left: '....K/...KK/..KK./.KK../KK.../.KK../..KK./...KK/....K',
  list: 'KK.KKKKKKK/KK.KKKKKKK/........../KK.KKKKKKK/KK.KKKKKKK/........../KK.KKKKKKK/KK.KKKKKKK',
  close: 'KK.....KK/KKK...KKK/.KKK.KKK./..KKKKK../...KKK.../..KKKKK../.KKK.KKK./KKK...KKK/KK.....KK',
  frame: 'KKKK...KKKK/KyyK...KyyK/KyKK...KKyK/KKK.....KKK/.........../.........../KKK.....KKK/KyKK...KKyK/KyyK...KyyK/KKKK...KKKK',
  heart: '.KKK.KKK./KrrrKrrrK/KrwrrrrRK/KrrrrrrRK/.KrrrrRK./..KrrRK../...KRK.../....K....',
  box: 'KKKKKKKKKKK/KttttKttttK/KttttKttttK/KKKKKKKKKKK/KnttttttttK/KnttKKKtttK/KnttttttttK/KnnttttttnK/KKKKKKKKKKK',
  // Weather, as it stands beside the time.
  day: '....K.K.K..../..KKKyKyKKK../..KyyyyyyyK../.KKyyyyyyyKK./KyyyywwyyyyyK/.KyyywwyyyyK./KyyyyyyyyyyyK/.KyyyyyyyyyK./KKKyyyyyyyKKK/..KyyyyyyyK../..KKKyKyKKK../....K.K.K....',
  sunset: '............./....KKKKK..../..KKoooooKK../.KoooyyyoooK./.KooyyyyyooK./KoooyyyyyoooK/KKKKKKKKKKKKK/.KrrrrrrrrrK./..KKKKKKKKK../...KrrrrrK.../....KKKKK..../.............',
  night: '....KKKK...../..KKYYK....../.KYYYK....K../.KYYK....KyK./KYYYK...KyyyK/KYYYK....KyK./KYYYYK....K../.KYYYYK...K../.KYYYYYKKKYK./..KKYYYYYYK../....KKKKKK.../.............',
  rain: '....KKKK...../..KKwwwwK..../.KwwwwwwwKKK./.KwwwwwwwwwwK/KwwmmmmmwwwwK/KmmmmmmmmmmmK/.KKKKKKKKKKK./..s..s..s..../.s..s..s..s../...s..s..s.../..s..s..s..../.............',
}
type IconName = keyof typeof rows
const made = new Map<string, Pix>()
/** An icon, with its body in a colour and a darker one for its shaded side. */
export function art(name: IconName, a: string = pal.tan, b: string = pal.brown): Pix {
  const id = name + a + b
  let p = made.get(id)
  if (!p) made.set(id, p = icon(rows[name].split('/'), {...base, a, b}))
  return p
}
/** The same drawing in a single colour, for marks on a plate. */
export function flat(name: IconName, c: string): Pix {
  const id = name + '\u0001' + c
  let p = made.get(id)
  if (!p) made.set(id, p = icon(rows[name].split('/').map(r => r.replace(/[^.]/g, 'K')), {K: c}))
  return p
}
/** The same again with a thin edge round it, for a mark that stands beside such letters. */
export function edged(name: IconName, c: string, line: string): Pix {
  const id = name + '\u0002' + c + line
  let p = made.get(id)
  if (!p) {
    const q = rows[name].split('/'), w = q[0].length, on = (x: number, y: number) => y >= 0 && y < q.length && x >= 0 && x < w && q[y][x] !== '.'
    made.set(id, p = bake(w + 2, q.length + 2, (x, y) => { const u = x - 1, v = y - 1; return on(u, v) ? c : on(u - 1, v) || on(u + 1, v) || on(u, v - 1) || on(u, v + 1) ? line : 0 }))
  }
  return p
}
