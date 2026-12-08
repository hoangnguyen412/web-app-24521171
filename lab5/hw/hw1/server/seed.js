import { readFile } from 'node:fs/promises';
import mongoose from 'mongoose';
import { EvidenceReel } from './models.js';

if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required');
const fixture = JSON.parse(await readFile(new URL('../public/fixtures/reels.json', import.meta.url)));
await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
try {
  for (const reel of fixture) {
    await EvidenceReel.updateOne({ _id: reel._id }, { $setOnInsert: { ...reel, endorsements: 0 } }, { upsert: true });
  }
  console.log(`Ensured ${fixture.length} DEMO reels; existing endorsements preserved`);
} finally { await mongoose.disconnect(); }
