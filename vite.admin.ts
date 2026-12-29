import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Uma entrada separada mantém o painel e a API fora do HTML portátil.
export default defineConfig({
  root: 'admin',
  publicDir: false,
  base: '/admin/',
  plugins: [react()],
  build: { outDir: '../dist/admin', emptyOutDir: true, assetsInlineLimit: 80000, modulePreload: false },
})
