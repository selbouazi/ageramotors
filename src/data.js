import { leeCms } from './cms.js'
import copia from './cms.json' with { type: 'json' }

// Lo que cambia (horario, teléfonos, opiniones, avisos, motos, fotos) sale del panel de Sanity: ver studio/.
// Aquí queda lo fijo. Dirección y ficha: Google Maps y rótulo de la fachada (dic. 2026).
export const business = {
  // Marca única en toda la web: «Ageramotors», como en el logo.
  name: 'Ageramotors',
  fullName: 'Ageramotors Mecànica Motos', // nombre de la ficha de Google, solo como referencia
  address: "Carrer de l'Anoia, 50",
  city: '43700 El Vendrell, Tarragona',
  mapsUrl:
    'https://www.google.com/maps/place/Ageramotors+Mec%C3%A0nica+Motos/@41.2196296,1.5251382,17z/data=!4m6!3m5!1s0x12a38bd4de4be2dd:0x645a2b1169be5104!8m2!3d41.2196296!4d1.5251382',
  directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=41.2196296,1.5251382',
  mapsEmbed:
    'https://maps.google.com/maps?q=Ageramotors%20Mec%C3%A0nica%20Motos%2C%20Carrer%20de%20l%27Anoia%2050%2C%20El%20Vendrell&z=16&output=embed',
}

// Datos legales del titular (LSSI-CE, art. 10): se rellenan en el panel, en «Teléfonos y datos legales».
// Mientras falten, las páginas legales muestran «pendiente» en su lugar.
export const legal = { titular: null, nif: null, registro: null, hosting: 'Vercel Inc. (Estados Unidos)', actualizado: '28 de diciembre de 2026' }

export const hours = [
  { day: 'Lunes', id: 'lunes', idx: 1 },
  { day: 'Martes', id: 'martes', idx: 2 },
  { day: 'Miércoles', id: 'miercoles', idx: 3 },
  { day: 'Jueves', id: 'jueves', idx: 4 },
  { day: 'Viernes', id: 'viernes', idx: 5 },
  { day: 'Sábado', id: 'sabado', idx: 6 },
  { day: 'Domingo', id: 'domingo', idx: 0 },
].map((h) => ({ ...h, slots: [], ranges: [] }))

/** Del panel: cierres, aviso, reseñas, fotos y motos en venta. */
export const panel = { cierres: [], aviso: null, reviews: [], fotos: {}, motos: [] }

const HORA = /^([01]\d|2[0-3]):[0-5]\d$/
const minutos = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3))
const bonita = (t) => t.replace(/^0/, '')
const nueve = (t) => {
  const c = String(t ?? '').replace(/\D/g, '').replace(/^34(?=\d{9}$)/, '')
  return /^[6-9]\d{8}$/.test(c) ? c : null
}

/** Fecha de hoy en España, AAAA-MM-DD. */
export const hoy = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(d)

/** Pone lo del panel en los datos de la web. Lo que venga vacío o mal escrito no pisa lo que había. */
export function aplica({ horario, aviso, opiniones, fotos, negocio, motos }) {
  if (horario) {
    for (const h of hours) {
      const d = horario[h.id]
      if (!d) continue
      const tramos = d.cerrado ? [] : [[d.abre, d.cierra], ...(d.partido ? [[d.abre2, d.cierra2]] : [])]
      if (!tramos.every(([a, b]) => HORA.test(a) && HORA.test(b) && a < b)) continue
      h.slots = tramos.map(([a, b]) => `${bonita(a)}–${bonita(b)}`)
      h.ranges = tramos.map((t) => t.map(minutos))
    }
    panel.cierres = (horario.cierres ?? [])
      .filter((c) => c.desde)
      .map((c) => ({ desde: c.desde, hasta: c.hasta || c.desde, motivo: c.motivo || 'Cerrado' }))
      .sort((a, b) => a.desde.localeCompare(b.desde))
  }
  if (aviso) panel.aviso = aviso.activo && aviso.texto?.trim() ? { texto: aviso.texto.trim(), hasta: aviso.hasta } : null
  if (opiniones?.media && opiniones.total) {
    business.rating = opiniones.media.toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
    business.reviewCount = opiniones.total
    const buenas = (opiniones.destacadas ?? []).filter((r) => r.autor && r.texto)
    if (buenas.length) panel.reviews = buenas
  }
  if (negocio) {
    const [movil, wa, fijo] = [nueve(negocio.telefono), nueve(negocio.whatsapp), nueve(negocio.fijo)]
    if (movil) Object.assign(business, { phone: negocio.telefono.trim(), phoneHref: `tel:+34${movil}` })
    if (fijo) Object.assign(business, { landline: negocio.fijo.trim(), landlineHref: `tel:+34${fijo}` })
    if (wa) business.whatsappHref = `https://wa.me/34${wa}?text=${encodeURIComponent('Hola, quiero pedir cita para mi moto')}`
    if (negocio.email) business.email = negocio.email.trim()
    for (const k of ['titular', 'nif', 'registro']) legal[k] = negocio[k]?.trim() || null
  }
  panel.fotos = fotos ?? {}
  panel.motos = (motos ?? []).filter((m) => m.nombre && m.foto?.url)
}

aplica(copia)

/** Trae lo último del panel. Devuelve true si hay algo distinto y toca repintar. */
export async function actualiza() {
  try {
    const cms = await leeCms()
    if (JSON.stringify(cms) === JSON.stringify(copia)) return false
    aplica(cms)
    return true
  } catch {
    return false // Sin conexión con el panel: se queda la copia guardada.
  }
}

/** URL de una foto del panel, recortada a w×h alrededor del punto que se marcó. */
export const fotoUrl = ({ url, hotspot }, w, h) =>
  `${url}?w=${w}&h=${h}&fit=crop&crop=focalpoint&fp-x=${hotspot?.x ?? 0.5}&fp-y=${hotspot?.y ?? 0.5}&auto=format&q=75`

/** «hace 2 meses», a partir de la fecha. */
export function hace(fecha) {
  if (!fecha) return ''
  const meses = Math.floor((Date.now() - new Date(fecha).getTime()) / (30.44 * 864e5))
  if (meses < 1) return 'hace poco'
  if (meses < 12) return meses === 1 ? 'hace 1 mes' : `hace ${meses} meses`
  const a = Math.floor(meses / 12)
  return a === 1 ? 'hace 1 año' : `hace ${a} años`
}
