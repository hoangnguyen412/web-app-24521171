import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import FairPlayAppealPortal from './FairPlayAppealPortal.jsx'
import './styles.css'

createRoot(document.getElementById('root')).render(<React.StrictMode><BrowserRouter><FairPlayAppealPortal /></BrowserRouter></React.StrictMode>)
