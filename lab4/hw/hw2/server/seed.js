import mongoose from 'mongoose'
import { Dossier } from './models.js'
import { connectDatabase } from './connect.js'
import { createDossiers } from '../shared/dossiers.js'

try {
  await connectDatabase()
  await Dossier.bulkWrite(createDossiers().map(({ _id, deadlineEpochMs, ...fields }) => ({ updateOne: {
    filter: { _id }, update: { $set: fields, $setOnInsert: { deadlineEpochMs } }, upsert: true,
  } })))
  console.log('Seeded 2 fictional dossiers. Existing deadlines and appeals preserved.')
} catch (error) {
  console.error(error.message === 'MONGODB_URI missing' ? error.message : 'Seed thất bại. Kiểm tra MongoDB.')
  process.exitCode = 1
} finally { await mongoose.disconnect() }
