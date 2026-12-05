import mongoose from 'mongoose'
import { app } from './app.js'
import { connectDatabase } from './connect.js'
import { Profile, Swipe } from './swipe/models.js'
import { Dossier, Appeal } from './appeals/models.js'

try {
  await connectDatabase()
  await Promise.all([Profile.init(), Swipe.init(), Dossier.init(), Appeal.init()])
  const server = app.listen(Number(process.env.PORT || 3004), '127.0.0.1', () => console.log(`HW4 API: http://127.0.0.1:${process.env.PORT || 3004}`))
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close(async () => { await mongoose.disconnect(); process.exit(0) }))
} catch (error) {
  console.error(error.message === 'MONGODB_URI missing' ? error.message : 'Cannot start HW4 API. Check MongoDB connection.')
  await mongoose.disconnect()
  process.exitCode = 1
}
