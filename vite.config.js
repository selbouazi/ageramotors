import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

/** Genera robots.txt y sitemap.xml con la dirección de .env. */
function buscadores(site) {
  const urls = ['/', '/aviso-legal.html', '/privacidad.html', '/cookies.html']
  return {
    name: 'buscadores',
    apply: 'build',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n` })
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${site}${u}</loc></url>`).join('\n')}\n</urlset>\n`,
      })
    },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), buscadores(loadEnv(mode, process.cwd()).VITE_SITE_URL)],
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
}))
