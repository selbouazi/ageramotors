import { useEffect, useRef, useState } from 'react'
import { business } from '../data'
import { scenes } from '../scenes'
import { DIAG, diagSweep, goToScene, onTour, sceneAt } from '../scroll'
import { useOpenStatus } from '../useOpenStatus'
import { PhoneIcon, WhatsAppIcon } from './icons'

/** Textos del recorrido 3D: fijos sobre la escena, cambian con el scroll. */
export function TourOverlay() {
  const [active, setActive] = useState(0)
  const [visible, setVisible] = useState(true)
  const bar = useRef(null)

  useEffect(
    () =>
      onTour((p, inside) => {
        setActive(sceneAt(p, scenes.length))
        setVisible(inside)
        if (bar.current) bar.current.style.transform = `scaleX(${p})`
      }),
    [],
  )

  return (
    <div className={`pointer-events-none fixed inset-0 z-10 transition-opacity duration-500 ${visible ? 'opacity-100' : 'opacity-0'}`}>
      {/* Velo para que el texto se lea sobre la escena */}
      <div className="absolute inset-0 bg-gradient-to-t from-noche via-noche/40 to-transparent md:bg-gradient-to-r md:from-noche/85 md:via-noche/30 md:to-transparent" />
      <div ref={bar} className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-agera" />
      {scenes.map((scene, i) => (
        <section
          key={scene.id}
          id={`escena-${scene.id}`}
          aria-hidden={i !== active}
          inert={i !== active || !visible}
          className={`absolute inset-x-0 bottom-0 px-6 pb-8 transition-[opacity,translate] ease-out md:inset-y-0 md:left-0 md:right-auto md:flex md:w-[min(48vw,660px)] md:items-center md:pb-0 md:pl-[max(2.5rem,6vw)] ${
            // Sin solapes: el texto que sale se va rápido y el que entra espera a que se haya ido.
            i === active ? 'translate-y-0 opacity-100 delay-200 duration-500' : 'translate-y-6 opacity-0 duration-200'
          }`}
        >
          {i === 0 ? <Intro /> : i === scenes.length - 1 ? <Cita scene={scene} /> : <Panel scene={scene} index={i} />}
        </section>
      ))}
      <SceneNav active={active} />
      <ScrollHint show={active === 0} />
    </div>
  )
}

function Intro() {
  const status = useOpenStatus()
  return (
    <div className="pointer-events-auto max-w-xl">
      <h1 className="titular text-[clamp(2.5rem,7vw,6.4rem)] text-hueso">Taller de motos en El&nbsp;Vendrell</h1>
      <p className="mt-4 max-w-md leading-relaxed text-niebla md:mt-6 md:text-lg">
        Reparación, venta y accesorios en el Carrer de l'Anoia. Llama o escribe y te damos día y hora.
      </p>
      <CallButtons className="mt-5 md:mt-8" />
      <div className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-1 border-t border-white/10 pt-3 text-sm md:mt-10">
        <p className="flex items-center gap-2 text-hueso/85">
          <span className={`size-2 rounded-full ${status.open ? 'bg-emerald-400' : 'bg-agera'}`} aria-hidden="true" />
          {status.label}
        </p>
        <a href={business.mapsUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1 text-hueso/85 underline-offset-4 hover:text-hueso hover:underline">
          <span className="font-semibold text-hueso">{business.rating}</span> de 5 en {business.reviewCount} reseñas de Google
        </a>
        <a href="#taller" className="ml-auto inline-flex min-h-11 items-center gap-1.5 font-semibold text-hueso underline decoration-agera decoration-2 underline-offset-[6px] hover:decoration-hueso">
          Saltar el recorrido <span aria-hidden="true">↓</span>
        </a>
      </div>
    </div>
  )
}

function Panel({ scene, index }) {
  return (
    <div className="pointer-events-auto max-w-md">
      <span className="mb-5 block h-[2px] w-10 bg-agera" aria-hidden="true" />
      <h2 className="titular text-[clamp(2.2rem,4.2vw,3.6rem)] text-hueso">{scene.title}</h2>
      <p className="mt-5 text-lg leading-relaxed text-niebla">{scene.text}</p>
      {index === DIAG && <ScanHud />}
      <a
        href={business.phoneHref}
        className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-hueso underline decoration-agera decoration-2 underline-offset-[6px] hover:decoration-hueso"
      >
        <PhoneIcon className="size-4 text-agera" /> Pregunta por este servicio
      </a>
    </div>
  )
}

function Cita({ scene }) {
  const steps = ['Llama o escribe por WhatsApp y pide cita.', 'Deja la moto el día acordado.', 'Recógela a la hora que te digamos.']
  return (
    <div className="pointer-events-auto max-w-md">
      <span className="mb-5 block h-[2px] w-10 bg-agera" aria-hidden="true" />
      <h2 className="titular text-[clamp(2.2rem,4.2vw,3.6rem)] text-hueso">{scene.title}</h2>
      <ol className="mt-7 space-y-4">
        {steps.map((s, i) => (
          <li key={s} className="flex items-baseline gap-4 text-lg text-niebla">
            <span className="w-5 shrink-0 font-semibold text-agera tabular-nums" aria-hidden="true">
              {i + 1}
            </span>
            {s}
          </li>
        ))}
      </ol>
      <CallButtons className="mt-8" />
    </div>
  )
}

export function CallButtons({ className = '' }) {
  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      <a
        href={business.phoneHref}
        className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-agera px-6 font-semibold text-white transition-colors hover:bg-agera-oscuro"
      >
        <PhoneIcon className="size-5" /> Llamar al {business.phone}
      </a>
      <a
        href={business.whatsappHref}
        target="_blank"
        rel="noreferrer"
        className="inline-flex min-h-12 items-center gap-2.5 rounded-full border border-white/25 px-6 font-semibold text-hueso backdrop-blur-sm transition-colors hover:border-white/60 hover:bg-white/5"
      >
        <WhatsAppIcon className="size-5" /> WhatsApp
      </a>
    </div>
  )
}

export function Stars({ className = 'size-3.5' }) {
  return (
    <span role="img" className="inline-flex gap-0.5 text-agera" aria-label="5 estrellas">
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} viewBox="0 0 20 20" className={className} fill="currentColor" aria-hidden="true">
          <path d="M10 1.5l2.6 5.5 6 .7-4.4 4.1 1.2 5.9L10 14.8l-5.4 2.9 1.2-5.9L1.4 7.7l6-.7z" />
        </svg>
      ))}
    </span>
  )
}

function SceneNav({ active }) {
  return (
    <nav aria-label="Recorrido por la moto" className="pointer-events-auto absolute top-1/2 right-5 hidden -translate-y-1/2 md:block">
      <ul className="flex flex-col gap-1">
        {scenes.map((s, i) => (
          <li key={s.id}>
            <button type="button" onClick={() => goToScene(i)} aria-current={i === active ? 'step' : undefined} className="group flex h-7 items-center justify-end gap-3">
              <span
                className={`text-xs font-medium transition-opacity ${
                  i === active ? 'text-hueso opacity-100' : 'text-niebla opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
                }`}
              >
                {s.nav}
              </span>
              <span className={`block h-px transition-[width,background-color] ${i === active ? 'w-8 bg-agera' : 'w-4 bg-white/35 group-hover:bg-white/70'}`} />
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function ScrollHint({ show }) {
  return (
    <div
      className={`absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-xs text-niebla transition-opacity md:flex ${show ? 'opacity-100' : 'opacity-0'}`}
      aria-hidden="true"
    >
      Baja para recorrer la moto
      <span className="h-9 w-px overflow-hidden bg-white/15">
        <span className="block h-1/2 w-full animate-[bajar_1.6s_ease-in-out_infinite] bg-agera" />
      </span>
    </div>
  )
}

/** Lecturas del escáner de la diagnosis: se marcan a medida que la franja pasa por cada zona. */
const CHECKS = [
  ['Frenos delanteros', 0.14],
  ['Faro y electricidad', 0.26],
  ['Motor', 0.5],
  ['Transmisión', 0.7],
  ['Neumático trasero', 0.88],
]
function ScanHud() {
  const [done, setDone] = useState(0)
  useEffect(() => onTour((p) => setDone(CHECKS.filter(([, at]) => diagSweep(p) >= at).length)), [])
  return (
    <ul className="mt-6 space-y-1.5 border-l border-agera/60 pl-4 font-mono text-xs tracking-wide uppercase" aria-label="Puntos que se revisan">
      {CHECKS.map(([name], i) => (
        <li key={name} className={`flex items-center gap-3 transition-colors ${i < done ? 'text-hueso' : 'text-niebla/60'}`}>
          <span className={`size-1.5 rounded-full ${i < done ? 'bg-agera' : i === done ? 'animate-pulse bg-white/60' : 'bg-white/20'}`} aria-hidden="true" />
          {name}
          <span className="ml-auto pl-4 text-[10px]">{i < done ? 'revisado' : i === done ? 'revisando…' : ''}</span>
        </li>
      ))}
    </ul>
  )
}
