import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/archivo/wdth.css'
import '@fontsource-variable/archivo/wdth-italic.css'
import './index.css'
import App from './App.jsx'
import { actualiza } from './data'
import { escuchaPanel, vista } from './vista'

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
else actualiza().then((cambia) => cambia && pinta())
