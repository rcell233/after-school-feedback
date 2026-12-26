import {createServer} from 'vite'

// Each test file runs in a separate process. Loading TypeScript via SSR needs
// neither a listener for HMR nor a watcher, even with concurrent test runs.
export async function loadModules(...ids){
  const server=await createServer({
    configFile:false,
    server:{middlewareMode:true,hmr:false,ws:false,watch:null},
    optimizeDeps:{noDiscovery:true},
  })
  try{
    return await Promise.all(ids.map(id=>server.ssrLoadModule('/src/'+id+'.ts')))
  }finally{
    await server.close()
  }
}
