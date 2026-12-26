// Test straight sweeps through the visible edges in the *final* composite.
// Track a world-space feature so its own movement is not counted as flicker.
import {launch,worldPage} from './browser.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'

export function flicker(frames,width){
  if(frames.length!==8||frames.some(f=>f.length!==width*width))throw Error('eight square luminance buffers required')
  const mask=new Uint8Array(width*width)
  let peak=0,count=0
  for(let i=0;i<mask.length;i++){
    let sign=0,n=0
    for(let k=1;k<frames.length;k++){
      const delta=frames[k][i]-frames[k-1][i]
      if(Math.abs(delta)<27)continue
      if(sign*delta<0)n++
      sign=Math.sign(delta)
    }
    peak=Math.max(peak,n)
    if(n>=4){mask[i]=1;count++}
  }
  return {peak,count}
}

export async function run(tag,mode='sunset',size='1366x768'){
  const itinerary={
    genkan:[
      ['fern',[2.751,-3.794],[3.856,.274,-5.018],-6],
      ['return',[2.698,-4.543],[3.987,.59,-5.173],12],
      ['family-door',[3.102,-5.407],[2.177,1.272,-6.908],24],
      ['threshold',[3.045,-3.322],[2.272,.228,-3.773],-19]
    ],
    upstairs:[
      ['newel',[1.635,-1.231],[1.108,.707,-.681],-16],
      ['stringer',[1.623,-2.448],[2.331,1.971,-2.932],18],
      ['turn',[1.635,-4.134],[.961,3.276,-4.814],9],
      ['pot',[1.156,-5.269],[1.952,4.128,-6.126],-18]
    ],
    upperhall:[['cypress',[-.216,-4.781],[.293,.038,-5.977],24]],
    room:[['closet-rail',[-.846,-1.904],[-.022,.035,-3.242],12]]
  }
  if(!/^[\w-]+$/.test(tag))throw Error('unsafe tag')
  const [width,height]=size.split('x').map(Number)
  const browser=await launch(),problems=[],rows=[]
  const prefix='.qa/continuity/'+tag
  mkdirSync('.qa/continuity/',{recursive:true})
  try{
    for(const [scene,list] of Object.entries(itinerary)){
      const page=await worldPage(browser,'scene='+scene+'&q=1&mode='+mode,width,height,problems)
      await page.waitForTimeout(830)
      const result=await page.evaluate(({list,fn})=>{
        const test=Function('return '+fn)()
        const g=game,w=g.w,s=g.screen,c=s.cam,a=w.player
        g.paused=true
        const n=112,tiles=document.createElement('canvas')
        tiles.width=8*n;tiles.height=n*list.length
        const ctx=tiles.getContext('2d',{willReadFrequently:true})
        const data=[]
        for(const [j,[name,[x,z],target,yaw]] of list.entries()){
          a.place(x,z);a.pos.y=a.ground=w.terrain(x,z)
          s.bearing=yaw+w.frame.yaw;s.track(w,0,g.t,true)
          for(let k=0;k<22;k++){
            g.t+=.05;g.area.update(.05,g.t,0,s,0,false)
            s.track(w,.05,g.t);s.draw(w,g.t,0)
          }
          const start=c.position.clone(),q=c.quaternion.clone(),frames=[]
          const positions=[],mark=start.clone().set(...target)
          // Shear the frustum to pin the reference plane to identical
          // pixel centres. Cropping a moving feature by fractional canvas
          // coordinates alone can resample the same edge in alternating
          // directions, even for a single triangle.
          const motion=start.clone().set(.88,0,.475).normalize().applyQuaternion(q)
          const projection=c.projectionMatrix.clone()
          const centre=mark.clone().project(c)
          const x0=Math.round((centre.x+1)*s.canvas.width/2)
          const y0=Math.round((1-centre.y)*s.canvas.height/2)
          for(let k=0;k<8;k++){
            const offset=.05*(2*k/7-1)
            c.position.copy(start).addScaledVector(motion,offset)
            c.quaternion.copy(q);c.updateMatrixWorld()
            c.projectionMatrix.copy(projection)
            const point=mark.clone().project(c)
            c.projectionMatrix.elements[8]+=point.x-centre.x
            c.projectionMatrix.elements[9]+=point.y-centre.y
            c.projectionMatrixInverse.copy(c.projectionMatrix).invert()
            s.draw(w,g.t,0)
            const p=mark.clone().project(c),u=(p.x+1)*s.canvas.width/2,v=(1-p.y)*s.canvas.height/2
            if(u<n/2||v<n/2||u>s.canvas.width-n/2||v>s.canvas.height-n/2||Math.abs(p.z)>1)
              throw Error('probe '+name+' outside view at '+u+','+v)
            positions.push([u,v])
            if(Math.abs(u-x0)>.501||Math.abs(v-y0)>.501)throw Error('lost reference plane')
            ctx.drawImage(s.canvas,x0-n/2,y0-n/2,n,n,k*n,j*n,n,n)
            const pixels=ctx.getImageData(k*n,j*n,n,n).data
            const f=new Uint8Array(n*n)
            for(let i=0;i<f.length;i++)f[i]=(54*pixels[4*i]+183*pixels[4*i+1]+19*pixels[4*i+2])>>8
            frames.push(f)
          }
          c.position.copy(start);c.quaternion.copy(q);c.updateMatrixWorld()
          c.projectionMatrix.copy(projection);c.projectionMatrixInverse.copy(projection).invert()
          data.push({scene:w.id,name,x,z,yaw,target,positions,...test(frames,n)})
        }
        return {data,png:tiles.toDataURL().split(',')[1]}
      },{list,fn:flicker.toString()})
      rows.push(...result.data)
      writeFileSync(prefix+'-'+scene+'.png',Buffer.from(result.png,'base64'))
      await page.close()
    }
  }finally{await browser.close()}
  const flips=rows.reduce((n,v)=>n+v.count,0)
  writeFileSync(prefix+'.json',JSON.stringify({mode,size,flips,rows,problems},null,2))
  console.log({mode,flips,problems},rows.map(v=>[v.name,v.peak,v.count]))
  if(problems.length||flips)process.exitCode=1
}
if(process.argv[1]?.replaceAll('\\','/').endsWith('/seam-motion.mjs'))
  await run(process.argv[2]||'seam-motion',process.argv[3],process.argv[4])
