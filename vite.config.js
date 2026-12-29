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

/**
 * Genera robots.txt y sitemap.xml con la dirección de .env. Mientras sea una propuesta, pide a los buscadores
 * que no la muestren: con la etiqueta noindex y sin cerrarles el paso, porque si no entran no la ven.
 */
function buscadores(site, propuesta) {
  const urls = ['/', '/aviso-legal.html', '/privacidad.html', '/cookies.html']
  return {
    name: 'buscadores',
    apply: 'build',
    transformIndexHtml: () => (propuesta ? [{ tag: 'meta', attrs: { name: 'robots', content: 'noindex' }, injectTo: 'head-prepend' }] : []),
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n${propuesta ? '' : `\nSitemap: ${site}/sitemap.xml\n`}` })
      if (propuesta) return
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${site}${u}</loc></url>`).join('\n')}\n</urlset>\n`,
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const { VITE_SITE_URL: site, VITE_PROPUESTA: estado } = loadEnv(mode, process.cwd())
  if (!['si', 'no'].includes(estado)) throw new Error('Falta VITE_PROPUESTA en .env: «si» o «no».')
  const propuesta = estado === 'si'
  if (propuesta && !new URL(site).hostname.endsWith('.vercel.app'))
    throw new Error('La web ya tiene dominio propio pero sigue marcada como propuesta: pon VITE_PROPUESTA=no en .env o Google no la mostrará.')
  return {
  // El gestor de prueba usa el panel de studio/, que en local tiene sus propias dependencias: que no haya dos React.
  resolve: { dedupe: ['react', 'react-dom', '@fontsource-variable/archivo'] },
  define: { 'process.env.SANITY_STUDIO_WEB': 'window.location.origin' },
  plugins: [react(), tailwindcss(), datosTaller(), buscadores(site, propuesta)],
  build: {
    rollupOptions: {
      // Portada + páginas legales (sin 3D)
      input: {
        main: 'index.html',
        'aviso-legal': 'aviso-legal.html',
        privacidad: 'privacidad.html',
        cookies: 'cookies.html',
        // Solo mientras se le enseña al cliente.
        ...(propuesta && { propuesta: 'propuesta.html', gestor: 'gestor.html' }),
      },
    },
  },
  }
})
