import {type Polygon,type Rect} from './blueprint.ts'

/** Terrain heights adapted to the walkable slopes and street landings.
 * Preserve the old platform, playground and school sills exactly. The west
 * ridge raises the far block, with a shallow fall to the east of Umesato.
 * Street paint is clipped against these same faces by the shared painter. */
const X=[-181,-131,-95,-72,-58,-37,-26,-17,-4,9,37,69,115]
const Z=[-141,-96,-74,-52.681,-32,-27,-17,-6.5,4,12,22.529,28.445,29.866,42,55,71,89,113,147,168]
const mix=(x:number,a:number,b:number)=>Math.min(1,Math.max(0,(x-a)/(b-a)))
function level(x:number,z:number){
  const spine=.247*mix(z,-27,-52.681)+.296*mix(z,-52.681,-96)
  const west=1.358*mix(x,-58,-131)*mix(z,42,18)+.414*mix(x,-37,-58)*mix(z,22.529,4)
  const east=mix(x,-4,69)*(-.353+.366*mix(z,4,55))
  const toPark=-.332*mix(z,22.529,28.445)
  const ume=.269*mix(x,-26,9)*mix(z,12,42)
  const south=.533*mix(z,89,147)-.378*mix(z,71,113)*mix(x,-26,37)
  return spine+west+east+toPark+ume+south
}
const samples=Z.map(z=>X.map(x=>level(x,z)))
function cell(axis:number[],value:number){
  let i=0,j=axis.length-1
  while(i+1<j){const m=(i+j)>>1;if(value<axis[m])j=m;else i=m}
  return i
}
export interface Grade {poly:Polygon,extent:Rect,at:(x:number,z:number)=>number}
function facet(i:number,j:number,upper:boolean):Grade{
  const a=X[i],b=X[i+1],c=Z[j],d=Z[j+1]
  const x=upper?b:a,z=upper?d:c
  const row=samples[j+Number(upper)],col=i+Number(upper)
  const u=(row[i+1]-row[i])/(b-a),v=(samples[j+1][col]-samples[j][col])/(d-c),y=row[col]
  return {poly:upper?[[b,d],[a,d],[b,c]]:[[a,c],[b,c],[a,d]],extent:[a,b,c,d],at:(q,r)=>y+u*(q-x)+v*(r-z)}
}
export const koenjiPlanes=Z.slice(1).flatMap((_,j)=>X.slice(1).flatMap((_,i)=>[facet(i,j,false),facet(i,j,true)]))
export function koenjiY(x:number,z:number){
  const i=cell(X,x),j=cell(Z,z)
  const u=(x-X[i])/(X[i+1]-X[i]),v=(z-Z[j])/(Z[j+1]-Z[j])
  return koenjiPlanes[2*(j*(X.length-1)+i)+Number(u+v>1)].at(x,z)
}
