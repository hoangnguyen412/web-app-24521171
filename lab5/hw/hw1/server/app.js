import express from 'express';
import mongoose from 'mongoose';
import { AppealSignature, EvidenceReel } from './models.js';
import { requireDemoUser, voterFingerprint } from './auth.js';

export const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '16kb' }));
// req.ip comes from the socket. Do not enable trust proxy without a configured trusted proxy.

app.get('/api/v2/reels', async (_req, res, next) => {
  try { res.json(await EvidenceReel.find().sort({ _id: 1 }).lean()); }
  catch (error) { next(error); }
});

app.get('/api/v2/reels/:id/telemetry', async (req, res, next) => {
  try {
    const reel = await EvidenceReel.findById(req.params.id).select('telemetry provenance').lean();
    if (!reel) return res.status(404).json({ error: 'Reel not found' });
    res.json({ reelId: reel._id, telemetry: reel.telemetry, provenance: reel.provenance });
  } catch (error) { next(error); }
});

export async function endorse(req, res, next) {
  try {
    const voterHash = voterFingerprint(req);
    let endorsements;
    await mongoose.connection.transaction(async session => {
      await AppealSignature.create([{ reelId: req.params.id, voterHash }], { session });
      const reel = await EvidenceReel.findByIdAndUpdate(req.params.id,
        { $inc: { endorsements: 1 } }, { new: true, session });
      if (!reel) { const error = new Error('Reel not found'); error.status = 404; throw error; }
      endorsements = reel.endorsements;
    });
    res.status(201).json({ reelId: req.params.id, endorsements, endorsed: true });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ error: 'Already endorsed' });
    next(error);
  }
}

app.patch('/api/v2/reels/:id/endorse', requireDemoUser, endorse);
app.post('/api/v2/reels/:id/signatures', requireDemoUser, endorse);

app.use((error, _req, res, _next) => {
  if (error.status === 404) return res.status(404).json({ error: error.message });
  console.error('API error:', error);
  res.status(503).json({ error: 'Database operation failed' });
});
