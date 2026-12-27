import { useEffect, useRef, useState } from 'react'
import type { SanityClient } from '@sanity/client'
import { type Cierre, DIAS, type Datos, type Dia, type Foto, type Moto, clave, fecha, hoy, rango } from './datos'
import { Campo, Icono, Interruptor, Numero, Pregunta, Subir, Titulo } from './piezas'
import principal from '../../public/fotos/taller-800.webp'
import persiana from '../../public/fotos/persiana-700.webp'
import exposicion from '../../public/fotos/exposicion-700.webp'
import fachada from '../../public/fotos/fachada-768.webp'

export type P = { d: Datos; pon: (f: (d: Datos) => Datos) => void; cliente: SanityClient }

/* ---------- Horario ---------- */
const HORAS: string[] = []
for (let m = 6 * 60; m <= 23 * 60; m += 15) HORAS.push(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`)
const Hora = ({ v, cambia, de }: { v?: string; cambia: (v: string) => void; de: string }) => (
  <select value={v ?? ''} aria-label={de} onChange={(e) => cambia(e.target.value)}>{!v && <option value="">--</option>}{HORAS.map((h) => <option key={h} value={h}>{h.replace(/^0/, '')}</option>)}</select>
)
export function Horario({ d, pon }: P) {
  const dia = (k: string, x: Partial<Dia>) => pon((o) => ({ ...o, horario: { ...o.horario, [k]: { ...o.horario[k], ...x } } as any }))
  return (
    <>
      <Titulo t="Horario de siempre">Lo que haces una semana normal. Para un festivo o vacaciones usa «Días que cierro».</Titulo>
      <ul className="dias">
        {DIAS.map(([k, n], i) => {
          const x = d.horario[k], antes = i ? d.horario[DIAS[i - 1][0]] : null
          return (
            <li key={k}>
              <b>{n}</b>
              <Interruptor si={!x.cerrado} on="Abierto" off="Cerrado" de={n} cambia={(si) => dia(k, si ? { cerrado: false, abre: x.abre ?? '09:00', cierra: x.cierra ?? '13:00' } : { cerrado: true })} />
              {!x.cerrado && (
                <div className="tramos">
                  <span className="tramo"><Hora v={x.abre} de={`${n}, abre a las`} cambia={(v) => dia(k, { abre: v })} /> a <Hora v={x.cierra} de={`${n}, cierra a las`} cambia={(v) => dia(k, { cierra: v })} /></span>
                  {x.partido ? (
                    <>
                      <span className="tramo">y <Hora v={x.abre2} de={`${n}, vuelve a abrir a las`} cambia={(v) => dia(k, { abre2: v })} /> a <Hora v={x.cierra2} de={`${n}, cierra por la tarde a las`} cambia={(v) => dia(k, { cierra2: v })} /></span>
                      <button type="button" className="mini" onClick={() => dia(k, { partido: false })} aria-label={`${n}: quitar la tarde`}>Quitar la tarde</button>
                    </>
                  ) : <button type="button" className="mini" onClick={() => dia(k, { partido: true, abre2: x.abre2 ?? '15:00', cierra2: x.cierra2 ?? '19:00' })} aria-label={`${n}: añadir la tarde`}>Añadir la tarde</button>}
                </div>
              )}
              {x.cerrado && antes && !antes.cerrado && <div className="tramos"><button type="button" className="mini" onClick={() => dia(k, { ...antes })}>Abrir igual que el {DIAS[i - 1][1].toLowerCase()}</button></div>}
            </li>
          )
        })}
      </ul>
    </>
  )
}

/* ---------- Días que cierro ---------- */
const MOTIVOS = ['Vacaciones', 'Festivo', 'Fiesta mayor', 'Navidad']
const iso = (a: number, m: number, d: number) => new Date(Date.UTC(a, m, d)).toISOString().slice(0, 10)
export function Cierres({ d, pon }: P) {
  const h = hoy(), [mes, setMes] = useState(0), [sel, setSel] = useState<string | null>(null), pide = useRef<HTMLDivElement>(null)
  const [y, m] = h.split('-').map(Number), primero = iso(y, m - 1 + mes, 1), ultimo = Number(iso(y, m + mes, 0).slice(8)), hueco = (new Date(primero).getUTCDay() + 6) % 7
  const celdas = [...Array(hueco).fill(null), ...Array.from({ length: ultimo }, (_, i) => `${primero.slice(0, 8)}${String(i + 1).padStart(2, '0')}`)]
  while (celdas.length % 7) celdas.push(null)
  const proximos = d.horario.cierres.filter((c) => (c.hasta || c.desde) >= h).sort((p, q) => p.desde.localeCompare(q.desde))
  const esta = (f: string) => proximos.find((c) => f >= c.desde && f <= (c.hasta || c.desde)), a = proximos.find((c) => c._key === sel)
  const cambia = (f: (c: Cierre[]) => Cierre[]) => pon((o) => ({ ...o, horario: { ...o.horario, cierres: f(o.horario.cierres) } as any }))
  const uno = (v: Partial<Cierre>) => cambia((c) => c.map((x) => (x._key === sel ? { ...x, ...v } : x)))
  const quita = (k: string) => { cambia((c) => c.filter((x) => x._key !== k)); if (k === sel) setSel(null) }
  // Tocar un día ya lo marca. Con uno recién marcado, tocar otro más tarde alarga hasta ahí.
  const toca = (f: string) => {
    const ya = esta(f)
    if (ya) return setSel(ya._key)
    if (a && !a.hasta && f > a.desde) return uno({ hasta: f })
    const _key = clave()
    cambia((c) => [...c.filter((x) => (x.hasta || x.desde) >= h), { _key, desde: f, motivo: 'Vacaciones' }])
    setSel(_key)
  }
  useEffect(() => { if (sel) pide.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }, [sel])
  const otro = !!a && !MOTIVOS.includes(a.motivo)
  return (
    <>
      <Titulo t="Días que cierro">Toca el día en el calendario y queda marcado. Si son varios seguidos, toca también el último.</Titulo>
      <div className="cal">
        <header>
          <button type="button" onClick={() => setMes(mes - 1)} disabled={!mes} aria-label="Mes anterior"><Icono n="atras" /></button>
          <h2 aria-live="polite">{fecha(primero, { month: 'long', year: 'numeric' }).replace(' de ', ' ')}</h2>
          <button type="button" onClick={() => setMes(mes + 1)} disabled={mes > 17} aria-label="Mes siguiente"><Icono n="sigue" /></button>
        </header>
        <table>
          <thead><tr>{DIAS.map(([k, n]) => <th key={k} scope="col" abbr={n}>{n.slice(0, 2)}</th>)}</tr></thead>
          <tbody>
            {Array.from({ length: celdas.length / 7 }, (_, s) => (
              <tr key={s}>
                {celdas.slice(s * 7, s * 7 + 7).map((f, i) => {
                  if (!f) return <td key={i} />
                  const c = esta(f)
                  return <td key={i}><button type="button" disabled={f < h} aria-pressed={!!c} aria-label={`${fecha(f, { weekday: 'long', day: 'numeric', month: 'long' })}${c ? `, cerrado: ${c.motivo}` : ''}`} className={`${c ? (c._key === sel ? 'sel ' : 'puesto ') : ''}${f === h ? 'hoy2' : ''}`} onClick={() => toca(f)}>{Number(f.slice(8))}</button></td>
                })}
              </tr>
            ))}
          </tbody>
        </table>
        {a && (
          <div className="poner" ref={pide}>
            <h2>{rango(a)}</h2>
            <fieldset><legend>¿Por qué cierras?</legend><div className="chips">{MOTIVOS.map((x) => <button key={x} type="button" aria-pressed={a.motivo === x} onClick={() => uno({ motivo: x })}>{x}</button>)}<button type="button" aria-pressed={otro} onClick={() => uno({ motivo: '' })}>Otra cosa</button></div></fieldset>
            {otro && <Campo t="Escríbelo" valor={a.motivo} cambia={(v) => uno({ motivo: v })} maxLength={40} autoFocus />}
            <div className="fila"><button type="button" className="bt" onClick={() => setSel(null)}>Marcar más días</button><button type="button" className="txt" onClick={() => quita(a._key)}>Quitar</button></div>
          </div>
        )}
      </div>
      <div className="bloque">
        <h2>{proximos.length ? 'Días marcados' : 'No tienes ningún día marcado'}</h2>
        <ul className="puestos">{proximos.map((c) => <li key={c._key}><span><b>{rango(c)}</b><small>{c.motivo}</small></span><button type="button" className="txt" aria-label={`Quitar ${rango(c)}`} onClick={() => quita(c._key)}>Quitar</button></li>)}</ul>
      </div>
    </>
  )
}

/* ---------- Aviso ---------- */
const IDEAS = ['Esta semana solo abrimos por la mañana', 'Cerrado por vacaciones', 'Revisión de verano: pide cita ya']
export function Aviso({ d, pon }: P) {
  const x = d.aviso, cambia = (v: Partial<Datos['aviso']>) => pon((o) => ({ ...o, aviso: { ...o.aviso, ...v } }))
  return (
    <>
      <Titulo t="Aviso en la portada">Una franja roja arriba del todo. Lo primero que ve quien entra.</Titulo>
      <div className="bloque"><Interruptor si={x.activo} on="El aviso se ve" off="El aviso está apagado" cambia={(v) => cambia({ activo: v })} /></div>
      <div className="bloque">
        <Campo t="Qué quieres decir" largo valor={x.texto} cambia={(v) => cambia({ texto: v.replace(/\n/g, ' '), ...(!x.texto && v && { activo: true }) })} maxLength={90} ayuda={`Te quedan ${90 - x.texto.length} letras.`} />
        {!x.texto && <div style={{ marginTop: 18 }}><p style={{ marginBottom: 10 }}>O empieza con una de estas:</p><div className="chips">{IDEAS.map((t) => <button key={t} type="button" onClick={() => cambia({ texto: t, activo: true })}>{t}</button>)}</div></div>}
      </div>
      <div className="bloque" style={{ maxWidth: 340 }}>
        <Campo t="Hasta qué día" type="date" min={hoy()} valor={x.hasta} cambia={(v) => cambia({ hasta: v || undefined })} ayuda="Ese día por la noche se quita solo. Si lo dejas vacío, se queda hasta que lo apagues." />
      </div>
    </>
  )
}

/* ---------- Motos ---------- */
const ESTADOS = [['disponible', 'En venta'], ['reservada', 'Reservada'], ['vendida', 'Vendida']] as const
const num = (n?: number) => n?.toLocaleString('es-ES', { useGrouping: 'always' } as any)
export function Motos({ d, pon, cliente, sel, setSel }: P & { sel: string | null; setSel: (id: string | null) => void }) {
  const [borra, setBorra] = useState(false), m = d.motos.find((x) => x.id === sel)
  const cambia = (v: Partial<Moto>) => pon((o) => ({ ...o, motos: o.motos.map((x) => (x.id === sel ? { ...x, ...v } : x)) }))
  if (m)
    return (
      <>
        <Titulo t={m.nombre.trim() || 'Moto nueva'} />
        <div className="ficha">
          <div><Subir cliente={cliente} foto={m.foto} cambia={(foto) => cambia({ foto })} texto="Poner la foto" de="moto" /><p className="guia">Mejor apaisada, con luz y sin que se lea la matrícula.</p></div>
          <div style={{ display: 'grid', gap: 22 }}>
            <fieldset><legend>¿Cómo está?</legend><div className="chips">{ESTADOS.map(([k, t]) => <button key={k} type="button" aria-pressed={m.estado === k} onClick={() => cambia({ estado: k })}>{t}</button>)}</div>{m.estado === 'vendida' && <p className="guia">Vendida: ya no sale en la web.</p>}</fieldset>
            <Campo t="Marca y modelo" valor={m.nombre} cambia={(v) => cambia({ nombre: v })} maxLength={50} placeholder="Yamaha MT-07" />
            <div className="dos">
              <Numero t="Precio en euros" className="todo" valor={m.precio} cambia={(v: any) => cambia({ precio: v || undefined })} ayuda="Si lo dejas vacío, pone «Consultar precio»." />
              <Numero t="Kilómetros" valor={m.km} cambia={(v: any) => cambia({ km: v })} />
              <Numero t="Año" valor={m.ano} cambia={(v: any) => cambia({ ano: v })} maxLength={4} />
              <Numero t="Cilindrada (cc)" valor={m.cc} cambia={(v: any) => cambia({ cc: v || undefined })} />
            </div>
            <Campo t="Algo más que contar" largo valor={m.texto} cambia={(v) => cambia({ texto: v })} maxLength={180} placeholder="Ruedas nuevas, revisión recién hecha…" />
            <div className="fila"><button type="button" className="bt" onClick={() => setSel(null)}>Volver a las motos</button><button type="button" className="txt" onClick={() => setBorra(true)}>Borrar esta moto</button></div>
          </div>
        </div>
        {borra && <Pregunta titulo={`¿Borrar ${m.nombre.trim() || 'esta moto'}?`} texto="Si se ha vendido, puedes marcarla como «Vendida» y no saldrá en la web." si="Sí, borrarla" alSi={() => { setSel(null); pon((o) => ({ ...o, motos: o.motos.filter((x) => x.id !== m.id) })) }} cierra={() => setBorra(false)} />}
      </>
    )
  const nueva = () => { const id = `moto-${clave()}${clave()}`; pon((o) => ({ ...o, motos: [{ id, nombre: '', estado: 'disponible' }, ...o.motos] })); setSel(id) }
  return (
    <>
      <Titulo t="Motos en venta">{d.motos.length ? 'Toca una moto para cambiarla.' : 'Añade la primera y aparecerá una sección nueva en tu web.'}</Titulo>
      <ul className="rejilla">
        <li><button type="button" className="nueva" onClick={nueva}><Icono n="mas" t={40} />Añadir una moto</button></li>
        {d.motos.map((x) => (
          <li key={x.id}>
            <button type="button" className={`moto ${x.estado}`} onClick={() => setSel(x.id)}>
              <span className="f" style={{ display: 'block' }}>{x.foto && <img src={`${x.foto.url}?w=480&h=360&fit=crop&auto=format`} alt="" />}{x.estado !== 'disponible' && <span className="et">{ESTADOS.find(([k]) => k === x.estado)?.[1]}</span>}</span>
              <b>{x.nombre || 'Sin nombre'}</b><small>{x.precio ? `${num(x.precio)} €` : 'Consultar precio'}</small>
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}

/* ---------- Reseñas ---------- */
export function Resenas({ d, pon }: P) {
  const o = d.opiniones, [media, setMedia] = useState(String(o.media ?? '').replace('.', ','))
  const cambia = (v: Partial<Datos['opiniones']>) => pon((x) => ({ ...x, opiniones: { ...x.opiniones, ...v } }))
  const una = (k: string, v: any) => cambia({ destacadas: o.destacadas.map((r) => (r._key === k ? { ...r, ...v } : r)) })
  return (
    <>
      <Titulo t="Reseñas de Google">Google no las pasa solo a la web. Cuando cambien, cópialas aquí tal como están escritas.</Titulo>
      <div className="nota">
        <strong aria-hidden="true">{media || '–'}</strong>
        <div className="dos">
          <Campo t="Tu nota" inputMode="decimal" valor={media} maxLength={3} cambia={(v) => { const t = v.replace('.', ',').replace(/[^\d,]/g, ''); setMedia(t); cambia({ media: t ? Number(t.replace(',', '.')) : undefined }) }} />
          <Numero t="Cuántas reseñas" valor={o.total} cambia={(v: any) => cambia({ total: v })} />
        </div>
      </div>
      <a className="txt" style={{ marginTop: 16 }} href="https://www.google.com/maps/search/?api=1&query=Ageramotors+Mec%C3%A0nica+Motos+El+Vendrell" target="_blank" rel="noreferrer">Abrir mis reseñas en Google</a>
      <div className="bloque">
        <h2>Las que salen en la web</h2>
        <ul className="resenas" style={{ marginTop: 16 }}>
          {o.destacadas.map((r, i) => (
            <li key={r._key}>
              <h3>{i ? `Reseña ${i + 1}` : 'La grande, la que más se ve'}</h3>
              <Campo t="Qué dice" largo valor={r.texto} maxLength={260} cambia={(v) => una(r._key, { texto: v })} />
              <div className="dos"><Campo t="Quién" valor={r.autor} cambia={(v) => una(r._key, { autor: v })} placeholder="Marta G." /><Campo t="Cuándo, más o menos" type="date" max={hoy()} valor={r.fecha} cambia={(v) => una(r._key, { fecha: v })} /></div>
              <div className="fila" style={{ columnGap: 28 }}>
                {i > 0 && <button type="button" className="txt" onClick={() => cambia({ destacadas: [r, ...o.destacadas.filter((x) => x !== r)] })}>Ponerla la primera</button>}
                {o.destacadas.length > 1 && <button type="button" className="txt" aria-label={`Quitarla: reseña de ${r.autor}`} onClick={() => cambia({ destacadas: o.destacadas.filter((x) => x !== r) })}>Quitarla</button>}
              </div>
            </li>
          ))}
        </ul>
        {o.destacadas.length < 5 && <button type="button" className="bt" onClick={() => cambia({ destacadas: [...o.destacadas, { _key: clave(), autor: '', texto: '', fecha: '' }] })}><Icono n="mas" />Añadir otra reseña</button>}
      </div>
    </>
  )
}

/* ---------- Fotos ---------- */
const SITIOS = [['principal', 'La grande', 'Ocupa todo el ancho. Mejor apaisada.', principal], ['alta', 'La vertical', 'Mejor de pie, como en el móvil.', persiana], ['exposicion', 'La exposición', 'Mejor apaisada.', exposicion], ['fachada', 'La fachada', 'Mejor apaisada.', fachada]] as const
export const FOTOS = { principal, persiana, exposicion, fachada }
export function Fotos({ d, pon, cliente }: P) {
  const cambia = (k: string, f?: Foto) => pon((o) => ({ ...o, fotos: { ...o.fotos, [k]: f } }))
  return (
    <>
      <Titulo t="Fotos del taller">Las cuatro que salen en la web. Si en una se ve gente, pídele permiso antes.</Titulo>
      <ul className="rejilla" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
        {SITIOS.map(([k, t, a, img]) => (
          <li key={k}>
            <Subir cliente={cliente} foto={d.fotos[k]} porDefecto={img} cambia={(f) => cambia(k, f)} de={t} />
            <h2 style={{ marginTop: 14 }}>{t}</h2><p className="guia" style={{ marginTop: 2 }}>{a}</p>
            {d.fotos[k] && <button type="button" className="txt" onClick={() => cambia(k, undefined)}>Volver a la foto original</button>}
          </li>
        ))}
      </ul>
    </>
  )
}

/* ---------- Teléfonos y datos ---------- */
export function Contacto({ d, pon }: P) {
  const c = (k: string, t: string, r: any = {}) => <Campo t={t} valor={d.negocio[k]} cambia={(v) => pon((o) => ({ ...o, negocio: { ...o.negocio, [k]: v } }))} {...r} />
  return (
    <>
      <Titulo t="Teléfonos y datos">Cámbialos aquí y cambian en toda la web.</Titulo>
      <div className="dos bloque">{c('telefono', 'Móvil', { type: 'tel' })}{c('whatsapp', 'WhatsApp', { type: 'tel' })}{c('fijo', 'Teléfono fijo', { type: 'tel' })}{c('email', 'Correo', { type: 'email', className: 'todo' })}</div>
      <div className="bloque">
        <h2>Datos del aviso legal</h2><p className="guia" style={{ marginBottom: 20 }}>La ley pide que salgan en la web. Se ven en el pie y en las páginas legales.</p>
        <div className="dos">{c('titular', 'Nombre del dueño o de la empresa')}{c('nif', 'NIF o CIF')}{c('registro', 'Registro mercantil', { className: 'todo', ayuda: 'Solo si es una sociedad. Si eres autónomo, déjalo vacío.' })}</div>
      </div>
    </>
  )
}
