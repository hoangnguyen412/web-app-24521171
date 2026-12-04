import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { AuthProvider } from './auth/AuthProvider'
import App from './App'
import './App.css'

const root = document.getElementById('root')
if (!root) throw new Error('Root element was not found')
createRoot(root).render(<StrictMode><AuthProvider><App /></AuthProvider></StrictMode>)
