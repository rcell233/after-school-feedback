import type {Kit} from '../engine/geometry'
import {metal,paint,repeat} from '../engine/art'
import {rng,half,PI,sample} from '../engine/math'
import {notice} from './campus'
import {clock} from './dressing'
import {penPot,scorePaper} from './homeProps'

const nickel=metal('a7a0a1',.52),rail=metal('6b6571',.456),rubber='453a4a',blue=metal('41609b',.265)
export function satchel(b:Kit,x:number,y:number,z:number,yaw=0,tint='2d3f69',tag=false){
  b.at(x,y,z,yaw,()=>{
    const wool=paint(tint,'cloth',.191)
    b.box(0,.167,0,.459,.326,.173,wool,.041)
    b.box(0,.138,.094,.416,.214,.078,wool,.028)
    b.box(0,.222,.139,.367,.011,.009,'645d75')
    b.box(-.153,.21,.143,.013,.037,.006,'dbc896')
    for(let i of [-1,1]){
      b.wire([[-.131,.221,.091*i],[-.136,.371,.077*i],[-.087,.44,.063*i],[.09,.44,.066*i],[.139,.349,.083*i],[.131,.226,.091*i]],.014,'434769',14)
      b.box(i*.131,.232,.097,.055,.127,.023,'353551')
      b.box(i*.131,.264,.112,.034,.017,.018,nickel)
    }
    if(tag){
      b.wire([[.132,.37,.114],[.226,.312,.137],[.224,.201,.144]],.006,rail,6)
      b.oval(.23,.188,.144,.061,.079,.051,'f3d8a7')
      for(let s of [-1,1])b.disc(.231+s*.018,.23,.146,.015,.029,'d19b7f',7)
      b.disc(.232,.185,.173,.008,.01,'643c4e')
    }
    b.ao(0,.002,0,.667,.391,.682)
  })
}

/** Miniature textbook with a ruled page, spine and bent bookmark. */
export function notebook(b:Kit,x:number,y:number,z:number,yaw=0,c='75a994',open=true){
  b.at(x,y,z,yaw,()=>{
    const width=open?.419:.243
    b.box(0,.021,0,width,.031,.312,'efe6cf',.004)
    b.box(0,.009,0,width+.017,.014,.331,c,.005)
    b.box(-width*.5,.023,0,.014,.041,.316,c)
    if(open){
      b.flat(0,.038,0,.008,.314,'b99883')
      for(let s of [-1,1])for(let i=0;i<12;i++){
        b.flat(.104*s,.039,i*.021-.11,.16,.0028,'9ca7b1')
        if(i<4&&s>0)b.flat(.073,.04,i*.021-.111,.079,.006,'675461')
      }
      b.box(-.083,.018,.161,.02,.006,.048,'bc4348')
    }else{
      b.box(0,.044,0,.25,.01,.324,c)
      b.flat(.016,.051,-.056,.147,.064,'fff1dd')
      b.flat(0,.052,-.052,.09,.007,'5a4743')
      b.flat(.071,.052,.132,.042,.006,'477283')
    }
  })
}

export function rockMagazine(b:Kit,x:number,y:number,z:number,yaw=0){
  const cover=b.art.make('Rock japon',129,169,d=>{
    d.fillStyle='#83dedf';d.fillRect(0,0,129,169)
    d.font='900 38px Impact,Arial'
    d.fillStyle='#dc2e43';d.fillText('JAPON',2,37,124)
    d.font='bold 8px Arial';d.fillText('ROCK',2,9)
    const pigment=['#202637','#383144','#8f5949']
    for(let i=0;i<3;i++){
      d.save();d.translate(28+(i-1)*36+36,(i===1?53:73))
      d.fillStyle=pigment[i];d.beginPath();d.ellipse(0,7,13,17,0,0,7);d.fill()
      d.fillStyle='#fbdcbb';d.fillRect(-9,4,18,16)
      d.fillStyle='#493439';d.fillRect(-6,8,2,2);d.fillRect(4,8,2,2)
      d.fillStyle=i===1?'#fafafa':'#313143';d.fillRect(-15,22,30,46)
      d.fillStyle='#aa6d55';d.fillRect(-2,15,5,1)
      d.restore()
    }
    d.fillStyle='#ee3351';d.font='900 15px sans-serif';d.fillText('LIVE  夏の音',9,128)
    d.font='bold 8px Arial';d.fillStyle='#152848'
    for(let i=0;i<3;i++)d.fillText(['GUITAR / BASS / DRUMS','SPECIAL INTERVIEW','SUMMER BAND FILE 06'][i],13,142+i*9,99)
  },.113)
  b.box(x,y+.014,z,.264,.024,.331,'e5d5bd',.005,[0,yaw,0])
  b.flat(x,y+.027,z,.269,.337,cover,yaw)
}

/** Desks look in +Z. Back rest, steel book cradle, hook and pencil rail are separate. */
export function desk(b:Kit,x:number,z:number,seed:number,variant=0,tucked=false,occupied=false){
  const r=rng(seed),oak=paint(sample(['c48049','b3794b','bd7e47','c0814f'],r()),'wood',.362)
  b.at(x,0,z,0,()=>{
    b.ao(0,.002,-.214,1.277,1.623,.421,true)
    b.box(0,.733,0,.928,.063,.599,oak,.019)
    b.box(0,.689,0,.877,.034,.567,paint('815439','wood'))
    b.box(0,.546,.031,.779,.038,.423,rail)
    b.box(0,.619,.229,.795,.167,.047,rail,.012)
    b.box(.19,.607,.257,.146,.041,.008,'e0cea1')
    for(let v of [-1,1]){
      // Flat folded steel and square rubber end caps under the desk.
      // Spend the rounded geometry on the visible writing and seating edges.
      b.box(v*.361,.067,.01,.063,.063,.542,nickel)
      b.box(v*.36,.322,0,.079,.504,.078,nickel)
      b.box(v*.36,.473,0,.071,.427,.087,rail)
      b.box(v*.36,.559,.029,.062,.171,.426,rail)
      b.box(v*.36,.365,.002,.083,.026,.093,'6e6974')
      for(let t of [-1,1])b.box(v*.361,.05,t*.264,.074,.086,.074,rubber)
    }
    b.box(0,.312,.021,.727,.043,.028,nickel)
    b.wire([[.382,.635,.014],[.439,.589,.044],[.461,.581,.078],[.467,.611,.091]],.01,rail,7)
    b.box(0,.768,-.237,.461,.003,.018,'915732')
    if(variant!==2&&r()<.77){
      b.box(.047,.591,.028,.382,.033,.237,'e8dccc')
      b.box(.053,.612,.029,.39,.011,.242,'956d69')
    }
    // Tuck chairs under the school desks, leaving an actual walking
    // aisle between rows. The occupied chairs retain the seating depth.
    const chair=()=>b.at(.013,0,(tucked?-.064:-.51)+(r()-.486)*(tucked?.012:.042),(r()-.5)*.102,()=>{
      for(let s of [-1,1]){
        b.box(s*.161,.041,-.021,.039,.041,.372,rail)
        for(let t of [-1,1])b.box(s*.161,.038,-.013+t*.179,.046,.062,.046,rubber)
        b.box(s*.157,.235,-.045,.044,.374,.054,nickel)
        b.rod([s*.157,.261,-.034],[s*.157,.519,-.198],.022,rail)
        b.rod([s*.157,.427,-.188],[s*.157,.741,-.231],.022,rail)
      }
      b.box(0,.397,-.043,.4,.052,.059,rail)
      b.box(0,.432,0,.445,.049,.431,blue,.021)
      b.box(0,.731,-.227,.467,.166,.049,blue,.021,[-.132,0,0])
      for(let s of [-1,1])b.disc(.159*s,.704,-.198,.017,.022,nickel,9)
    })
    if(occupied)b.sight.fixed(()=>b.foreground(.013,.431,-.557,.682,chair))
    else chair()
    if(variant===1)rockMagazine(b,.129,.767,-.013,2.881)
    else if(variant===2)b.flat(-.021,.766,.023,.251,.343,scorePaper(b),3.278)
    else if(r()<.474)notebook(b,(r()-.5)*.29,.766,0,r()*.33+2.963,sample(['81659b','8194ab','d49465','53868c'],r()),r()<.434)
    if(variant===2||r()<.432){
      b.box(.314,.796,.074,.088,.054,.246,paint(variant===2?'cc604d':sample(['345178','c58165','4d465f','ac9d9d'],r()),'cloth'),.019,[0,.14,0])
      b.rod([-.322,.779,.152],[-.251,.779,-.09],.006,variant?'48436d':'ddad63',6)
    }
    if(variant!==1&&r()<.266)satchel(b,.443,.166,.017,half,'283657',r()<.295)
  })
}

export function planningBoard(b:Kit){
  const sign=b.art.make('school festival',691,215,d=>{
    const r=rng(529)
    d.fillStyle='#eeeef0';d.fillRect(0,0,691,215)
    for(let i=0;i<330;i++){
      d.fillStyle='rgba(102,108,139,.026)';d.fillRect(r()*690,r()*211,r()*98,r()*2)
    }
    d.font='bold 22px KaiTi, "Yu Mincho",serif'
    d.textBaseline='middle';d.textAlign='center';d.fillStyle='#3e4057'
    const text=['演劇','もぐらたたき','ヨーヨーつり','スタンプラリー','映えスポット','フランクフルト','メイド執事喫茶','おばけ屋敷','だがし屋さん']
    for(let [j,line] of text.entries()){
      const x=534-46*j
      d.fillStyle='#494454';d.beginPath();d.arc(x,16,3.6,0,2*PI);d.fill()
      for(let i=0;i<line.length;i++){
        d.save();d.translate(x+r()*2,37+20*i);d.rotate((r()-.5)*.127+(line[i]==='ー'?half:0))
        d.fillText(line[i],0,0);d.restore()
      }
    }
    d.fillStyle='#394859'
    d.font='900 23px sans-serif';d.fillText('秀 華 祭',618,38)
    d.strokeStyle='#bb615c';d.lineWidth=3
    d.beginPath();d.moveTo(575,53);d.lineTo(663,51);d.stroke()
    d.font='bold 14px sans-serif';d.fillText('企画会議',619,77)
    d.font='bold 13px Arial';d.fillText('1 - B',617,114)
    d.strokeStyle='#b85c64';d.lineWidth=2
    d.beginPath();d.ellipse(258,102,19,92,.022,0,2*PI);d.stroke()
    d.fillStyle='#af4b4e';d.font='bold 16px sans-serif';d.fillText('出演募集',67,42)
    d.fillStyle='#45758e';d.font='bold 11px sans-serif';d.fillText('LIVE STAGE',68,63)
    d.fillRect(31,81,67,2);d.fillRect(31,88,47,2)
    d.font='bold 43px serif';d.fillText('♫',67,145)
  },.079)
  b.box(0,1.868,.041,6.293,1.999,.119,nickel)
  b.face(0,1.876,.109,6.174,1.898,sign)
  b.box(0,.828,.134,6.448,.049,.192,nickel)
  for(let i=0;i<6;i++)b.box(-2.741+i*.151,.872,.169,.137,.029,.027,['cb535c','3d4567','4d9179','494462','bf5a52','476092'][i])
  b.box(2.518,.887,.167,.214,.069,.096,'463d53',.007)
  b.box(2.518,.929,.167,.208,.028,.09,'74678e')
  clock(b,-2.413,3.316,.171,.324,'757077',false,15.51)
  b.box(0,3.339,.059,.621,.448,.161,'e5d9bd',.019)
  b.disc(0,3.339,.144,.154,.019,repeat('9f9d98','speaker',3,2))
  notice(b,-4.158,1.839,.14,1.527,1.921,644,'7c674f')
  notice(b,4.219,1.822,.14,1.557,1.853,317,'577267')
}

export function rostrum(b:Kit,x:number,z:number){
  const oak=paint('a67350','wood',.181)
  b.at(x,0,z,PI,()=>{
    for(let s of [-1,1])b.box(s*.856,.508,0,.074,1.016,.559,nickel)
    b.box(0,1.032,0,1.926,.089,.622,oak,.019)
    b.box(0,.627,.252,1.692,.692,.073,'c6c3bf')
    b.box(0,.877,-.096,1.702,.062,.408,'d1c4b2')
    b.box(0,.251,.184,1.771,.069,.237,'938985')
    b.box(0,.949,.262,1.756,.048,.093,rail)
    penPot(b,.687,1.078,.068)
    notebook(b,-.62,1.078,.018,.062,'8b4545',false)
    b.flat(-.103,1.079,.031,.238,.374,scorePaper(b),.141)
    b.ao(0,.001,0,2.337,1.013,.646,true)
  })
}
