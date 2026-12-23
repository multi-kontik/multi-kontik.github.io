import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Repo is multi-kontik.github.io (a user site), so base is "/".
export default defineConfig({
  base: '/',
  plugins: [react()],
})
