import { defineConfig } from 'vite'
import { clockwork } from './src/presentation/clockwork.js'

export default defineConfig({
  base: './',
  plugins: [clockwork],
  build: { chunkSizeWarningLimit: 1040 },
  server: { watch: { ignored: ['**/artifacts/**', '**/assets/**', '**/.world-check/**', '**/refs/**', '**/.tooling/**'] } },
})
