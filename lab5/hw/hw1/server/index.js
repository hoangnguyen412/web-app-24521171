import mongoose from 'mongoose';
import { app } from './app.js';
import { AppealSignature, EvidenceReel } from './models.js';

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error('MONGODB_URI is required');
await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
await Promise.all([AppealSignature.init(), EvidenceReel.init()]);
const server = app.listen(Number(process.env.PORT || 3001), '127.0.0.1', () => {
  console.log(`HW1 API listening on ${server.address().port}`);
});
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => {
  server.close(() => mongoose.disconnect().then(() => process.exit(0)));
});
