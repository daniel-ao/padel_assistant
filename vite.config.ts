import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The site is served from a sub-folder on GitHub Pages (/padel_assistant/) and from
// the root on Vercel or locally. BASE_PATH is set by the Pages workflow.
export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [react()],
})
