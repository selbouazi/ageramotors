import { business, fotoUrl, hace, hours, panel } from '../data'
import { Cierres } from '../ui/Panel'
import { useOpenStatus } from '../useOpenStatus'
import { CallButtons, Stars } from '../ui/Tour'
import { consent } from '../consent'
import { useConsent } from '../ui/Cookies'
import { MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from '../ui/icons'

/** Foto del taller: la del panel si han subido una; si no, la de siempre. */
function Photo({ name, slot, slotAlt, widths, sizes, alt, className = '', width, height }) {
  const nueva = panel.fotos[slot]?.url ? panel.fotos[slot] : null
  const src = (w) => (nueva ? fotoUrl(nueva, w, Math.round((w * height) / width)) : `/fotos/${name}-${w}.webp`)
  const srcSet = widths.map((w) => `${src(w)} ${w}w`).join(', ')
  return (
    <img
      src={src(widths[widths.length - 1])}
      srcSet={srcSet}
      sizes={sizes}
      alt={nueva ? slotAlt : alt}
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
          slot="principal"
          slotAlt="Interior del taller"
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
            Todo lo que necesita tu moto en un mismo sitio: la reparamos, te vendemos otra o le ponemos lo que le falta.
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-6 px-6 py-20 md:grid-cols-12 md:gap-8 md:px-10 md:py-28">
        <div className="md:col-span-4 md:pt-4">
          <p className="text-xl leading-relaxed text-hueso/90">
            Trabajamos con motos, scooters y quads. Si no sabes si lo tuyo tiene arreglo, tráelo y lo miramos.
          </p>
          <p className="mt-6 leading-relaxed text-niebla">
            Estamos en el Carrer de l'Anoia, 50, en El Vendrell. Llama antes y te decimos cuándo puedes traerla.
          </p>
          <CallButtons className="mt-8" />
        </div>
        <figure className="grano overflow-hidden rounded-lg md:col-span-4">
          <Photo
            name="persiana"
            slot="alta"
            slotAlt="El taller"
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
              slot="exposicion"
              slotAlt="Exposición del taller"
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
              slot="fachada"
              slotAlt="Fachada del taller"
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

export function Opiniones() {
  const [first, ...rest] = panel.reviews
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
            <blockquote className="text-[clamp(1.5rem,2.6vw,2.25rem)] leading-snug font-medium text-hueso">“{first.texto}”</blockquote>
            <figcaption className="mt-5 text-niebla">
              <span className="font-semibold text-hueso">{first.autor}</span>, en Google, {hace(first.fecha)}
            </figcaption>
          </figure>
          <div className="mt-12 grid gap-10 border-t border-linea pt-10 sm:grid-cols-2">
            {rest.map((r) => (
              <figure key={r.autor + r.fecha}>
                <blockquote className="text-lg leading-relaxed text-hueso/85">“{r.texto}”</blockquote>
                <figcaption className="mt-4 text-sm text-niebla">
                  <span className="font-semibold text-hueso">{r.autor}</span>, en Google, {hace(r.fecha)}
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
            <Cierres />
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
