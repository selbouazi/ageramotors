import { useEffect, useState } from 'react'
import { hours, openRanges } from './data'

function compute() {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date())
      .map((p) => [p.type, p.value]),
  )
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday)
  const mins = Number(parts.hour) * 60 + Number(parts.minute)
  const range = openRanges[day].find(([a, b]) => mins >= a && mins < b)
  const fmt = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`
  if (range) return { open: true, day, label: `Abierto ahora, hasta las ${fmt(range[1])}` }
  // Próxima apertura
  for (let k = 0; k < 8; k++) {
    const d = (day + k) % 7
    const next = openRanges[d].find(([a]) => k > 0 || a > mins)
    if (next) {
      const when = k === 0 ? 'hoy' : k === 1 ? 'mañana' : `el ${hours.find((h) => h.idx === d).day.toLowerCase()}`
      return { open: false, day, label: `Cerrado. Abre ${when} a las ${fmt(next[0])}` }
    }
  }
  return { open: false, day, label: 'Cerrado' }
}

export function useOpenStatus() {
  const [status, setStatus] = useState(compute)
  useEffect(() => {
    const id = setInterval(() => setStatus(compute()), 30_000)
    return () => clearInterval(id)
  }, [])
  return status
}
