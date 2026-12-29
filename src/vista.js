import { aplica } from './data'

/** Vista previa del panel: la web dentro de un marco (?vista), sin 3D ni enlaces, con lo que aún no se ha publicado. */
export const vista = window.parent !== window && new URLSearchParams(window.location.search).has('vista')

/** La web con lo publicado en el gestor de prueba (?prueba). */
export const prueba = !vista && import.meta.env.VITE_PROPUESTA === 'si' && new URLSearchParams(window.location.search).has('prueba')

const PANEL = [window.location.origin, 'https://ageramotors.sanity.studio', 'http://localhost:3335', 'http://localhost:3337']

export function escuchaPanel(pinta) {
  document.documentElement.style.scrollBehavior = 'auto'
  document.addEventListener('click', (e) => e.preventDefault(), true)
  let sitio = null
  window.addEventListener('message', (e) => {
    if (!PANEL.includes(e.origin) || e.source !== window.parent || e.data?.tipo !== 'vista') return
    aplica(e.data.cms)
    pinta()
    const ir = e.data.ir
    // Tras pintar: la sección puede acabar de aparecer (la primera moto en venta, por ejemplo). Solo se mueve si cambia el destino.
    setTimeout(() => {
      const el = ir && (document.getElementById(ir) ?? document.getElementById({ venta: 'taller', cierres: 'visita' }[ir]))
      const destino = el ? el.id : ''
      if (destino === sitio) return
      sitio = destino
      window.scrollTo({ top: el ? el.getBoundingClientRect().top + window.scrollY - document.querySelector('header').offsetHeight - 12 : 0, behavior: 'instant' })
    }, 120)
  })
  window.parent.postMessage({ tipo: 'vista-lista' }, '*')
}
