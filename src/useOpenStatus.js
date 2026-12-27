import { useEffect, useState } from 'react'
import { hours, hoy, panel } from './data'

const cierreDe = (fecha) => panel.cierres.find((c) => fecha >= c.desde && fecha <= c.hasta)
const suma = (fecha, k) => new Date(Date.parse(`${fecha}T12:00:00Z`) + k * 864e5).toISOString().slice(0, 10)
const fmt = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`

function compute() {
  const now = new Date()
  const fecha = hoy(now)
  const day = new Date(`${fecha}T12:00:00Z`).getUTCDay()
  const [hh, mm] = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(now).split(':').map(Number)
  const mins = hh * 60 + mm
  const cierre = cierreDe(fecha)
  const rangos = (f) => (cierreDe(f) ? [] : hours.find((h) => h.idx === new Date(`${f}T12:00:00Z`).getUTCDay()).ranges)
  const range = rangos(fecha).find(([a, b]) => mins >= a && mins < b)
  if (range) return { open: true, day, label: `Abierto ahora, hasta las ${fmt(range[1])}` }
  const cerrado = cierre ? `Cerrado (${cierre.motivo}).` : 'Cerrado.'
  // Próxima apertura, saltando festivos y vacaciones
  for (let k = 0; k < 90; k++) {
    const f = suma(fecha, k)
    const next = rangos(f).find(([a]) => k > 0 || a > mins)
    if (!next) continue
    const d = new Date(`${f}T12:00:00Z`)
    const when =
      k === 0 ? 'hoy' : k === 1 ? 'mañana' : k < 7 ? `el ${hours.find((h) => h.idx === d.getUTCDay()).day.toLowerCase()}` : `el ${d.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', timeZone: 'UTC' })}`
    return { open: false, day, label: `${cerrado} Abre ${when} a las ${fmt(next[0])}` }
  }
  return { open: false, day, label: cerrado }
}

export function useOpenStatus() {
  const [, tick] = useState(0)
  useEffect(() => {
    const id = setInterval(() => tick((n) => n + 1), 30_000)
    return () => clearInterval(id)
  }, [])
  // Se calcula al pintar: así también cambia cuando llega el horario del panel.
  return compute()
}
