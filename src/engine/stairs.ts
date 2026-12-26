/** Height on the physical treads used by railworks.treads. The first tread
 * on an ascending run is one riser above the landing. A descending run
 * starts level with it. Mirror the eased edge as well as the step index. */
export function stepValue(t:number,n:number,h:number):number{
  const u=Math.max(0,Math.min(1,h<0?1-t:t))*n
  const k=Math.floor(u),s=Math.min((u-k)/.459,1)
  const rise=(k+s*s*(3-2*s))*Math.abs(h)/n
  return h<0?h+rise:rise
}
