import cierres from './guia/cierres.webp'
import inicio from './guia/inicio.webp'
import moto from './guia/moto.webp'
import publicar from './guia/publicar.webp'

const GUIA = [
  [inicio, 'Toca lo que quieras cambiar', 'Motos, vacaciones, horario, avisos, fotos y teléfonos. Un botón grande para cada cosa.', 'Pantalla de inicio del gestor, con un botón para cada cosa'],
  [cierres, '¿Te vas de vacaciones?', 'Toca el primer día y el último en el calendario y elige el motivo. La web dirá sola que estás cerrado.', 'Calendario del gestor con unos días marcados en rojo'],
  [moto, '¿Vendes una moto?', 'Haz la foto con el móvil y pon la marca y el precio. Cuando la vendas, toca «Vendida» y se quita de la web.', 'Ficha de una moto en venta en el gestor, con su foto y sus datos'],
  [publicar, 'Míralo y publícalo', 'Con «Ver mi web» ves cómo queda. Hasta que no tocas «Publicar en la web» no cambia nada, y siempre puedes deshacer antes.', 'La web en el móvil con la moto recién añadida'],
]
const CAMBIOS = ['Los textos y los servicios', 'Las fotos y el logo', 'Los colores', 'La moto en 3D, o quitarla', 'Lo que falte o lo que sobre']

const rojo = 'inline-flex min-h-13 items-center justify-center rounded-full bg-agera px-7 font-semibold text-white hover:bg-agera-oscuro'
const claro = 'inline-flex min-h-13 items-center justify-center rounded-full border border-white/30 px-7 font-semibold text-hueso hover:border-white/60 hover:bg-white/5'

export function Propuesta() {
  return (
    <>
      <header className="mx-auto max-w-6xl px-6 pt-7">
        <img src="/logo-horizontal.webp" alt="Ageramotors" width="600" height="108" className="h-8 w-auto" />
      </header>
      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 pt-14 pb-20 md:grid-cols-[1.1fr_1fr] md:pt-20 md:pb-28">
          <div>
            <h1 className="titular text-[clamp(2.7rem,7vw,5rem)]">Una web para tu taller, ya hecha</h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-niebla">
              Soy Suli, de la zona de El Vendrell, y paso a menudo por delante del taller. Vi que tenéis muy buenas reseñas en Google pero no
              página web, así que he hecho esta por mi cuenta para que la veas funcionando. Sin ningún compromiso.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href="/" className={rojo}>
                Ver la web
              </a>
              <a href="/gestor" className={claro}>
                Probar el gestor
              </a>
            </div>
          </div>
          <a href="/" className="block overflow-hidden rounded-xl border border-linea">
            <img src="/compartir.jpg" alt="Portada de la web de Ageramotors, con una moto roja en 3D" width="1200" height="630" className="w-full" />
          </a>
        </section>

        <section id="gestor" className="border-t border-linea bg-carbon py-20 md:py-28">
          <div className="mx-auto max-w-6xl px-6">
            <h2 className="titular max-w-3xl text-[clamp(2.2rem,5vw,3.8rem)]">La cambias tú desde el móvil</h2>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-niebla">
              La web viene con un gestor, y no hace falta saber de ordenadores. Puedes probarlo ahora mismo, sin cuenta ni contraseña: lo que toques
              solo lo ves tú.
            </p>
            <ol className="mt-14 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
              {GUIA.map(([img, t, p, alt], i) => (
                <li key={t} className="flex flex-col gap-6">
                  <img src={img} alt={alt} width="390" height="780" loading="lazy" className="w-full max-w-72 rounded-[1.75rem] border-4 border-grafito" />
                  <div>
                    <h3 className="text-xl font-bold tracking-tight">
                      {i + 1}. {t}
                    </h3>
                    <p className="mt-2 leading-relaxed text-niebla">{p}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-10 text-sm text-niebla">La moto y los días marcados de las imágenes son un ejemplo.</p>
            <a href="/gestor" className={`${rojo} mt-8`}>
              Probar el gestor
            </a>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-12 px-6 py-20 md:grid-cols-2 md:py-28">
          <div>
            <h2 className="titular text-[clamp(2.2rem,5vw,3.8rem)]">Todo puede cambiar</h2>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-niebla">
              La he hecho sin contar todavía con tu opinión, y el taller es tuyo. Tómala como un punto de partida: me dices qué quieres y lo cambio.
            </p>
            <ul className="mt-8 divide-y divide-linea border-y border-linea text-lg">
              {CAMBIOS.map((c) => (
                <li key={c} className="py-4">
                  {c}
                </li>
              ))}
            </ul>
          </div>
          <div className="self-start rounded-xl bg-carbon p-8 md:p-10">
            <h2 className="text-2xl font-bold tracking-tight">Si te gusta</h2>
            <p className="mt-4 leading-relaxed text-niebla">
              Contéstame al WhatsApp y hablamos del precio, que es más económico de lo que parece. También puedo pasarme por el taller y te la enseño
              en cinco minutos.
            </p>
            <h2 className="mt-9 text-2xl font-bold tracking-tight">Si no te interesa</h2>
            <p className="mt-4 leading-relaxed text-niebla">
              No pasa nada, dímelo y la quito. Las fotos son las de tu ficha de Google y solo están aquí para enseñarte la propuesta. La web no sale en
              Google.
            </p>
          </div>
        </section>
      </main>
      <footer className="border-t border-linea">
        <p className="mx-auto max-w-6xl px-6 py-8 text-sm text-niebla">Propuesta de diseño de Suli. Todavía no es la web oficial de Ageramotors.</p>
      </footer>
    </>
  )
}
