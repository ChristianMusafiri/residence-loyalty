import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { AuthProvider } from './context/AuthContext'; //add this line to import the AuthProvider
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider> {/* <-- ON ENVELOPPE TOUT */}
      <App />
    </AuthProvider>
  </StrictMode>,
)
