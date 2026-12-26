import {existsSync,readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {fileURLToPath} from 'node:url'
import ts from 'typescript'
const source=new URL('../src/',import.meta.url)
registerHooks({
  resolve(spec,c,next){
    if(spec.startsWith('.')&&c.parentURL){
      const u=new URL(spec+'.ts',c.parentURL)
      if(existsSync(u))return {url:u.href,shortCircuit:true}
    }
    if(spec==='three'||spec.startsWith('three/'))return next(spec,{...c,parentURL:import.meta.url})
    return next(spec,c)
  },
  load(url,c,next){
    if(!url.endsWith('.ts'))return next(url,c)
    const source=ts.transpileModule(readFileSync(fileURLToPath(url),'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText
    return {source,format:'module',shortCircuit:true}
  }
})
export const from=part=>import(new URL(part+'.ts',source).href)
globalThis.OffscreenCanvas=class{
  constructor(width,height){this.width=width;this.height=height}
  getContext(){return new Proxy({canvas:this},{get(o,p){return o[p]??(()=>{})}})}
}
