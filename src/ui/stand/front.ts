// What lies in a place and yet in front of all of it: the stage of the title, the road of the menu, the sea wall between two places.
// It keeps the light of the place and throws its own shadows, but no lamp post, handrail or ceiling gets in its way.
import * as T from 'three'
import {colourLayer} from '../../engine/colourPass'
import type {Actor} from '../../world/actors'
import type {World} from '../../world/world'
import type {Kit} from '../kit'

/** Each front has two layers: what is seen, and the room it needs. */
const FIRST = 8, MOST = 4
const taken: boolean[] = []
/** Room is made with nothing at all, as far away as anything can be, in exactly the shape of what is drawn there next. */
const room = (sprite?: Record<string, T.IUniform>) => new T.ShaderMaterial({
  uniforms: sprite ?? {},
  vertexShader: sprite ? 'uniform vec4 region;varying vec2 q;void main(){q=uv*region.zw+region.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}' : 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: (sprite ? 'uniform sampler2D tex;varying vec2 q;void main(){if(texture2D(tex,q).a<.48)discard;' : 'void main(){') + 'gl_FragDepth=1.;gl_FragColor=vec4(0.);}',
  colorWrite: false, depthFunc: T.AlwaysDepth, blending: T.NoBlending, side: T.DoubleSide,
})
const block = room()

export class Front {
  private readonly slot: number
  private readonly people: T.ShaderMaterial[] = []
  constructor(private kit: Kit, readonly w: World = kit.w) {
    let i = 0
    while (taken[i] && i < MOST - 1) i++
    taken[i] = true; this.slot = FIRST + i * 2
    kit.game.screen.front.push(this)
  }
  /** From now on it is drawn here only. Its shadow falls as before. */
  take(o: T.Object3D) {
    const all: T.Mesh[] = []
    o.traverse(n => { if ((n as T.Mesh).isMesh) all.push(n as T.Mesh) })
    return all.map(m => this.add(m, (m.material as T.Material).transparent ? undefined : block)).filter(m => !!m)
  }
  cast(a: Actor) {
    const {tex, region} = a.body.material.uniforms, m = room({tex, region})
    this.people.push(m); this.add(a.body, m); this.add(a.contact)
  }
  add(m: T.Mesh, hole?: T.Material) {
    m.layers.disable(0); m.layers.disable(3); m.layers.enable(this.slot)
    if (!hole) return
    const g = new T.Mesh(m.geometry, hole)
    g.layers.set(this.slot + 1); g.frustumCulled = m.frustumCulled
    m.add(g)
    return g
  }
  get block() { return block }
  draw(target: T.WebGLRenderTarget, fading: readonly T.WebGLRenderTarget[], last: boolean) {
    const {renderer: r, cam} = this.kit.game.screen, {scene, light} = this.w, {sectionTop, floorPlane} = light.common, mask = cam.layers.mask, top = sectionTop.value, floor = floorPlane.value.w
    // The cut through a house that opens its lower floors does not go through this.
    sectionTop.value = 999; floorPlane.value.w = 0
    cam.layers.set(this.slot + 1)
    try {
      if (fading.length) {
        this.wipe(true)
        for (const f of fading) { r.setRenderTarget(f); r.render(scene, cam) }
        this.wipe(false); r.setRenderTarget(target)
      }
      colourLayer(r, target, scene, cam, false)
      cam.layers.set(this.slot); colourLayer(r, target, scene, cam, last)
    } finally { cam.layers.mask = mask; sectionTop.value = top; floorPlane.value.w = floor }
  }
  private wipe(on: boolean) { block.colorWrite = on; this.people.forEach(m => { m.colorWrite = on }) }
  drop() {
    const {front} = this.kit.game.screen, i = front.indexOf(this)
    if (i < 0) return
    front.splice(i, 1); taken[(this.slot - FIRST) / 2] = false
    this.people.forEach(m => m.dispose())
  }
}
