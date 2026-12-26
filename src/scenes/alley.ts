import type {World} from '../world/world'
import {smoothstep,damp} from '../engine/math'
import {outdoor,sunShaft} from './outside'
import {canopyShade} from './green'
import {passer} from './extras'
import {animal} from './animals'
import {counter} from '../city/visits'
import {alleyPot} from '../city/hakkei'

/** The north-south lane is part of the public pavement. Its two rows of
 * houses, storm drains and mirror are drawn by their neighbouring blocks. */
export function alley(w:World){
  w.entry={x:-.039,z:7.524,dir:4}
  w.camera([0,1.473,6.572],12.975,22.84,-6.821,{followX:.975,followZ:.978,xMin:-26,xMax:26,zMin:-23,zMax:27,fov:26.482})
  outdoor(w,{span:37.69,center:[1,1,1.74],focus:1.826,falloff:1.114,blur:1.286})
  canopyShade(w,-.884,4.441,7.728,4.486,1)
  canopyShade(w,1.521,-4.781,9.524,6.281,12)
  sunShaft(w,[-6.251,6.552,.738],[1.672,.121,1.825],1.671,.133)
  w.frames.push(dt=>{
    const v=w.view
    const k=smoothstep(w.player.z,4.115,11.321),c=smoothstep(-w.player.z,2.21,8.801)
    v.pitch=damp(v.pitch,21.671+k*7.722+c*2.622,4.84,dt)
    v.yaw=damp(v.yaw,-5.65-k*7.848+11.69*c,4.381,dt)
    v.width=damp(v.width,12.821+1.724*k+1.822*c,4.712,dt)
  })
  counter(w,256)
  w.inspect('凸面镜',2.304,-9.61,['镜子里有一条倒过来的回家路。过街以后往左，沿着高架走到头，就能看到车站。'],'倒过来的路',1.508)
  w.inspect('门边的陶器',...w.frame.local(...alleyPot),['小钵下面一圈歪歪扭扭的指印。好像有人替它画了两颗小虎牙。'],undefined,1.178)
  animal(w,2,[[-1.583,-2.572],[-1.338,-.063],[-1.763,3.874],[-1.643,2.669]],'蹲下听猫叫')
  passer(w,11,[[1.312,12.731],[1.283,5.147],[1.327,-8.439,4,4],[1.315,3.281]],.935,.951)
}
