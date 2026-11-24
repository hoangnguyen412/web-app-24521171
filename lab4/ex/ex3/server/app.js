import express from 'express'
import channelRoutes from './routes/channels.js'

const app = express()

app.use('/api/channels', channelRoutes)

export default app
