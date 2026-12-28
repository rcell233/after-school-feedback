import * as T from 'three'
import type {World} from '../world/world'
import {Kit} from '../engine/geometry'
import {lit,metal,paint,repeat} from '../engine/art'
import {half} from '../engine/math'
import {aluminium,white} from './schoolTrim'
import {hedge,tree,pot} from './green'
import {pane} from './architecture'
import {fence} from './city'
import {house} from '../city/outskirts'

const trim=metal('cbc5bd'),cream='f6efdd'

/** One campus across the foyer, stairwell, second-floor corridor and
 * classrooms. All dimensions relative to the first tread. Render behind
 * the cut walls, without adding lamps, shadows or geometry to the walk. */
function grounds(b:Kit){
    // Ground-level campus slab spanning beneath the west wing, stairwell & east courtyard
    b.box(0,-.38,15.5,64,.36,74,repeat('d7ccb4','pavement',18,16))
    // South of the wing: the garden, the wall of the school, the street
    // behind it and the first row of houses. The ground broke off here in
    // front of whoever looked down the corridor.
    b.box(0,-.38,72.5,64,.36,40,repeat('d7ccb4','pavement',18,8.65))
    b.flat(-14.4,-.15,46.1,33,11.6,repeat('7d9670','grass',17.4,6))
    b.flat(-6.8,-.14,42.6,14.2,2.2,repeat('dcd2ba','paver',9,1.8,.18))
    b.flat(13.6,-.15,46.1,17,11.6,repeat('7d9670','grass',9,6))
    hedge(b,-7,-.15,44.6,12.6,1.25,true,427,.88)
    hedge(b,12.6,-.15,51.4,14.2,1.25,true,163,.88)
    for(const [x,z,h,seed] of [[-21.4,46.3,8.1,734],[-13.1,49.2,7.4,845],[-4.8,49.8,7.9,618],[5.2,48.1,6.8,233],[17.9,47.2,7.7,391]])tree(b,x,-.15,z,h,seed,seed%2,.88)
    b.box(0,.72,54.4,64,1.86,.26,repeat('cdbfae','concrete',18,.6))
    b.box(0,1.69,54.4,64,.09,.39,trim)
    b.flat(0,-.17,59.1,64,6.2,repeat('8a8894','road',17,1.7))
    for(const z of [56.3,61.9])b.flat(0,-.16,z,64,.13,cream)
    for(let i=0;i<7;i++)house(b,-27.3+i*9.1,-.2,68.4+(i%3)*.7,7.7,5.6+(i*5%3)*.6,7.9,0,31+i)
    // West wing. The parapet meets the stair enclosure at x = -2.
    b.box(-8.2,1.65,7.8,12.4,3.7,15.4,repeat('e2d8c5','stucco',6,2))
    b.flat(-8.2,3.52,7.8,12.4,15.4,repeat('b2afa8','concrete',7,8))
    // Waterproof roof membrane expansion joints & perimeter drainage gravel border
    for(let rz=2.0;rz<=13.0;rz+=3.6)b.flat(-8.2,3.53,rz,11.6,.06,'8f8d88')
    for(let rx=-3.8;rx>=-11.8;rx-=4.0)b.flat(rx,3.53,7.8,.06,14.6,'8f8d88')
    b.box(-2.12,3.78,7.8,.28,.54,15.6,repeat('d8d2c7','concrete',.4,8))
    b.box(-2.12,4.08,7.8,.34,.07,15.66,trim)
    b.box(-8.2,3.78,.18,12.4,.54,.28,repeat('d8d2c7','concrete',6,.4))
    b.box(-8.2,4.08,.18,12.46,.07,.34,trim)
    b.ao(-2.35,3.54,7.8,.9,15.0,.42,true)
    b.ao(-8.2,3.54,.45,11.8,.9,.42,true)
    // Galvanized steel safety fence along the north rooftop parapet
    fence(b,-7.8,4.11,.18,11.0,1.08,'7a8288')
    // Glass skylight over the first-floor corridor.
    b.at(-5.8,3.52,4.0,0,()=>{
      b.box(0,.22,0,2.52,.44,1.92,repeat('cfc9be','concrete',2,1.5))
      b.box(0,.46,0,2.62,.08,2.02,trim)
      // Sloped glazed skylights with aluminium mullions & warm interior glow
      for(let s of [-1,1]){
        b.box(0,.78,s*.46,2.38,.06,.98,paint('9fc1d4','glass',.58,-.35),0,[s*.46,0,0])
        b.box(0,.74,s*.44,2.24,.03,.86,lit('ffedc4',.28),0,[s*.46,0,0])
        for(let m=-2;m<=2;m++)b.box(m*.58,.81,s*.46,.045,.07,1.02,aluminium,0,[s*.46,0,0])
        b.shape(s*1.21,.48,0,[[-.92,0],[.92,0],[0,.46]],.06,aluminium,0,[0,half,0])
      }
      b.box(0,1.01,0,2.48,.07,.1,aluminium)
      b.ao(0,.02,0,3.2,2.5,.55,true)
    })
    // Timber maintenance duckboard walkway & detailed Japanese outdoor AC condenser rack with pipe chase
    for(let k=0;k<7;k++)b.box(-2.98,3.56,5.8+k*.52,.72,.05,.44,repeat('9d6c52','wood',.6,.3))
    b.box(-4.25,3.59,8.45,1.02,.1,3.05,metal('787d84',.35))
    for(const uz of [7.65,9.25]){
      // Outdoor condenser cabinet (beveled metal body, mounting feet, top grille, front recessed fan cage & copper lines)
      b.at(-4.25,3.64,uz,0,()=>{
        for(const s of [-1,1])b.box(0,.04,s*.46,.76,.08,.12,metal('5c6068',.4))
        b.box(0,.44,0,.64,.74,1.04,metal('d6d3ca',.28),.018)
        b.box(0,.82,0,.68,.05,1.08,metal('c5c2b9',.32),.01)
        b.box(.33,.46,-.12,.03,.5,.52,metal('454a54',.45))
        b.cyl(.34,.46,-.12,.22,.03,metal('2d323b',.5),14,.22,[0,0,half])
        for(let r=-2;r<=2;r++)b.box(.355,.46+r*.09,-.12,.012,.018,.48,metal('82878f',.4))
        b.box(.33,.54,.3,.03,.32,.18,metal('969a9f',.35))
        b.box(0,.85,0,.44,.018,.72,repeat('6d727a','blinds',2,2))
      })
      b.line([[-3.93,3.92,uz+.3],[-2.34,3.92,uz+.3],[-2.34,3.7,uz+.3]],.028,metal('b8b6b0',.3),6)
      b.line([[-3.93,3.84,uz+.24],[-2.34,3.84,uz+.24],[-2.34,3.68,uz+.24]],.02,metal('a47a5e',.35),6)
    }
    b.box(-2.34,3.72,8.45,.12,.14,2.8,metal('9e9c96',.35))
    b.ao(-4.25,3.54,8.45,1.7,3.5,.52,true)
    // Rooftop planter accent near the north safety fence
    pot(b,-3.1,3.52,1.15,.95,'b56d52',4)
    pot(b,-8.4,3.52,1.3,1.05,'a6644c',3)
    // Campus ground & trees west of foyer (z < 0, x < -3.05) so upper-left is sunlit
    b.flat(-11.5,-.16,-5.8,16.8,12.2,repeat('7d9670','grass',7,5))
    b.box(-10.8,1.9,-10.8,16,4.4,.5,repeat('ddd5c4','stucco',7,2))
    for(let i=0;i<3;i++)pane(b,-6.2-i*3.8,2.1,-10.5,2.6,1.4,3,'9a9590',.35)
    hedge(b,-6.2,-.15,-1.6,5.8,1.25,true,41)
    tree(b,-7.8,-.15,-4.4,6.4,182,0,.85)
    tree(b,-12.4,-.15,-2.6,7.1,244,1,.88)
    // Covered gallery roof & ground apron under the south/upper stair landing
    b.box(0,3.26,14.8,8.4,.28,9.2,repeat('94989a','concrete',4,5))
    b.box(0,4.16,14.9,4.2,.24,9.2,repeat('a67556','floor',2.2,4.6))
    // East courtyard vista (seen past the east stairwell windows)
    b.flat(10.8,-.16,8.2,17.2,16.4,repeat('ead4b3','paver',11,10,.17))
    for(const z of [1.03,3.371,7.341,10.137])b.flat(5.03,-.151,z,6.121,.137,'ad917f')
    b.box(4.031,-.122,5.147,.213,.089,10.287,repeat('c2b099','concrete',.27,6))
    b.at(7.6,-.16,5.4,0,()=>{
      b.cyl(0,.121,0,1.419,.231,repeat('b5886c','brick',5,.7),16)
      b.cyl(0,.235,0,1.473,.078,trim,16)
      b.cyl(0,.278,0,1.283,.023,paint('819447','grass'),16)
      for(const x of [-.956,.956]){
        b.box(x,.199,1.761,.247,.398,.618,trim)
        b.box(x,.443,1.761,.077,.16,.685,metal('5e6c70'))
      }
      for(let i=-1;i<=1;i++)b.box(0,.558,1.761+i*.187,2.552,.078,.169,repeat('a96b47','wood',2,.31))
      b.ao(-.69,.005,-.561,6.527,5.083,.515)
      b.ao(0,.009,1.76,3.797,1.124,.683,true)
    })
    b.flat(13.2,-.14,13.6,11.6,5.4,repeat('7e9670','grass',6,3))
    b.box(16.8,3.6,7.8,.6,8.2,17.4,repeat('e3dccb','stucco',7,3))
    b.box(16.4,3.4,7.8,.4,.22,17.6,white)
    for(let k=0;k<2;k++)for(let j=0;j<4;j++)b.at(16.45,1.6+k*3.4,2.2+j*3.8,-half,()=>pane(b,0,0,0,2.8,1.45,3,'9c9490',.32))
    hedge(b,9.6,-.14,11.8,9.4,1.25,true,72)
    tree(b,7.6,.13,5.4,6.6,317,1,.86)
    tree(b,8.4,-.14,11.6,7.2,419,0,.84)
    // Hall origin relative to the return stair. The east fence and
    // water tank are on the same side from either landing.
    b.at(-1.946,4.392,28.253,0,()=>{
      const g=-4.392
    // Exterior 1F stucco skirt & concrete 2F cornice outside the east corridor windows (z >= -4.15, clear of school)
    b.box(4.29,-2.15,4.15,.16,4.52,16.8,cream)
    b.box(4.36,.02,4.15,.26,.22,16.9,trim)
    b.box(4.36,4.36,4.15,.34,.26,16.9,trim)
    // South exterior skirt below the corridor end sill (z = 11.98)
    b.box(1.92,-2.15,12.02,4.6,4.52,.22,cream)
    // The field begins behind the courtyard. Keep its clay and lane
    // markings out of the paving and the planted bed at the stair.
    b.flat(16.2,g+.005,3.974,27,31.622,repeat('dfd1b0','sand',9.5,12.7))
    b.flat(7.2,g+.012,5.6,5.0,22.0,'7d9670')
    for(let i=0;i<3;i++)b.flat(12.2+i*1.6,g+.014,4,.09,31.431,cream)
    hedge(b,9.6,g,5.7,17.0,1.2,false,231,.82)
    // Keep the plane trees south of the classroom windows.
    tree(b,8.4,g,-.8,8.2,367,0,.92)
    tree(b,9.0,g,5.8,8.6,519,1,.95)
    // Facing east and north campus annex wings.
    b.box(22.4,g+4.8,-3.5,.8,9.8,54.0,'e3dac9')
    b.box(22.25,g+9.75,-3.5,1.1,.32,54.2,trim)
    for(let fl=0;fl<2;fl++)b.box(21.95,g+2.4+fl*3.4,-3.5,.12,1.45,48.0,'8aa2b5')
    b.box(13.5,g+4.8,-29.2,28.0,9.8,.8,'e5ddcd')
    b.box(13.5,g+9.75,-29.05,28.2,.32,1.1,trim)
    b.box(13.5,g+5.6,-28.75,24.0,1.45,.12,'8aa2b5')
    // Enclosed adjacent classroom roof/ceiling slab behind the west north-hall doors (z < -4.35, clear of rooftop!)
    b.box(-5.4,2.1,-11.3,10.0,4.4,13.6,'e0d6c2')
    b.flat(-5.4,4.32,-11.3,10.0,13.6,repeat('b4afa6','concrete',5,6))
      // West roof with pipework, seamed steel and a rooftop water tank.
      for(let i=0;i<7;i++)b.box(-5.4,4.346,-17.53+i*2,9.93,.035,.042,'7b8290')
      for(const x of [-10.29,-.54])b.box(x,4.506,-11.3,.174,.47,13.58,trim)
      for(const z of [-17.94,-4.68])b.box(-5.4,4.506,z,9.7,.47,.182,trim)
      for(const x of [-5.96,-3.85])for(const z of [-10.46,-8.37])b.box(x,4.93,z,.112,1.23,.112,'535774')
      b.cyl(-4.904,6.216,-9.42,1.582,1.86,'bfc8c8',16)
      b.cyl(-4.904,7.24,-9.42,1.62,.212,'7694a0',16,.814)
      for(let j=0;j<4;j++)b.cyl(-4.904,5.421+j*.531,-9.42,1.609,.058,'87949f',16)
      b.line([[-4.91,5.481,-9.42],[-4.91,4.511,-9.42],[-1.02,4.511,-9.42],[-1.02,4.511,-17.83]],.082,'826879',6)
      b.line([[-7.23,4.497,-16.2],[-1.31,4.497,-16.2],[-1.31,4.497,-5.22]],.066,'799395',6)
      for(let i=0;i<3;i++){
        const x=-6.416+i*1.434
        b.box(x,4.721,-15.166,1.18,.857,.547,'bbc2c6')
        b.disc(x,4.754,-14.852,.307,.074,'565e78',10)
        for(let j=0;j<4;j++)b.box(x,4.566+.124*j,-14.79,.644,.03,.027,'a0c0cd')
      }
      for(let z=-26;z<19;z+=2.86)b.box(21.84,g+4.663,z,.252,9.174,.193,trim)
      for(let x=1.6;x<24;x+=2.776)b.box(x,g+4.663,-28.658,.142,9.174,.336,trim)
    })
}

/** The lens clears this depth before drawing playable rooms. Keep the
 * original UVs and leaf cutouts within the courtyard's own depth pass.
 * Its daylight and contact shadows are independent of the active room. */
export class CampusSurround {
  private scene=new T.Scene()
  private tint={value:new T.Vector3()}
  constructor(w:World){
    const b=new Kit(w.light),group=new T.Group()
    grounds(b)
    b.finish(group)
    const materials=new Map<string,T.ShaderMaterial>()
    group.traverse(o=>{
      if(!(o instanceof T.Mesh))return
      const tile=o.name.slice(4)
      const key=o.material.name
      let mat=materials.get(key)
      if(!mat){
        const shadow=o.material.transparent
        // Only the shared asset textures outlive the room that created
        // this backdrop. The generated room label atlas does not.
        const tex=w.assets.get(tile==='signs'||tile==='silver'?'plain':tile)
        mat=new T.ShaderMaterial({
          name:'Campus / '+tile,uniforms:{tint:this.tint,tex:{value:tex}},
          transparent:shadow,depthWrite:!shadow,forceSinglePass:true,side:T.DoubleSide,
          vertexShader:`
            attribute vec3 pigment,surface;
            varying vec2 atlas;
            varying vec3 tone;
            varying float density;
            void main(){
              atlas=uv;
              float light=.55+.31*normal.y-.156*normal.x+.14*normal.z;
              float edge=smoothstep(.4,7.,abs(position.x));
              float dim=.85+.12*edge+.057*sin(dot(position.xz,vec2(.573,.951)));
              float shade=1.-.32*(1.-smoothstep(0.,3.7,abs(position.x+2.1)))*(1.-smoothstep(2.8,4.1,position.y));
              tone=pigment*light*shade*dim;
              density=surface.x;
              gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
            }`,
          fragmentShader:`
            uniform sampler2D tex;
            uniform vec3 tint;
            varying vec2 atlas;
            varying vec3 tone;
            varying float density;
            void main(){
              vec4 albedo=texture2D(tex,atlas);
              ${shadow?'gl_FragColor=vec4(.013,.01,.045,albedo.a*density);':`
                if(albedo.a<.48)discard;
                vec3 sun=albedo.rgb*tone*tint;
                gl_FragColor=vec4(vec3(.024,.021,.049)+sun,1.);`}
            }`
        })
        materials.set(key,mat)
      }
      o.material=mat
    })
    group.name='Shuka · courtyard and annex'
    this.scene.add(group)
  }
  at(w:World){
    const f=w.frame,[x,z]=f.local(-60.297,65.676)
    this.scene.rotation.y=-f.angle
    this.scene.position.set(x,-.332-f.y,z)
    const t=this.tint.value
    if(w.mode==='day')t.set(.667,.704,.822)
    else if(w.mode==='sunset')t.set(.777,.469,.387)
    else if(w.mode==='rain')t.set(.324,.406,.561)
    else t.set(.127,.147,.305)
    return this.scene
  }
}
