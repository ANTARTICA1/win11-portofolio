import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { LanguageProvider } from './context/LanguageContext.jsx'
import { ErrorBoundary, triggerSafeChunkReload } from './components/Common/ErrorBoundary.jsx'

// Auto-recover from stale Vite chunk errors right after a fresh Vercel deployment
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault()
  triggerSafeChunkReload()
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <LanguageProvider>
        <App />
      </LanguageProvider>
    </ErrorBoundary>
  </StrictMode>,
)
