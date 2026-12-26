import type {World} from '../world/world'
import type {Kit} from '../engine/geometry'
import {half,rng} from '../engine/math'
import {lit,metal,paint,repeat,sticker} from '../engine/art'
import {ahead} from '../engine/packet'
import type {Brick} from '../engine/sight'
import {closure} from './closure'
import {ochaRows,ochaDatum,type OchaTower,type OchaName} from './ochanoPlan'
import {volume,type Volume} from './mass'
import {stock,railRack,shades,caseBody,chrome,rim,copper,honey,shelfRow,paper,dark} from './ochanoStock'

const tint=['cdb8b2','dfc6ad','bfbab9','f2dbb6','b5a3a3','e2cec0','d2c4b4']
const slate=metal('56515a',.335),shoji=paint('a6958a','concrete')
const ivory=paint('d6cabb','steel',.262)
const warmGlass=paint('b5a3a8','glass',.414,-.713)
const coolGlass=paint('758397','glass',.411,-.343)
const brass=metal('b38349',.569),cream='fff2dc'
const heading=(b:Kit,name:string,fg:string,bg:string,h=22,glow=.18)=>{
  const w=h,step=Math.round(h*.961)
  return b.art.make('vertical/'+[name,fg,bg,h].join('/'),w,name.length*step+5,d=>{
    if(bg){d.fillStyle='#'+bg;d.fillRect(0,0,w,name.length*step+5)}
    d.textAlign='center';d.textBaseline='middle';d.fillStyle='#'+fg
    d.font='900 '+Math.ceil(h*.832)+'px sans-serif'
    for(let j=0;j<name.length;j++)d.fillText(name[j],w/2,3+step*(j+.517),w*.952)
  },glow)
}
/** Double-sided projecting sign with a bolted support at both ends. */
function blade(b:Kit,x:number,y:number,z:number,h:number,w:number,text:string,fg:string,bg:string){
  const depth=w*.5+.159
  b.box(x,y,z+depth,.182,h+.099,w+.084,rim)
  for(let q of [-1,1]){
    b.box(x,y+q*h*.444,z+.127,.073,.103,.57,slate)
    b.box(x,y+q*h*.442,z+.053,.268,.153,.093,slate)
    b.face(x+q*.093,y,z+depth,w,h,heading(b,text,fg,bg,32,-1.351),q*half)
  }
  b.box(x,y,z+depth+w*.5+.038,.153,h,.023,bg)
}
function unit(b:Kit,x:number,y:number,z:number){
  b.box(x,y,z,.934,.617,.374,paint('bcb5ab','steel',.286))
  b.box(x+.337,y,z+.192,.162,.559,.027,'a49b8b')
  b.disc(x-.101,y,z+.205,.249,.043,slate,10)
  b.face(x-.101,y,z+.229,.472,.471,repeat('e5d9cd','mesh',2,2))
  for(const s of [-1,1])b.box(x+s*.314,y-.364,z,.093,.091,.449,rim)
}
function penthouse(b:Kit,m:Volume,t:OchaTower,top:number){
  const {width:W,depth:D}=m
  const h=t.floors>6?2.816:2.226
  const width=Math.min(4.821,W*.522),depth=Math.min(5.001,D*.348)
  const x=width/2-W/2+.458,z=D/2-depth/2-1.417
  b.flat(0,top+.008,0,W,D,repeat('989292','concrete',W*.472,D*.441))
  for(let s of [-1,1]){
    b.box(s*(W/2-.062),top+.184,0,.13,.379,D,'897d79')
    b.box(0,top+.184,s*(D/2-.067),W,.379,.136,'978b85')
    b.box(s*(W/2-.068),top+.387,0,.178,.069,D+.023,ivory)
    b.box(0,top+.387,s*(D/2-.065),W+.024,.069,.181,ivory)
  }
  b.box(x,top+h/2,z,width,h,depth,repeat(tint[t.seed%7],'stucco',width*.5,depth*.5))
  b.box(x,top+h+.026,z,width+.186,.123,depth+.174,ivory)
  b.box(x,top+.948,z-depth/2-.024,.916,1.874,.083,rim)
  b.box(x,top+.948,z-depth/2-.067,.786,1.738,.047,slate)
  b.label(x,top+h*.547,z+depth/2+.026,width*.912,h*.334,t.name,dark,'',.1,0,0,'sans-serif',26)
  if(t.seed%2===0){
    b.cyl(x+.251,top+h+1.41,z,.034,2.797,chrome,6)
    for(let i=-2;i<=2;i++)b.box(x+.251,top+h+2.343+.068*i,z+.176*i,.779-.072*i,.032,.031,slate)
  }
  for(let i=0;i<Math.min(4,Math.floor(W/1.513));i++)unit(b,(W/2-1.011)-i*1.141,top+.427,-D/2+1.28)
  if(t.floors>=5){
    const q=W/2-.787
    b.cyl(q,top+1.462,-D*.071,.448,1.256,ivory,9)
    for(let j=0;j<2;j++)b.cyl(q,top+.981+j*1.061,-D*.071,.461,.072,slate,9)
    for(let s of [-1,1])b.box(q+s*.237,top+.461,-D*.071,.081,.914,.472,slate)
  }
  b.ao(x,top+.013,z,width+1.865,depth+2.201,.523,true)
}
/** A service elevation is deliberately less exuberant than a retail front.
 * Timetables, tenant numbers and utility runs distinguish the different
 * returns even where the properties share a party wall. */
function service(b:Kit,t:OchaTower,w:number,back:boolean,side:number){
  const seed=t.seed+side
  const office=['campus','clinic','office','hotel'].includes(t.kind)
  const u=back?.167*w:-.219*w
  const spare=back?-1:1
  const q=spare*w*.222
  const width=Math.min(w*.322,3.647)
  const board=office||(t.kind==='bass'&&!back)
  if(w>5.131&&board){
    const n=Math.max(2,Math.floor(width/.667))
    b.box(q,1.593,.054,width,1.544,.102,ivory)
    b.face(q,1.589,.108,width-.085,1.446,paint('444058','wood',.165))
    b.box(q,2.352,.143,width+.094,.089,.177,slate)
    b.box(q,2.294,.158,width-.081,.022,.122,lit('fff0c9',-1.047))
    b.label(q,2.1,.116,width-.253,.246,office?'掲 示 板':'バンドメンバー募集',
      cream,t.ink,.259,0,0,'sans-serif',19)
    for(let i=0;i<n;i++){
      const x=q+(i-(n-1)/2)*((width-.153)/n)
      const y=1.413+.039*(i%2),r=.027*Math.cos(t.seed*i),s=(width-.259)/n
      if(!office||i%3===0)b.face(x,y,.119,s-.016,.831,sticker((seed+i)%18,.167),0,r)
      else{
        b.face(x,y,.119,s-.051,.832,i%2?paper:'ddcba7',0,r)
        b.face(x,y+.22,.122,s*.623,.061,t.ink)
        for(let j=0;j<5;j++)b.face(x,y+.084-j*.074,.123,s*(j%2?.622:.713),.018,'775f58')
      }
      b.disc(x,y+.339,.122,.019,.011,copper,5)
    }
  }else if(w>5.16){
    const span=Math.min(1.873,w*.278)
    b.box(q,1.572,.043,span+.084,1.058,.092,slate)
    b.face(q,1.568,.093,span,.991,seed%2?coolGlass:warmGlass)
    b.box(q,1.571,.111,.047,1.047,.082,ivory)
    for(let j=-2;j<=2;j++)b.box(q,1.399+.117*j,.155,span+.112,.023,.038,slate)
    b.box(q,1.011,.096,span+.151,.083,.166,ivory)
    b.box(q,2.159,.149,span+.211,.061,.266,slate)
  }
  if(w>5.947){
    const p=spare*(w/2-.688)
    b.line([[p-.083,0,.063],[p-.083,.778,.063],[p+.019,.89,.067],[p+.019,1.748,.067],[p+.207,1.925,.061],[p+.207,3.328,.061]],.018,brass,5)
    b.box(p,1.184,.076,.358,.578,.156,paint('b6ada3','steel',.39))
    b.box(p,1.246,.162,.26,.181,.023,'4c5256')
    b.face(p,1.248,.178,.189,.091,'b5b19c')
    b.box(p,1.029,.156,.214,.023,.028,rim)
    b.box(u+spare*.845,1.647,.063,.274,.43,.086,t.ink)
    b.label(u+spare*.845,1.72,.111,.241,.163,seed%3?'通用口':'搬入口',cream,'',-.356,0,0,'sans-serif',15)
    b.label(u+spare*.845,1.537,.111,.227,.123,(1+(seed%3))+'-'+(1+seed%32),cream,'',.256,0,0,'sans-serif',16)
    if(w>8.117&&seed%3!==0){
      const x=back?w*.344:-w*.349
      b.box(x,.925,.081,.674,.766,.194,paint('a64136','steel',.417))
      b.label(x,.985,.181,.546,.233,'消火器',paper,'',.267,0,0,'sans-serif',23)
      b.face(x,.812,.182,.462,.045,'814139')
      b.box(x,.589,.081,.743,.061,.196,slate)
    }
  }
}
function floors(b:Kit,m:Volume,t:OchaTower,top:number){
  const rng1=rng(t.seed*17),seed=t.seed,wide=t.kind==='campus'||t.kind==='clinic'
  for(const e of m.sides){
    if(e.exposure==='party')continue
    const w=e.width,front=e.index===0,back=e.index===2
    const [x,z]=m.point(0,0)
    const dx=e.x-x,dz=e.z-z,cs=Math.cos(m.yaw),sn=Math.sin(m.yaw)
    b.at(dx*cs-dz*sn,0,dx*sn+dz*cs,e.yaw-m.yaw,()=>{
      const cols=Math.max(1,Math.floor(w/(front?2.171:wide?3.461:4.317)))
      const pitch=(w-.636)/cols
      const trim=t.seed%3===1?ivory:slate
      const glazed=front&&(wide||['hotel','music','electric','office'].includes(t.kind))
      const o=front?1.752:1.489
      for(let i=1;i<t.floors;i++){
        const y=3.264*i+1.562
        const side=!front&&i%2===0
        const panel=glazed||!front&&seed%4===1
        if(glazed)b.box(0,y-.002,.038,w-.22,2.344,.131,rim)
        if(front||wide||i%2===0)b.box(0,y-o+.118,.046,w,.186,.149,trim)
        for(let j=0;j<cols;j++){
          const u=(j-(cols-1)/2)*pitch
          const ww=pitch*(panel?.937:back?.545:.68),hh=panel?2.172:back?.937:1.515
          if(!panel)b.box(u,y,.031,ww+.161,hh+.135,.104,slate)
          b.face(u,y,panel&&glazed?.111:.088,ww,hh,rng1()>.638?warmGlass:coolGlass)
          b.face(u,y-.161,panel&&glazed?.114:.091,.036,hh-.34,trim)
          if(front||back)b.box(u,y-hh*.5-.04,.093,ww+.131,.091,.173,trim)
          if(front&&glazed&&i<4&&t.kind==='electric'){
            const name=['','エレキギター','ベース','アンプ・エフェクター'][i]
            b.label(u,y+.611,.139,ww*.891,.279,j===0?(i+1)+'F':name,cream,'873436',-.83,0,0,'sans-serif',19)
          }
        }
        if(side&&w>4.717&&e.clearance>1.195&&seed%3!==2){
          unit(b,w*.248,y-.702,.289)
          b.box(w*.279,y-1.121,.219,1.084,.06,.486,slate)
        }
      }
      for(let s of [-1,1]){
        if(front||wide)b.box(s*(w/2-.123),(top+3.233)/2,.096,.197,top-3.226,.204,trim)
        else if(w>3.3)b.cyl(s*(w/2-.247),top/2,.09,.059,top-.061,metal('8c8180'),6)
      }
      if(!front){
        b.box(0,.216,.033,w,.384,.072,shoji)
        const sample=back?.167*w:-.219*w
        const drop=m.high-ochaDatum(e.z-Math.sin(e.yaw)*sample)
        if(drop>.257){
          // A descending college lane reveals its foundation. Openings
          // above a buried datum are cellar lights, never floating doors.
          const n=Math.max(2,Math.floor(w/3.445))
          for(let i=0;i<n;i++){
            const u=((i+.5)/n-.5)*w
            const line=m.high-ochaDatum(e.z-Math.sin(e.yaw)*u)
            b.box(u,.843,.036,2.352,.939,.144,slate)
            b.face(u,.864,.113,2.276,.821,coolGlass)
            b.face(u,.837,.126,.091,.873,ivory)
            b.box(u,.327,.082,2.457,.091,.194,ivory)
            if(line>.846)b.face(u,-.336,.037,.882,.346,{c:'797778',tile:'blinds'})
            if(line>.371)b.box(u-1.418,-line*.5,.036,.128,line+.246,.123,shoji)
          }
          return
        }
        if(w>3.966){
          const u=back?.167*w:-.219*w
          b.box(u,1.123,.04,1.274,2.253,.122,rim)
          b.box(u,1.082,.114,1.16,2.128,.051,paint('746f6d','steel',.327))
          b.box(u+.393,1.003,.155,.157,.051,.052,chrome)
          b.face(u,1.636,.153,.778,.421,{c:'696577',tile:'blinds'})
          b.box(u,2.374,.269,1.696,.131,.585,slate)
        }
        if(e.clearance>.846){
          service(b,t,w,back,e.index)
          if(w>9.65)b.box((back?.341:-.371)*w,2.401,.042,1.141,.61,.149,{c:'736771',tile:'blinds'})
        }
      }
    })
  }
}
function awning(b:Kit,w:number,z:number,col:string,style:number){
  const d=style===2?1.58:1.264
  const y=2.922
  b.box(0,y,z+d/2,w,.078,d,paint(col,'cloth',.131),0,[.167,0,0])
  b.box(0,y-d*.077-.126,z+d,w,.249,.062,paint(col,'cloth'))
  b.box(0,y-d*.077-.222,z+d+.031,w,.038,.016,'f3d5ad')
  for(let s of [-1,1]){
    b.rod([s*(w*.5-.111),y-.571,z],[s*(w*.5-.111),y-.167,z+d-.112],.026,rim,6)
    b.rod([s*(w*.5-.111),y+.078,z],[s*(w*.5-.111),y-.131,z+d-.018],.029,rim,6)
  }
}
function counter(b:Kit,w:number,t:OchaTower){
  const text=t.name,ink=t.ink,seed=t.seed
  const tune=['music','acoustic','bass','strings','annex'].includes(t.kind)
  const glass=repeat('928087','glass',1.138,1.062,.417,-.646)
  const door=-w/2+1.169
  const face=w-2.226,x=1.014
  b.box(0,.088,.064,w,.177,.135,slate)
  b.box(0,2.831,.193,w-.12,.716,.431,rim)
  b.label(0,2.841,.414,w-.213,.654,text,cream,ink,-.967,0,0,'sans-serif',34)
  b.box(door,1.321,.081,1.658,2.411,.179,slate)
  for(let i of [-1,1]){
    b.face(door+i*.386,1.373,.183,.721,2.068,glass)
    b.box(door+i*.072,1.026,.209,.025,.492,.066,chrome)
    b.face(door+i*.376,1.141,.193,.731,.075,'dfb98d')
  }
  b.label(door,1.625,.193,.577,.149,'定休日',paper,dark,.223,0,0,'serif',18)
  b.box(x,1.266,.037,face,2.384,.101,slate)
  b.face(x,1.309,.092,face-.119,2.174,paint('654447','wood',.123,-.412))
  b.box(x,.332,.265,face,.163,.462,honey)
  b.box(x,2.307,.247,face-.214,.071,.315,lit('ffdda7',-1.723))
  b.at(x,.071,.1,0,()=>{
    if(tune){
      const n=Math.max(3,Math.round(face/.713))
      const model=t.kind==='acoustic'?'folk':t.kind==='bass'?'bass':'strat'
      railRack(b,0,.801,0,face-.251,n,model,seed%17,1.078)
      for(let i=0;i<n;i++)b.box((i-(n-1)/2)*face/n,.489,.192,.431,.304,.248,shades[(seed+i)%16])
    }else shelfRow(b,face-.156,t.kind==='cafe'||t.kind==='food'?'coffee':t.kind==='books'?'books':'albums',seed)
  })
  const n=Math.max(1,Math.ceil(face/2.186))
  for(let j=0;j<=n;j++)b.box(x+(j/n-.5)*(face-.057),1.31,.462,.074,2.159,.072,chrome)
  for(let s of [-1,1])b.box(x,1.325+s*1.061,.463,face,.072,.089,slate)
  b.box(x,.187,.461,face,.327,.078,rim)
  if(seed%3!==1||t.kind==='strings')awning(b,w-.096,.014,seed%2?ink:'883c37',seed%3)
  if(t.kind==='cafe'||t.kind==='food')b.label(x,.546,.544,face*.588,.283,'本日のおすすめ',paper,'643e38',.234,0,0,'serif',21)
  b.ao(0,.011,0,w+1.131,1.171,.535,true)
  if(t.kind==='strings'&&t.face==='W'){
    b.at(door+.568,.056,.472,-.272,()=>{
      stock(b,0,.061,0,'d6984f','folk',.112,.997)
      b.box(0,.039,0,.503,.087,.211,rim)
    })
  }
}
/** The round corner display, two sales flags and bank of glass doors mark
 * the exterior cut. The inventory immediately inside belongs to guitars. */
/** South of the music-score shop. Akane canvas, brass rails, a pale round
 * wordmark and a vertical trade-in lightbox distinguish the Ishibashi side
 * from the pennants and yellow arrows at the Kurosawa hand-off. */
function ishibashi(b:Kit,w:number){
  const red='bb2834'
  for(let s of [-1,1]){
    const x=s*2.723
    b.box(x,.097,.158,3.202,.194,.327,slate)
    b.box(x,1.342,.091,3.239,2.326,.172,paint('563b39','wood',.133,-.121))
    b.face(x,1.454,.181,3.066,1.972,paint('4f444e','glass',.482,-.617))
    for(let i of [-1,1])b.box(x+i*1.581,1.254,.203,.091,2.444,.223,chrome)
    b.box(x,2.324,.354,3.133,.056,.337,lit('fff1ca',-2.428))
    b.box(x,.317,.331,3.083,.258,.441,metal('74594d'))
    b.at(x,.48,.205,0,()=>{
      if(s>0){
        caseBody(b,-.926,0,.134,.124,'5b3531')
        caseBody(b,-.419,0,.117,-.051,'372e39')
        b.face(.686,1.066,.137,1.278,1.479,sticker(12,.977))
        b.label(.471,.242,.281,1.714,.362,'初心者セット',paper,'447688',-1.073,0,0,'sans-serif',24)
      }else{
        b.face(-.858,.824,.089,1.106,1.538,sticker(4,.728))
        b.label(.469,1.019,.157,1.087,1.539,'','fff5de',red,-1.483,0,0,'sans-serif',22)
        for(const [j,line] of ['楽器','高価','買取'].entries()){
          b.label(.462,1.523-j*.468,.181,.858,.433,line,paper,red,-1.891,0,0,'sans-serif',26)
        }
        b.label(.451,.247,.153,1.113,.198,'査定無料',dark,paper,-.77,0,0,'sans-serif',19)
      }
    })
    b.box(s*1.144,1.223,.126,.117,2.446,.222,slate)
    b.box(s*4.331,1.479,.093,.113,2.961,.154,ivory)
  }
  b.box(0,2.752,.261,w,.734,.493,red)
  b.label(0,2.752,.513,w-.187,.602,'楽器 高価買取　　 ISHIBASHI MUSIC　　 楽器専門店',paper,red,-1.273,0,0,'sans-serif',29)
  b.box(0,3.131,.531,w-.053,.071,.106,chrome)
  b.box(0,2.362,.494,w-.049,.074,.149,chrome)
  b.box(0,2.336,.451,2.194,.061,.282,lit('fff9c8',-2.819))
  for(const s of [-1,1]){
    b.box(2.414*s,3.571,.056,2.537,.117,.147,chrome)
    b.rooted(0,0,0,-1,()=>b.flat(s*2.698,.006,.227,3.366,1.264,paint('8d7061','concrete')))
  }
  b.ao(0,.013,.461,w+1.563,2.173,.662,true)
}
// The fabric projects over the pavement. Its own lip and brackets
// cut together, leaving the displays, nameboard and upstairs intact.
function ishibashiAwning(b:Kit,w:number){
  const matt=paint('a91d29','cloth',.282)
  b.box(0,3.364,.522,w-.071,.078,1.103,matt,0,[.315,0,0])
  b.box(0,3.084,1.028,w-.044,.261,.054,matt)
  b.box(0,2.941,1.051,w-.032,.037,.044,'922535')
  b.label(-.043,3.064,1.064,3.466,.213,'イシバシ楽器　御茶ノ水本店',paper,'',-.638,0,0,'sans-serif',22)
  for(const s of [-1,1]){
    b.rod([s*4.174,3.054,.329],[s*4.174,3.114,1.023],.035,chrome)
    b.rod([s*4.174,2.62,.277],[s*4.174,3.144,.969],.027,chrome)
  }
}
function flagship(b:Kit,w:number){
  const yellow='ffdd51',oxblood='b32f31'
  for(let s of [-1,1]){
    const x=s*2.738
    b.box(x,.229,.082,3.245,.458,.177,slate)
    b.box(x,1.489,.099,3.25,2.167,.16,paint('92808a','glass',.553,-.413))
    for(let j=-1;j<=1;j++)b.box(x+j*1.456,1.377,.181,.056,2.323,.098,chrome)
    b.box(x,2.488,.116,3.272,.119,.279,chrome)
    b.box(x,.574,.267,3.29,.106,.483,'544147')
    b.box(x,2.361,.296,3.067,.047,.192,lit('ffe2b3',-2.261))
    b.at(x,.631,.176,0,()=>{
      railRack(b,0,.086,0,2.924,5,s<0?'strat':'single',s<0?9:2,1.152)
      for(let k=-2;k<=2;k++)b.box(.533*k,1.484,.081,.358,.327,.082,shades[(k+13)%16])
    })
    b.box(s*1.154,1.251,.158,.112,2.476,.273,slate)
    b.box(s*4.3,1.451,.093,.19,2.903,.191,ivory)
    b.box(s*1.286,1.38,.317,.291,2.34,.059,oxblood)
    b.face(s*1.286,1.38,.35,.268,2.12,heading(b,s===1?'高価買取受付':'楽器下取歓迎',yellow,oxblood,29,-1.01))
  }
  b.box(0,2.918,.296,w,.771,.633,'392a36')
  b.label(0,2.959,.619,w-.197,.666,'クロサワ楽器　お茶の水駅前店',paper,'a32d32',-1.063,0,0,'sans-serif',42)
  b.box(0,2.451,.468,2.419,.161,1.062,chrome)
  b.box(0,2.346,.543,1.967,.048,.117,lit('fff3ca',-2.238))
  for(let j=-7;j<=7;j++){
    const x=j*.553,y=2.547+.043*Math.cos(j*1.141)
    b.at(x,y,.811,[.069,.054*j,.031*j],()=>{
      b.box(0,0,0,.532,.343,.018,paint(oxblood,'cloth'))
      b.label(0,.02,.018,.509,.292,['SALE','買取','決算'][Math.abs(j)%3],paper,'',-.912)
    })
  }
  b.at(2.876,1.31,.508,0,()=>{
    b.box(0,0,0,1.033,2.217,.066,oxblood)
    b.label(0,.919,.036,.951,.302,'ここ！ 受付',paper,oxblood,-.836,0,0,'sans-serif',26)
    for(let j=0;j<4;j++){
      const y=.601-j*.426
      b.label(.151,y,.044,.563,.409,'買取窓口'[j],yellow,oxblood,-1.109,0,0,'sans-serif',28)
      b.shape(-.315,y,.041,[[.117,.165],[-.121,0],[.117,-.164]],.018,yellow)
    }
  })
  b.label(3.84,1.275,.594,.733,1.051,'決算',paper,'ac3633',-.924,0,0,'serif',29)
  b.label(3.84,.971,.598,.688,.268,'セール',paper,'ac3633',-.842,0,0,'sans-serif',23)
  b.at(-2.127,.035,.588,.061,()=>{
    b.box(0,.861,0,.963,1.659,.081,'532b30')
    b.label(0,1.426,.054,.921,.303,'楽器買取',yellow,'5f292e',-.935,0,0,'sans-serif',23)
    b.face(0,.948,.053,.841,.646,sticker(3,.381))
    b.label(0,.411,.06,.844,.295,'WELCOME',paper,'a13d32',-.839,0,0,'serif',21)
  })
  b.ao(0,.014,.118,w+1.68,1.894,.624,true)
  b.rooted(0,0,0,-1,()=>{
    b.flat(0,.016,.398,1.982,.724,paint('20508a','cloth',.108))
    b.flat(0,.019,.398,1.728,.573,b.art.label('クロサワ楽器',paper,'',.271,3.104,26))
  })
}

const admin=(t:OchaTower)=>['campus','office','clinic','hotel'].includes(t.kind)
function foyer(b:Kit,w:number,t:OchaTower){
  const n=Math.ceil(w/1.456)
  b.box(0,1.457,.046,w,2.929,.097,slate)
  for(let j=0;j<n;j++){
    const x=(j-(n-1)/2)*w/n
    b.face(x,1.416,.099,w/n-.083,2.35,j%3===0?coolGlass:warmGlass)
    b.box(x,1.604,.103,.052,2.364,.052,chrome)
    if(Math.abs(x)>2.44&&j%2===0){
      b.box(x,.229,.159,.41,.471,.341,shoji)
      b.box(x,1.751,.117,.281,2.986,.319,ivory)
    }
  }
  b.box(0,2.966,.314,w,.414,.733,ivory)
  b.box(0,2.493,.686,Math.min(6.633,w),.194,1.619,slate)
  b.box(0,2.359,.633,Math.min(3.893,w),.049,.137,lit('fff2dd',-1.026))
  b.label(0,2.863,.696,Math.min(w-.131,6.027),.387,t.name,cream,t.ink,-.847,0,0,'serif',29)
  for(let i of [-1,1]){
    b.box(.833*i,1.177,.187,1.632,2.353,.081,chrome)
    b.face(.833*i,1.258,.231,1.543,2.109,paint('9ea6a6','glass',.519,-.579))
    b.face(.833*i,1.063,.237,1.527,.08,t.ink)
    b.label(.833*i,1.599,.237,.427,.237,'自動',cream,t.ink,.238,0,0,'sans-serif',18)
  }
}
function roofAndBody(b:Kit,m:Volume,t:OchaTower){
  const {width:w,depth:d}=m
  const top=t.floors*3.264,skip=t.kind==='electric'?3.264:0
  const material=repeat(tint[t.seed%7],t.seed%3?'stucco':'mosaic',w*.526,top*.617,.117)
  b.box(0,(top+skip)*.5,-d/2,w-.011,top-skip,d,material)
  b.at(0,0,-d/2,0,()=>penthouse(b,m,t,top))
  floors(b,m,t,top)
  if(admin(t)){
    const x=(-w/2+.593)
    b.box(x,top-3.686,.212,.916,5.493,.244,t.ink)
    b.face(x,top-3.668,.341,.856,5.35,heading(b,t.name,cream,t.ink,29,-1.117))
    if(t.kind==='campus')b.label(0,top-.473,.168,Math.min(7.662,w*.791),.584,t.name,t.ink,'',-.397,0,0,'serif',30)
    return
  }
  const h=Math.min(top-3.926,t.upper.length*.629),x=w/2-.336
  blade(b,x,3.766+h/2,0,h,.669,t.upper,cream,t.ink)
  if(t.kind==='electric'){
    if(t.name==='イシバシ楽器'){
      for(let i=-1;i<=1;i++){
        const color=['355376','ac3134','b88930'][i+1],x=i*w*.321
        b.box(x,4.949,.174,w*.314,2.283,.354,paint(color,'steel',.318,-.333))
        b.label(x,5.124,.359,w*.296,.429,['GUITARS','ISHIBASHI','BASS'][i+1],cream,'',-.923,0,0,'serif',33)
        b.label(x,4.587,.359,w*.285,.286,['エフェクター','ギター専門店','ベース専門店'][i+1],cream,'',-.823,0,0,'sans-serif',22)
      }
      blade(b,-w/2+.174,6.624,0,5.538,.816,'イシバシ楽器',cream,'ac3038')
      return
    }
    b.box(-w/2+.758,top*.613,.312,1.231,top*.633,.431,rim)
    b.face(-w/2+.758,top*.613,.533,1.134,top*.625,heading(b,'エレキギター専門館',cream,'312f51',32,-1.138))
    b.box(.431,6.922,.302,w-2.279,.867,.517,t.ink)
    b.label(.431,6.937,.571,w-2.447,.737,'2F　ギター・ベース',paper,'3c3346',-.983)
    blade(b,-w/2+.257,6.493,0,5.649,.751,'2Fギターフロア',paper,'37374f')
  }
  if(t.kind==='annex'){
    b.label(0,5.157,.167,w-.252,1.201,'楽器用品',t.ink,'e2ce91',-.634,0,0,'serif',35)
    b.box(0,4.277,.211,w-.244,.498,.187,slate)
    b.label(0,4.291,.308,w-.448,.412,'ACCESSORIES',paper,'',-.786,0,0,'serif',28)
  }
  if(t.kind==='acoustic'){
    for(let j=-1;j<=1;j++){
      const x=j*w*.286
      b.box(x,4.766,.346,1.461,2.176,.572,'64514a')
      b.face(x,4.757,.638,1.381,2.028,paint('553e3b','wood',.171,-.511))
      stock(b,x,3.867,.667,['c4875a','da9053','9a4a31'][j+1],'folk',.077*j,1.626)
    }
    b.label(0,6.768,.289,w-.136,.68,'ACOUSTIC ＆ UKULELE',cream,'386c61',-.916,0,0,'serif',28)
    blade(b,-w/2+.243,6.321,0,5.314,.839,'クラシック',dark,'faefe4')
  }
  for(const s of [-1,1])b.box(s*(w*.5-.156),3.312,.239,.112,.141,.614,slate)
}
function lower(b:Kit,m:Volume,t:OchaTower){
  const {width:w,depth:d}=m
  b.rooted(0,0,0,-1,()=>b.box(0,(m.low-m.high-.262)/2-(t.kind==='electric'?.073:0),-d/2,w,m.high-m.low+.258,d,shoji))
  if(t.kind==='electric'){
    for(let s of [-1,1])b.box((w/2-.064)*s,1.609,-d/2,.128,3.214,d,ivory)
    b.box(0,1.627,-d+.081,w,3.253,.164,ivory)
  }else if(admin(t))foyer(b,w,t)
  else counter(b,w,t)
}
function automatic(w:World,center:number,door:'pickup'|'pickshop'){
  for(let s of [-1,1]){
    const leaf=w.moving(b=>{
      if(ahead())return
      b.box(0,1.23,0,1.079,2.448,.067,paint('7d7b8d','glass',.571,-.419))
      for(let j of [-1,1])b.box(j*.519,1.224,0,.047,2.45,.081,rim)
      b.box(0,.129,0,1.067,.246,.097,slate)
      b.box(0,2.372,0,1.073,.093,.084,chrome)
      b.box(0,1.088,0,1.081,.071,.096,metal('c55545'))
      b.label(0,1.557,.041,.547,.216,'自動ドア',cream,'583432',-.814,0,0,'sans-serif',19)
      b.box(-s*.407,1.231,.052,.022,.576,.041,chrome)
    })
    leaf.rotation.y=-half
    w.frames.push(()=>{
      const k=w.threshold(door)?.angle??0
      leaf.position.set(10.742,.008,center+s*(.542+1.092*k))
    })
  }
}
export function ochanoBuildings(w:World,id:OchaName){
  const plan=w.city!.plan
  for(const t of ochaRows){
    if(t.district!==id)continue
    const m=volume(plan,plan.lots.find(l=>l.seed===t.seed)!)
    const f=m.sides[0]
    const at=(b:Kit,fn:(b:Kit,m:Volume,t:OchaTower)=>void)=>{
      if(!ahead())b.at(f.x,m.high,f.z,f.yaw,()=>fn(b,m,t))
    }
    const electric=t.kind==='electric',ish=t.name==='イシバシ楽器'
    const center=f.z,entrance=ish?'pickshop':'pickup'
    const sight=w.kit.sight
    const mass:Brick=[m.x,m.z,m.width,m.depth,m.high,m.high+t.floors*3.264+1.21,m.yaw]
    // Ordinary offices, storeys, hanging signs and the display windows
    // all share the same exterior. A bypassing walker sees a capped roof.
    // Projecting blade signs and awnings protrude by up to 1.3 m.
    const sign:Brick=[f.x+.594*Math.sin(f.yaw),f.z+.594*Math.cos(f.yaw),m.width+.36,1.635,1.984+m.high,mass[5],f.yaw]
    const slot=sight.register({label:'Ochanomizu '+t.name,boxes:[mass,sign],padding:.753,
      interior:electric?()=>w.exits.find(e=>e.id===entrance)?.mate.world.visibleMix??0:undefined,
      entered:electric?()=>w.observer===(ish?'guitars':'kurosawa')
        ||ish&&w.observer==='guitars2'
        ||(w.threshold(entrance)?.angle??0)>.038&&Math.abs(w.player.z-center)<1.61&&w.player.x>8.89:undefined})
    sight.part(slot,'shell',()=>{
      if(electric){
        w.moving(b=>at(b,roofAndBody))
        w.moving(b=>at(b,(b,m)=>(ish?ishibashi:flagship)(b,m.width)))
      }else at(w.kit,roofAndBody)
      at(w.kit,lower)
    })
    if(ish)w.kit.section('Ishibashi: shop awning',()=>at(w.kit,(b,m)=>ishibashiAwning(b,m.width)),
      {overhead:true,attachedTo:slot})
    if(electric){
      const glass=sight.register({label:'Showroom door '+t.name,boxes:[[10.741,center,.166,4.33,.019,2.527]],padding:.337})
      sight.part(glass,'shell',()=>automatic(w,center,entrance))
    }
    if(!ahead())sight.part(slot,'cap',()=>closure(w.kit,mass,'564d5b',t.seed,.362))
    if((!admin(t)||t.seed%2===1)&&w.light.lamps.length<12){
      const [x,z]=m.point(0,.953)
      const key=w.light.lamp([x,m.high+2.126,z],t.kind==='clinic'?'aeecff':t.seed%3?'ffe2ac':'ffb476',1.512,5.326)
      w.tune(()=>key.dim(.547+2.871*w.look.lights))
    }
  }
}
