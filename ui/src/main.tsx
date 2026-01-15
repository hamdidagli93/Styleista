import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'
// YENİ: AuthProvider'ı import et
import { AuthProvider } from './context/AuthContext'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {/* Uygulamayı AuthProvider ile sarıyoruz ki her yerden erişelim */}
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>,
)