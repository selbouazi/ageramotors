import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Panel } from '../../studio/panel/Panel'
import { borraPrueba, clienteDePrueba } from './prueba'

const cliente = clienteDePrueba()
const nota = (
  <p className="prueba">
    <b>Esto es una prueba.</b> Toca lo que quieras: solo lo ves tú y la web de verdad no cambia.
  </p>
)
const pie = (
  <div className="fila" style={{ marginTop: 28, columnGap: 28, color: 'var(--niebla)' }}>
    <a className="mini" href="/propuesta#gestor">
      Ver la guía
    </a>
    <button
      type="button"
      className="mini"
      onClick={() => {
        borraPrueba()
        window.location.reload()
      }}
    >
      Empezar de cero
    </button>
  </div>
)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Panel cliente={cliente} nota={nota} pie={pie} publicado={{ texto: 'Publicado en tu web de prueba. Solo la ves tú.', web: '/?prueba' }} />
  </StrictMode>,
)
