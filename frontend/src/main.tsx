import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// The app is served under /app/ (see `base` in vite.config.ts) next to the
// landing page. It has no routes of its own, so no router is needed.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
