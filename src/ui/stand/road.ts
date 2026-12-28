// Pieces of the town that can be put up in front of the lens anywhere: a stretch of road to write on, and a sea wall to walk along.
import * as T from 'three'
import type {World} from '../../world/world'
import type {Kit as Build} from '../../engine/geometry'
import {repeat, type Paint} from '../../engine/art'
import {clamp, type Kit} from '../kit'
import {bits, pal, type Face} from '../pix'
import {boxes, word} from './voxel'
import {Front} from './front'
import {dressed, dye, Extra, paintOf} from './props'

/** White lettering on the ground, drawn out in depth the way road signs are. Its near edge lies on z = 0. */
export function painted(b: Build, text: string, face: Face, px: number, stretch: number, p: Paint) {
  const m = bits(text, {trim: true, ...face}), d = px * stretch
  for (const [x, y, w, h] of boxes(m)) b.box((x + w / 2 - m.w / 2) * px, 0, (y + h / 2 - m.h) * d, w * px, .016, h * d, p)
  return {w: m.w * px, d: m.h * d}
}
export const paint = (night: boolean) => dye('#fffdf4', night ? .62 : .42)

/** Thirty-odd units of road with a white line and a kerb in the leading member's colour. */
export function road(b: Build, back: number, front: number, c: readonly string[], night: boolean, deep = .62, crossing?: number) {
  const z = (front + back) / 2, d = front - back, white = paint(night), ink = dye(pal.ink, 0), kerb = repeat('fff8ea', 'concrete', 13, .3, .1, night ? .5 : .3)
  b.box(0, -.5, z, 34, 1, d, repeat(night ? 'a3abd0' : 'c9d3ec', 'road', 15, d / 2.2, .1, night ? .26 : .24))
  b.box(0, .01, front - .86, 34, .016, .15, white)
  b.box(0, .06, front - .2, 34, .2, .44, kerb); b.box(0, .06, back + .2, 34, .24, .44, kerb)
  for (let x = -16; x <= 16; x += 2) b.box(x, .165, front - .2, .035, .02, .44, dye('#b9b2c4', .1))
  b.box(0, -.16, front + .03, 34, .3, .1, dye(c[1], night ? .6 : .2)); b.box(0, -.31 - deep / 2, front + .03, 34, deep, .1, dye(c[2], night ? .36 : .12))
  b.box(0, -.39 - deep, front, 34.2, .16, .3, ink)
  if (crossing !== undefined) for (let u = back + .9; u < front - 1.3; u += .92) b.box(crossing, .01, u + .25, 3.1, .016, .5, white)
}

/** The town's own painted sky, graded like the game grades it. */
const dome = `
varying vec2 q;
uniform sampler2D atlas; uniform float t,weather,sea,aspect,alpha,drift;
float hash(vec2 x){return fract(sin(dot(x,vec2(27.4217,63.742)))*751.74);}
void main(){
  float u=clamp(.42+(q.x-.5)*.27*aspect+drift,.002,.998),v=mix(.15,.72,q.y);
  vec3 sky=texture2D(atlas,vec2(u,.5*v+.5*(1.-sea))).rgb;
  float l=dot(sky,vec3(.284,.589,.127));
  if(weather<.5)sky*=1.235;
  else if(weather<1.5){
    float y=smoothstep(.061,.986,v);
    vec3 hi=mix(vec3(1.63,.64,.235),vec3(.266,.194,.48),y),cl=mix(vec3(1.7,1.16,.547),vec3(1.049,.463,.525),y);
    sky=mix(hi,cl,smoothstep(.42,.996,l))*(.684+.43*l);
  }else if(weather<2.5){
    sky=mix(vec3(.07,.134,.305),vec3(.009,.012,.077),smoothstep(.04,.88,v))*(.315+.829*l);
    vec2 g=floor(vec2(q.x*aspect,q.y)*190.);float s=hash(g);if(s>.994&&q.y>.3)sky+=vec3(1.,.9,.79)*(.45+.29*sin(s*3102.+t*1.457));
  }else sky=vec3(.421,.522,.684)*(.42+.42*l);
  gl_FragColor=vec4(sky,alpha);
}`

const TOP = .55
/** The way between two places: along the top of a sea wall, with the next name fixed to its face. */
export class Shore {
  readonly rig = new T.Group()
  private wall = new T.Group()
  private front: Front
  private shutter?: T.Mesh
  readonly crew: Extra[]
  private sky: T.Mesh<T.PlaneGeometry, T.ShaderMaterial>
  deep = 1
  shut = 0
  constructor(readonly w: World, readonly kit: Kit, readonly name: string, theme: string, faces: readonly string[], sides: readonly string[], readonly from: number, sea = true, readonly dress = dressed(w)) {
    const night = w.mode === 'night', glow = night ? .4 : .2
    w.scene.add(this.rig); this.rig.add(this.wall)
    this.sky = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({
      uniforms: {atlas: {value: w.assets.get('sky')}, t: {value: 0}, weather: {value: ['day', 'sunset', 'night', 'rain'].indexOf(w.mode)}, sea: {value: +sea}, aspect: {value: 1.78}, alpha: {value: 0}, drift: {value: 0}},
      vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: dome, transparent: true, depthWrite: false,
    }))
    this.sky.position.z = -1.2; this.sky.renderOrder = 5; this.sky.frustumCulled = false; this.rig.add(this.sky)
    w.moving(b => {
      b.noCast(() => {
        b.box(0, TOP - 7, -.6, 44, 14, 1.2, repeat('f1ece2', 'concrete', 13.2, 4.2, .1, glow))
        // Coping, its shadow, and the joints between the cast sections.
        b.box(0, TOP + .08, -.36, 44, .34, 1.5, repeat('fffaf0', 'concrete', 13.2, .3, .1, glow + .16)); b.box(0, TOP - .16, .02, 44, .14, .03, dye('#a9a2b8', glow * .5))
        for (let x = -20; x <= 20; x += 5) { b.box(x + 2.5, TOP - 7, .004, .05, 14, .012, dye('#b3acbd', glow * .5)); b.box(x + 2.5, TOP + .08, .395, .05, .34, .012, dye('#c6bfcb', glow)) }
        for (let x = -20; x <= 20; x += 2.5) { b.disc(x, TOP - 4.42, .01, .13, .02, dye('#5d5568', 0), 12); b.box(x, TOP - 4.8, .006, .07, .62, .01, dye('#d3cbc9', glow * .6)) }
        // A painted band in the colour of the district.
        if (theme) b.box(0, TOP - .62, .008, 44, .26, .014, dye('#' + theme, night ? .5 : .24)); if (theme) b.box(0, TOP - .84, .008, 44, .07, .014, dye('#' + theme, night ? .5 : .24))
      })
      const list = [...name].filter(c => c.trim()), px = Math.min(2.75, 13.8 / list.length) / 42, y = TOP - 2.62, face = {face: 'KuaiLe', size: 40}, foot = (c: string) => bits(c, {trim: true, ...face}).foot!, line = foot('里')
      // They are fixed to the wall, so each keeps its height on the line: a 一 belongs in the middle and not at the foot.
      list.forEach((c, i) => b.at((i - (list.length - 1) / 2) * 45 * px, y + (foot(c) - line - 21) * px, 5 * px, 0, () => word(b, c, face, {px, depth: 7 * px, paint: paintOf(faces[i % faces.length], night), side: dye(sides[i % sides.length], night ? .3 : .06), edge: dye(pal.ink, 0), fat: 2})))
    }, this.wall)
    // The wall has to hide the change of place, so nothing may hide the wall.
    const front = this.front = new Front(kit, w)
    front.take(this.wall); this.shutter = front.add(this.sky, front.block)
    // Whoever leads walks in front.
    const order = [0, 1, 2, 3].filter(i => i !== kit.who).concat(kit.who)
    this.crew = order.map((who, i) => { const e = new Extra(w, who, this.dress[who], 1.42).at(-4.6 + i * 2.1, TOP + .24, -.1, 'stand', 2); this.wall.add(e.a.root); front.cast(e.a); e.a.phase = [.3, .62, .12, 0][i]; return e })
  }
  align() {
    const s = this.kit.game.screen, cam = s.cam, deep = this.deep = s.distance * .22, u = 2 * deep * Math.tan(cam.fov * Math.PI / 360) / cam.zoom / 9
    this.rig.quaternion.copy(cam.quaternion); this.rig.scale.setScalar(u)
    this.rig.position.copy(cam.position).addScaledVector(cam.getWorldDirection(new T.Vector3()), deep)
    this.sky.scale.set(9.6 * cam.aspect, 9.6, 1)
    this.sky.material.uniforms.aspect.value = cam.aspect
    this.wall.scale.setScalar(Math.min(1, cam.aspect / 1.6))
    this.wall.position.y = -8.4 * (1 - this.shut)
  }
  /** The strip of the picture they walk in, from over their heads down to the edge of the wall, in parts of its height. */
  get lane() { const s = this.wall.scale.x / 9; return [.5 - (TOP + 2.2) * s, .5 - (TOP + .264) * s] as const }
  step(t: number, dt: number, beat: number) {
    const u = this.sky.material.uniforms, along = (t - this.from) * 1.25
    u.t.value = t; u.alpha.value = clamp((this.shut - .3) / .6); u.drift.value = along * .004
    // The streets next door are drawn after this scene, so the sky has to hold them back by its depth.
    this.sky.material.depthWrite = this.shutter!.visible = u.alpha.value > .5
    this.crew.forEach((c, i) => {
      c.x = ((-4.6 + i * 2.1 + along + 11) % 22) - 11
      c.a.walk(dt * 1.25)
      c.step(t, 0, 0, beat)
    })
  }
  drop() {
    this.front.drop(); this.crew.forEach(c => c.drop())
    this.rig.removeFromParent(); this.rig.traverse(o => (o as T.Mesh).geometry?.dispose())
    this.sky.material.dispose()
  }
}
