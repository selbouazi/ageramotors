import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { SanityClient } from '@sanity/client'
import { type Datos, type Foto, paraWeb, subeFoto } from './datos'

const TRAZOS = {
  atras: 'm15 5-7 7 7 7', sigue: 'm9 5 7 7-7 7', mas: 'M12 5v14M5 12h14',
  camara: 'M4 8h3l2-3h6l2 3h3v11H4zM12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z',
  ojo: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  estrella: 'm12 3 2.7 5.8 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3.1 1.2-6.2L3 9.6l6.3-.8z',
  telefono: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z',
}
export const Icono = ({ n, t = 24 }: { n: keyof typeof TRAZOS; t?: number }) => (
  <svg viewBox="0 0 24 24" width={t} height={t} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={TRAZOS[n]} /></svg>
)

export const Interruptor = ({ si, cambia, on, off, de }: { si: boolean; cambia: (v: boolean) => void; on: string; off: string; de?: string }) => (
  <button type="button" role="switch" aria-checked={si} aria-label={de ? `${de}: ${si ? on : off}` : undefined} className="int" onClick={() => cambia(!si)}><i />{si ? on : off}</button>
)

export function Campo({ t, ayuda, valor, cambia, ...r }: { t: string; ayuda?: string; valor?: string | number; cambia: (v: string) => void; [k: string]: any }) {
  const { largo, className = '', ...resto } = r
  return (
    <label className={`campo ${className}`}>
      <span>{t}</span>
      {largo ? <textarea value={valor ?? ''} onChange={(e) => cambia(e.target.value)} {...resto} /> : <input value={valor ?? ''} onChange={(e) => cambia(e.target.value)} {...resto} />}
      {ayuda && <em>{ayuda}</em>}
    </label>
  )
}
/** Número entero escrito a mano: admite «5.400» y no tiene flechitas. */
export const Numero = ({ valor, cambia, ...r }: any) => <Campo inputMode="numeric" valor={valor} cambia={(v: string) => { const n = v.replace(/\D/g, '').slice(0, 7); cambia(n ? Number(n) : undefined) }} {...r} />

export function Subir({ cliente, foto, cambia, porDefecto, texto = 'Poner una foto', de }: { cliente: SanityClient; foto?: Foto; cambia: (f: Foto) => void; porDefecto?: string; texto?: string; de: string }) {
  const [estado, setEstado] = useState<'' | 'sube' | string>('')
  const src = foto ? `${foto.url}?w=800&h=600&fit=crop&auto=format` : porDefecto
  const elige = async (a?: File) => {
    if (!a) return
    setEstado('sube')
    try { cambia(await subeFoto(cliente, a)); setEstado('') } catch (e: any) { setEstado(/foto/.test(e?.message) ? e.message : 'No se ha podido subir. Mira si tienes internet y prueba otra vez.') }
  }
  const boton = estado === 'sube' ? 'Subiendo la foto…' : src ? 'Cambiar foto' : texto
  return (
    <div>
      <label className={`sube ${src ? '' : 'vacia'}`}>
        <input type="file" accept="image/*" aria-label={`${boton}: ${de}`} disabled={estado === 'sube'} onChange={(e) => { elige(e.target.files?.[0]); e.target.value = '' }} />
        {src ? <><img src={src} alt="" /><span className="cambia"><Icono n="camara" t={20} />{boton}</span></> : <><Icono n="camara" t={36} />{boton}</>}
      </label>
      {estado && estado !== 'sube' && <p role="alert" style={{ marginTop: 10, color: '#ff9c92' }}>{estado}</p>}
    </div>
  )
}

/** Pregunta antes de algo que no se puede deshacer. */
export function Pregunta({ titulo, texto, si, alSi, cierra }: { titulo: string; texto: string; si: string; alSi: () => void; cierra: () => void }) {
  const d = useRef<HTMLDialogElement>(null)
  useEffect(() => { d.current?.showModal() }, [])
  return (
    <dialog ref={d} className="pa-dialogo" onClose={cierra} aria-labelledby="pa-preg">
      <h2 id="pa-preg">{titulo}</h2><p>{texto}</p>
      <div className="fila"><button type="button" className="bt rojo" onClick={() => { alSi(); cierra() }}>{si}</button><button type="button" className="bt" onClick={cierra}>No, volver</button></div>
    </dialog>
  )
}

export const WEB = process.env.SANITY_STUDIO_WEB || 'https://ageramotors.vercel.app'
/** La web de verdad en un marco, con lo que aún no se ha publicado. */
export function Marco({ datos, ir }: { datos: Datos; ir: string }) {
  const m = useRef<HTMLIFrameElement>(null), [lista, setLista] = useState(0)
  useEffect(() => {
    const oye = (e: MessageEvent) => { if (e.source === m.current?.contentWindow && e.origin === new URL(WEB).origin && e.data?.tipo === 'vista-lista') setLista((n) => n + 1) }
    window.addEventListener('message', oye)
    return () => window.removeEventListener('message', oye)
  }, [])
  useEffect(() => { if (lista) m.current?.contentWindow?.postMessage({ tipo: 'vista', cms: paraWeb(datos), ir }, new URL(WEB).origin) }, [lista, datos, ir])
  return <iframe ref={m} src={`${WEB}/?vista`} title="Así se ve tu web" />
}
export const Titulo = ({ t, children }: { t: string; children?: ReactNode }) => <><h1 tabIndex={-1}>{t}</h1>{children && <p className="guia">{children}</p>}</>
