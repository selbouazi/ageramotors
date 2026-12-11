import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      // Portada + páginas legales (sin 3D)
      input: {
        main: 'index.html',
        'aviso-legal': 'aviso-legal.html',
        privacidad: 'privacidad.html',
        cookies: 'cookies.html',
      },
    },
  },
})
