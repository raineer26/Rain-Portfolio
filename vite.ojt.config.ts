// Second site: the OJT portfolio. Shares src/ and public/ with the personal portfolio.
// - `npm run dev:ojt` / `build:ojt`: on its own (port 5174, dist-ojt/), for working on it.
// - `--mode site` (part of `npm run build`): built into the personal portfolio's dist/ under /ojt/, so one deploy
//   serves both: art-of-rain.vercel.app and art-of-rain.vercel.app/ojt. public/ is already copied by the main build,
//   and its /ojt/... images land in dist/ojt/ next to this site's own files.
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

export default defineConfig(({ mode }) => {
  const site = mode === 'site'
  return {
  root: path.resolve(__dirname, 'ojt'),
  base: site ? '/ojt/' : '/',
  publicDir: site ? false : path.resolve(__dirname, 'public'),
  // Its own dependency cache: sharing node_modules/.vite with the personal site's dev server made each server
  // invalidate the other's pre-bundled dependencies ("504 Outdated Optimize Dep", blank page) when both ran.
  cacheDir: path.resolve(__dirname, 'node_modules/.vite-ojt'),
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5174,
    fs: { allow: [__dirname] },
  },
  build: {
    outDir: path.resolve(__dirname, site ? 'dist/ojt' : 'dist-ojt'),
    // In site mode the folder already holds the /ojt/ images copied by the main build: keep them.
    emptyOutDir: !site,
  },
  }
})
