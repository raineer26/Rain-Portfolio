import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/bricolage-grotesque/standard.css'
import '@fontsource/instrument-serif/400.css'
import '@fontsource/instrument-serif/400-italic.css'
import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import '@/ojt/ojt.css'
import App from '@/ojt/App'

// `?tbd` outlines every sample text that still needs the real content.
if (new URLSearchParams(window.location.search).has('tbd')) document.documentElement.classList.add('show-tbd')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
