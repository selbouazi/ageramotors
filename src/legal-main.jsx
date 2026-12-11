import '@fontsource-variable/archivo/wdth.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { LegalPage } from './legal/Legal'

const root = document.getElementById('root')
createRoot(root).render(
  <StrictMode>
    <LegalPage page={root.dataset.page} />
  </StrictMode>,
)
