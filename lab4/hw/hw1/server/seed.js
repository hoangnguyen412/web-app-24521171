import mongoose from 'mongoose'
import { connectDatabase } from './connect.js'
import { Profile } from './models.js'
import { profiles } from './profiles.js'

try {
  await connectDatabase()
  await Profile.bulkWrite(profiles.map(profile => ({ updateOne: { filter: { _id: profile._id }, update: { $set: profile }, upsert: true } })))
  console.log(`Seeded ${profiles.length} fictional profiles; existing swipes preserved.`)
} catch (error) {
  console.error(error.message === 'MONGODB_URI missing' ? error.message : 'Seed failed. Check MongoDB connection.')
  process.exitCode = 1
} finally { await mongoose.disconnect() }
