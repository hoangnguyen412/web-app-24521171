import mongoose from 'mongoose'
import { connectDatabase } from './connect.js'
import { Profile } from './swipe/models.js'
import { Dossier } from './appeals/models.js'
import { profiles } from '../shared/swipe/profiles.js'
import { createDossiers } from '../shared/appeals/dossiers.js'

try {
  await connectDatabase()
  await Profile.bulkWrite(profiles.map(profile => ({ updateOne: { filter: { _id: profile._id }, update: { $set: profile }, upsert: true } })))
  await Dossier.bulkWrite(createDossiers().map(({ _id, deadlineEpochMs, ...fields }) => ({ updateOne: {
    filter: { _id }, update: { $set: fields, $setOnInsert: { deadlineEpochMs } }, upsert: true,
  } })))
  console.log('HW4: seeded 5 profiles and 2 fictional dossiers. Existing histories and deadlines preserved.')
} catch (error) {
  console.error(error.message === 'MONGODB_URI missing' ? error.message : 'HW4 seed failed. Check MongoDB connection.')
  process.exitCode = 1
} finally { await mongoose.disconnect() }
