import 'dotenv/config'
import mongoose from 'mongoose'
import app from './app.js'
import { startMessageChangeStream } from './services/messageChangeStream.js'
import { Message } from './models/Message.js'

const port = Number(process.env.PORT) || 3002
if (!process.env.MONGODB_URI) {
  console.error('MONGODB_URI is required. Copy server/.env.example to server/.env and configure it.')
  process.exit(1)
}

try {
  await mongoose.connect(process.env.MONGODB_URI)
  await Message.createCollection().catch((error) => {
    if (error.code !== 48) throw error
  })
  const changeStream = startMessageChangeStream()
  const server = app.listen(port, () => console.log(`Realtime chat API listening on port ${port}`))
  const shutdown = async () => {
    server.close()
    if (changeStream) await changeStream.close()
    await mongoose.disconnect()
  }
  process.once('SIGINT', shutdown)
  process.once('SIGTERM', shutdown)
} catch (error) {
  console.error('Could not start chat API:', error.message)
  process.exit(1)
}
