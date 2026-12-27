import { business, fotoUrl, hoy, panel } from '../data'

const fecha = (f) => new Date(`${f}T12:00:00Z`).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', timeZone: 'UTC' })

/** Aviso del panel, bajo la cabecera. Se quita solo cuando pasa su último día. */
export function Aviso() {
  const a = panel.aviso
  if (!a || (a.hasta && hoy() > a.hasta)) return null
  return (
    <p role="status" className="border-t border-white/10 bg-agera-oscuro px-5 py-2 text-center text-sm font-semibold text-white">
      {a.texto}
    </p>
  )
}

/** «Del 1 al 6 de enero», «Del 28 de diciembre al 3 de enero» o un solo día. */
const rango = ({ desde, hasta }) => {
  if (desde === hasta) return fecha(desde)
  const mismoMes = desde.slice(0, 7) === hasta.slice(0, 7)
  return `Del ${mismoMes ? Number(desde.slice(8)) : fecha(desde)} al ${fecha(hasta)}`
}

/** Festivos y vacaciones que vienen (o los de ahora), bajo la tabla del horario. */
export function Cierres() {
  const proximos = panel.cierres.filter((c) => c.hasta >= hoy()).slice(0, 4)
  if (!proximos.length) return null
  return (
    <div id="cierres" className="mt-6 rounded-lg border border-linea bg-carbon p-5">
      <h3 className="font-semibold">Días que cerramos</h3>
      <ul className="mt-2 space-y-1 text-niebla">
        {proximos.map((c) => (
          <li key={c.desde + c.motivo}>
            {rango(c)}: {c.motivo}
          </li>
        ))}
      </ul>
    </div>
  )
}

const num = (n) => n.toLocaleString('es-ES', { useGrouping: 'always' })

/** Motos en venta. Sin motos en el panel, la sección no sale. */
export function EnVenta() {
  if (!panel.motos.length) return null
  return (
    <section id="venta" aria-labelledby="venta-titulo" className="border-t border-linea">
      <div className="mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-28">
        <h2 id="venta-titulo" className="titular text-[clamp(2.4rem,5vw,4.4rem)]">
          Motos en venta
        </h2>
        <ul className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {panel.motos.map((m) => {
            const datos = [m.ano, m.km != null && `${num(m.km)} km`, m.cc && `${m.cc} cc`].filter(Boolean)
            const texto = encodeURIComponent(`Hola, me interesa la ${m.nombre} que tenéis en la web`)
            return (
              <li key={m.id}>
                <div className="relative overflow-hidden rounded-lg bg-carbon">
                  <img
                    src={fotoUrl(m.foto, 800, 600)}
                    srcSet={`${fotoUrl(m.foto, 480, 360)} 480w, ${fotoUrl(m.foto, 800, 600)} 800w, ${fotoUrl(m.foto, 1200, 900)} 1200w`}
                    sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                    alt={m.nombre}
                    width="800"
                    height="600"
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover"
                  />
                  {m.estado === 'reservada' && <span className="absolute top-3 left-3 rounded-full bg-hueso px-3 py-1 text-sm font-semibold text-noche">Reservada</span>}
                </div>
                <div className="mt-4 flex items-baseline justify-between gap-4">
                  <h3 className="text-xl font-semibold">{m.nombre}</h3>
                  <p className={`shrink-0 font-semibold tabular-nums ${m.precio ? 'text-xl' : 'text-niebla'}`}>{m.precio ? `${num(m.precio)} €` : 'Consultar precio'}</p>
                </div>
                {datos.length > 0 && <p className="mt-1 text-niebla tabular-nums">{datos.join(' · ')}</p>}
                {m.texto && <p className="mt-2 leading-relaxed text-niebla">{m.texto}</p>}
                <a
                  href={business.whatsappHref.replace(/text=.*/, `text=${texto}`)}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Preguntar por la ${m.nombre} por WhatsApp`}
                  className="mt-2 inline-flex min-h-11 items-center font-semibold underline decoration-agera decoration-2 underline-offset-[6px] hover:decoration-hueso"
                >
                  Preguntar por WhatsApp
                </a>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
