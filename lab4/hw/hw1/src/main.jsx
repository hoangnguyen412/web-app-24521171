import React from 'react'
import { createRoot } from 'react-dom/client'
import SwipeDeck from './SwipeDeck.jsx'
import './styles.css'

createRoot(document.getElementById('root')).render(<React.StrictMode><SwipeDeck /></React.StrictMode>)
