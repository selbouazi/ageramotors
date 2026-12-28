import { consent } from '../consent'
import { business, hours, legal } from '../data'
import { MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from '../ui/icons'

const PROPUESTA = import.meta.env.VITE_PROPUESTA === 'si'
const SERVICIOS = ['Mantenimiento y puesta a punto', 'Cambio de neumáticos', 'Frenos', 'Transmisión y embrague', 'Electricidad y arranque', 'Diagnosis y presupuesto']
const ENLACES = [
  ['El taller', '/#taller'],
  ['Opiniones', '/#opiniones'],
  ['Horario y cómo llegar', '/#visita'],
]
const LEGALES = [
  ['Aviso legal', '/aviso-legal.html'],
  ['Política de privacidad', '/privacidad.html'],
  ['Política de cookies', '/cookies.html'],
]

// Horario resumido: días seguidos con el mismo horario, juntos.
function horarioResumido() {
  const out = []
  for (const h of hours) {
    const key = h.slots.join(' y ') || 'Cerrado'
    const last = out[out.length - 1]
    if (last && last.key === key) last.to = h.day
    else out.push({ key, from: h.day, to: h.day })
  }
  return out.map((r) => [r.from === r.to ? r.from : `${r.from} a ${r.to.toLowerCase()}`, r.key])
}

function Col({ title, children }) {
  return (
    <div>
      <p className="text-xs font-semibold tracking-[0.14em] text-hueso uppercase">{title}</p>
      <div className="mt-4 text-sm leading-relaxed">{children}</div>
    </div>
  )
}

// Enlaces del pie con al menos 44 px de alto para el dedo.
const link = 'inline-flex min-h-11 items-center transition-colors hover:text-hueso'
const linkInline = 'transition-colors hover:text-hueso'

export function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="border-t border-linea bg-noche text-niebla">
      <div className="mx-auto max-w-7xl px-6 pt-16 pb-10 md:px-10">
        <div className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-[1.3fr_1.2fr_1fr_1.1fr_0.9fr]">
          <div className="sm:col-span-2 lg:col-span-1">
            <a href="/" aria-label="Ageramotors, ir al inicio" className="inline-block">
              <img src="/logo-apilado.webp" alt="" width="480" height="226" loading="lazy" className="h-24 w-auto" />
            </a>
            <p className="mt-5 max-w-xs text-sm leading-relaxed">
              Taller de motos, scooters y quads en El Vendrell. Venta, reparación y accesorios.
            </p>
            <a
              href={business.phoneHref}
              className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-agera px-5 text-sm font-semibold text-white hover:bg-agera-oscuro"
            >
              <PhoneIcon className="size-4" /> Pedir cita
            </a>
          </div>

          <Col title="Contacto">
            <ul className="space-y-1">
              <li className="flex gap-2.5">
                <PinIcon className="mt-3 size-4 shrink-0 text-agera" />
                <a href={business.directionsUrl} target="_blank" rel="noreferrer" className={`${linkInline} block py-2.5`}>
                  {business.address}
                  <br />
                  {business.city}
                </a>
              </li>
              <li className="flex gap-2.5">
                <PhoneIcon className="mt-3.5 size-4 shrink-0 text-agera" />
                <span className="flex flex-wrap items-center gap-x-1.5">
                  <a href={business.phoneHref} className={link}>
                    {business.phone}
                  </a>{' '}
                  · fijo{' '}
                  <a href={business.landlineHref} className={link}>
                    {business.landline}
                  </a>
                </span>
              </li>
              <li className="flex gap-2.5">
                <WhatsAppIcon className="mt-3.5 size-4 shrink-0 text-agera" />
                <a href={business.whatsappHref} target="_blank" rel="noreferrer" className={link}>
                  WhatsApp
                </a>
              </li>
              <li className="flex gap-2.5">
                <MailIcon className="mt-3.5 size-4 shrink-0 text-agera" />
                <a href={`mailto:${business.email}`} className={`${link} break-all`}>
                  {business.email}
                </a>
              </li>
            </ul>
          </Col>

          <Col title="Horario">
            <dl className="space-y-2">
              {horarioResumido().map(([d, h]) => (
                <div key={d}>
                  <dt className="text-hueso/90">{d}</dt>
                  <dd className="tabular-nums">{h}</dd>
                </div>
              ))}
            </dl>
          </Col>

            <Col title="Servicios">
              <ul className="space-y-2">
                {SERVICIOS.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </Col>
            <Col title="La web">
              <ul>
                {ENLACES.map(([t, h]) => (
                  <li key={h}>
                    <a href={h} className={link}>
                      {t}
                    </a>
                  </li>
                ))}
              </ul>
            </Col>
        </div>

        <div className="mt-14 flex flex-col gap-6 border-t border-linea pt-8 text-xs leading-relaxed lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-3">
            {PROPUESTA && (
              <p className="max-w-md text-sm font-semibold text-hueso">
                Propuesta de diseño. Todavía no es la web oficial de {business.name}.
              </p>
            )}
            <p>
              © {year} {business.name}
              {legal.titular ? ` · ${legal.titular}` : ''}
              {legal.nif ? ` · NIF ${legal.nif}` : ''}
            </p>
            <ul className="flex flex-wrap gap-x-5">
              {LEGALES.map(([t, h]) => (
                <li key={h}>
                  <a href={h} className={`${link} underline-offset-2 hover:underline`}>
                    {t}
                  </a>
                </li>
              ))}
              <li>
                <button type="button" onClick={() => consent.reopen()} className={`${link} underline-offset-2 hover:underline`}>
                  Configurar cookies
                </button>
              </li>
            </ul>
          </div>
          <p className="max-w-md leading-[2.75] lg:text-right">
            Modelo 3D:{' '}
            <a
              className="underline underline-offset-2 hover:text-hueso"
              href="https://sketchfab.com/3d-models/three-cylinder-naked-street-bike-0897a975845647919728095d117a6255"
              target="_blank"
              rel="noreferrer"
            >
              «Three Cylinder Naked Street Bike»
            </a>{' '}
            de Jamie Hamel-Smith, con licencia{' '}
            <a className="underline underline-offset-2 hover:text-hueso" href="https://creativecommons.org/licenses/by/4.0/deed.es" target="_blank" rel="noreferrer">
              CC BY 4.0
            </a>
            . Adaptado para la web.
          </p>
        </div>
      </div>
    </footer>
  )
}
