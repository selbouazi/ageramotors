// Consentimiento de cookies. La web no usa cookies propias; lo único que las instala es
// el mapa de Google, que solo se carga si se acepta. La decisión se guarda en localStorage
// (almacenamiento técnico, exento de consentimiento).
const KEY = 'agera-cookies'
const listeners = new Set()
let open = false

function read() {
  try {
    return localStorage.getItem(KEY) // 'aceptadas' | 'rechazadas' | null
  } catch {
    return null
  }
}

export const consent = {
  get: read,
  set(value) {
    try {
      localStorage.setItem(KEY, value)
    } catch {
      /* navegación privada: vale para esta visita */
    }
    open = false
    listeners.forEach((fn) => fn())
  },
  /** Vuelve a mostrar el aviso para cambiar la decisión. */
  reopen() {
    open = true
    listeners.forEach((fn) => fn())
  },
  isOpen: () => open || read() === null,
  subscribe(fn) {
    listeners.add(fn)
    return () => listeners.delete(fn)
  },
}
