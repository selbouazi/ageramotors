import { business, legal } from '../data'
import { Footer } from '../sections/Footer'
import { CookieBanner } from '../ui/Cookies'

const PROPUESTA = import.meta.env.VITE_PROPUESTA === 'si'

/** Dato legal pendiente de confirmar con el cliente: se ve marcado, nunca inventado. */
function Dato({ value, label }) {
  if (value) return <>{value}</>
  return <mark className="rounded bg-agera/20 px-1 text-hueso">[pendiente: {label}]</mark>
}

const Titular = () => <Dato value={legal.titular} label="nombre o razón social del titular" />
const Nif = () => <Dato value={legal.nif} label="NIF" />
const domicilio = `${business.address}, ${business.city}`

function AvisoLegal() {
  return (
    <>
      {PROPUESTA && (
        <p>
          <strong>Esta web es una propuesta de diseño.</strong> Todavía no es la web oficial de {business.name}: el taller no la ha encargado ni
          aprobado, y los datos que siguen son los que tendría si la acepta.
        </p>
      )}
      <h2>Datos del titular</h2>
      <p>
        En cumplimiento del artículo 10 de la Ley 34/2002, de servicios de la sociedad de la información y de comercio electrónico (LSSI-CE),
        se informa de los datos del titular de esta web:
      </p>
      <ul>
        <li>
          Titular: <Titular />
        </li>
        <li>
          Nombre comercial: {business.name}
        </li>
        <li>
          NIF: <Nif />
        </li>
        <li>Domicilio: {domicilio}</li>
        <li>
          Teléfono: {business.phone} · Correo: {business.email}
        </li>
        {legal.registro && <li>Datos registrales: {legal.registro}</li>}
      </ul>
      <h2>Objeto</h2>
      <p>
        Esta web da a conocer el taller, sus servicios de reparación, venta y accesorios de motos, scooters y quads, y la forma de contactar
        y pedir cita. No se venden productos ni servicios a través de ella.
      </p>
      <h2>Condiciones de uso</h2>
      <p>
        El acceso a la web es gratuito e implica aceptar este aviso. Quien la visita se compromete a usarla de forma lícita y a no dañar su
        funcionamiento. La información publicada (servicios, horario, datos de contacto) es orientativa y puede cambiar; para cualquier
        presupuesto o cita, lo que vale es lo que se acuerde con el taller.
      </p>
      <h2>Propiedad intelectual</h2>
      <p>
        {PROPUESTA
          ? `Las fotografías del taller vienen de su ficha de Google y el logotipo es de ${business.name}. Se usan solo para enseñar esta propuesta y falta el permiso de sus dueños: si alguno lo pide, se retiran. No pueden reproducirse sin su autorización.`
          : 'Los textos, fotografías, logotipos y diseño de esta web pertenecen a su titular o se usan con permiso, y no pueden reproducirse sin autorización.'}{' '}
        El modelo 3D de la moto es «Three Cylinder Naked Street Bike», de Jamie Hamel-Smith, publicado en Sketchfab con
        licencia Creative Commons Reconocimiento 4.0 (CC BY 4.0) y adaptado para esta web. Las reseñas citadas son extractos de opiniones
        públicas de Google.
      </p>
      <h2>Enlaces a otras webs</h2>
      <p>
        La web enlaza a servicios de terceros (Google Maps, WhatsApp, Sketchfab). El titular no se hace responsable de sus contenidos ni
        de sus políticas, que se rigen por sus propias condiciones.
      </p>
      <h2>Responsabilidad</h2>
      <p>
        El titular procura que la web funcione bien y que la información sea correcta, pero no garantiza la ausencia de errores o
        interrupciones, ni responde de los daños que pudieran derivarse de ellos.
      </p>
      <h2>Legislación aplicable</h2>
      <p>Este aviso se rige por la legislación española.</p>
    </>
  )
}

function Privacidad() {
  return (
    <>
      <h2>Responsable del tratamiento</h2>
      <ul>
        <li>
          Responsable: <Titular /> (<Nif />)
        </li>
        <li>Domicilio: {domicilio}</li>
        <li>Contacto: {business.email} · {business.phone}</li>
      </ul>
      <h2>Qué datos tratamos</h2>
      <p>
        Esta web no tiene formularios ni registros, ni usa herramientas de analítica. Solo tratamos los datos que nos das tú al contactar
        por teléfono, WhatsApp o correo (nombre, teléfono, correo, datos de tu vehículo y lo que nos cuentes), y los necesarios para hacer
        el trabajo y facturarlo.
      </p>
      <h2>Para qué y con qué base legal</h2>
      <ul>
        <li>Atender tu consulta y darte cita: por tu solicitud y nuestro interés legítimo en contestarte.</li>
        <li>Reparar el vehículo, presupuestar y facturar: para ejecutar el encargo que nos haces.</li>
        <li>Cumplir obligaciones contables y fiscales: por obligación legal.</li>
      </ul>
      <h2>Cuánto tiempo los guardamos</h2>
      <p>
        Mientras dure la relación y, después, el tiempo que exija la ley (por ejemplo, la normativa fiscal y mercantil). Las consultas que
        no acaban en encargo se borran cuando ya no hacen falta.
      </p>
      <h2>A quién se comunican</h2>
      <p>
        No cedemos tus datos a terceros salvo obligación legal. Si escribes por WhatsApp o por correo, esos servicios tratan los mensajes
        según sus propias políticas. El alojamiento de la web lo presta <Dato value={legal.hosting} label="proveedor de alojamiento" />.
        El horario, los avisos y algunas fotos se cargan desde Sanity, el servicio con el que se actualiza la web, que recibe tu dirección IP
        para poder enviarlos.
      </p>
      <h2>Tus derechos</h2>
      <p>
        Puedes pedir acceso, rectificación, supresión, oposición, limitación del tratamiento y portabilidad de tus datos escribiendo a{' '}
        {business.email} o en el taller. Si crees que no hemos atendido bien tu petición, puedes reclamar ante la Agencia Española de
        Protección de Datos (aepd.es).
      </p>
    </>
  )
}

function Cookies() {
  return (
    <>
      <h2>Qué usa esta web</h2>
      <p>
        Esta web no instala cookies propias ni de analítica o publicidad. Guarda en tu navegador (almacenamiento local) solo tu decisión
        sobre las cookies, para no volver a preguntarte; es un dato técnico que no te identifica.
      </p>
      <h2>Cookies de terceros: el mapa de Google</h2>
      <p>
        En la sección «Cuándo venir y cómo encontrarnos» hay un mapa de Google Maps. Google puede instalar cookies al cargarlo, que usa
        según su propia política (policies.google.com/technologies/cookies). Por eso el mapa no se carga hasta que lo aceptas. Si lo
        rechazas, puedes abrir la ubicación directamente en Google Maps con el enlace.
      </p>
      <table>
        <thead>
          <tr>
            <th>Origen</th>
            <th>Para qué</th>
            <th>Cuándo</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Esta web (almacenamiento local «agera-cookies»)</td>
            <td>Recordar si aceptas o rechazas el mapa</td>
            <td>Siempre; no caduca hasta que lo borres</td>
          </tr>
          <tr>
            <td>Google (google.com)</td>
            <td>Funcionamiento del mapa y fines propios de Google</td>
            <td>Solo si aceptas el mapa</td>
          </tr>
        </tbody>
      </table>
      <h2>Cambiar tu decisión</h2>
      <p>
        Puedes cambiarla cuando quieras con el enlace «Configurar cookies» del pie de página, y borrar las cookies desde la configuración
        de tu navegador.
      </p>
    </>
  )
}

const PAGES = {
  'aviso-legal': ['Aviso legal', AvisoLegal],
  privacidad: ['Política de privacidad', Privacidad],
  cookies: ['Política de cookies', Cookies],
}

export function LegalPage({ page }) {
  const [title, Body] = PAGES[page] ?? PAGES['aviso-legal']
  return (
    <>
      <header className="border-b border-linea">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-5">
          <a href="/" aria-label="Ageramotors, ir al inicio">
            <img src="/logo-horizontal.webp" alt="" width="600" height="108" className="h-8 w-auto" />
          </a>
          <a href="/" className="text-sm font-medium text-hueso/80 hover:text-hueso">
            Volver a la web
          </a>
        </div>
      </header>
      <main className="legal mx-auto max-w-3xl px-6 py-16">
        <h1 className="titular text-[clamp(2.4rem,6vw,3.6rem)]">{title}</h1>
        <p className="mt-4 text-sm text-niebla">Última actualización: {legal.actualizado}</p>
        <div className="mt-10">
          <Body />
        </div>
      </main>
      <Footer />
      <CookieBanner />
    </>
  )
}
