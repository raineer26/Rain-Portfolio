// Second site: the OJT portfolio. Shares src/ and public/ with the personal portfolio,
// builds to dist-ojt/ so it can deploy as its own Vercel project with its own link.
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

export default defineConfig({
  root: path.resolve(__dirname, 'ojt'),
  publicDir: path.resolve(__dirname, 'public'),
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
    outDir: path.resolve(__dirname, 'dist-ojt'),
    emptyOutDir: true,
  },
})
