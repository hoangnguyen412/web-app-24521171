import express from 'express'
import cors from 'cors'
import reelRoutes, { createReelRouter } from './routes/reels.js'
import errorHandler from './middleware/errorHandler.js'

export function createApp(reelsRouter = reelRoutes) {
  const app = express()
  const allowedOrigin = process.env.FRONTEND_ORIGIN || 'http://localhost:5173'

  app.use(cors({ origin: (origin, callback) => callback(null, !origin || origin === allowedOrigin) }))
  app.use(express.json({ limit: '8kb' }))
  app.get('/api/health', (req, res) => res.json({ status: 'ok' }))
  app.use('/api/v2/reels', reelsRouter || createReelRouter())
  app.use((req, res) => res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route not found.' } }))
  app.use(errorHandler)
  return app
}

export default createApp()
