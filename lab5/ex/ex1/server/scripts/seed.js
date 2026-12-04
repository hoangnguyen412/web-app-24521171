import 'dotenv/config'
import mongoose from 'mongoose'
import { Reel } from '../models/Reel.js'
import { seedRecords } from '../../src/data/reels.js'

if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required')
await mongoose.connect(process.env.MONGODB_URI)
for (const reel of seedRecords) {
  await Reel.updateOne({ title: reel.title, player: reel.player }, { $setOnInsert: reel }, { upsert: true })
}
console.log('Demo reels are ready.')
await mongoose.disconnect()
