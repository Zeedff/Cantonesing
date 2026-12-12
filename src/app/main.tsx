import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@ui/styles/tokens.css'
import '@ui/styles/global.css'
import App from './App'
import { createServices } from './createServices'

const services = createServices()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App services={services} />
  </StrictMode>,
)
