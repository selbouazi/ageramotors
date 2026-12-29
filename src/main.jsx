import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/archivo/wdth.css'
import '@fontsource-variable/archivo/wdth-italic.css'
import './index.css'
import App from './App.jsx'
import { actualiza, aplica } from './data'
import { escuchaPanel, prueba, vista } from './vista'

const root = createRoot(document.getElementById('root'))
const pinta = () =>
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
// Primero con la copia guardada, sin esperar; si en el panel hay algo más nuevo, se repinta.
pinta()
if (vista) escuchaPanel(pinta)
else if (prueba)
  import('./propuesta/prueba').then(({ webDePrueba }) => {
    const web = webDePrueba()
    if (web) aplica(web)
    pinta()
  })
else actualiza().then((cambia) => cambia && pinta())
