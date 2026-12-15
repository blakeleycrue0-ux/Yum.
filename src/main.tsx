import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

import '@fontsource/instrument-serif/latin-400.css'
import '@fontsource/instrument-serif/latin-400-italic.css'
import '@fontsource-variable/manrope/wght.css'

import './styles/tokens.css'
import './styles/base.css'
import './styles/type.css'
import './styles/motion.css'
import './styles/components.css'

import App from './App'
import { initViewport } from './lib/viewport'
import { store } from './lib/store'

// ?reset limpia la sesión demo (útil para volver a ver login y onboarding)
if (new URLSearchParams(location.search).has('reset')) {
  store.reset()
  history.replaceState(null, '', location.pathname)
}

initViewport()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
