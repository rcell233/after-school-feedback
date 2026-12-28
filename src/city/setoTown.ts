import {seasidePiers} from './seasideCourse.ts'
import type {Builder} from './blueprint.ts'
import {setoSite,setoBounds} from './setoSite.ts'

/** The municipal street by the foot of the shrine hill is a parallel way
 * back to the plaza. The crossed bay-side avenue runs along +Z. The island
 * gate and the older shrine are roughly opposite each other across the road. */
export function northernPlaza(d:Builder){
  const {land,shop,line,mask,pad,mark,prop,sight,plan}=d
  setoSite(d)
  mark('jinja','濑户神社',[-79.28,-51.53],setoBounds,1.247)
  land([-97.501,-72.848,-43.4,-39.924],[-97.51,-92.836,-40.103,-34.91],
    [-85.0,-72.826,-82.667,-70.798],[-73.151,-56.967,-82.667,-51.23],[-73.151,-72.87,-52.239,-40.001],
    [-58.96,-51.23,-66.301,-60.952],
    [[-58.96,-82.667],[-54.132,-82.667],[-51.231,-66.24],[-58.96,-65.982]])
  pad('market',[-97.501,-72.844,-43.4,-39.992],-.012,'c1b5aa')
  pad('market',[-97.513,-92.818,-39.993,-34.976],-.01,'b4a299')
  pad('market',[-85.0,-72.936,-82.667,-70.799],-.015,'c0b5a6')
  pad('walk',[-73.15,-69.544,-82.667,-51.962],-.011,'cabfac')
  pad('walk',[-73.15,-72.914,-51.963,-40],-.012,'c4baa2')
  pad('walk',[-58.942,-51.238,-66.299,-61.168],-.01,'c7bba4')
  pad('walk',[-58.945,-56.918,-61.18,-52.1],-.013,'c5b298')
  pad('national',[-69.548,-58.946,-82.667,-52.119],-.083)
  // Keep the tea shop beside Seto Shrine's north edge (used by counter(w,1354)).
  shop('tea','S',1354,[-83.116,-76.659,-82.31,-75.642],'浜の茶店').host='jinja'
  line('hedge',1.138,.602,[-85.0,-82.415],[-76.566,-82.415])
  // Both rails end a step short of the shrine terrace. On its very edge
  // their last post would stand on the upper level.
  line('rail',1.116,.148,[-85.0,-82.575],[-85.0,-70.83])
  line('rail',1.116,.148,[-97.5,-43.37],[-97.5,-34.998])
  line('rail',1.121,.137,[-105.52,-34.99],[-97.5,-34.99])
  line('rail',1.174,.134,[-51.233,-61.17],[-51.233,-66.26],[-54.132,-82.667])
  line('rail',.945,.128,[-69.54,-82.598],[-76.728,-82.598])
  line('rail',.945,.128,[-58.952,-82.59],[-54.125,-82.59])
  // Existing wharf shop has a waterfront foundation and a secure yard.
  mask('琵琶島売店',[-51.248,-47.1,-65.176,-58.043])
  mask('レンガ花壇',[-57.415,-51.306,-63.611,-61.27])
  mask('朱塗りの玉垣',[-57.854,-57.55,-48.743,-44.769],[-57.844,-57.566,-62.134,-56.363])
  mask('沿道の松',[-57.226,-56.775,-54.67,-54.219])
  for(const pier of seasidePiers)if(pier.street||pier.signed)mask('シーサイドライン橋脚',pier.obstacle)
  // A real garage shields the underpass from the end of the flower row.
  shop('warehouse','N',1319,[-96.972,-93.177,-39.824,-35.721],'貨物受付')
  prop('lamp',-82.113,-39.822,-2.975,.89,undefined,.162)
  prop('tree',-92.186,-40.126,0,.816,undefined,.412)
  prop('tree',-75.863,-75.615,0,1.051,undefined,.457)
  prop('tree',-69.995,-58.625,0,.921,undefined,.372)
  prop('bench',-72.674,-63.022,1.568,.893,undefined,[.569,1.871])
  // The quay beside the bridge: shade along the road, seats at the water.
  for(const [x,z,size] of [[-57.813,-80.327,.913],[-57.827,-73.413,1.017],[-57.617,-66.913,.873]])prop('tree',x,z,0,size,undefined,.413)
  prop('bloom',-57.853,-76.817,1.571,1.043,undefined,[.693,2.713])
  prop('bloom',-57.767,-70.213,1.571,1.013,undefined,[.693,2.637])
  prop('bench',-54.913,-77.617,1.568,.913,undefined,[.569,1.913])
  prop('bench',-53.417,-69.613,1.568,.913,undefined,[.569,1.913])
  prop('lamp',-53.913,-73.717,1.571,.893,undefined,.162)
  prop('guide',-73.633,-42.982,.467,1,'瀬戸神社 ↑|京急駅 ←',.151)
  prop('guide',-57.743,-54.839,.32,1,'← 瀬戸神社|琵琶島参道 →',.146)
  sight([-70.179,-51.51],[-87.135,-51.53],'国道向西 · 石鸟居')
  sight([-71.383,-51.538],[-52.109,-48.039],'向海望朱色围栏')
  plan.nodes.push([-71.573,-72.392],[-71.453,-41.709],[-71.638,-51.537],[-57.02,-51.504])
}
