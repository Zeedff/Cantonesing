import { App as CapacitorApp } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@ui/styles/tokens.css'
import '@ui/styles/global.css'
import App from './App'
import { createServices } from './createServices'

const services = createServices()

if (Capacitor.getPlatform() === 'android') {
  void CapacitorApp.addListener('backButton', ({ canGoBack }) => {
    if (canGoBack) window.history.back()
    else void CapacitorApp.minimizeApp()
  })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App services={services} />
  </StrictMode>,
)
