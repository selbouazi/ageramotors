import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/** Parte de cada escena que es plano fijo para leer; el resto es el viaje a la siguiente. */
export const HOLD = 0.42

/** Estado global del recorrido. Se lee en cada fotograma, sin re-renderizar React. */
export const tour = { progress: 0, count: 1, active: true }
const listeners = new Set()
let trigger = null

export const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const clamp01 = (v) => Math.min(1, Math.max(0, v))

/** Escena que se está leyendo (cambia a mitad de la transición). */
export function sceneAt(p, n = tour.count) {
  const u = p * n
  const i = Math.min(n - 1, Math.floor(u))
  return u - i > HOLD + (1 - HOLD) * 0.5 ? Math.min(n - 1, i + 1) : i
}

/** Cuánto «está» activa la escena k: 1 en su plano fijo, sube y baja en las transiciones. */
export function level(k, p, n = tour.count) {
  const u = p * n
  if (u >= k && u <= k + HOLD) return 1
  if (u > k - 1 + HOLD && u < k) return ease((u - (k - 1 + HOLD)) / (1 - HOLD))
  if (u > k + HOLD && u < k + 1) return k === n - 1 ? 1 : 1 - ease((u - k - HOLD) / (1 - HOLD))
  if (k === n - 1 && u >= k) return 1
  return 0
}

/** Índice y mezcla entre dos planos de cámara para un progreso. */
export function shotBlend(p, n = tour.count) {
  const u = Math.min(p * n, n - 1e-6)
  const i = Math.floor(u)
  const f = u - i
  if (i >= n - 1 || f < HOLD) return { a: i, b: i, t: 0 }
  return { a: i, b: i + 1, t: ease(clamp01((f - HOLD) / (1 - HOLD))) }
}

export function createTour(track, count) {
  tour.count = count
  trigger = ScrollTrigger.create({
    trigger: track,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => {
      tour.progress = self.progress
      // También aquí: un salto directo al final no pasa por onToggle.
      tour.active = self.isActive || self.progress < 1
      listeners.forEach((fn) => fn(self.progress, tour.active))
    },
    onToggle: (self) => {
      tour.active = self.isActive || self.progress < 1
      listeners.forEach((fn) => fn(self.progress, tour.active))
    },
  })
  tour.progress = trigger.progress
  tour.active = trigger.isActive || trigger.progress < 1
  return () => {
    trigger?.kill()
    trigger = null
  }
}

export function onTour(fn) {
  listeners.add(fn)
  fn(tour.progress, tour.active)
  return () => listeners.delete(fn)
}

/** Punto de parada de cada escena: el centro de su plano fijo (la primera, arriba del todo). */
const restAt = (i, n = tour.count) => (i === 0 ? 0 : (i + HOLD / 2) / n)
const yFor = (p) => trigger.start + (trigger.end - trigger.start) * p
/** Escena cuyo punto de parada está más cerca del scroll actual. */
function nearest(p = tour.progress, n = tour.count) {
  let best = 0
  for (let i = 1; i < n; i++) if (Math.abs(p - restAt(i, n)) < Math.abs(p - restAt(best, n))) best = i
  return best
}

const step = { tween: null, reduced: false }
/** ¿Está en marcha una transición animada? */
export const stepping = () => !!step.tween

/** Lleva el scroll al plano fijo de una escena, animando la transición entera. */
export function goToScene(i, { duration } = {}) {
  if (!trigger) return
  const n = tour.count
  i = Math.max(0, Math.min(n - 1, i))
  const from = nearest()
  const y = yFor(restAt(i, n))
  step.tween?.kill()
  if (step.reduced) {
    window.scrollTo({ top: y, behavior: 'instant' })
    return
  }
  // Más larga si cruza varias escenas o entra en la diagnosis (la vuelta y el escáner necesitan tiempo).
  const hops = Math.max(1, Math.abs(i - from))
  const d = duration ?? Math.min(3, (i === DIAG && hops === 1 ? 2.4 : 1.35) + (hops - 1) * 0.35)
  const proxy = { y: window.scrollY }
  step.tween = gsap.to(proxy, {
    y,
    duration: d,
    ease: 'power2.inOut',
    onUpdate: () => window.scrollTo({ top: proxy.y, behavior: 'instant' }),
    onComplete: () => {
      step.tween = null
      step.release = true
    },
  })
}

/**
 * Recorrido por pasos: dentro del recorrido, cada gesto (un giro de rueda, deslizar el dedo,
 * una flecha del teclado) anima la transición completa a la escena siguiente o anterior.
 * Nunca se queda parado a medio camino. Al salir por abajo, el scroll vuelve a ser normal.
 */
export function installStepper({ reduced = false } = {}) {
  step.reduced = reduced
  let lastWheel = 0
  let touchY = null
  let idle = null

  // Decide si un gesto en esa dirección (1 abajo, -1 arriba) lo gestiona el recorrido.
  const target = (dir) => {
    if (!trigger) return null
    const y = window.scrollY
    const n = tour.count
    if (dir > 0 && y >= trigger.end - 2) return null // ya en las secciones
    if (dir < 0 && y > trigger.end + 2) return null // secciones: scroll normal
    const cur = nearest()
    const next = cur + dir
    if (next < 0) return null
    if (next > n - 1) return null // desde la última escena se sale con scroll normal
    return next
  }

  const onWheel = (e) => {
    if (e.ctrlKey) return // zoom del navegador
    const now = performance.now()
    const gap = now - lastWheel
    lastWheel = now
    const dir = Math.sign(e.deltaY)
    if (!dir) return
    if (step.tween) return e.preventDefault()
    // La inercia del trackpad sigue mandando eventos: se ignoran hasta que haya una pausa.
    if (step.release) {
      if (gap < 160) return e.preventDefault()
      step.release = false
    }
    const t = target(dir)
    if (t === null) return
    e.preventDefault()
    goToScene(t)
  }

  const onTouchStart = (e) => {
    touchY = e.touches[0].clientY
  }
  const onTouchMove = (e) => {
    if (touchY === null) return
    const dy = touchY - e.touches[0].clientY
    if (step.tween) return e.cancelable && e.preventDefault()
    const t = target(Math.sign(dy) || 1)
    if (t === null) return
    if (e.cancelable) e.preventDefault()
    if (Math.abs(dy) > 28) {
      touchY = null
      goToScene(t)
    }
  }
  const onTouchEnd = () => (touchY = null)

  const onKey = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    if (e.target.closest?.('input, textarea, select, [contenteditable]')) return
    const down = ['ArrowDown', 'PageDown', ' '].includes(e.key) && !e.shiftKey
    const up = ['ArrowUp', 'PageUp'].includes(e.key) || (e.key === ' ' && e.shiftKey)
    if (!down && !up) return
    if (step.tween) return e.preventDefault()
    const t = target(down ? 1 : -1)
    if (t === null) return
    e.preventDefault()
    goToScene(t)
  }

  // Si se arrastra la barra de scroll y se suelta a medias, se termina el viaje a la escena más cercana.
  const onScroll = () => {
    clearTimeout(idle)
    if (step.tween || !trigger) return
    idle = setTimeout(() => {
      if (step.tween || window.scrollY >= trigger.end - 2) return
      const i = nearest()
      // Pasada la última escena se está saliendo hacia las secciones: no se recoloca.
      if (i === tour.count - 1 && window.scrollY > yFor(restAt(i))) return
      if (Math.abs(window.scrollY - yFor(restAt(i))) > 4) goToScene(i, { duration: 0.7 })
    }, 180)
  }

  window.addEventListener('wheel', onWheel, { passive: false })
  window.addEventListener('touchstart', onTouchStart, { passive: true })
  window.addEventListener('touchmove', onTouchMove, { passive: false })
  window.addEventListener('touchend', onTouchEnd, { passive: true })
  window.addEventListener('keydown', onKey)
  window.addEventListener('scroll', onScroll, { passive: true })
  return () => {
    step.tween?.kill()
    step.tween = null
    clearTimeout(idle)
    window.removeEventListener('wheel', onWheel)
    window.removeEventListener('touchstart', onTouchStart)
    window.removeEventListener('touchmove', onTouchMove)
    window.removeEventListener('touchend', onTouchEnd)
    window.removeEventListener('keydown', onKey)
    window.removeEventListener('scroll', onScroll)
  }
}

/** Escena de diagnosis: la cámara da una vuelta y el escáner barre la moto de punta a punta. */
export const DIAG = 6
/** 0→1 durante el viaje hacia la diagnosis; al llegar a su plano fijo ya ha terminado. */
export function diagSweep(p, n = tour.count) {
  return clamp01((p * n - (DIAG - 0.55)) / 0.7)
}
