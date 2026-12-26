import {volume} from './mass'
import type {World} from '../world/world'

/** Address by lot, never by the visual tile containing its door. These
 * counters and the accessible footprint use the same local coordinate. */
const visits:Record<number,[string,string[],string?,number[]?]>={
  22405:['翻一翻寄卖箱',['写着「下北泽」的隔板后面塞满了手写封套。','空出来的最后一格，刚好放得下一张纸板做的样片。','「下次演完，带一张你们的过来吧。」'],'寄卖箱里的空位'],
  256:['打气筒旁的车铃',['修车师傅转了一下后轮。嗒嗒，嗒嗒嗒嗒，嗒。','「响到第三拍就不匀了，得再调一下。」这家店也有调音师。'],'轮辐节拍',[79,79,86]],
  44:['取样片',['「拍乐队照的话，四位都可以再靠近一点。」','冲印袋里有四张同样的照片。只有最右边那双眼睛，一张比一张睁得大。'],'四格样片',[71,83]],
  1354:['绣球花形的和果子',['「留一点给花心。」店主笑着把茶水斟满。','花瓣是切成小方块的寒天。连最小的一粒，也透着紫色。'],'琥珀糖'],
}
export function counter(w:World,seed:number){
  const plan=w.city!.plan,lot=plan.lots.find(l=>l.seed===seed)!
  const room=volume(plan,lot),entry=room.access
  if(!entry||lot.host!==w.id)throw new Error('Missing sales floor for '+w.id+'/'+seed)
  const [x,z]=w.frame.local(...room.point(...entry.service))
  const [title,lines,stamp,notes]=visits[seed]
  w.hot(title,x,z,{r:1.41,h:1.36,lines,stamp,kind:notes?'listen':'inspect',
    effect:notes?()=>notes.forEach((n,i)=>w.pluck(n,.625,.082,i*.181,.696,0,-.058)):undefined})
}
