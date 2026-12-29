// Gestor de prueba: el panel de verdad, pero cada visitante trabaja sobre su copia, guardada solo en su navegador.
// No tiene ninguna clave ni escribe en Sanity: hace lo justo de su cliente para que el panel no note la diferencia.
import { leeCms } from '../cms'
import copia from '../cms.json'
import { lee, paraWeb } from '../../studio/panel/datos'

const SITIO = 'gestor-prueba'
const guardado = () => {
  try {
    return JSON.parse(localStorage.getItem(SITIO))
  } catch {
    return null
  }
}
/** Lo que ha publicado en su prueba, con la forma que lee la web. null si aún no ha publicado nada. */
export const webDePrueba = () => guardado()?.web ?? null
export const borraPrueba = () => localStorage.removeItem(SITIO)

const conRef = (f) => (f?.url ? { ...f, ref: f.ref ?? f.url } : null)
const fotosCon = (o, f) => Object.fromEntries(Object.entries(o ?? {}).map(([k, v]) => [k, f(v)]))
// La referencia de una foto de prueba es la propia foto.
const deDocumento = (f) => (f?.asset ? { url: f.asset._ref, ref: f.asset._ref, hotspot: f.hotspot } : null)

/** Foto reducida como texto. Acaba en # para que los tamaños que se le añaden a las de Sanity (?w=…) no la rompan. */
async function comoTexto(archivo) {
  const b = await createImageBitmap(archivo)
  const k = Math.min(1, 1200 / Math.max(b.width, b.height))
  const lienzo = document.createElement('canvas')
  lienzo.width = Math.round(b.width * k)
  lienzo.height = Math.round(b.height * k)
  lienzo.getContext('2d').drawImage(b, 0, 0, lienzo.width, lienzo.height)
  return `${lienzo.toDataURL('image/jpeg', 0.75)}#`
}

export function clienteDePrueba() {
  let datos = guardado()?.datos
  const cliente = {
    async fetch() {
      if (!datos) {
        const cms = await leeCms().catch(() => copia)
        datos = { ...cms, fotos: fotosCon(cms.fotos, conRef), motos: (cms.motos ?? []).map((m) => ({ ...m, foto: conRef(m.foto) })) }
      }
      return structuredClone(datos)
    },
    assets: {
      async upload(_tipo, cuerpo) {
        const url = await comoTexto(cuerpo)
        return { url, _id: url }
      },
    },
    transaction() {
      const nuevo = structuredClone(datos)
      const t = {
        createOrReplace({ _id, _type, _createdAt, ...doc }) {
          if (_type === 'fotos') nuevo.fotos = fotosCon(doc, deDocumento)
          else if (_type === 'moto') {
            const m = { ...doc, id: _id, creada: _createdAt ?? new Date().toISOString(), foto: deDocumento(doc.foto) }
            nuevo.motos = [m, ...nuevo.motos.filter((x) => x.id !== _id)].sort((a, b) => (b.creada ?? '').localeCompare(a.creada ?? ''))
          } else nuevo[_type] = doc
          return t
        },
        delete(id) {
          nuevo.motos = nuevo.motos.filter((m) => m.id !== id)
          return t
        },
        async commit() {
          const web = paraWeb(await lee({ fetch: async () => structuredClone(nuevo) }))
          localStorage.setItem(SITIO, JSON.stringify({ datos: nuevo, web }))
          datos = nuevo
        },
      }
      return t
    },
  }
  return cliente
}
