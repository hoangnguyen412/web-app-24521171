import 'dotenv/config'
import mongoose from 'mongoose'
import app from './app.js'

const port = Number(process.env.PORT) || 3001
const mongoUri = process.env.MONGODB_URI

if (!mongoUri) {
  console.error('MONGODB_URI is required. Copy server/.env.example to server/.env and configure it.')
  process.exit(1)
}

try {
  await mongoose.connect(mongoUri)
  const server = app.listen(port, () => console.log(`Reels API listening on port ${port}`))
  const shutdown = async () => {
    server.close()
    await mongoose.disconnect()
  }
  process.once('SIGINT', shutdown)
  process.once('SIGTERM', shutdown)
} catch (error) {
  console.error('Could not connect to MongoDB:', error.message)
  process.exit(1)
}
