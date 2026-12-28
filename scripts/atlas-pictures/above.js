// Runs in the page of the game: what lies where in a district or on a floor, seen from straight above. flat.js draws the maps from it.
import * as T from 'three'
import {town} from './town.js'
import {roomSurvey} from '../../src/ui/cartographyFloors.ts'
import {singleFrame} from '../../src/world/layout.ts'

const vert = `attribute vec3 pigment,surface;varying vec3 W,N,P;varying vec2 U;varying float G;
void main(){vec4 p=modelMatrix*vec4(position,1.);W=p.xyz;N=mat3(modelMatrix)*normal;U=uv;P=pigment;G=surface.x;gl_Position=projectionMatrix*viewMatrix*p;}`
const frag = `precision highp float;
varying vec3 W,N,P;varying vec2 U;varying float G;
uniform sampler2D tex;uniform vec4 area,rooms[8];uniform int count,pass;uniform float lift,mark,top,low,plain;
bool inside(vec2 p){
  if(count==0)return p.x>area.x&&p.x<area.y&&p.y>area.z&&p.y<area.w;
  for(int i=0;i<count;i++)if(p.x>rooms[i].x&&p.x<rooms[i].y&&p.y>rooms[i].z&&p.y<rooms[i].w)return true;
  return false;
}
void main(){
  if(!inside(W.xz)||W.y>top+lift||W.y<low)discard;
  // First what it is, which way it faces and how high it lies; then what colour it has.
  if(pass==0){vec3 m=normalize(N);float b=m.y<-.02?-1.:1.;if(m.y<0.)m=-m;gl_FragColor=vec4(mark*b,m.x,m.z,W.y);}
  else gl_FragColor=vec4(P*(plain>.5?vec3(1.):texture2D(tex,U,7.).rgb),G);
}`

/** The cells of a whole district. This is the slow part, so it is kept apart. */
export async function built(g, inside) { const t = town(g); return t.build(t.plan, [...t.streetJobs(t.plan.town, 0, 0, 1e4), ...inside]) }
/** The rooms of one floor. */
export async function storey(g, f) {
  const t = town(g), cells = await t.build(t.plan, [...f.rooms])
  if (f.top) for (const c of cells) c.onArrival?.()
  for (const c of cells) {
    if (f.id === 'car') c.frame = singleFrame
    const [l, r, n, s] = roomSurvey[c.id].b, q = [[l, n], [r, n], [r, s], [l, s]].map(([x, z]) => c.frame.global(x, z)), xs = q.map(v => v[0]), zs = q.map(v => v[1])
    c.rect = [Math.min(...xs) - .3, Math.max(...xs) + .3, Math.min(...zs) - .3, Math.max(...zs) + .3]
    // A round deck high up, of which nothing below is part.
    if (f.top) { const [x, z] = c.frame.global(0, 0); c.rect = [x - 6, x + 6, z - 6, z + 6] }
  }
  // The lowest room lies on the table.
  const base = Math.min(...cells.map(c => c.frame.y)); for (const c of cells) c.deep = base
  cells.up = f.top ? cells[0].height(0, 0) : 0
  return cells
}
/** Everything in those cells as one scene, each thing marked with what it is made of. A town is given the line it is cut out along. */
export async function above(g, cells, {cut = [], name} = {}) {
  const indoors = !cut.length, r = g.screen.renderer, [{districts}, {survey}, {plan}] = await Promise.all([import('../../src/world/layout.ts'), import('../../src/city/surface.ts'), import('./ground.ts')]), d = districts.find(q => q.name === name), land = indoors ? undefined : survey(d.town)
  const shared = Object.fromEntries(Object.entries({area: new T.Vector4(), rooms: Array.from({length: 8}, (_, i) => new T.Vector4(...(cells[i]?.rect ?? [0, 0, 0, 0]))), count: indoors ? cells.length : 0, pass: 0, top: 999, low: cells.up ? cells.up - .9 : -999}).map(([k, value]) => [k, {value}]))
  const marks = [''], number = name => { let i = marks.indexOf(name); if (i < 0) i = marks.push(name) - 1; return i }
  const make = (tex, lift, name, plain = 0) => new T.ShaderMaterial({vertexShader: vert, fragmentShader: frag, uniforms: {...shared, tex: {value: tex ?? null}, lift: {value: lift}, mark: {value: number(name)}, plain: {value: plain}}, side: T.DoubleSide})
  const scene = new T.Scene(), mats = new Map(), puffs = []
  /** Every card of leaves becomes a small ball. Together they are a round tree. */
  function leaves(geo, M, low) {
    const p = geo.attributes.position, c = geo.attributes.pigment, a = new T.Vector3(), mid = new T.Vector3(), b = new T.Vector3()
    for (let i = 0; i + 3 < p.count; i += 4) {
      mid.set(0, 0, 0); for (let k = 0; k < 4; k++) mid.add(a.fromBufferAttribute(p, i + k)); mid.multiplyScalar(.25)
      const r = a.fromBufferAttribute(p, i).distanceTo(b.fromBufferAttribute(p, i + 3)) / 2
      if (low && r < .34) continue
      puffs.push([mid.clone().applyMatrix4(M), r, c.getX(i), c.getY(i), c.getZ(i)])
    }
  }
  for (const c of cells) {
    const f = c.frame, up = f.y - (c.deep ?? 0), m = new T.Matrix4().makeRotationY(f.angle).setPosition(f.x, up, f.z), own = indoors ? c.id : ''
    c.scene.updateMatrixWorld(true)
    c.scene.traverse(o => {
      if (!o.isMesh || !o.material) return
      const u = o.material, d = u.defines ?? {}, name = o.name || u.name || u.type
      let v = o; while (v) { if (!v.visible) return; v = v.parent }
      const water = name.startsWith('water/')
      if (!water && (!o.geometry.attributes.pigment || d.ACTOR || d.BLENDED || u.transparent || u.blending === T.AdditiveBlending)) return
      const tile = name.replace('set/', ''), key = (water ? 'water' : tile) + own
      if (['wire', 'mesh', 'flyers', 'signs', 'ao', 'aobox'].includes(tile)) return
      if (tile === 'crowns' || tile === 'tuft') { leaves(o.geometry, new T.Matrix4().multiplyMatrices(m, o.matrixWorld), tile === 'tuft'); return }
      if (!mats.has(key)) mats.set(key, make(u.uniforms?.tex?.value, indoors ? up + (cells.up ?? 0) : 0, water ? 'water' : tile))
      const q = new T.Mesh(o.geometry, mats.get(key)); q.matrixWorld = q.matrix
      q.matrixAutoUpdate = false; q.matrix.multiplyMatrices(m, o.matrixWorld); q.frustumCulled = false
      scene.add(q)
    })
  }
  if (puffs.length) {
    const ball = new T.IcosahedronGeometry(1, 2), n = ball.attributes.position.count, pos = new Float32Array(puffs.length * n * 3), nor = new Float32Array(pos.length), pig = new Float32Array(pos.length), e = new T.BufferGeometry(), b = ball.attributes.position.array
    puffs.forEach(([q, r, x, y, z], i) => { const R = Math.min(1.5, r * .78); for (let k = 0; k < n; k++) { const o = (i * n + k) * 3; pos[o] = q.x + b[k * 3] * R; pos[o + 1] = q.y + b[k * 3 + 1] * R * .92; pos[o + 2] = q.z + b[k * 3 + 2] * R; nor[o] = b[k * 3]; nor[o + 1] = b[k * 3 + 1]; nor[o + 2] = b[k * 3 + 2]; pig[o] = x; pig[o + 1] = y; pig[o + 2] = z } })
    e.setAttribute('position', new T.BufferAttribute(pos, 3)); e.setAttribute('normal', new T.BufferAttribute(nor, 3)); e.setAttribute('pigment', new T.BufferAttribute(pig, 3)); e.setAttribute('uv', new T.BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); e.setAttribute('surface', new T.BufferAttribute(new Float32Array(pos.length), 3))
    const q = new T.Mesh(e, make(undefined, 0, 'leaves', 1)); q.frustumCulled = false; scene.add(q)
  }
  const rim = indoors ? cells.flatMap(({rect: [l, r, n, s]}) => [[l, n], [r, s]]) : cut, xs = rim.map(q => q[0]), zs = rim.map(q => q[1]), box = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)]
  /** For every cell what it is, which way it faces, how high it lies, and its colour. */
  function read({k = 18, area = box, top = 999}) {
    const [x0, x1, z0, z1] = area, w = Math.ceil((x1 - x0) * k), h = Math.ceil((z1 - z0) * k), t = new T.WebGLRenderTarget(w, h, {type: T.FloatType, minFilter: T.NearestFilter, magFilter: T.NearestFilter})
    const cam = new T.OrthographicCamera(x0, x0 + w / k, -z0, -z0 - h / k, 1, 2000); cam.position.set(0, 900, 0); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0); cam.updateMatrixWorld()
    shared.area.value.set(...area); shared.top.value = top
    const [what, colour] = [0, 1].map(pass => {
      const v = new Float32Array(w * h * 4), q = new Float32Array(w * h * 4)
      shared.pass.value = pass; r.setClearColor(0, 0); r.setRenderTarget(t); r.clear(); r.render(scene, cam); r.readRenderTargetPixels(t, 0, 0, w, h, v)
      for (let y = 0; y < h; y++) q.set(v.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4)
      return q
    })
    r.setRenderTarget(null); t.dispose()
    return {w, h, k, x: x0, y: z0, what, colour, marks}
  }
  return {read, marks, land, plan, d, cut, box, indoors}
}
