import * as T from 'three'
import type {Kit} from '../engine/geometry'
import type {V3} from '../engine/math'
import {PI,rng,sample} from '../engine/math'
import {paint} from '../engine/art'
import {foliage} from './green'

/** A shaped corolla uses the rim to catch the sidelight. Each petal shares
 * a crease and a few rim vertices instead of a closed solid at this scale. */
function lamina(points:V3[],heart:V3){
  const g=new T.BufferGeometry()
  const pts=[heart,...points]
  g.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3))
  g.setAttribute('uv',new T.Float32BufferAttribute(pts.flatMap(([x,y])=>[x+.5,y]),2))
  g.setIndex(points.flatMap((_,i)=>[0,i+1,(i+1)%points.length+1]))
  g.computeVertexNormals()
  return g
}
const wing=lamina([[0,0,0],[.36,.23,.09],[.5,.54,.19],[.37,.91,.32],[.04,1,.26],
  [-.33,.94,.21],[-.49,.57,.15],[-.32,.27,.07]],[.015,.57,-.08])
const leaf=lamina([[0,0,0],[.44,.32,.15],[.47,.63,.29],[.08,1,.57],[-.45,.66,.35],[-.47,.28,.16]],[0,.52,.11])
const tongue=lamina([[0,0,0],[.36,.23,.18],[.5,.87,.5],[0,1,.32],[-.5,.87,.5],[-.36,.23,.18]],[0,.46,.48])
export function orchid(b:Kit,x:number,y:number,z:number,size:number,colour='fffcf1'){
  const r=rng(1413+x*819)
  b.at(x,y,z,0,()=>{
    b.lathe(0,0,0,[[.14,.013],[.151,.032],[.207,.298],[.231,.329],[.224,.365],[.192,.373],[.191,.341]],paint('f2efdc','cloth'),12)
    b.cyl(0,.329,0,.195,.034,'46303d',10)
    b.lathe(0,0,0,[[.193,.211],[.197,.233]],'95b5ab')
    for(let i=0;i<10;i++){
      const a=i*2.395
      b.geo(leaf,[.07*Math.sin(a),.342,.07*Math.cos(a)],[.163,.321+r()*.195,.23],i%2?'598856':'286252',[.031+r()*.668,a,-.286])
    }
    for(let i=-1;i<=1;i++){
      const c=i*.258
      b.wire([[i*.081,.364,.011],[c*.745,.937,0],[c,1.16,.118],[1.11*c,1.057,.307],[1.22*c,.842,.44]],.013,'568350',11,4)
      for(let j=0;j<5;j++){
        const a=j*.51
        b.at(c*(.8+.089*j)+.066*(j%2-.5),.927+.237*Math.sin(1.465+a),.27-.116*Math.cos(a*1.439)+j*.021,[a*.281-.526,c*1.526+.213*(j%2-.5),.11*(r()-.5)],()=>{
          const shade=colour==='fffcf1'?'f7dfdd':'f5cdc9'
          for(const u of [0,2.497,-2.497])b.geo(wing,[0,0,0],[.075,.124,.069],shade,[0,0,u])
          for(const side of [-1,1])b.geo(wing,[0,0,.014],[.136,.132,.096],colour,[.072,0,side*1.275])
          b.geo(tongue,[0,.03,.037],[.061,.072,.066],'c03a66',[0,0,PI])
          b.geo(tongue,[0,.024,.048],[.027,.048,.088],'ffc155',[0,0,PI])
        },1.125-j*.065)
      }
      for(let j=0;j<2;j++)b.oval(c*1.22+(j-.5)*.062,.81-j*.055,.462,.051,.084,.06,j?'c7d793':colour,5)
    }
    b.ao(0,.009,.024,.741,.632,.536)
  },size)
}

/** Open outer petals and a tight, rolled heart on a real stem. Coloured
 * paper collars alternate with terracotta pots on the street display. */
export function bucket(b:Kit,x:number,y:number,z:number,size:number,n:number){
  const roses=[['cd3860','f9708d','ffe2c1'],['f6857c','ffb593','ffde7b'],['c84c76','ffa8bf','fff0db'],['ecbf99','fff3d6','f2a64e']]
  const r=rng(951*n+11)
  b.at(x,y,z,0,()=>{
    b.lathe(0,0,0,[[.191,0],[.239,.364],[.261,.374],[.275,.421],[.224,.422],[.217,.397]],paint(n%2?'b86949':'d7baa5','stucco',.127),12)
    b.cyl(0,.386,0,.228,.024,'443137')
    if(n%2===0){
      b.lathe(0,0,0,[[.236,.319],[.229,.272]],'8e4857')
      for(const side of [-1,1])b.geo(tongue,[0,.31,.239],[.052,.124,.054],'b6576d',[.067,0,PI+side*.498])
    }
    for(let j=0;j<4;j++)b.face(0,.471,.025,.811,.454,foliage(4,'d3e6ba',.021),j*1.39)
    for(let j=0;j<15;j++){
      const a=j*2.4,p=.289*Math.sqrt((j+.2)/15),h=.718-.148*j/15+r()*.064
      const [shadow,edge,eye]=r()<.78?roses[n%4]:sample(roses,r())
      const u=p*Math.sin(a),v=p*Math.cos(a)
      b.rod([u*.43,.398,v*.43],[u,h,v],.006,'527255',4)
      b.geo(leaf,[u*.7,h-.153,v*.7],[.093,.172,.117],j%2?'467f52':'84a84d',[.57,a,.516])
      b.at(u,h,v,[-1.222+j*.048,a,.26*r()],()=>{
        for(let k=0;k<5;k++){
          const u=k*PI*.4
          b.geo(wing,[0,0,0],[.102,.083,.075],k%2?edge:shadow,[.26*Math.cos(u),.26*Math.sin(u),u])
        }
        for(let k=0;k<3;k++)b.geo(tongue,[0,0,.016],[.066,.044,.096],edge,[0,0,k*2.094+.5])
        b.disc(0,0,.064,.019,.015,eye,6)
      },.831+r()*.38)
    }
    b.ao(0,.006,0,.739,.683,.61)
  },size)
}

export function shopSign(b:Kit){
  const face=b.art.make('hakkei-flowers',904,110,d=>{
    d.fillStyle='#21474c';d.fillRect(0,0,904,110)
    d.lineWidth=2;d.strokeStyle='#dfbe82';d.strokeRect(5,5,894,100)
    d.textBaseline='middle';d.textAlign='center'
    d.font='italic 66px Georgia';d.fillStyle='#fff4da';d.fillText('Hakkei Flowers',383,53,481)
    d.font='600 36px serif';d.fillStyle='#fad9af';d.fillText('八 景 生 花 店',759,56,223)
    d.translate(85,54)
    for(let i=0;i<5;i++){
      d.fillStyle=i%2?'#d7c384':'#ffdeb4';d.rotate(PI*.4)
      d.beginPath();d.ellipse(0,-23,11,16,.194,0,PI*2);d.fill()
    }
    d.fillStyle='#f89f87';d.beginPath();d.arc(0,0,7,0,PI*2);d.fill()
  },.225)
  b.box(1.218,3.617,.267,6.338,.794,.268,'233d42',.024)
  b.face(1.218,3.617,.411,6.285,.756,face)
  b.box(1.218,3.204,.327,6.387,.04,.25,'caa874')
  for(let i=0;i<3;i++){
    const x=1.218+(i-1)*2.249
    b.rod([x,4.048,.195],[x,4.117,.678],.024,'305453',7)
    b.lathe(x,4.005,.678,[[.164,0],[.155,.034],[.052,.107],[.036,.14],[0,.142]],'2a5151',10)
    b.cyl(x,4.009,.678,.136,.022,{c:'fff1c8',glow:2.479},10)
  }
}

export function congrats(b:Kit,x:number,y:number,z:number){
  const note=b.art.make('hakkei-opening',208,118,d=>{
    d.fillStyle='#fff4db';d.fillRect(0,0,208,118)
    d.strokeStyle='#de886d';d.lineWidth=3;d.strokeRect(7,6,194,106)
    d.textAlign='center'
    d.fillStyle='#b42842';d.font='700 38px serif';d.fillText('祝  開 店',104,52)
    d.fillStyle='#322c48';d.font='bold 22px serif';d.fillText('結束バンド より',104,92,169)
    d.fillStyle='#e05872';d.fillRect(15,6,9,106)
  },.128)
  b.at(x,y,z,[-.155,.229,.037],()=>{
    b.rod([0,-.422,0],[0,.042,0],.012,'b19062',5)
    b.box(0,0,0,.478,.269,.02,'b77e47')
    b.face(0,0,.012,.477,.267,note)
    for(let side of [-1,1])b.geo(tongue,[-.196,.127,.011],[.06,.092,.075],'ca3447',[0,0,side*1.296])
  })
}

export function dailySlate(b:Kit){
  const wood=paint('9e6542','wood',.221)
  for(const u of [-1,1])for(const v of [-1,1])b.rod([u*.398,.006,v*.337],[u*.398,1.254,0],.029,wood,0)
  b.at(0,.721,.177,[-.262,0,0],()=>{
    b.box(0,0,0,.842,1.041,.064,wood,.011)
    const slate=b.art.make('hakkei-gypsophila',236,296,d=>{
      d.fillStyle='#194944';d.fillRect(0,0,236,296)
      d.font='bold 28px serif';d.fillStyle='#f1dc99';d.textAlign='center';d.fillText('本 日 入 荷',118,45)
      d.save();d.rotate(-.053)
      d.font='bold 32px sans-serif';d.fillStyle='#fff9e6';d.fillText('かすみ草',105,97)
      d.font='italic bold 37px Georgia';d.fillStyle='#ffc5b7';d.fillText('¥ 550',147,249)
      d.restore()
      const r=rng(727)
      for(let i=0;i<9;i++){
        const x=28+i*22,y=174-r()*49
        d.strokeStyle='#90be8f';d.lineWidth=2
        d.beginPath();d.moveTo(39,266);d.quadraticCurveTo(55,188,x,y);d.stroke()
        for(let j=0;j<10;j++){
          d.fillStyle=r()>.27?'#fffce5':'#ffded7';d.beginPath()
          d.arc(x+r()*34-17,y+r()*27-14,1.6+r()*3,0,PI*2);d.fill()
        }
      }
      d.strokeStyle='#ff9086';d.lineWidth=5
      d.beginPath();d.moveTo(24,213);d.lineTo(62,230);d.lineTo(88,216);d.stroke()
    },.247)
    b.face(0,0,.039,.766,.962,slate)
  })
  b.ao(0,.01,0,1.364,1.244,.53,true)
}
