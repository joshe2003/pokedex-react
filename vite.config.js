import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Para GitHub Pages de un repositorio de proyecto, cambia "/" por "/NOMBRE-REPO/".
  base: '/pokedex-react/',
})
