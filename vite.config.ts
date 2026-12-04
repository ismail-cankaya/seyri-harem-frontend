import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, runnerImport, type Plugin } from 'vite'

const alias = { '@': fileURLToPath(new URL('./src', import.meta.url)) }

/**
 * Writes dist/sitemap.xml after the build from the route table, upcoming tours and guides
 * (src/app/sitemap.ts). The module runs through Vite's module runner so `@/` imports resolve.
 */
function sitemap(): Plugin {
  let outDir = 'dist'
  return {
    name: 'seyri-harem:sitemap',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir
    },
    async closeBundle() {
      const { module } = await runnerImport<{ sitemapXml: (today: string) => string }>(
        './src/app/sitemap.ts',
        { configFile: false, resolve: { alias }, logLevel: 'silent' },
      )
      const { writeFile } = await import('node:fs/promises')
      const { resolve } = await import('node:path')
      const today = new Date().toISOString().slice(0, 10)
      await writeFile(resolve(outDir, 'sitemap.xml'), module.sitemapXml(today))
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), sitemap()],
  resolve: { alias },
})
