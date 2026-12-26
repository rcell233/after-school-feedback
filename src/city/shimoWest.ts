import type {World} from '../world/world'
import {lit,metal,repeat} from '../engine/art'
import {westBed} from './shimoSites'
import {westLevel} from './shimoPorts'

/** Sighting down the track from the public crossing. All spans sit clear
 * of the two contact lines and have piers outside the maintenance fences. */
export function westCutting(w:World){
  const [l,r,n,s]=westBed,x=(l+r)*.5,len=r-l
  w.landscape(b=>b.at(0,westLevel,0,0,()=>{
    // The shoulder is slightly lower than the ballast. Keep the drain
    // between the two tracks closed even from a steep elevated view.
    b.box(x,-.366,0,len+.04,.32,s-n+.16,repeat('595362','road',len*.514,3.716))
    for(const h of [n,s])b.box(x,-.112,h,len,.254,.118,repeat('877e7b','concrete',len*.41,.21))
    for(const u of [l,r])b.box(u,-.117,0,.075,.234,s-n,'746e74')
    const iron=metal('4d5666'),cap=metal('99a1a0')
    // Switchgear beside the near post, with a plinth, weather lip, two
    // independently latched leaves and conduits down into the plinth.
    b.at(-68.828,0,5.241,Math.PI,()=>{
      b.box(0,.118,0,1.638,.25,.916,repeat('867f76','concrete',.871,.37))
      b.box(0,.984,0,1.415,1.486,.691,metal('92948a'))
      for(const side of [-1,1]){
        const x=.341*side
        b.box(x,.98,.351,.666,1.372,.033,metal('b7b9ad'))
        b.box(x,.98,-.352,.651,1.354,.028,cap)
        b.box(side*.097,.977,.39,.054,.193,.067,iron)
        for(let i=0;i<5;i++)b.box(x,1.311+i*.048,.374,.45,.022,.022,iron)
      }
      b.box(0,1.733,0,1.563,.071,.838,iron)
      b.box(0,1.776,0,1.558,.039,.825,cap)
      b.box(0,1.176,-.374,.484,.189,.021,'eed4a0')
      for(const x of [.77,.891])b.cyl(x,.312,0,.04,.668,iron,6)
      b.box(.79,.639,0,.281,.088,.091,iron)
    })
    // A transverse street at the top of the cutting. The deck and the
    // embankments continue behind the nearest row of roofs.
    const centre=-97.479
    for(const d of [-1,1]){
      b.box(centre,3.824,d*13.942,8.232,7.674,17.996,repeat('979186','sandstone',2.36,3.114))
      b.box(centre,3.415,d*5.254,8.412,6.884,.652,repeat('817c80','concrete',3.556,3.048))
      b.box(centre,6.976,d*5.023,8.423,.432,.79,iron)
      b.box(centre,7.561,d*6.01,8.32,.392,2.938,'6e676d')
    }
    b.box(centre,7.482,0,8.27,.573,10.232,repeat('577784','steel',3.42,3.93))
    b.box(centre,7.813,0,8.547,.244,45.979,repeat('87848b','road',3.444,11.504))
    for(const side of [-1,1]){
      const x=centre+side*4.137
      b.box(x,8.064,0,.277,.289,45.964,cap)
      for(let i=-11;i<=11;i++)b.box(x,8.585,i*2.024,.082,1.063,.098,iron)
      for(const y of [8.619,9.052])b.box(x,y,0,.081,.082,45.96,iron)
      for(const z of [-7.45,7.45]){
        b.box(x,9.664,z,.107,3.648,.127,iron)
        b.box(x-side*.739,11.491,z,1.613,.111,.179,iron)
        b.box(x-side*1.326,11.39,z,.792,.104,.25,lit('ffedc2',.644))
      }
    }
  }))
}
