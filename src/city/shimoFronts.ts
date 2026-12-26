import type {V2} from '../engine/math'
import type {Builder} from './blueprint.ts'
import {around,parcel,siteFrame} from './shimoPorts.ts'

export const lampBays=[0,-6.117,-9.964]
export const gateAngle=0,gate=siteFrame('ichiban')
export const vintageAngle=0,vintage=around(8.4,-25.7,0)
export const stationers=parcel(gate,2.988,10.03,-10.883,-2.883)
export const diner=parcel(gate,-9.375,-2.95,-4.711,.193)
export const wardrobe=parcel(vintage,-4.54,4.54,-9.62,-2.11)
export const racks=[
  [2.32,-3.43,2.41,.62],[-3.972,-6.63,.68,2.63],
  [-1.112,-5.08,2.125,.629],[1.811,-7.774,2.928,.879],
  [3.84,-5.33,.592,1.816],[-2.81,-2.97,1.72,.707]
]
// The sole printed hoodie hangs from the south rail. Its interaction is
// measured from the hook, on the visitor's side of the same footprint.
export const hoodieOffset=.394
export const hoodieStop=vintage(racks[0][0]+hoodieOffset*racks[0][2]*.46,racks[0][1]+racks[0][3]/2+.65)
export const rockers:V2[]=[[-8.23,-33.256],[-3.27,-32.047]]
export function frontage(d:Builder){
  d.mask('文具店',stationers)
  d.mask('ハンバーガー店',diner)
  d.pad('brick',wardrobe,.002,'c5907b')
  for(const [x,z,w,h] of racks)d.mask('旧衣摊',parcel(vintage,x-w/2,x+w/2,z-h/2,z+h/2))
  for(const [x,z] of rockers)d.mask('摇马',[x-.517,x+.517,z-.224,z+.224])
  // Shared footprint for the timber tree seat and the exposed roots.
  d.prop('zelkovaSeat',-6.004,-36.68,0,1,undefined,[8.264,2.372])
  d.prop('parkBoard',6.625,-34.064,-Math.PI/2,1,undefined,[.413,1.816])
  d.prop('leafLitter',-6.004,-36.68)
  d.prop('tree',-13.94,-31.411,.86,1.247,undefined,.563)
  d.prop('bike',3.605,-36.31,-.257,.948,'7b5050',[1.74,.658])
  d.wall('brick',.752,.236,vintage(-4.346,-9.512),vintage(4.346,-9.512))
  d.wall('fence',1.165,.093,vintage(-4.498,-9.326),vintage(-4.498,-3.879))
  for(const side of [-1,1]){
    for(const t of lampBays){
      const [x,z]=gate(side*2.679,t)
      d.mask('一番街灯座',[x-.095,x+.095,z-.095,z+.095])
    }
  }
}
