import type * as T from 'three'

/**
 * Several adjacent rooms share one depth buffer. Three r180 normally
 * blits the full MSAA buffer after every render(), even for a room with
 * no visible objects. Only the last layer has a consumer for that texture.
 *
 * setRenderTarget() has already bound the multisample framebuffer. Defer
 * the post-render blit without changing the bound attachments or coverage.
 * Only use for ordinary scene draws. A nested pass, resize or target switch
 * must run outside this scope. The final layer resolves both depth and HDR.
 * scripts/resolve-layers.mjs compares this with per-layer resolves.
 */
export function colourLayer(r:T.WebGLRenderer,target:T.WebGLRenderTarget,scene:T.Object3D,camera:T.Camera,last:boolean){
  const samples=target.samples
  if(last||!samples){r.render(scene,camera);return}
  target.samples=0
  try{r.render(scene,camera)}finally{target.samples=samples}
}
