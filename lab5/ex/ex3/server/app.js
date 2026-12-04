import express from 'express'
import cors from 'cors'
import roomRoutes from './routes/rooms.js'
import errorHandler from './middleware/errorHandler.js'

export function createApp({ roomsRouter = roomRoutes, env = process.env } = {}) {
  const app = express()
  const allowedOrigin = env.FRONTEND_ORIGIN || 'http://localhost:5173'
  app.use(cors({ origin: (origin, callback) => callback(null, !origin || origin === allowedOrigin), methods: ['GET', 'POST'], allowedHeaders: ['Authorization', 'Content-Type'] }))
  app.use(express.json({ limit: '12kb' }))
  app.get('/api/health', (req, res) => res.json({ status: 'ok' }))
  app.use('/api/v2/rooms', roomsRouter)
  app.use((req, res) => res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route not found.' } }))
  app.use(errorHandler)
  return app
}

export default createApp()
