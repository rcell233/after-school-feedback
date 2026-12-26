// Compare full colour and depth in RAM at a fixed world time. Redraw through
// the same cameras and materials with Three's eager per-render MSAA resolve.
// No screenshots are written. The reference path shares every material.
import assert from 'node:assert/strict'
import {launch,worldPage} from './browser.mjs'

// --streets also replays the complete draw without any mesh clipping.
function compare(streets=false){
  const g=game,s=g.screen,l=s.lens,r=s.renderer,gl=r.getContext()
  const target=l.beauty,n=target.samples,w=target.width,h=target.height
  const rt=l.graded.clone()
  const shader=new l.finish.constructor({
    vertexShader:l.finish.vertexShader,depthTest:false,depthWrite:false,
    uniforms:{img:{value:target.texture},z:{value:target.depthTexture},channel:{value:0}},
    fragmentShader:`
    uniform highp sampler2D img,z;
    uniform int channel;
    void main(){
      ivec2 p=ivec2(gl_FragCoord.xy);
      vec4 c=texelFetch(img,p,0);
      uint b=channel==2?floatBitsToUint(texelFetch(z,p,0).r):packHalf2x16(channel==0?c.rg:c.ba);
      gl_FragColor=vec4(uvec4(b,b>>8u,b>>16u,b>>24u)&255u)/255.;
    }`
  })
  const quad=new l.quad.constructor(l.quad.geometry,shader)
  const render=r.render,blit=gl.blitFramebuffer,draw=s.renderColour
  const clips=Object.getPrototypeOf(s.streetColour),collect=clips.collect
  function frame(reference){
    let draws=0,copies=0,flushed=0
    r.render=function(scene,cam){
      if(this.getRenderTarget()!==target)return render.call(this,scene,cam)
      const before=target.samples
      draws++
      if(reference&&!streets)target.samples=n
      if(target.samples)flushed++
      try{return render.call(this,scene,cam)}finally{target.samples=before}
    }
    gl.blitFramebuffer=function(...args){copies++;return blit.apply(this,args)}
    try{
      if(streets&&reference){
        s.roomSun.reset() // the full room shadows, including both sides of every doorway
        clips.collect=()=>{}
      }
      const paint=streets?s.draw:draw
      paint.call(s,g.w,g.t,g.stress)
    }finally{
      if(streets)clips.collect=collect
      r.render=render
      gl.blitFramebuffer=blit
    }
    const {triangles,calls}=r.info.render
    const final=l.firstView?l.insideView:l.graded
    if(n!==target.samples)throw Error('Leaked sample count')
    const pixels=[]
    for(let channel=0;channel<4;channel++){
      if(channel<3){
        shader.uniforms.channel.value=channel
        r.setRenderTarget(rt)
        r.render(quad,l.cam)
      }
      const data=new Uint8Array(w*h*4)
      r.readRenderTargetPixels(channel===3?final:rt,0,0,w,h,data)
      pixels.push(new Uint32Array(data.buffer))
    }
    r.setRenderTarget(null)
    if(gl.getError()!==gl.NO_ERROR)throw Error('Readback failure')
    return {draws,copies,flushed,pixels,triangles,calls}
  }
  try{
    // Capture inside one draw. All submissions have the same shadow,
    // mirror, lamp selection, actor pose and section state.
    const passes=[]
    function capture(){
      const before=frame(true),after=frame(false)
      const diff=before.pixels.map((prev,i)=>{
        const next=after.pixels[i]
        let count=0,biggest=0
        for(let j=0;j<prev.length;j++){
          const a=prev[j],b=next[j]
          if(a===b)continue
          count++
          const step=i===3?8:16,mask=i===3?255:65535
          for(let bit=0;bit<32;bit+=step){
            biggest=Math.max(biggest,Math.abs(((a>>>bit)&mask)-((b>>>bit)&mask)))
          }
        }
        if(!prev.some(v=>v!==prev[0]))throw Error('Empty field '+i)
        return {count,biggest}
      })
      // With no multisample target the two functions take the exact
      // same path. Some ANGLE drivers still round a graded byte differently
      // on the first draw. Require an independent third reference to
      // reproduce the full output exactly, including FXAA luma. Never
      // excuse a change in the HDR data, coverage or depth.
      let control=0
      if(!n&&diff[3].count){
        const repeat=frame(true).pixels[3],actual=after.pixels[3]
        for(let j=0;j<repeat.length;j++)if(repeat[j]!==actual[j])control++
      }
      const work=streets?[before.triangles,after.triangles,before.calls,after.calls]:null
      passes.push({n,control,work,draws:before.draws,views:after.draws,old:before.copies,now:after.copies,
        flushed:after.flushed,layered:s.well.active(g.w),diff})
    }
    if(streets)capture()
    else{
      s.renderColour=capture
      try{s.draw(g.w,g.t,g.stress)}finally{s.renderColour=draw}
    }
    return passes
  }finally{shader.dispose();rt.dispose()}
}

function check(place,passes){
  assert.ok(passes.length>0,place)
  for(const a of passes){
    const {diff}=a
    console.log(place,'MSAA',a.n,'layers',a.views,'resolves',a.old,a.now,'split',a.layered,
      'changes',diff.map(v=>v.count).join('/'),'max',diff.map(v=>v.biggest).join('/'))
    // The depth and hence physical ordering must match bit for bit.
    assert.equal(diff[2].count,0,place+' depth')
    // MSAA with overlapping additive lights exhibits last-bit variation
    // even on successive *reference* draws on ANGLE. Compare FP16 steps
    // before grading and actual 8-bit channel values afterwards.
    assert.ok(diff[0].biggest<=4&&diff[1].biggest<=4&&diff[3].biggest<=1,place+' colour')
    if(!a.n){
      assert.equal(diff[0].count+diff[1].count+diff[2].count,0,place+' single sample')
      assert.equal(a.control,0,place+' repeat reference grade')
      if(diff[3].count)console.log('  grade reproduced by repeated reference',diff[3].count)
    }
    if(a.work){
      const [total,selected,calls,active]=a.work
      console.log('  triangles',total,selected,'draws',calls,active)
      assert.ok(selected>0&&selected<=total&&active<=calls)
      assert.equal(a.now,a.old)
    }
    assert.equal(a.views,a.draws)
    assert.ok(a.now<=a.old&&a.views>0)
    if(a.n)assert.ok(a.flushed>=1&&a.flushed<=(a.layered?4:place==='threshold'&&a.work?2:1))
    if(a.old)assert.equal(a.now,a.flushed)
    if(place.startsWith('steps@'))assert.ok(a.layered)
  }
}

const b=await launch(),errors=[]
try{
  const args=process.argv.slice(2)
  const streets=args.includes('--streets')
  const scenes=args.filter(v=>!v.startsWith('--'))
  const p=await worldPage(b,'scene=room&mode=sunset',1180,690,errors,1.25)
  if(args.includes('--single'))await p.evaluate(()=>{const s=game.screen;s.samples=[];s.resize()})
  for(const place of scenes.length?scenes:['room','genkan','home','street','steps','steps@51','bar','westmb','platform','umeone','stage']){
    const [id,angle]=place.split('@')
    await p.evaluate(([id,angle])=>{
      const g=game,s=g.screen
      g.enter(id,undefined,undefined,{mode:'sunset',base:false})
      s.recenter();s.reset()
      if(angle)s.bearing=g.w.frame.yaw+Number(angle)
      g.area?.projectNeighbours()
      s.track(g.w,0,g.t,true)
    },[id,angle])
    await p.waitForTimeout(1110)
    await p.waitForFunction(id=>game.ready&&game.w.id===id,id)
    check(place,await p.evaluate(compare,streets))
    assert.deepEqual(errors,[])
    if(id==='genkan'){
      // Freeze at an actual door crossing to test both submissions.
      await p.evaluate('window.testColour='+compare.toString()+';void 0')
      await p.keyboard.down('ArrowDown')
      let pair
      try{
        pair=await p.evaluate(async streets=>{
          const deadline=performance.now()+3500
          do{
            await new Promise(requestAnimationFrame)
            const q=game.area.cells.get('home')?.light.sight.exterior
            if(q>0&&q<1)return window.testColour(streets)
          }while(performance.now()<deadline)
          throw Error('Missed the porch')
        },streets)
      }finally{await p.keyboard.up('ArrowDown')}
      assert.equal(pair.length,streets?1:2,'Threshold exposures')
      check('threshold',pair)
    }
  }
  assert.deepEqual(errors,[])
}finally{await b.close()}
