import mongoose from 'mongoose'
import { app } from './app.js'
import { connectDatabase } from './connect.js'
import { Profile, Swipe } from './models.js'

try {
  await connectDatabase()
  await Promise.all([Profile.init(), Swipe.init()])
  const server = app.listen(Number(process.env.PORT || 3001), '127.0.0.1', () => {
    console.log(`HW1 API listening on http://127.0.0.1:${process.env.PORT || 3001}`)
  })
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.on(signal, () => server.close(async () => { await mongoose.disconnect(); process.exit(0) }))
  }
} catch (error) {
  console.error(error.message === 'MONGODB_URI missing' ? error.message : 'Cannot start HW1 API. Check MongoDB connection.')
  await mongoose.disconnect()
  process.exitCode = 1
}
