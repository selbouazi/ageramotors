import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { business, hours, reviews } from '../data'
import { useOpenStatus } from '../useOpenStatus'
import { CallButtons, Stars } from '../ui/Tour'
import { consent } from '../consent'
import { useConsent } from '../ui/Cookies'
import { MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from '../ui/icons'

function Photo({ name, widths, sizes, alt, className = '', width, height }) {
  const srcSet = widths.map((w) => `/fotos/${name}-${w}.webp ${w}w`).join(', ')
  return (
    <img
      src={`/fotos/${name}-${widths[widths.length - 1]}.webp`}
      srcSet={srcSet}
      sizes={sizes}
      alt={alt}
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      className={`h-full w-full object-cover ${className}`}
    />
  )
}

export function Taller() {
  return (
    <section id="taller" aria-labelledby="taller-titulo" className="relative">
      {/* Foto principal a sangre */}
      <div className="grano relative h-[78svh] min-h-[520px] overflow-hidden">
        <Photo
          name="taller"
          widths={[800, 1600]}
          sizes="100vw"
          width={1600}
          height={1200}
          alt="Interior del taller: motos deportivas en fila, una supermotard azul y un estante lleno de neumáticos"
          className="scale-105 object-[50%_60%] brightness-[0.8] contrast-[1.08] saturate-[0.9]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-noche via-noche/30 to-noche/60" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-6 pb-14 md:px-10 md:pb-20">
          <h2 id="taller-titulo" className="titular max-w-3xl text-[clamp(2.6rem,6vw,5.4rem)]">
            Venta, reparación y accesorios
          </h2>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-hueso/80">
            Lo pone el rótulo de la fachada y es lo que hay dentro: motos a la venta en la exposición, neumáticos en la pared y el mostrador al
            fondo.
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-6 px-6 py-20 md:grid-cols-12 md:gap-8 md:px-10 md:py-28">
        <div className="md:col-span-4 md:pt-4">
          <p className="text-xl leading-relaxed text-hueso/90">
            Trabajamos con motos, scooters y quads. Si no sabes si lo tuyo tiene arreglo, tráelo y lo miramos.
          </p>
          <p className="mt-6 leading-relaxed text-niebla">
            Lo reconocerás por la persiana: el puño que sujeta la llave inglesa. Carrer de l'Anoia, 50, El Vendrell.
          </p>
          <CallButtons className="mt-8" />
        </div>
        <figure className="grano overflow-hidden rounded-lg md:col-span-4">
          <Photo
            name="persiana"
            widths={[700, 1200]}
            sizes="(min-width: 768px) 33vw, 100vw"
            width={1200}
            height={1600}
            alt="Persiana del taller de noche, con el puño que sujeta una llave inglesa pintado en blanco"
            className="aspect-[4/5] object-[50%_45%]"
          />
        </figure>
        <div className="grid gap-6 md:col-span-4 md:gap-8">
          <figure className="grano overflow-hidden rounded-lg">
            <Photo
              name="exposicion"
              widths={[700, 1284]}
              sizes="(min-width: 768px) 33vw, 100vw"
              width={1284}
              height={954}
              alt="Exposición del taller con motos y scooters a la venta"
              className="aspect-[4/3]"
            />
          </figure>
          <figure className="grano overflow-hidden rounded-lg">
            <Photo
              name="fachada"
              widths={[768]}
              sizes="(min-width: 768px) 33vw, 100vw"
              width={768}
              height={1024}
              alt="Fachada del taller en el Carrer de l'Anoia con motos aparcadas delante"
              className="aspect-[4/3] object-[50%_70%]"
            />
          </figure>
        </div>
      </div>
    </section>
  )
}

const Configurador = lazy(() => import('../three/Configurador'))

const PINTURAS = [
  ['Rojo Agera', '#b30f0b'],
  ['Negro', '#141416'],
  ['Gris', '#5d636c'],
  ['Azul', '#1c4aa6'],
  ['Blanco', '#e4e4e0'],
]
const LLANTAS = [
  ['Negro', '#151515'],
  ['Rojo', '#b30f0b'],
  ['Bronce', '#9a7434'],
  ['Plata', '#c3c7cc'],
]

function Swatches({ label, options, value, onChange }) {
  return (
    <fieldset>
      <legend className="text-sm text-niebla">{label}</legend>
      <div className="mt-3 flex flex-wrap gap-2.5">
        {options.map(([name, hex]) => (
          <button
            key={name}
            type="button"
            aria-pressed={value === hex}
            onClick={() => onChange(hex)}
            className={`flex min-h-11 items-center gap-2 rounded-full border py-1.5 pr-4 pl-1.5 text-sm font-medium transition-colors ${
              value === hex ? 'border-hueso bg-white/10 text-hueso' : 'border-white/15 text-niebla hover:border-white/40 hover:text-hueso'
            }`}
          >
            <span className="size-7 rounded-full border border-white/20" style={{ background: hex }} aria-hidden="true" />
            {name}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

/** Juego de color: la misma moto del recorrido, girando, con depósito y llantas a elegir. */
export function Configura() {
  const [paint, setPaint] = useState(PINTURAS[0][1])
  const [wheels, setWheels] = useState(LLANTAS[0][1])
  const [near, setNear] = useState(false)
  const [visible, setVisible] = useState(false)
  const [webgl] = useState(() => {
    try {
      return !!document.createElement('canvas').getContext('webgl2')
    } catch {
      return false
    }
  })
  const box = useRef(null)
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting)
        if (e.isIntersecting) setNear(true)
      },
      { rootMargin: '300px 0px' },
    )
    io.observe(box.current)
    return () => io.disconnect()
  }, [])
  if (!webgl) return null
  return (
    <section id="color" aria-labelledby="color-titulo" className="border-t border-linea">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-24 md:px-10 md:py-28 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <span className="mb-5 block h-[2px] w-10 bg-agera" aria-hidden="true" />
          <h2 id="color-titulo" className="titular text-[clamp(2.4rem,4.6vw,4rem)]">
            Pruébala en tu color
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-niebla">
            Un juego para ver cómo quedaría con otro depósito y otras llantas. Para motos a la venta y accesorios, pregúntanos.
          </p>
          <div className="mt-8 space-y-6">
            <Swatches label="Depósito y carenados" options={PINTURAS} value={paint} onChange={setPaint} />
            <Swatches label="Llantas" options={LLANTAS} value={wheels} onChange={setWheels} />
          </div>
        </div>
        <div ref={box} className="relative aspect-[4/3] overflow-hidden rounded-lg border border-linea bg-carbon lg:col-span-8" aria-hidden="true">
          {near && (
            <Suspense fallback={null}>
              <Configurador paint={paint} wheels={wheels} running={visible} />
            </Suspense>
          )}
          <p className="pointer-events-none absolute bottom-4 left-5 text-xs text-niebla">Arrastra para girarla</p>
        </div>
      </div>
    </section>
  )
}

export function Opiniones() {
  const [first, ...rest] = reviews
  return (
    <section id="opiniones" aria-labelledby="opiniones-titulo" className="border-y border-linea bg-carbon">
      <div className="mx-auto grid max-w-7xl gap-14 px-6 py-24 md:grid-cols-12 md:px-10 md:py-32">
        <div className="md:col-span-4">
          <h2 id="opiniones-titulo" className="sr-only">
            Opiniones de clientes
          </h2>
          <p className="titular text-[clamp(6rem,13vw,10.5rem)] leading-none">{business.rating}</p>
          <div className="mt-4">
            <Stars className="size-5" />
          </div>
          <p className="mt-4 text-lg leading-relaxed text-niebla">
            de media en {business.reviewCount} reseñas de Google. Lo que más repiten: el mecánico, la confianza y el precio.
          </p>
          <a
            href={business.mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-7 inline-flex min-h-11 items-center rounded-full border border-white/25 px-5 font-semibold hover:border-white/60 hover:bg-white/5"
          >
            Leer todas en Google Maps
          </a>
        </div>
        <div className="md:col-span-8">
          <figure>
            <blockquote className="text-[clamp(1.5rem,2.6vw,2.25rem)] leading-snug font-medium text-hueso">“{first.text}”</blockquote>
            <figcaption className="mt-5 text-niebla">
              <span className="font-semibold text-hueso">{first.author}</span>, en Google, {first.when}
            </figcaption>
          </figure>
          <div className="mt-12 grid gap-10 border-t border-linea pt-10 sm:grid-cols-2">
            {rest.map((r) => (
              <figure key={r.author}>
                <blockquote className="text-lg leading-relaxed text-hueso/85">“{r.text}”</blockquote>
                <figcaption className="mt-4 text-sm text-niebla">
                  <span className="font-semibold text-hueso">{r.author}</span>, en Google, {r.when}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export function Visita() {
  const status = useOpenStatus()
  return (
    <section id="visita" aria-labelledby="visita-titulo">
      <div className="mx-auto max-w-7xl px-6 py-24 md:px-10 md:py-32">
        <h2 id="visita-titulo" className="titular max-w-3xl text-[clamp(2.6rem,5.4vw,4.8rem)]">
          Cuándo venir y cómo encontrarnos
        </h2>
        <div className="mt-14 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="flex items-center gap-2.5 text-lg font-medium" role="status">
              <span className={`size-2.5 rounded-full ${status.open ? 'bg-emerald-400' : 'bg-agera'}`} aria-hidden="true" />
              {status.label}
            </p>
            <table className="mt-6 w-full text-left">
              <caption className="sr-only">Horario semanal</caption>
              <tbody>
                {hours.map((h) => {
                  const today = h.idx === status.day
                  return (
                    <tr key={h.day} className={`border-b border-linea ${today ? 'text-hueso' : 'text-niebla'}`}>
                      <th scope="row" className={`py-3.5 font-medium ${today ? 'font-semibold' : ''}`}>
                        {h.day}
                        {today && <span className="ml-2 rounded-full bg-agera px-2 py-0.5 text-xs font-semibold text-white">hoy</span>}
                      </th>
                      <td className="py-3.5 text-right tabular-nums">{h.slots.length ? h.slots.join(' y ') : 'Cerrado'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="lg:col-span-7">
            <ul className="grid gap-px overflow-hidden rounded-lg border border-linea bg-linea sm:grid-cols-2">
              <Contact href={business.phoneHref} icon={<PhoneIcon className="size-5" />} label="Móvil y WhatsApp" value={business.phone} />
              <Contact href={business.landlineHref} icon={<PhoneIcon className="size-5" />} label="Teléfono fijo" value={business.landline} />
              <Contact href={business.whatsappHref} external icon={<WhatsAppIcon className="size-5" />} label="WhatsApp" value="Pedir cita por mensaje" />
              <Contact href={`mailto:${business.email}`} icon={<MailIcon className="size-5" />} label="Correo" value={business.email} />
            </ul>
            <div className="mt-6 overflow-hidden rounded-lg border border-linea bg-carbon">
              <MapaGoogle />
              <div className="flex flex-wrap items-center justify-between gap-4 p-5">
                <p className="flex items-start gap-2.5">
                  <PinIcon className="mt-0.5 size-5 shrink-0 text-agera" />
                  <span>
                    {business.address}
                    <br />
                    <span className="text-niebla">{business.city}</span>
                  </span>
                </p>
                <a
                  href={business.directionsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center rounded-full bg-hueso px-5 font-semibold text-noche hover:bg-white"
                >
                  Cómo llegar
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Contact({ href, icon, label, value, external }) {
  return (
    <li className="bg-noche">
      <a href={href} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})} className="flex h-full items-start gap-4 p-5 transition-colors hover:bg-carbon">
        <span className="mt-0.5 text-agera">{icon}</span>
        <span className="min-w-0">
          <span className="block text-sm text-niebla">{label}</span>
          <span className="block truncate text-lg font-semibold">{value}</span>
        </span>
      </a>
    </li>
  )
}

/** Mapa de Google: solo se carga si se aceptan sus cookies. */
function MapaGoogle() {
  const { accepted } = useConsent()
  if (accepted)
    return (
      <iframe
        title="Mapa: Ageramotors en Carrer de l'Anoia, 50, El Vendrell"
        src={business.mapsEmbed}
        className="h-72 w-full border-0 [filter:invert(0.92)_hue-rotate(180deg)_saturate(0.6)_brightness(0.95)] md:h-80"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    )
  return (
    <div className="flex h-72 flex-col items-center justify-center gap-4 bg-[radial-gradient(circle_at_50%_40%,#24262b,#16171a_70%)] px-6 text-center md:h-80">
      <PinIcon className="size-8 text-agera" />
      <p className="max-w-sm text-sm leading-relaxed text-niebla">
        El mapa es de Google y usa cookies de Google. Lo cargamos solo si lo aceptas.
      </p>
      <div className="flex flex-wrap justify-center gap-2.5">
        <button
          type="button"
          onClick={() => consent.set('aceptadas')}
          className="min-h-11 rounded-full border border-white/25 px-5 text-sm font-semibold hover:border-white/60 hover:bg-white/5"
        >
          Ver el mapa aquí
        </button>
        <a href={business.mapsUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center px-3 text-sm font-semibold underline underline-offset-4">
          Abrir en Google Maps
        </a>
      </div>
    </div>
  )
}
