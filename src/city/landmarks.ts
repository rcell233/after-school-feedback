import type {Kit} from '../engine/geometry'
import {half,PI,rng} from '../engine/math'
import {lit,metal,paint,repeat} from '../engine/art'
import {awning,pane,spout,vent} from '../scenes/architecture'

const aluminium=metal('bcb7b4'),steel=metal('696972'),rubber=metal('383648')
/** Compact split-system unit. Feet, service trunk, concentric fan guard
 * and shadow gap are visible even from a higher floor across a side lane. */
export function condenser(b:Kit,x:number,y:number,z:number,n=1){
  b.at(x,y,z,0,()=>{
    const width=n===1?1.021:1.936
    for(const s of [-1,1]){
      const d=(width*.5-.119)*s
      b.box(d,.044,0,.104,.102,.531,rubber)
      b.box(d,.121,0,.121,.065,.516,aluminium)
    }
    b.box(0,.531,0,width,.768,.46,paint('c1c1b9','steel'),.024)
    b.box(0,.559,.222,width-.036,.669,.025,'d3d1c7')
    b.box(0,.932,0,width+.038,.047,.515,'e9e4d6')
    for(let j=0;j<n;j++){
      const u=(j-(n-1)*.5)*.842
      b.disc(u-.109,.526,.235,.297,.036,'535565',16)
      for(let i=0;i<4;i++){
        const a=i*half+.46
        b.box(u-.109+Math.cos(a)*.127,.526+Math.sin(a)*.127,.26,.249,.092,.026,'3f3d48',0,[0,0,a+.336])
      }
      for(let i=0;i<4;i++)b.ring(u-.109,.526,.279,.088+.066*i,.008,aluminium,[0,0,0],14)
      b.disc(u-.109,.526,.286,.062,.033,aluminium)
      b.box(u+.284,.526,.25,.012,.697,.015,steel)
      b.box(u+.38,.789,.252,.148,.051,.018,'4884a4')
    }
  })
}
function rails(b:Kit,x:number,y:number,z:number,width:number){
  for(const h of [.12,.903])b.box(x,y+h,z,width,.059,.067,steel,.007)
  for(let i=0,n=Math.ceil(width/.166);i<=n;i++){
    const u=x-width/2+width*i/n
    b.box(u,y+.458,z,.024,.927,.037,aluminium)
  }
}
/** Exterior of the living room, rear kitchen, stairwell and upper landings.
 * Placement is in the common address frame centred on the street gate. */
export function houseBack(b:Kit){
  const found=repeat('b3b2ae','concrete',4.711,.479)
  b.box(-1.937,.234,-9.41,13.896,.581,9.662,found)
  b.box(-1.937,.547,-9.41,13.92,.061,9.711,'b1aea6')
  b.at(-1.937,0,-14.227,PI,()=>{
    for(const [x,w,h] of [[-4.314,1.83,1.119],[-.716,2.176,.789],[3.681,2.732,1.241]]){
      pane(b,x,2.054,.017,w,h,2,'b9b3a8',x>0?.41:.739)
      vent(b,x,.288,.047,.491,.199)
    }
    vent(b,-2.625,2.814,.063,.511,.382)
    b.box(1.699,1.406,.013,1.315,2.297,.117,metal('7f776c'),.011)
    b.box(1.699,1.416,.063,1.167,2.113,.113,paint('8b8374','wood'))
    b.face(1.699,1.904,.128,.948,.826,paint('7590a4','glass',.233,-.648))
    for(let j=-2;j<=2;j++)b.box(1.699+j*.175,1.903,.172,.026,.843,.024,steel)
    b.box(1.22,1.386,.17,.038,.25,.067,'c9c3a9')
    for(const u of [-6.542,6.606])spout(b,u,.127,3.078,'827e7e')
    b.box(-5.734,1.682,.105,.68,.863,.173,'c6c4bd')
    b.box(-5.734,1.873,.201,.52,.13,.062,'80767a')
    b.disc(-5.817,1.882,.246,.046,.021,'9faaa7',8)
    for(const x of [-5.833,-5.678])b.cyl(x,.791,.113,.027,1.131,'79767a',8)
  })
  // Facing the narrow side garden, the two openings coincide in plan with
  // the living room's pleated curtains.
  b.at(-8.865,0,-9.279,-half,()=>{
    for(const [x,u] of [[3.207,1.357],[-.859,4.419]]){
      pane(b,x,1.922,0,u,2.541,u>2?4:2,'938e86',.619,false)
      b.box(x,.694,.122,u+.166,.09,.151,aluminium)
    }
    spout(b,-4.179,.077,3.15)
  })
  b.at(6.436,0,-7.581,half,()=>{
    b.box(0,.232,0,7.248,.472,.081,found)
    spout(b,3.23,.124,3.798)
    for(const [x,h] of [[-2.479,1.968],[-.89,2.616],[.688,3.194]])pane(b,x,h,.007,.673,.811,1,'9f9889',.574,false)
    vent(b,2.09,3.325,.044,.83,.569)
    b.box(2.646,1.786,.132,1.384,2.751,.287,'b0ada9')
    for(let i=0;i<4;i++)b.box(2.662,2.741+i*.069,.281,1.113,.031,.058,steel)
    b.box(2.568,1.816,.282,.553,.158,.029,'f6ebb7')
    for(const x of [2.188,2.441,2.951])b.cyl(x,.285,.129,.042,.51,steel,8)
  })
  b.at(-1.091,3.557,-13.059,PI,()=>{
    for(const x of [-2.494,.11,2.572])pane(b,x,1.344,.01,1.761,x<0?1.273:2.184,2,'aba69d',x===.11?.773:.249)
    b.box(1.308,.049,.591,5.723,.133,1.121,repeat('c9c5c4','paver',3.992,.631))
    rails(b,1.308,.08,1.092,5.718)
    for(const x of [-1.546,4.168])b.at(x,.08,.612,half,()=>rails(b,0,0,0,.987))
    condenser(b,-3.466,.011,.634)
    spout(b,4.213,.137,2.542)
  })
  b.at(-5.51,3.541,-9.363,-half,()=>{
    pane(b,-2.238,1.447,.018,1.57,1.049,2,'a8a49c',.438)
    pane(b,1.077,1.709,.018,1.024,.797,1,'aeacab',.286)
    condenser(b,-1.801,.017,.534)
    condenser(b,-.541,.017,.533)
    b.wire([[-1.354,.617,.617],[-1.24,.736,.438],[-1.243,.924,.103],[-1.266,2.513,.11]],.041,'c0c1bb',14,6)
    spout(b,-3.289,.122,2.548)
    b.box(0,.132,3.252,7.203,.24,.132,steel)
  })
  b.at(3.329,3.579,-10.265,half,()=>{
    pane(b,-.889,1.42,0,1.223,1.421,2,'a9a095',.746,false)
    pane(b,1.414,1.479,0,1.737,1.203,2,'a9a095',.394)
    vent(b,.347,.712,0,.472,.26)
  })
  // The roof over the stair flight rises to a small landing. The exposed
  // apron beside it laps below the edge flashing of the principal gable.
  b.box(4.606,4.949,-9.665,2.763,2.608,3.262,repeat('ebe4d5','siding',1.958,1.815))
  b.box(4.593,6.298,-9.664,3.02,.172,3.621,metal('716673'))
  b.at(5.99,0,-9.665,half,()=>pane(b,0,5.013,.013,1.39,1.237,2,'abaaa1',.57))
  b.box(-1.113,6.534,-10.366,8.884,.041,5.401,repeat('796e7e','steel',6,3))
  for(let k=0;k<16;k++)b.box(-5.438+.576*k,6.564,-10.366,.026,.031,5.413,'635a69')
  b.cyl(-4.759,7.591,-11.927,.036,2.627,aluminium,8)
  b.at(-4.759,8.654,-11.927,.314,()=>{
    b.box(0,0,.247,.031,.029,1.736,steel)
    for(let i=0;i<8;i++)b.box(0,0,-.504+.207*i,1.184-.094*i,.026,.027,aluminium)
  })
  // Enclose both ends of the entry passage, leaving the operable front leaf.
  for(const s of [-1,1]){
    const x=s<0?1.438:4.629
    b.box(x,1.752,-3.536,.16,3.427,2.343,repeat('eee8d9','stucco',1.117,1.824))
    b.box(x,.221,-3.535,.184,.484,2.321,found)
  }
  b.box(3.041,3.217,-3.535,3.234,.201,2.331,'c2b4a3')
  b.at(-7.172,0,-4.594,0,()=>{
    pane(b,0,1.955,.003,2.301,1.752,2,'ada79f',.791)
    awning(b,0,3.227,-.054,2.929,.653,.169,'77707b')
    spout(b,-1.407,.129,3.017)
  })
}

/** Utility elevations have different window and door rhythms on each side.
 * Local +Z faces the customer. A recessed loading door faces the back lane. */
export function shopReturns(b:Kit,W:number,D:number,H:number,seed:number,upperSlot?:number){
  // The upper floor can leave the ground-floor window and its contents
  // intact. All downpipes and risers have a joint at the real floor slab.
  const split=upperSlot!==undefined
  const upper=(draw:()=>void)=>split?b.sight.part(upperSlot,'shell',draw):draw()
  const floor=split?3.29:H
  const flowers=seed===41,office=H>5.5,r=rng(seed)
  const paintWall=repeat(flowers?'b6b1a6':'b7bfbe','siding',W*.611,1.553)
  const rim=metal(flowers?'6e6561':'646773')
  b.box(0,.102,-D/2,W+.017,.299,D+.038,repeat('938b89','concrete',W*.377,1.928))
  if(split){
    b.box(0,floor-.117,-D/2,W+.031,.232,D+.084,rim)
    b.flat(0,floor+.003,-D/2,W-.037,D-.019,repeat('908788','steel',W*.396,D*.428))
    for(let i=-5;i<=5;i++)b.box(i*W/11,floor+.013,-D/2,.028,.027,D-.073,'736d73')
  }
  upper(()=>{
    b.box(0,H+.077,-D/2,W+.249,.163,D+.239,repeat('88818a','steel',W*.597,D*.642))
    b.flat(0,H+.169,-D/2,W-.095,D-.087,repeat('a6a0a3','concrete',W*.551,D*.472))
  })
  for(const s of [-1,1]){
    upper(()=>{
      b.box(0,H+.197,-D/2+s*D*.5,W+.149,.279,.092,rim)
      b.box(s*W*.5,H+.197,-D/2,.104,.279,D+.163,rim)
    })
    b.at(s*W/2,0,-D/2,s*half,()=>{
      if(flowers)b.box(-s*.281,1.658,0,D-.34,3.153,.098,paintWall)
      if(office)upper(()=>{
        const n=D<5?1:2
        for(let i=0;i<n;i++)pane(b,(i-(n-1)*.5)*D*.412,H-1.533,.032,n===1?1.674:1.529,1.316,2,'949491',r()*.75,false)
      })
      if(s<0)vent(b,.487,2.467,.048,1.337,.578)
      else{
        for(let j=0;j<3;j++){
          const u=-D*.317+j*.131
          b.cyl(u,floor/2,.063,.033,floor+.083,aluminium,7)
          if(split)upper(()=>b.cyl(u,(H+floor)/2,.063,.033,H-floor+.031,aluminium,7))
        }
        b.box(-D*.317+.134,1.386,.131,.718,.542,.173,'a0998e',.015)
        b.box(-D*.317+.134,1.446,.219,.52,.159,.037,'574d54')
      }
      b.box(0,.318,.022,D,.161,.077,rim)
    })
  }
  b.at(0,0,-D,PI,()=>{
    b.box(0,1.632,0,W-.042,3.202,.087,paintWall)
    b.box(0,.172,.041,W,.345,.064,'aaa9a8')
    spout(b,W*.46,.133,floor-.242,'98908c')
    spout(b,-W*.442,.136,floor-.283,'7f7b80')
    if(split)upper(()=>b.at(0,floor,0,0,()=>{
      for(const x of [W*.46,-W*.442]){
        const z=x>0?.133:.136,pipe=metal(x>0?'98908c':'7f7b80')
        b.cyl(x,(H-floor)/2,z,.044,H-floor+.192,pipe,10)
        for(const y of [.378,1.721,3.017])b.box(x,y,z-.073,.058,.061,.207,pipe)
      }
    }))
    const u=W*(flowers?.1:-.219)
    b.box(u,1.316,.047,1.712,2.594,.142,rim)
    for(const s of [-1,1]){
      b.box(u+s*.39,1.307,.117,.757,2.436,.071,'939794')
      b.box(u+s*.082,1.23,.17,.038,.353,.082,steel)
      b.face(u+s*.394,1.697,.156,.621,.138,'ac8057')
    }
    b.label(u,1.689,.169,1.228,.124,'関 係 者 専 用','fcf6dc','4a625e',.161)
    b.box(u,2.806,.145,.831,.179,.247,'61575c')
    b.box(u,2.787,.207,.658,.124,.176,lit('ffe5be',-1.792))
    if(office)upper(()=>{
      for(let i=0;i<4;i++){
        const x=(i-1.5)*W*.223
        pane(b,x,H-1.641,.039,W*.147,1.337,2,'97948e',r()*.686,true,flowers&&i===2)
      }
    })
    vent(b,W*(flowers?-.224:.248),2.38,.069,2.219,.622)
    vent(b,W*(flowers?-.311:.303),1.062,.069,1.271,.386)
    b.box(0,3.302,.028,W,.083,.123,steel)
  })
  upper(()=>b.at(-W*.119,H+.167,-D*.639,PI,()=>{
    condenser(b,0,0,0,2)
    condenser(b,2.064,0,0)
    for(let i=0;i<3;i++)b.wire([[.046+i*.13,.051,.436],[.093+i*.13,.205,.711],[2.814,.209,.734+i*.117],[W*.522,.168,.838+i*.117]],.051,metal('b9b7b4'),12,6)
    b.box(W*.439,.364,-.23,1.191,.711,1.53,paint('959997','steel'))
    b.box(W*.439,.721,-.238,1.291,.087,1.628,'bfc1bb')
  }))
}
