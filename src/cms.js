import proyecto from '../studio/proyecto.json' with { type: 'json' }

const foto = '{ "url": asset->url, hotspot }'
const CONSULTA = `{
  "horario": *[_id == "horario"][0]{ cierres[]{desde, hasta, motivo}, ${['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'].map((d) => `${d}{cerrado, partido, abre, cierra, abre2, cierra2}`).join(', ')} },
  "aviso": *[_id == "aviso"][0]{ activo, texto, hasta },
  "opiniones": *[_id == "opiniones"][0]{ media, total, destacadas[]{autor, texto, fecha} },
  "fotos": *[_id == "fotos"][0]{ principal${foto}, alta${foto}, exposicion${foto}, fachada${foto} },
  "negocio": *[_id == "negocio"][0]{ telefono, whatsapp, fijo, email, titular, nif, registro },
  "motos": *[_type == "moto" && estado != "vendida"] | order(_createdAt desc){ "id": _id, nombre, estado, precio, ano, km, cc, texto, "foto": foto${foto} }
}`

/** Lo publicado en el panel de Sanity. Sin clave: solo lee lo que es público. */
export async function leeCms() {
  const { projectId, dataset } = proyecto
  const url = `https://${projectId}.apicdn.sanity.io/v2025-02-19/data/query/${dataset}?perspective=published&query=${encodeURIComponent(CONSULTA)}`
  const r = await fetch(url, { signal: AbortSignal.timeout(8000) })
  if (!r.ok) throw new Error(`Sanity respondió ${r.status}`)
  return (await r.json()).result
}
