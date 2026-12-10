import express from 'express';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
const reels = JSON.parse(await readFile(resolve(process.cwd(), 'public/reels.json')));
export const app = express();
app.get('/api/v2/reels', (req, res) => {
  const page = Number(req.query.page ?? 1), limit = Number(req.query.limit ?? 10);
  if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(limit) || limit < 1 || limit > 50) return res.status(400).json({ error: 'Invalid pagination' });
  res.json({ items: reels.slice((page - 1) * limit, page * limit), page, limit, total: reels.length });
});
app.get('/api/v2/reels/:id/telemetry', (req, res) => {
  const reel = reels.find(item => item._id === req.params.id);
  if (!reel) return res.status(404).json({ error: 'Reel not found' });
  res.json({ reelId: reel._id, telemetry: reel.telemetry, provenance: reel.provenance });
});
