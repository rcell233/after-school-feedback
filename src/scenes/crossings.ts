import type {Kit} from '../engine/geometry'
import {metal,lit} from '../engine/art'
const housing=metal('505163'),post=metal('888388',.569)
export function locator(b:Kit,x:number,y:number,z:number,yaw:number,one:string,two:string,accent='236399',height=2.217,width=2.246){
  b.at(x,y,z,yaw,()=>{
    b.cyl(0,height*.5+.27,0,.059,height+.54,post,10)
    b.cyl(0,.134,0,.124,.268,housing,10,.089)
    b.ao(0,.017,0,.617,.51,.486)
    for(let s of [-1,1]){
      const h=height-.364*s
      b.box(0,h,0,width,.714,.066,post,.028)
      b.box(0,h,.032,width-.052,.671,.041,'efece4',.018)
      b.label(0,h+.017,.059,width-.102,.583,s<0?one:two,'fdf8de',s<0?accent:'427f80',.177,0,0,'Yu Gothic',45)
      b.box(0,h,-.061,1.082,.063,.081,post)
    }
    b.box(0,height+.88,-.117,1.709,.071,.151,post)
    b.box(0,height+.844,-.127,1.484,.034,.148,lit('ebfff2',-1.413))
  })
}
export function convex(b:Kit,x:number,z:number,yaw=.12){
  const amber=metal('ec8147')
  b.at(x,0,z,yaw,()=>{
    b.cyl(0,1.888,0,.056,3.823,amber)
    b.cyl(0,.323,0,.096,.668,post)
    b.rod([-.034,3.345,.045],[.42,3.384,.177],.049,amber)
    b.box(0,1.544,.059,.215,.961,.065,'fff8e2',.024)
    for(let i=0;i<3;i++)b.label(0,1.797-i*.252,.104,.158,.235,'▲注意'[i],'d55e37','',.254)
    b.at(.271,3.366,.227,[-.226,.21,-.122],()=>{
      b.disc(0,0,0,.531,.156,amber,24)
      b.disc(0,0,.078,.457,.046,'537281',24)
      b.oval(0,0,.108,.894,.884,.16,metal('8499ac',.848),18)
      b.ring(0,0,.124,.465,.033,amber,[0,0,0],26)
      b.shape(0,0,.182,[[-.369,-.123],[-.332,.181],[-.206,.29],[-.127,.08],[.031,.07],[.228,.158],[.397,.143],[.347,-.151],[.281,-.293],[-.237,-.285]],.011,'4d626b')
      b.shape(0,0,.193,[[.03,.082],[.223,-.164],[.226,-.327],[.103,-.417],[-.175,-.36],[-.266,-.304],[-.03,.05]],.011,'a09d96')
      b.wire([[-.305,.201,.195],[-.198,.314,.195],[-.11,.342,.195]],.028,lit('fffcdd',.51))
      b.wire([[-.528,.017,.06],[-.407,.364,.068],[-.022,.525,.074],[.384,.377,.056],[.507,.078,.03]],.054,amber)
    })
  })
}
