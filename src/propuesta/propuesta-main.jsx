import '@fontsource-variable/archivo/wdth.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../index.css'
import { Propuesta } from './Propuesta'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Propuesta />
  </StrictMode>,
)
// La página se pinta aquí, así que el salto a #gestor hay que darlo a mano.
if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView()
