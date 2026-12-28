import test from 'node:test'
import assert from 'node:assert/strict'
import {openSync,readSync,closeSync,readdirSync} from 'node:fs'
import {loadModules} from './modules.mjs'
import {ids} from '../src/world/types.ts'
import {viewCards} from '../src/ui/cartographyFloors.ts'
import {detailCell,detailColumns,detailLayout,sheetKey,sheetKeys} from '../src/engine/castLayout.ts'
import {tracks,SFX_FILES,AMB_FILES,GTR_ZONES,BASS_ZONES,KEYS_ZONES} from '../src/world/soundFiles.ts'

function expectFiles(dir,expected){
  const files=readdirSync('public/'+dir)
  assert.deepEqual(files.sort(),[...expected].sort(),dir+' has missing or unused assets')
}

test('the public tree contains only shipped assets and notices',async()=>{
  expectFiles('',['art','audio','cast','licenses','maps','memories','views'])
  expectFiles('licenses',['three.txt','zcool-kuaile.txt','fusion-pixel.txt'])
  const [{preloadTextures}]=await loadModules('engine/art')
  const paths=preloadTextures.map(([,path])=>path)
  const art=paths.filter(path=>path.startsWith('art/'))
  expectFiles('art',art.map(path=>path.slice(4)))
  assert.deepEqual(paths.sort(),[...art,...sheetKeys.map(key=>'cast/'+key+'.png')].sort())
})

// Check the grid without a native image library. The browser smoke test
// separately exercises decoding, including the optional large sheets.
function grid(name,dir='cast'){
  const fd=openSync('public/'+dir+'/'+name,'r')
  const header=Buffer.alloc(32)
  try{assert.equal(readSync(fd,header),header.length)}finally{closeSync(fd)}
  if(name.endsWith('.png')){
    assert.equal(header.toString('ascii',12,16),'IHDR')
    return [header.readUInt32BE(16),header.readUInt32BE(20)]
  }
  // Rooms are cut out, so their files say first that they can be seen through.
  if(dir==='maps'&&header.toString('ascii',12,16)==='VP8X')return [1+header.readUIntLE(24,3),1+header.readUIntLE(27,3)]
  assert.equal(header.toString('ascii',12,16),'VP8L',name+' must use lossless WebP')
  const bits=header.readUInt32LE(21)
  return [1+(bits&16383),1+((bits>>>14)&16383)]
}

test('every scene has one registered postcard',()=>{
  assert.deepEqual([...viewCards].sort(),[...ids].sort())
  expectFiles('views',ids.map(id=>id+'.webp'))
})

test('every map of a town or a floor is there at all its sizes, cell for cell',async()=>{
  const [{sheets,floorSheets,stamps}]=await loadModules('ui/mapSheets'),files=[...Object.entries(sheets).flatMap(([name,{at}])=>at.map(([k,,,w,h])=>[name+'-'+k+'.webp',w,h])),...Object.entries(stamps).flatMap(([name,at])=>at.map(([k,,,w,h])=>[name+'-s'+k+'.webp',w,h]))]
  expectFiles('maps',files.map(([name])=>name))
  for(const [name,w,h] of files)assert.deepEqual(grid(name,'maps'),[w,h],name)
  for(const id of Object.values(floorSheets))assert.ok(sheets['in-'+id],id)
})

test('both sprite modes cover the same actors and costumes, including NPCs',()=>{
  expectFiles('cast',sheetKeys.flatMap(key=>[key+'.png','detail-'+key+'.webp']))
  for(const key of sheetKeys){
    const id=Number(key.match(/\d+$/)[0])
    assert.equal(sheetKey(id,key.replace(/\d+$/,'')),key)
    const {rows,frames,slots}=detailLayout(key)
    assert.deepEqual(grid(key+'.png'),[16*48,24*48],key)
    assert.deepEqual(grid('detail-'+key+'.webp'),[detailColumns*detailCell,rows*detailCell],key)
    assert.equal(frames.length,16*24)
    assert.ok(frames.every(n=>Number.isInteger(n)&&n!==0&&Math.abs(n)<=slots.length),key)
  }
  assert.equal(sheetKey(2,'visit'),'2')
  assert.equal(sheetKey(13,'junior'),'junior13')
})

test('music, effects, environmental loops and instrument samples match the audio registry',()=>{
  expectFiles('audio',['sfx',...Object.values(tracks)])
  const samples=[...Object.values(SFX_FILES),...Object.values(AMB_FILES),...GTR_ZONES,...BASS_ZONES,...KEYS_ZONES]
  expectFiles('audio/sfx',samples.map(s=>s.file))
})
