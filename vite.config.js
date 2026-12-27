import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'
import { business, hours } from './src/data.js'

/** Rellena los datos para Google de index.html con los teléfonos y el horario del panel. */
function datosTaller() {
  const DIAS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const horario = hours.flatMap((h) =>
    h.slots.map((s) => {
      const [opens, closes] = s.split('–').map((t) => t.padStart(5, '0'))
      return { '@type': 'OpeningHoursSpecification', dayOfWeek: DIAS[h.idx], opens, closes }
    }),
  )
  const valores = {
    '"@HORARIO@"': JSON.stringify(horario),
    '@MOVIL@': business.phoneHref.slice(4),
    '@FIJO@': business.landlineHref.slice(4),
    '@EMAIL@': business.email,
    '@TELEFONO@': business.phone,
  }
  return {
    name: 'datos-taller',
    transformIndexHtml: (html) => Object.entries(valores).reduce((h, [k, v]) => h.replaceAll(k, () => v), html),
  }
}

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
  plugins: [react(), tailwindcss(), datosTaller(), buscadores(loadEnv(mode, process.cwd()).VITE_SITE_URL)],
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
