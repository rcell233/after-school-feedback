import {readFileSync} from 'node:fs'
import {defineConfig} from 'vite'

export default defineConfig({
  base: './',
  plugins: [{
    name: 'code-license',
    apply: 'build',
    generateBundle() {
      const license = readFileSync(new URL('./LICENSE', import.meta.url), 'utf8')
      const scope = 'Only code the project author has the right to license is covered. ' +
        'Characters, artwork, audio, narrative text, documentation and third-party content are excluded.'
      this.emitFile({type: 'asset', fileName: 'licenses/after-school-feedback.txt', source: scope + '\n\n' + license})
    },
  }],
  worker: {
    format: 'es',
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id, {getModuleInfo}) {
          const p = id.replace(/\\/g, '/')
          if (p.includes('/node_modules/three/')) return 'three'
          // Only the plain map tables. The pages of the interface use the live
          // world and belong to the entry.
          if (/\/src\/ui\/(cartography\w*|atlasRoute|mapSheets)\.ts$/.test(p)) return 'cartography'
          // Shared primitives are used by both the baked streets and the
          // live sets. Rollup otherwise chooses the first importing chunk,
          // which can create a city <-> scenes initialization cycle.
          if (/\/src\/(engine\/(art|effects|packet|extraCast|castLayout|math|exteriorArt)|world\/(sections|feet|passing|stride))\.ts$/.test(p)) return 'primitives'
          if (p.includes('/src/city/')) return 'city'
          if (p.includes('/src/scenes/')) {
            // Keep shared scene helpers imported by src/city/ in the city chunk
            // so Rollup emits a strict DAG with zero circular chunk dependencies.
            const seen = new Set<string>([id])
            const stack = [id]
            while (stack.length) {
              const cur = stack.pop()!
              const info = getModuleInfo(cur)
              if (!info) continue
              for (const imp of info.importers) {
                if (seen.has(imp)) continue
                seen.add(imp)
                const norm = imp.replace(/\\/g, '/')
                if (norm.includes('/src/city/')) return 'city'
                if (norm.includes('/src/scenes/')) stack.push(imp)
              }
            }
            return 'scenes'
          }
          return undefined
        },
      },
    },
  },
})
