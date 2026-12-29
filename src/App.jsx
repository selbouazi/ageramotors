import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { business } from './data'
import { scenes } from './scenes'
import { createTour, goToScene, installStepper, onTour } from './scroll'
import { Footer } from './sections/Footer'
import { Opiniones, Taller, Visita } from './sections/Sections'
import { CookieBanner } from './ui/Cookies'
import { PhoneIcon } from './ui/icons'
import { prueba, vista } from './vista'
import { Aviso, EnVenta } from './ui/Panel'
import { Prueba } from './ui/Prueba'
import { TourOverlay } from './ui/Tour'

const Experience = lazy(() => import('./three/Experience'))

/** Alto del recorrido por escena, en pantallas. */
const SCREENS_PER_SCENE = 0.6

function supportsWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const fn = () => setReduced(mq.matches)
    mq.addEventListener('change', fn)
    return () => mq.removeEventListener('change', fn)
  }, [])
  return reduced
}

function Header() {
  const links = [
    ['Servicios', () => goToScene(1)],
    ['El taller', '#taller'],
    ['Opiniones', '#opiniones'],
    ['Horario', '#visita'],
  ]
  // Sobre el recorrido 3D la cabecera es transparente; en las secciones lleva fondo para no pisar el contenido.
  const [solid, setSolid] = useState(false)
  useEffect(() => onTour((_, active) => setSolid(!active)), [])
  return (
    <header
      className={`fixed inset-x-0 top-0 z-30 transition-[background-color,border-color,backdrop-filter] duration-300 ${
        solid ? 'border-b border-linea bg-noche/85 backdrop-blur-md' : 'border-b border-transparent bg-gradient-to-b from-noche/80 to-transparent'
      }`}
    >
      <a href="#taller" className="fixed top-3 left-3 z-50 -translate-y-24 rounded-lg bg-agera px-4 py-2 font-semibold text-white focus:translate-y-0">
        Saltar el recorrido 3D
      </a>
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-4 md:px-10">
        <a href="#top" onClick={() => window.scrollTo({ top: 0 })} className="py-1.5" aria-label="Ageramotors, ir al inicio">
          <img src="/logo-horizontal.webp" alt="" width="600" height="108" className="h-7 w-auto md:h-9" />
        </a>
        <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
          {links.map(([label, to]) =>
            typeof to === 'string' ? (
              <a key={label} href={to} className="rounded-full px-4 py-2 text-sm font-medium text-hueso/75 transition-colors hover:text-hueso">
                {label}
              </a>
            ) : (
              <button key={label} type="button" onClick={to} className="rounded-full px-4 py-2 text-sm font-medium text-hueso/75 transition-colors hover:text-hueso">
                {label}
              </button>
            ),
          )}
        </nav>
        <a
          href={business.phoneHref}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-agera px-4 text-sm font-semibold text-white hover:bg-agera-oscuro md:px-5"
        >
          <PhoneIcon className="size-4" />
          <span className="hidden sm:inline">{business.phone}</span>
          <span className="sm:hidden">Llamar</span>
        </a>
      </div>
      <Aviso />
    </header>
  )
}

/** Fondo 3D fijo; deja de dibujar cuando el recorrido ha terminado. */
function Stage({ reducedMotion }) {
  const [webgl] = useState(() => !vista && supportsWebGL())
  const [inside, setInside] = useState(true)
  // El 3D se carga en cuanto la página ha terminado de cargar (o antes, al primer gesto).
  // No hay foto de espera: la escena aparece con un fundido y la moto entra rodando.
  const [armed, setArmed] = useState(false)
  const [ready, setReady] = useState(false)
  useEffect(() => onTour((_, active) => setInside(active)), [])
  useEffect(() => {
    if (!webgl) return
    const events = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'keydown', 'scroll']
    let timer
    const arm = () => {
      setArmed(true)
      clearTimeout(timer)
      events.forEach((e) => window.removeEventListener(e, arm))
      window.removeEventListener('load', onLoad)
    }
    // En ordenador entra enseguida; en móvil se deja respirar la página un poco antes (o entra al primer toque).
    const wait = window.matchMedia('(pointer: fine) and (min-width: 900px)').matches ? 150 : 3500
    const onLoad = () => (timer = setTimeout(arm, wait))
    if (window.scrollY > 0) arm()
    if (document.readyState === 'complete') onLoad()
    else window.addEventListener('load', onLoad)
    events.forEach((e) => window.addEventListener(e, arm, { passive: true }))
    return () => {
      clearTimeout(timer)
      window.removeEventListener('load', onLoad)
      events.forEach((e) => window.removeEventListener(e, arm))
    }
  }, [webgl])
  if (!webgl)
    return (
      <div className="fixed inset-0 -z-0" aria-hidden="true">
        <img src="/fotos/taller-1600.webp" alt="" className="h-full w-full object-cover opacity-40" />
      </div>
    )
  return (
    <div className={`fixed inset-0 z-0 transition-opacity duration-500 ${inside ? 'opacity-100' : 'opacity-0'}`} aria-hidden="true">
      <div className="absolute inset-0 bg-noche" />
      {armed && (
        <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? 'opacity-100' : 'opacity-0'}`}>
          <Suspense fallback={null}>
            <Experience reducedMotion={reducedMotion} frameloop={inside ? 'always' : 'never'} onReady={() => setReady(true)} />
          </Suspense>
        </div>
      )}
    </div>
  )
}

export default function App() {
  const track = useRef(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => createTour(track.current, scenes.length), [])
  useEffect(() => (vista ? undefined : installStepper({ reduced: reducedMotion })), [reducedMotion])

  return (
    <>
      <Header />
      <Stage reducedMotion={reducedMotion} />
      <main id="top">
        <TourOverlay />
        {/* Pista del recorrido: su altura es la línea de tiempo del scroll. */}
        <div ref={track} style={{ height: `${scenes.length * SCREENS_PER_SCENE * 100}vh` }} />
        <div className="relative z-20 bg-noche">
          <Taller />
          <EnVenta />
          <Opiniones />
          <Visita />
        </div>
      </main>
      <div className="relative z-20">
        <Footer />
      </div>
      <CookieBanner />
      {prueba && <Prueba />}
    </>
  )
}
