import express from 'express'
import cors from 'cors'
import channelRoutes from './routes/channels.js'
import errorHandler from './middleware/errorHandler.js'

const app = express()
const frontendOrigin = process.env.FRONTEND_ORIGIN || 'http://localhost:5173'

app.use(cors({
  origin: (requestOrigin, callback) => {
    callback(null, requestOrigin === frontendOrigin ? frontendOrigin : false)
  },
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type'],
}))
app.use(express.json({ limit: '8kb', strict: false }))
app.use('/api/channels', channelRoutes)
app.use(errorHandler)

export default app
