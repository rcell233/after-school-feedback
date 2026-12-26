import * as T from 'three'
import type {World} from '../world/world'
import {rng} from '../engine/math'

/** A second, out-of-focus miniature beyond the cut edges of the house.
 * It shares the surveyed coordinates of the two neighbouring houses,
 * the photo shop, road and garden. This scene is only a distant colour
 * layer. The garden used when opening the front door is still the real,
 * walkable street, rendered over this one with its own depth. */
export class HomeSurround {
  private scene=new T.Scene()
  private tint={value:new T.Vector3()}
  constructor(){
    const random=rng(705),geometry=new T.BufferGeometry()
    const xyz:number[]=[],colors:number[]=[]
    const box=new T.BoxGeometry(),leaf=new T.IcosahedronGeometry(1,0)
    const v=new T.Vector3(),mat=new T.Matrix4(),rgb=new T.Color()
    function shape(geo:T.BufferGeometry,x:number,y:number,z:number,w:number,h:number,d:number,hex:number,tilt=0,turn=0){
      const p=geo.getAttribute('position'),norm=geo.getAttribute('normal'),index=geo.index
      mat.makeRotationFromEuler(new T.Euler(tilt,turn,0,'YXZ')).scale(v.set(w,h,d)).setPosition(x,y,z)
      rgb.setHex(hex)
      for(let j=0;j<(index?.count??p.count);j++){
        const k=index?index.getX(j):j
        v.fromBufferAttribute(p,k).applyMatrix4(mat)
        xyz.push(v.x,v.y,v.z)
        const light=.59+.32*norm.getY(k)-.13*norm.getX(k)+.14*norm.getZ(k)
        colors.push(rgb.r*light,rgb.g*light,rgb.b*light)
      }
    }
    const block=(x:number,y:number,z:number,w:number,h:number,d:number,c:number,tilt=0)=>shape(box,x,y,z,w,h,d,c,tilt)
    const ink=0x161628,tile=0x44425f,slate=0x3c4660,rim=0x68617b
    const tree=(x:number,y:number,z:number,r:number)=>{
      block(x,y*.5,z,.196,y,.17,ink)
      for(let k=0;k<22;k++){
        const a=k*2.4,d=r*Math.sqrt(k/22)
        const tx=x+d*Math.cos(a),tz=z+d*Math.sin(a),ty=y+r*.49-d*.54+r*random()*.28
        const size=r*(.36+random()*.29)
        shape(leaf,tx,ty,tz,size,.84*size,size,[0x234453,0x24405d,0x355761,0x405453,0x405f69][k%5],random(),a)
        for(let i=0;i<3;i++)shape(leaf,tx+size*(random()-.5),ty+.64*size,tz+size*(random()-.5),
          size*.33,size*.18,size*.37,random()>.89?0x988165:0x4a6765,random(),a)
      }
    }
    const roof=(x:number,y:number,z:number,w:number,d:number,c:number)=>{
      const a=.31,slope=Math.tan(a)
      for(const side of [-1,1]){
        const span=d*.5+.27
        block(x,y-span*.5*slope,z+side*span*.5,w+.55,.23,span/Math.cos(a),c,side*a)
        for(let i=.088;i<span;i+=.218)
          block(x,y-i*slope+.121,z+side*i,w+.546,.037,.056,slate,side*a)
        for(let u=-w/2;u<=w/2;u+=.44)
          block(x+u,y-span*.5*slope+.118,z+side*span*.5,.043,.029,span/Math.cos(a),rim,side*a)
        block(x,y-span*slope-.175,z+side*span,w+.66,.174,.217,ink)
        block(x,y-span*slope-.082,z+side*span,w+.73,.05,.247,rim)
      }
      block(x,y+.12,z,w+.61,.234,.258,ink)
      block(x,y+.247,z,w+.65,.065,.262,rim)
    }
    const house=(x:number,h:number,z:number,w:number,d:number,red=false)=>{
      const base=h-.159*d-.12,front=z+d*.5
      block(x,base*.5-.14,z,w,base+.29,d,red?0x604653:0x4b4861)
      for(const wall of [-1,1]){
        const edge=x+wall*(w/2+.014)
        for(let i=.881;i<d-.64;i+=2.001){
          const at=front-i
          block(edge,base-1.214,at,.046,1.376,1.553,ink)
          block(edge+wall*.033,base-1.186,at,.038,1.166,1.364,i>2.1&&i<3.5?0xc18465:0x69617c)
          block(edge+wall*.057,base-1.214,at,.05,1.212,.062,ink)
          block(edge+wall*.13,base-.587,at,.489,.091,1.693,tile)
        }
      }
      for(let i=1.15;i<w-.64;i+=2.43){
        block(x-w/2+i,base-1.17,front+.033,1.741,1.592,.095,ink)
        for(let j of [-1,1])block(x-w/2+i+j*.41,base-1.16,front+.096,.76,1.37,.05,i<1.8?0xa96b5d:0x595b79)
      }
      roof(x,h,z,w,d,red?0x553849:tile)
      const pole=x-w*.32
      block(pole,h+.819,z+.52,.051,2.361,.052,ink)
      for(let i=0;i<2;i++)block(pole,h+1.51+.29*i,z+.52,1.236,.038,.03,ink)
    }

    block(0,-.494,0,130,.65,130,0x242339)
    block(-.2,-.113,3.11,47,.1,5.91,0x3c3548)
    for(const z of [.47,5.75])block(0,-.048,z,45,.02,.097,0x79645e)
    block(-1.41,-.044,-7.86,16.5,.075,15.65,0x253242)
    // Foundation, shadow course and the eaves of the west annex.
    block(-1.14,.013,-7.561,15.28,.094,12.791,ink)
    block(-1.14,.074,-7.561,15.13,.068,12.667,0x2b283c)
    roof(-4.12,1.081,-4.507,6.86,5.52,0x333146)
    house(-12.67,5.264,-9.91,6.38,7.51)
    house(-12.36,3.726,-3.75,5.79,3.65,true)
    house(10.015,5.249,-10.232,3.621,7.234,true)
    house(9.862,3.636,-3.136,3.723,5.62)
    for(let i=-2;i<=2;i++)house(i*6.25,4.36+random()*2,-21.245,5.24,5.673,i%3===0)
    block(-4.13,.34,0,10.46,.81,.312,0x685462)
    block(6.13,.34,0,3.47,.81,.312,0x685462)
    for(const x of [-8.21,-6.13,-4.32,-2.43,-.53,1.04,4.83,6.8])
      tree(x,.87,.021,.63)
    tree(6.49,3.44,-1.846,1.68)
    tree(7.321,3.171,-7.149,1.13)
    tree(7.38,2.62,-11.892,.831)
    tree(-8.683,3.215,-6.459,1.48)
    tree(-7.826,3.226,-2.133,1.723)
    for(let i=-2;i<=2;i++)tree(3.33*i,2.67+random()*1.23,-14.927,1.96)
    block(-.82,.182,6.014,14.66,.687,.381,0x262434)
    tree(-7.091,3.748,7.433,2.147)
    tree(3.726,2.92,7.579,1.844)
    geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    geometry.setAttribute('shade',new T.Float32BufferAttribute(colors,3))
    const material=new T.ShaderMaterial({
      uniforms:{tint:this.tint},
      vertexShader:`
      attribute vec3 shade;varying vec3 tone;varying vec3 pt;
      void main(){
        tone=shade;pt=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader:`
      varying vec3 tone;varying vec3 pt;uniform vec3 tint;
      void main(){
        // Low purple bounce along the section, a receding blue silhouette
        // further out. No emitted light or shadows enter the usable rooms.
        float d=length(max(abs(pt.xz-vec2(-1.,-7.7))-vec2(7.,5.2),0.));
        float level=.29+.61*smoothstep(0.,4.,d);
        vec3 ink=vec3(.010,.008,.023);
        vec3 c=ink+tone*tint*level;
        gl_FragColor=vec4(mix(c,ink,smoothstep(8.,21.,d)),1.);
      }`
    })
    const mesh=new T.Mesh(geometry,material)
    mesh.name='Hakkei · neighbouring roofs'
    this.scene.add(mesh)
    leaf.dispose();box.dispose()
  }
  at(w:World){
    const f=w.frame,[x,z]=f.local(0,0)
    this.scene.rotation.y=-f.angle
    this.scene.position.set(x,-f.y,z)
    const tone=this.tint.value
    if(w.mode==='sunset')tone.set(.768,.474,.489)
    else if(w.mode==='day')tone.set(.531,.634,.693)
    else if(w.mode==='rain')tone.set(.339,.443,.591)
    else tone.set(.297,.32,.532)
    return this.scene
  }
}
