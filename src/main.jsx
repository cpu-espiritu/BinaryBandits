import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client' // Import createRoot directly

import 'leaflet/dist/leaflet.css'

import './index.css'
import App from './App.jsx'
import { BrowserRouter } from "react-router-dom";

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter> {/* Wrap App in BrowserRouter */}
      <App />
    </BrowserRouter>
  </StrictMode>,
)
