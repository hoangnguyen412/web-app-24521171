import mongoose from 'mongoose'
import { app } from './app.js'
import { connectDatabase } from './connect.js'
import { Appeal, Dossier } from './models.js'

try {
  await connectDatabase()
  await Promise.all([Dossier.init(), Appeal.init()])
  const server = app.listen(Number(process.env.PORT || 3002), '127.0.0.1', () => console.log(`HW2 API: http://127.0.0.1:${process.env.PORT || 3002}`))
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close(async () => { await mongoose.disconnect(); process.exit(0) }))
} catch (error) {
  console.error(error.message === 'MONGODB_URI missing' ? error.message : 'Không thể khởi động HW2 API. Kiểm tra kết nối MongoDB.')
  await mongoose.disconnect()
  process.exitCode = 1
}
