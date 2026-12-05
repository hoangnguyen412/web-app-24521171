import mongoose from 'mongoose'

export async function connectDatabase() {
  if (!process.env.MONGODB_URI?.trim()) throw new Error('MONGODB_URI missing')
  await mongoose.connect(process.env.MONGODB_URI)
}
