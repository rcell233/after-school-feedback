// Keep the map tests independent of any server the developer already has open.
import {createServer} from 'vite'
import {surveyAtlas} from './atlas-survey.mjs'
import {checkInteractions} from './atlas-interactions.mjs'
import {checkRoutes} from './atlas-routes.mjs'

const server=await createServer({
  logLevel:'error',
  server:{host:'127.0.0.1',port:0,hmr:false,ws:false,watch:null},
})
try{
  await server.listen()
  const base=server.resolvedUrls.local[0]
  const update=process.argv.includes('--update')
  await surveyAtlas(base,update)
  if(!update){
    await checkInteractions(base)
    await checkRoutes(base)
  }
}finally{
  await server.close()
}
