import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import type { SanityClient } from '@sanity/client'
import { DIAS, type Datos, cierreHoy, diaHoy, fallos, horas, hoy, igual, lee, publica, rango } from './datos'
import { Icono, Marco, Pregunta, WEB } from './piezas'
import { Aviso, Cierres, Contacto, FOTOS, Fotos, Horario, Motos, Resenas } from './pantallas'
import css from './estilo.css?inline'
import letra from '@fontsource-variable/archivo/files/archivo-latin-standard-normal.woff2'
import logo from '../../public/logo-horizontal.webp'

export const CSS = `@font-face{font-family:'Archivo Panel';src:url(${letra}) format('woff2');font-weight:100 900;font-stretch:62% 125%;font-display:swap}${css}`
const IR: Record<string, string> = { inicio: '', aviso: '', motos: 'venta', cierres: 'cierres', horario: 'visita', datos: 'visita', resenas: 'opiniones', fotos: 'taller' }
const minutos = (t = '06:00') => Number(t.slice(0, 2)) * 60 + Number(t.slice(3))

/** La semana dibujada: una columna por día, en rojo las horas que abre. */
const Semana = ({ d }: { d: Datos }) => (
  <span className="semana arriba" aria-hidden="true">
    {DIAS.map(([k]) => { const x = d.horario[k], t = x.cerrado ? [] : [[x.abre, x.cierra], ...(x.partido ? [[x.abre2, x.cierra2]] : [])]; return <i key={k}>{t.map(([a, b], i) => <u key={i} style={{ top: `${((minutos(a) - 480) / 780) * 100}%`, height: `${((minutos(b) - minutos(a)) / 780) * 100}%` }} />)}</i> })}
  </span>
)

function Inicio({ d, ve }: { d: Datos; ve: (p: string) => void }) {
  const c = cierreHoy(d), x = diaHoy(d), abre = !c && !x.cerrado, enVenta = d.motos.filter((m) => m.estado !== 'vendida').length
  const prox = d.horario.cierres.filter((k) => (k.hasta || k.desde) >= hoy()).sort((a, b) => a.desde.localeCompare(b.desde))[0]
  const avisa = d.aviso.activo && d.aviso.texto && (!d.aviso.hasta || d.aviso.hasta >= hoy())
  return (
    <>
      <h1 tabIndex={-1}>¿Qué quieres cambiar?</h1>
      <p className="hoy"><span className={`punto ${abre ? '' : 'no'}`} />{c ? `Hoy sales como cerrado: ${c.motivo}` : abre ? `Hoy abres de ${horas(x)}` : 'Hoy sales como cerrado'}</p>
      <div className="menu">
        <button type="button" className="pieza" onClick={() => ve('motos')}><img src={d.motos.find((m) => m.foto && m.estado !== 'vendida')?.foto?.url.concat('?w=800&fit=max&auto=format') ?? FOTOS.exposicion} alt="" /><b>Motos en venta</b><small>{enVenta ? `${enVenta} en la web` : 'Añade la primera'}</small></button>
        <button type="button" className="pieza" onClick={() => ve('cierres')}><img src={FOTOS.persiana} alt="" /><b>Días que cierro</b><small>{prox ? `${rango(prox)}: ${prox.motivo}` : 'Vacaciones y festivos'}</small></button>
        <button type="button" className="pieza" onClick={() => ve('horario')}><Semana d={d} /><b>Horario</b><small>A qué hora abres y cierras</small></button>
        <button type="button" className="pieza" onClick={() => ve('aviso')}><span className={`bocadillo arriba ${avisa ? '' : 'off'}`}>{avisa ? d.aviso.texto : 'Ahora no hay ninguno'}</span><b>Aviso</b><small>Un mensaje en la portada</small></button>
      </div>
      <ul className="lista">
        {([['fotos', 'camara', 'Fotos del taller', 'Las cuatro que salen en la web'], ['resenas', 'estrella', 'Reseñas de Google', `${String(d.opiniones.media ?? '').replace('.', ',')} con ${d.opiniones.total} reseñas`], ['datos', 'telefono', 'Teléfonos y datos', d.negocio.telefono]] as const).map(([k, i, t, s]) => (
          <li key={k}><button type="button" onClick={() => ve(k)}><Icono n={i} t={28} /><span><b>{t}</b><small>{s}</small></span><Icono n="sigue" /></button></li>
        ))}
      </ul>
    </>
  )
}

/** `nota` y `publicado` son del gestor de prueba de la propuesta (src/propuesta): un aviso al entrar y qué decir al publicar. */
type Props = { cliente: SanityClient; pie?: ReactNode; nota?: ReactNode; publicado?: { texto: string; web: string } }
export function Panel({ cliente, pie, nota, publicado = { texto: 'Publicado. En un minuto lo ve todo el mundo.', web: WEB } }: Props) {
  const [base, setBase] = useState<Datos | null>(null), [d, setD] = useState<Datos | null>(null), [mal, setMal] = useState(false)
  const [pant, setPant] = useState('inicio'), [moto, setMoto] = useState<string | null>(null)
  const [fase, setFase] = useState<'' | 'publica' | 'bien' | 'error'>(''), [falla, setFalla] = useState<ReturnType<typeof fallos>[0] | null>(null)
  const [ver, setVer] = useState(false), [deshacer, setDeshacer] = useState(false), hoja = useRef<HTMLDivElement>(null), vuelta = useRef(0)
  const cambios = !!base && !!d && !igual(base, d), sucio = useRef(false)
  sucio.current = cambios

  const carga = useCallback(async () => { try { const x = await lee(cliente); if (!sucio.current) { setBase(x); setD(x) } setMal(false) } catch { setMal(true) } }, [cliente])
  useEffect(() => { carga() }, [carga])
  // Al volver a la pestaña se pone al día (si no hay nada a medias), por si se ha cambiado desde otro sitio.
  useEffect(() => { const f = () => document.visibilityState === 'visible' && !sucio.current && carga(); document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f) }, [carga])
  useEffect(() => { const f = (e: BeforeUnloadEvent) => { if (sucio.current) e.preventDefault() }; window.addEventListener('beforeunload', f); return () => window.removeEventListener('beforeunload', f) }, [])
  // Cada pantalla empieza arriba y con el foco en su título.
  useEffect(() => { if (vuelta.current++) { hoja.current?.scrollTo(0, 0); hoja.current?.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true }) } }, [pant, moto])
  useEffect(() => { if (fase !== 'bien') return; const t = setTimeout(() => setFase(''), 9000); return () => clearTimeout(t) }, [fase])

  const pon = useCallback((f: (x: Datos) => Datos) => { setD((x) => x && f(x)); setFalla(null); setFase('') }, [])
  const ve = (p: string) => { setPant(p); setMoto(null) }
  const manda = async () => {
    const f = fallos(d!)[0]
    if (f) { setFalla(f); setPant(f.en); setMoto(f.moto ?? null); return }
    setFase('publica')
    try { await publica(cliente, base!, d!); sucio.current = false; setBase(d); setFase('bien'); carga() } catch { setFase('error') }
  }

  const estilo = <style>{CSS}</style>
  if (!d) return <div className="pa">{estilo}<div className="pa-espera"><img src={logo} alt="Ageramotors" />{mal ? <><p>No hay conexión con tu web.<br />Mira si tienes internet.</p><button type="button" className="bt rojo" onClick={carga}>Probar otra vez</button></> : <p>Abriendo tu web…</p>}</div></div>
  const p = { d, pon, cliente }
  return (
    <div className="pa" lang="es">
      {estilo}
      <div className="pa-centro">
        <div className="pa-hoja" ref={hoja}>
          <main className="pa-ancho">
            <div className="pa-cab">
              {pant === 'inicio' ? <img src={logo} alt="Ageramotors" /> : <button type="button" className="bt" onClick={() => (moto ? setMoto(null) : ve('inicio'))}><Icono n="atras" />{moto ? 'Motos' : 'Inicio'}</button>}
              <button type="button" className="bt pa-ver" onClick={() => setVer(true)}><Icono n="ojo" />Ver mi web</button>
            </div>
            <div style={{ paddingTop: 20 }}>
              {pant === 'inicio' && <>{nota}<Inicio d={d} ve={ve} />{pie}</>}
              {pant === 'horario' && <Horario {...p} />}
              {pant === 'cierres' && <Cierres {...p} />}
              {pant === 'aviso' && <Aviso {...p} />}
              {pant === 'motos' && <Motos {...p} sel={moto} setSel={setMoto} />}
              {pant === 'resenas' && <Resenas {...p} />}
              {pant === 'fotos' && <Fotos {...p} />}
              {pant === 'datos' && <Contacto {...p} />}
            </div>
          </main>
        </div>
        {fase === 'bien' && !cambios ? (
          <div className="pa-barra bien" role="status"><p>{publicado.texto}</p><a className="bt" href={publicado.web} target="_blank" rel="noreferrer">Abrir mi web</a></div>
        ) : cambios && (
          <div className={`pa-barra ${falla || fase === 'error' ? 'mal' : ''}`} role={falla || fase === 'error' ? 'alert' : 'status'}>
            <p>{falla ? falla.que : fase === 'error' ? 'No se ha podido publicar. Mira si tienes internet y prueba otra vez. No has perdido nada.' : 'Tienes cambios sin publicar'}</p>
            <div className="fila"><button type="button" className="bt" disabled={fase === 'publica'} onClick={() => setDeshacer(true)}>Deshacer</button><button type="button" className="bt rojo" disabled={fase === 'publica'} onClick={manda}>{fase === 'publica' ? 'Publicando…' : 'Publicar en la web'}</button></div>
          </div>
        )}
      </div>
      <Lado><p>{cambios ? 'Así quedará cuando publiques' : 'Así se ve tu web'}</p><div className="pa-movil"><Marco datos={d} ir={IR[pant]} /></div></Lado>
      {ver && <div className="pa-tapa" role="dialog" aria-modal="true" aria-label="Tu web"><div><b>{cambios ? 'Así quedará' : 'Así se ve tu web'}</b><button type="button" className="bt" autoFocus onClick={() => setVer(false)}>Cerrar</button></div><Marco datos={d} ir={IR[pant]} /></div>}
      {deshacer && <Pregunta titulo="¿Deshacer los cambios?" texto="Se queda todo como está ahora en la web." si="Sí, deshacer" alSi={() => { setD(base); setMoto(null); setFalla(null); setFase('') }} cierra={() => setDeshacer(false)} />}
    </div>
  )
}

/** La vista previa del lado solo se carga si cabe: en el móvil se abre con «Ver mi web». */
function Lado({ children }: { children: ReactNode }) {
  const [cabe, setCabe] = useState(() => matchMedia('(min-width: 1180px)').matches)
  useEffect(() => { const m = matchMedia('(min-width: 1180px)'), f = () => setCabe(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, [])
  return cabe ? <aside className="pa-vista" aria-label="Vista previa">{children}</aside> : null
}
