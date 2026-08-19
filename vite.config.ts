import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Served from https://<user>.github.io/global-search/ — without this,
  // every asset URL resolves to the domain root and the page renders blank.
  base: '/global-search/',
  plugins: [react(), tailwindcss()],
})
