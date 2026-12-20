import {defineConfig} from 'vite'
export default defineConfig({base:'./',build:{chunkSizeWarningLimit:1040},server:{watch:{ignored:['**/artifacts/**','**/assets/**','**/.world-check/**','**/refs/**','**/.tooling/**']}}})
