import { useSyncExternalStore } from 'react'
import { consent } from '../consent'

const snapshot = () => `${consent.get()}|${consent.isOpen()}`

/** Estado del consentimiento, reactivo. */
export function useConsent() {
  const s = useSyncExternalStore(consent.subscribe, snapshot, snapshot)
  const [value, isOpen] = s.split('|')
  return { accepted: value === 'aceptadas', open: isOpen === 'true' }
}

/** Aviso de cookies: aceptar y rechazar con el mismo peso, sin bloquear la página. */
export function CookieBanner() {
  const { open } = useConsent()
  if (!open) return null
  return (
    <div
      role="dialog"
      aria-labelledby="cookies-titulo"
      aria-describedby="cookies-texto"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-2xl rounded-xl border border-linea bg-carbon/95 p-5 text-sm shadow-2xl shadow-black/60 backdrop-blur-md md:inset-x-auto md:right-5 md:bottom-5"
    >
      <h2 id="cookies-titulo" className="font-semibold text-hueso">
        Cookies
      </h2>
      <p id="cookies-texto" className="mt-1.5 leading-relaxed text-niebla">
        Esta web no usa cookies propias ni de analítica. Solo el mapa de Google instala cookies de Google, y únicamente lo cargamos si
        aceptas.
      </p>
      <div className="mt-4 flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => consent.set('aceptadas')}
          className="min-h-11 flex-1 rounded-full bg-hueso px-5 font-semibold text-noche hover:bg-white sm:flex-none"
        >
          Aceptar el mapa
        </button>
        <button
          type="button"
          onClick={() => consent.set('rechazadas')}
          className="min-h-11 flex-1 rounded-full bg-hueso px-5 font-semibold text-noche hover:bg-white sm:flex-none"
        >
          Rechazar
        </button>
        <a href="/cookies.html" className="inline-flex min-h-11 items-center px-2 font-medium text-hueso underline underline-offset-4">
          Más información
        </a>
      </div>
    </div>
  )
}
