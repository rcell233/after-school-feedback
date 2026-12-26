import type {Kit} from '../engine/geometry'
import {metal,paint} from '../engine/art'

/** Printed pieces live on their actual fixtures, including the folded
 * return behind each card. Leave one ticket loose for the next customer. */
export function vouchers(b:Kit){
  const ticket=b.art.make('starry drink',142,65,d=>{
    d.fillStyle='#f6d291';d.fillRect(0,0,142,65)
    d.fillStyle='#a94649';d.fillRect(3,4,136,57)
    d.fillStyle='#ffe9c2';d.fillRect(5,6,132,53)
    d.fillStyle='#74283d';d.font='900 18px Impact';d.fillText('★  STARRY',12,26)
    d.font='900 21px Impact';d.fillText('1 DRINK',12,48)
    d.font='900 14px Impact';d.fillText('014',110,39)
    for(let i=0;i<7;i++)d.fillRect(99,4+i*8,2,5)
  },.2)
  b.box(-1.367,1.181,.17,.592,.064,.27,paint('4c3438','wood',.21))
  for(let i=0;i<2;i++)b.box(-1.367,1.277,.052+i*.236,.584,.204,.031,'64404c')
  b.face(-1.367,1.299,.306,.516,.233,ticket)
  for(let i=0;i<4;i++)b.face(-1.371,1.357+i*.032,.193-i*.038,.426,.196,ticket,0,(i%2-.5)*.147,-.12)
  b.flat(-1.806,1.153,.267,.42,.192,ticket,.258)
  b.box(-.253,1.165,.233,.281,.024,.219,metal('828987',.32))
  for(let i=0;i<3;i++)b.cyl(-.337+i*.067,1.182,.249-i*.032,.037,.011,i===0?'dab070':'ddcfba',9)
}

export function refillSlips(b:Kit){
  // Queue of refill slips clipped to the fascia, out of the server's face.
  const clip=metal('a49992')
  b.rod([.614,2.759,.258],[2.376,2.759,.258],.019,clip,6)
  for(let i=0;i<5;i++){
    const x=.784+i*.241,h=.262+(i*3%5)*.036
    b.box(x,2.74-h*.5,.268,.196,h,.013,i%3?'ffebc9':'eab0a0')
    b.box(x,2.744,.294,.049,.086,.047,clip)
    for(let j=0;j<3;j++)b.face(x,2.655-j*.044,.278,.095+.023*((j+i)%3),.015,j?'796471':'993e42')
  }
}

export function shiftSheet(b:Kit){
  const form=b.art.make('STARRY shift',138,176,d=>{
    d.fillStyle='#ffedcc';d.fillRect(0,0,138,176)
    d.fillStyle='#4c3842';d.font='900 18px sans-serif';d.fillText('当番表',10,25)
    d.font='bold 13px sans-serif';d.fillText('STARRY',75,24)
    const inks=['#df8ca5','#d0994b','#6681ae','#ce5953']
    for(let i=0;i<4;i++){
      const y=47+i*24
      d.fillStyle='#9d8276';d.fillRect(7,y-9,124,1)
      d.font='bold 11px sans-serif';d.fillStyle='#554349'
      d.fillText(['後藤','伊地知','山田','喜多'][i],9,y+6)
      d.fillStyle=inks[i]
      for(const j of [i,(i+2)%4,5])d.fillRect(49+j*13,y-4,12,14)
    }
    d.fillStyle='#8c6a6e';d.fillRect(7,134,123,1)
    d.font='bold 12px sans-serif';d.fillText('土曜　全員  16:00',12,158)
    d.strokeStyle='#c84345';d.lineWidth=2;d.beginPath();d.ellipse(113,151,17,14,-.37,0,Math.PI*2);d.stroke()
  },.23)
  b.box(-.082,1.262,.174,.454,.571,.037,paint('824e3d','wood'))
  b.face(-.082,1.267,.204,.408,.514,form)
  b.box(-.082,1.509,.217,.19,.06,.033,metal('c7b399'))
  b.box(.236,1.42,.181,.167,.133,.023,'ecd370',0,[0,0,.17])
  for(let i=0;i<2;i++)b.face(.239,1.443-.04*i,.197,.112,.016,'894656',0,.17)
}

export function coldNote(b:Kit){
  const note=b.art.make('cold note',144,93,d=>{
    d.fillStyle='#b8dee4';d.fillRect(0,0,144,93)
    d.fillStyle='#396078';d.font='900 26px sans-serif'
    d.save();d.translate(9,45);d.rotate(-.13)
    d.fillText('ツケ禁止',0,0,127);d.fillText('！！',61,37);d.restore()
    for(let i=0;i<15;i++){
      d.fillStyle=i%2?'#eef7e5':'#92b6c8'
      d.fillRect((13+i*47)%142,(17+i*41)%90,2,3+i%4)
    }
  },.31)
  b.face(.296,1.685,.724,.508,.326,note)
  for(let i=0;i<3;i++)b.face(.081+i*.179,1.5-i*.021,.725,.009,.079+i*.039,'a9cfd8')
}
