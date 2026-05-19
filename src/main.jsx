import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import './index.css'
import App from './App.jsx'
import { AppProviders } from './app/AppProviders'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AppProviders>
        <Toaster position="top-right" />
        <App />
      </AppProviders>
    </BrowserRouter>
  </StrictMode>,
)
