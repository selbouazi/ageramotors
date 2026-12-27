// Lo que edita el panel, en un solo objeto. Se lee entero, se cambia en pantalla y al publicar se escribe solo lo que ha cambiado.
import type { SanityClient } from '@sanity/client'

export const DIAS = [['lunes', 'Lunes'], ['martes', 'Martes'], ['miercoles', 'Miércoles'], ['jueves', 'Jueves'], ['viernes', 'Viernes'], ['sabado', 'Sábado'], ['domingo', 'Domingo']] as const
export type Dia = { cerrado?: boolean; partido?: boolean; abre?: string; cierra?: string; abre2?: string; cierra2?: string }
export type Foto = { url: string; ref: string; hotspot?: any }
export type Cierre = { _key: string; desde: string; hasta?: string; motivo: string }
export type Moto = { id: string; creada?: string; nombre: string; estado: string; precio?: number; ano?: number; km?: number; cc?: number; texto?: string; foto?: Foto }
export type Resena = { _key: string; autor: string; texto: string; fecha: string }
export type Datos = {
  horario: Record<string, Dia> & { cierres: Cierre[] }
  aviso: { activo: boolean; texto: string; hasta?: string }
  opiniones: { media?: number; total?: number; destacadas: Resena[] }
  fotos: Record<string, Foto | undefined>
  negocio: Record<string, string>
  motos: Moto[]
}
export const HUECOS = ['principal', 'alta', 'exposicion', 'fachada'] as const
const FOTO = '{ "ref": asset._ref, "url": asset->url, hotspot }'
const CONSULTA = `{
  "horario": *[_id == "horario"][0], "aviso": *[_id == "aviso"][0], "opiniones": *[_id == "opiniones"][0], "negocio": *[_id == "negocio"][0],
  "fotos": *[_id == "fotos"][0]{ ${HUECOS.map((h) => `${h}${FOTO}`).join(', ')} },
  "motos": *[_type == "moto" && !(_id in path("drafts.**"))] | order(_createdAt desc){ "id": _id, "creada": _createdAt, nombre, estado, precio, ano, km, cc, texto, "foto": foto${FOTO} }
}`
export const clave = () => Math.random().toString(36).slice(2, 12)
/** Sin nulos, sin textos vacíos y sin lo interno de Sanity. */
const limpia = (o: any): any => Object.fromEntries(Object.entries(o ?? {}).filter(([k, v]) => !k.startsWith('_') && v != null && v !== ''))

export async function lee(c: SanityClient): Promise<Datos> {
  const r = await c.fetch(CONSULTA, {}, { perspective: 'raw' })
  return {
    horario: { ...Object.fromEntries(DIAS.map(([d]) => [d, limpia(r.horario?.[d] ?? { cerrado: true })])), cierres: (r.horario?.cierres ?? []).map((x: any) => ({ ...limpia(x), _key: x._key ?? clave() })) } as any,
    aviso: { activo: !!r.aviso?.activo, texto: r.aviso?.texto ?? '', ...(r.aviso?.hasta && { hasta: r.aviso.hasta }) },
    opiniones: { media: r.opiniones?.media, total: r.opiniones?.total, destacadas: (r.opiniones?.destacadas ?? []).map((x: any) => ({ autor: '', texto: '', fecha: '', ...limpia(x), _key: x._key ?? clave() })) },
    fotos: Object.fromEntries(HUECOS.map((h) => [h, r.fotos?.[h]?.url ? limpia(r.fotos[h]) : undefined])),
    negocio: limpia(r.negocio),
    motos: r.motos.map((m: any) => ({ ...limpia(m), foto: m.foto?.url ? limpia(m.foto) : undefined })),
  }
}

const imagen = (f?: Foto) => (f ? { _type: 'image', asset: { _type: 'reference', _ref: f.ref }, ...(f.hotspot && { hotspot: f.hotspot }) } : undefined)
const documento: Record<string, (d: Datos) => any> = {
  horario: (d) => ({
    ...Object.fromEntries(DIAS.map(([k]) => {
      const x = d.horario[k]
      return [k, x.cerrado ? { _type: 'dia', cerrado: true } : { _type: 'dia', cerrado: false, partido: !!x.partido, abre: x.abre, cierra: x.cierra, ...(x.partido && { abre2: x.abre2, cierra2: x.cierra2 }) }]
    })),
    cierres: d.horario.cierres.map((c) => ({ _type: 'cierre', ...c })),
  }),
  aviso: (d) => limpia(d.aviso),
  opiniones: (d) => ({ media: d.opiniones.media, total: d.opiniones.total, destacadas: d.opiniones.destacadas.map((r) => ({ _type: 'resena', ...r })) }),
  fotos: (d) => limpia(Object.fromEntries(HUECOS.map((h) => [h, imagen(d.fotos[h])]))),
  negocio: (d) => limpia(d.negocio),
}
export const igual = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

export async function publica(c: SanityClient, antes: Datos, d: Datos) {
  let t = c.transaction()
  for (const k of Object.keys(documento)) {
    if (igual((antes as any)[k], (d as any)[k])) continue
    // También quita el borrador que hubiera dejado el modo técnico, para que no tape lo nuevo.
    t = t.createOrReplace({ _id: k, _type: k, ...documento[k](d) }).delete(`drafts.${k}`)
  }
  for (const m of d.motos) {
    if (igual(antes.motos.find((x) => x.id === m.id), m)) continue
    const { id, creada, foto, ...resto } = m
    t = t.createOrReplace({ _id: id, _type: 'moto', ...(creada && { _createdAt: creada }), ...limpia(resto), foto: imagen(foto) } as any).delete(`drafts.${id}`)
  }
  for (const m of antes.motos) if (!d.motos.some((x) => x.id === m.id)) t = t.delete(m.id).delete(`drafts.${m.id}`)
  await t.commit({ visibility: 'sync' })
}

/** Sube una foto: la reduce antes (más rápido con datos móviles) y de paso le quita la ubicación. */
export async function subeFoto(c: SanityClient, archivo: File): Promise<Foto> {
  let cuerpo: Blob = archivo
  try {
    const b = await createImageBitmap(archivo, { imageOrientation: 'from-image' })
    const k = Math.min(1, 2400 / Math.max(b.width, b.height)), lienzo = document.createElement('canvas')
    lienzo.width = Math.round(b.width * k); lienzo.height = Math.round(b.height * k)
    lienzo.getContext('2d')!.drawImage(b, 0, 0, lienzo.width, lienzo.height)
    cuerpo = await new Promise<Blob>((si, no) => lienzo.toBlob((x) => (x ? si(x) : no(new Error('sin imagen'))), 'image/jpeg', 0.88))
  } catch { throw new Error('No se puede abrir esa foto. Prueba con otra, o haz una captura de pantalla de ella.') }
  const a = await c.assets.upload('image', cuerpo, { filename: 'foto.jpg' })
  return { url: a.url, ref: a._id }
}

export const hoy = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(new Date())
export const fecha = (f: string, o: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long' }) => new Date(`${f}T12:00:00Z`).toLocaleDateString('es-ES', { ...o, timeZone: 'UTC' })
export const rango = (c: { desde: string; hasta?: string }) => (!c.hasta || c.hasta === c.desde ? fecha(c.desde) : `Del ${c.desde.slice(0, 7) === c.hasta.slice(0, 7) ? Number(c.desde.slice(8)) : fecha(c.desde)} al ${fecha(c.hasta)}`)
const bonita = (t?: string) => (t ?? '').replace(/^0/, '')
export const horas = (d: Dia) => (d.cerrado ? 'Cerrado' : [[d.abre, d.cierra], ...(d.partido ? [[d.abre2, d.cierra2]] : [])].map(([a, b]) => `${bonita(a)} a ${bonita(b)}`).join(' y '))
export const cierreHoy = (d: Datos) => d.horario.cierres.find((c) => c.desde <= hoy() && (c.hasta || c.desde) >= hoy())
export const diaHoy = (d: Datos) => d.horario[DIAS[(new Date(`${hoy()}T12:00:00Z`).getUTCDay() + 6) % 7][0]]

/** Lo que falta o está mal, dicho para que se entienda. Se mira antes de publicar. */
export function fallos(d: Datos): { en: string; que: string; moto?: string }[] {
  const f: { en: string; que: string; moto?: string }[] = []
  for (const [k, n] of DIAS) {
    const x = d.horario[k]
    if (x.cerrado) continue
    const h = [x.abre, x.cierra, ...(x.partido ? [x.abre2, x.cierra2] : [])]
    if (h.some((t) => !t)) f.push({ en: 'horario', que: `${n}: falta alguna hora.` })
    else if (h.some((t, i) => i && t! <= h[i - 1]!)) f.push({ en: 'horario', que: `${n}: las horas no van en orden.` })
  }
  if (d.horario.cierres.some((c) => !c.motivo.trim())) f.push({ en: 'cierres', que: 'Escribe por qué cierras esos días.' })
  if (d.aviso.activo && !d.aviso.texto.trim()) f.push({ en: 'aviso', que: 'El aviso está encendido pero no tiene texto.' })
  for (const m of d.motos) {
    if (!m.nombre.trim()) f.push({ en: 'motos', moto: m.id, que: 'Hay una moto sin nombre.' })
    if (!m.foto) f.push({ en: 'motos', moto: m.id, que: `${m.nombre.trim() || 'La moto nueva'}: falta la foto.` })
  }
  const o = d.opiniones
  if (!(o.media! >= 1 && o.media! <= 5)) f.push({ en: 'resenas', que: 'La nota tiene que estar entre 1 y 5.' })
  if (!(o.total! >= 1)) f.push({ en: 'resenas', que: 'Falta cuántas reseñas tienes.' })
  if (!o.destacadas.length) f.push({ en: 'resenas', que: 'Deja al menos una reseña.' })
  if (o.destacadas.some((r) => !r.autor.trim() || !r.texto.trim() || !r.fecha)) f.push({ en: 'resenas', que: 'A una reseña le falta el nombre, el texto o la fecha.' })
  for (const [k, n] of [['telefono', 'El móvil'], ['whatsapp', 'El WhatsApp'], ['fijo', 'El teléfono fijo']]) if (!/^(\+?34)?[6-9]\d{8}$/.test((d.negocio[k] ?? '').replace(/[\s.-]/g, ''))) f.push({ en: 'datos', que: `${n} tiene que tener 9 cifras.` })
  if (!/^\S+@\S+\.\S+$/.test(d.negocio.email ?? '')) f.push({ en: 'datos', que: 'El correo no está bien escrito.' })
  return f
}
/** Con la forma que lee la web (src/cms.js), para la vista previa. */
export const paraWeb = (d: Datos) => ({ ...d, motos: d.motos.filter((m) => m.estado !== 'vendida' && m.nombre && m.foto) })
