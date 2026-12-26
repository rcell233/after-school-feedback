import {LatheGeometry,PlaneGeometry,Vector2} from 'three'
import type {Kit} from '../engine/geometry'
import {metal,paint,lit} from '../engine/art'
import {TAU,type V3} from '../engine/math'

const porcelain=metal('fff9e8',.48),egg=metal('ffe164',.312)
const plate=new LatheGeometry([[0,.006],[.73,.006],[.956,.012],[1,.032],[.952,.036],[.77,.017],[0,.017]]
  .map(([u,v])=>new Vector2(u,v)),24)

// A wobbling ribbon over an ellipsoid. The front lip runs down onto
// the china, with a slightly different edge on the return side.
const pour=new PlaneGeometry(1,1,6,14)
const points=pour.getAttribute('position')
for(let j=0;j<=14;j++)for(let i=0;i<=6;i++){
  const t=j/14,u=i/6-.5,a=-1.631+t*3.345
  const x=u*(.158-.029*Math.cos(t*6.283))+.018*Math.sin(t*8.23)+.007*Math.sin(u+t*20)
  const q=Math.sqrt(1-(x/.214)**2)
  const y=.098+.083*Math.cos(a)*q+.002*(1-u*u)
  points.setXYZ(j*7+i,x,Math.max(.054,y),.131*Math.sin(a)*q)
}
pour.computeVertexNormals()

/** The festival tray has a white oval plate, parsley, a pink handle
 * and a wide pour of ketchup. Leave a little lip around the rice. */
export function festivalRice(b:Kit,x:number,y:number,z:number){
  b.at(x,y,z,-.189,()=>{
    b.ao(0,.004,0,.881,.666,.536,true)
    b.box(0,.017,0,.742,.029,.514,paint('c38a58','wood',.269),.014)
    b.box(0,.033,0,.708,.009,.481,paint('e9b777','wood',.278))
    b.geo(plate,[.03,.032,0],[.303,1,.215],porcelain)
    b.oval(.038,.093,0,.431,.126,.256,'df812e',12)
    b.oval(.038,.098,0,.424,.154,.248,egg,16)
    b.geo(pour,[.038,0,0],[1,1,1],metal('cb3129',.679))
    b.oval(.038,.068,.12,.142,.026,.077,'b62b24',9)
    b.wire([[-.134,.138,-.037],[-.104,.153,-.015],[-.089,.153,-.029],[-.062,.164,-.019]],.004,lit('ffef9a',.211),7,4)
    b.wire([[.076,.17,-.058],[.093,.178,-.014],[.089,.176,.021]],.003,lit('ff9b76',.29),7,4)
    for(let i=0;i<6;i++){
      const a=i*2.174
      b.oval(.187+.029*Math.sin(a),.083+i%2*.009,-.105+.026*Math.cos(a),.046,.048,.049,i%2?'33864f':'7caa3f',6)
    }
    b.rod([-.307,.055,.178],[-.301,.051,-.053],.014,metal('e6678b',.37),7,.01)
    b.rod([-.301,.051,-.047],[-.3,.05,-.128],.007,'b7b1aa',6)
    b.oval(-.3,.055,-.132,.064,.021,.094,metal('d9dcdf'),8)
    b.oval(-.296,.061,-.133,.046,.014,.069,metal('9a98a1'),7)
  })
}

export function spellHeart(b:Kit){
  const path:V3[]=[]
  for(let i=0;i<=32;i++){
    const a=TAU*i/32
    path.push([.482*Math.sin(a)**3,.395*Math.cos(a)-.146*Math.cos(2*a)-.061*Math.cos(3*a)-.032*Math.cos(4*a),0])
  }
  b.wire(path,.026,lit('ff7198',.822),36,5)
  b.wire(path.slice(2,8),.031,lit('ffe3bd',.939),9,5)
}
