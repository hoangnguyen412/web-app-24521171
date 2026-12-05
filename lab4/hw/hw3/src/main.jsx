import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, Route, Routes } from 'react-router'
import PhotoGalleryLayout from './PhotoGalleryLayout.jsx'
import './styles.css'

createRoot(document.getElementById('root')).render(<React.StrictMode><BrowserRouter><Routes><Route path="/" element={<PhotoGalleryLayout />} /><Route path="*" element={<main className="not-found"><p>STILLFRAME / 404</p><h1>Chưa có khung hình ở đây.</h1><Link to="/">Về bộ sưu tập</Link></main>} /></Routes></BrowserRouter></React.StrictMode>)
