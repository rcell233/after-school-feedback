import {riseAboveRoofs} from './altitude'
import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {half,rng} from '../engine/math'
import {lit} from '../engine/art'
import {sheets} from './pages'
import {distance} from './blueprint'
import {volume,type Volume} from './mass'
import {colours} from './housingStyle'

/** The distant eaves use exactly the same parcel, storey heights, ridge
 * axis and colours as the detailed house. Services do not migrate and
 * there is no second collision hull. One draw per street sheet. */
function longShot(b:Kit,m:Volume,shore=false){
  const {width:W,depth:D,eave:E,rise:R,lot}=m
  const c=colours(m),r=rng(lot.seed*579)
  b.at(m.x,m.foundation,m.z,m.yaw,()=>{
    b.box(0,E*.5-.086,0,W-.021,E+.146,D-.021,c.plaster)
    for(let i=0;i<m.floors;i++){
      for(const s of [-1,1]){
        const n=W>6.412?3:2
        for(let j=0;j<n;j++)b.box(((j+.5)/n-.5)*W,i*2.734+1.769,s*D*.5,
          W/n*(.534+r()*.235),1.188,.062,lit(r()>.51?'635b63':'736773',r()<.627?-.42:-.061))
        b.box(s*W*.5,i*2.734+1.763,-D*.177,.075,1.154,Math.min(2.911,D*.397),lit('665e68',-.139))
      }
    }
    if(m.isShop)b.box(0,m.ceiling-.149,D*.5,W+.116,.45,.482,c.accent)
    if(shore&&lot.seed>=821&&lot.seed<=826){
      const side=D*.5,n=W>6.412?3:2,hotel=lot.kind==='inn',frame='514c59'
      b.box(0,E-.21,0,W+.34,.297,D+.404,'7d7b80')
      for(let j=0;j<m.floors;j++){
        const y=j*2.734
        if(j>0){
          const depth=hotel?.744:.332
          b.box(0,y+.79,side+depth*.446,W-.185,.161,depth,'87818a')
          b.box(0,y+.716,side+.052,W-.265,.24,.109,'6b606a')
          for(const v of [.942,1.361])b.box(0,y+v,side+depth*.89,W-.331,.081,.087,frame)
          for(let i=0;i<=n;i++)b.box((i/n-.5)*(W-.389),y+1.127,side+depth*.885,.072,.681,.078,frame)
        }
        for(let i=0;i<n;i++){
          const u=((i+.5)/n-.5)*W
          b.box(u,y+1.817,side+.041,.08,1.132,.083,'baaaa2')
          b.box(u,y+2.435,side+.08,W/n*.787,.128,.214,'63616a')
        }
      }
      b.box(0,2.321,side+.261,W-.243,.287,.608,c.accent)
      b.box(-W*.251,1.832,side+.139,W*.392,1.619,.155,'534241')
      b.label(.095,2.731,side+.267,Math.min(W*.732,4.871),.416,lot.text??'', 'ffefc9',hotel?'483c36':'406265',.52)
      if(m.roof==='parapet'){
        b.box(-W*.19,E+.513,D*.143,1.364,1.01,1.766,'b3aca5')
        b.box(-W*.19,E+1.092,D*.143,1.531,.151,1.884,frame)
      }
    }
    if(m.roof==='parapet'){
      b.box(0,E+.073,0,W+.109,.198,D+.109,c.roof)
      b.box(W*.224,E+.433,-D*.268,1.68,.698,1.442,'cbc4b0')
    }else{
      const cross=m.roof==='cross',u=(cross?D:W)/2+.17,d=(cross?W:D)+.377
      b.at(0,E,0,cross?half:0,()=>{
        b.shape(0,-.061,0,[[-u+.17,.0],[u-.17,.0],[0,R]],d-.431,c.plaster)
        for(const side of [-1,1])b.box(side*u/2,R*.5,0,Math.hypot(u,R),.161,d,c.roof,0,[0,0,-side*Math.atan2(R,u)])
        b.box(0,R,0,.139,.17,d+.076,c.roof)
      })
    }
  })
}
export function horizon(w:World){
  const plan=w.city!.plan
  const shore=plan.marks[0].id==='katase'
  for(const bin of sheets(plan).values()){
    const trees=bin.street.filter(o=>o.style==='tree')
    if(!bin.lots.length&&!trees.length)continue
    const shell=w.moving(b=>b.noCast(()=>{
      for(const lot of bin.lots)longShot(b,volume(plan,lot),shore)
      for(const tree of trees){
        const x=tree.x,z=tree.z,y=plan.height(x,z),k=tree.size
        b.at(x,y,z,0,()=>{
          b.box(0,1.316*k,0,.231,2.671*k,.228,'836550')
          for(const s of [-1,1])b.oval(.346*s*k,(3.868+s*.592)*k,0,1.611*k,1.816*k,1.713*k,s===1?'689444':'406f4a',6)
        })
      }
    }))
    // The district pairs this proxy with the matching detail page. A
    // second independent distance test here used to leave bare pavement
    // between the two representations, especially in low-angle photos.
    w.scenery.push({node:shell,area:bin.cover,detail:bin.tag})
  }
  // Major landmarks visible from higher belvederes. The first view of
  // the bay on the approach also sees the white house and its ridge.
  for(const lot of plan.lots){
    if(!lot.model)continue
    const shell=w.moving(b=>b.noCast(()=>longShot(b,volume(plan,lot),shore)))
    w.frames.push(()=>{
      const p=w.player,d=distance(p.x,p.z,lot.bounds)
      shell.visible=d>43.21&&d<(shore?277.36:66+Math.max(0,riseAboveRoofs(plan,p.ground))*9.5)
    })
  }
}
