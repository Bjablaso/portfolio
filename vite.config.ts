import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  base: './', // works from any folder
  plugins: [react()],
  build: { chunkSizeWarningLimit: 1000 }, // three.js, loaded after the page is readable
})
