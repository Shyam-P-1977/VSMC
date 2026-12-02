import apiClient from './api/client.js'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// A free Render web service can take up to a minute to wake after inactivity.
if (import.meta.env.PROD) apiClient.defaults.timeout = 90000;

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
