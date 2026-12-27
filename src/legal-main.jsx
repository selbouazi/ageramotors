import '@fontsource-variable/archivo/wdth.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { actualiza } from './data'
import { LegalPage } from './legal/Legal'

const root = document.getElementById('root')
const react = createRoot(root)
const pinta = () =>
  react.render(
    <StrictMode>
      <LegalPage page={root.dataset.page} />
    </StrictMode>,
  )
pinta()
actualiza().then((cambia) => cambia && pinta())
