// The click belongs to the floor that was hit, even when a doorway switches
// which room owns the camera. Both parts take part in normal scene depth.
import * as T from 'three'
import type {World} from '../../world/world'
import {art} from '../icons'
import type {Kit} from '../kit'
import {bake, pal, pen, sheet, type Pix} from '../pix'

const lifetime = .95, side = 33
const radii = [3, 5, 7, 8.5, 10, 11, 12, 12.6, 13, 13.4]
const lift = [13, 8, 3, 0, 2, 4, 3, 1, 0, 0]

function pixels(p: Pix) {
  const map = new T.CanvasTexture(p)
  map.colorSpace = T.SRGBColorSpace
  map.magFilter = map.minFilter = T.NearestFilter
  map.generateMipmaps = false
  return map
}

/** One strip for the whole animation. Perspective supplies the foreshortening. */
function rings() {
  const strip = sheet(side * radii.length, side), d = pen(strip), mid = (side - 1) / 2
  radii.forEach((r, n) => {
    const fat = n < 5 ? 2.2 : n < 7 ? 1.7 : n < 9 ? 1.1 : .8
    const white = (x: number, y: number) => Math.abs(Math.hypot(x - mid, y - mid) - r) < fat / 2 + .15 && !(n > 6 && (x + y + n) % 3 === 0)
    const ink = (x: number, y: number) => white(x - 1, y) || white(x + 1, y) || white(x, y - 1) || white(x, y + 1)
    d.drawImage(bake(side, side, (x, y) => white(x, y) ? '#fffdf4' : n < 7 && ink(x, y) ? pal.ink : 0), n * side, 0)
  })
  const map = pixels(strip)
  map.repeat.x = 1 / radii.length
  return map
}

export class ClickMark {
  private root = new T.Group()
  private strip = rings()
  private floor = new T.PlaneGeometry(side, side, 10, 10).rotateX(-Math.PI / 2)
  private ring = new T.Mesh(this.floor, new T.MeshBasicMaterial({map: this.strip, alphaTest: .5}))
  private arrow = new T.Sprite(new T.SpriteMaterial({map: pixels(art('tip')), alphaTest: .5, transparent: false}))
  private owner?: World
  private since = 0

  private cell = 0
  constructor(private kit: Kit) {
    this.root.name = 'Walk destination'
    this.root.add(this.ring, this.arrow)
  }
  set(w: World, x: number, z: number, now: number) {
    const y = w.terrain(x, z)
    this.owner = w
    this.since = now
    this.root.position.set(x, y, z)
    this.cell = 0
    w.scene.add(this.root)
    this.step(now, true)
  }
  private fitFloor(w: World, cell: number) {
    const {x, y, z} = this.root.position
    this.ring.scale.set(cell, 1, cell)
    // Resample the paving only if the footprint has changed appreciably.
    if (Math.abs(this.cell - cell) < this.cell * .005) return
    this.cell = cell
    const p = this.floor.getAttribute('position')
    for (let i = 0; i < p.count; i++) {
      const h = w.terrain(x + p.getX(i) * cell, z + p.getZ(i) * cell) - y
      p.setY(i, .045 + (Math.abs(h) < .38 ? h : 0))
    }
    p.needsUpdate = true
    this.floor.computeBoundingSphere()
  }
  clear() {
    this.root.removeFromParent()
    this.owner = undefined
  }
  target(w: World) {
    if (!this.owner) return null
    const p = this.root.position, [x, y, z] = this.owner.frame.point(w.frame, p.x, p.y, p.z)
    return {x, y, z}
  }
  step(now: number, visible: boolean) {
    if (!this.owner) return
    const age = (now - this.since) / lifetime
    if (age >= 1 || !this.root.parent) { this.clear(); return }
    const {game, S} = this.kit, cam = game.screen.cameraFor(game.w, this.owner)
    const p = this.root.position, m = cam.matrixWorldInverse.elements
    const depth = -(p.x * m[2] + p.y * m[6] + p.z * m[10] + m[14])
    this.root.visible = visible && this.owner.visibleMix > .9 && depth > cam.near
    if (!this.root.visible) return
    // The original pointer used one cell of the 400-row HUD. Convert it
    // to metres at the hit depth using the current field of view and zoom.
    const unit = 2 * S.unit(400) / (innerHeight * cam.projectionMatrix.elements[5])
    this.fitFloor(this.owner, depth * unit)
    const n = Math.floor(Math.max(0, age) * radii.length)
    this.strip.offset.x = n / radii.length
    this.arrow.visible = n < lift.length - 1
    const height = .055, cell = (depth - height * m[6]) * unit
    this.arrow.position.y = height
    this.arrow.center.set(.5, -lift[n] / 6)
    this.arrow.scale.set(9 * cell, 6 * cell, 1)
  }
}
