import { randomUUID } from 'node:crypto';
import { json, Router } from 'express';
import { mediaInputSchema, publishSchema, uploadTtl, type Post } from '../../../../shared/contracts';
import { HttpError } from '../lib/errors';
import type { Author, Media, Store } from '../lib/ports';
import { verifyFirebaseToken, type VerifyToken } from '../middleware/auth';

export type FeedDependencies = {
  store: Store;
  media: Media;
  verify: VerifyToken;
  notify: (post: Post) => Promise<void>;
};

export function feedRoutes({ store, media, verify, notify }: FeedDependencies) {
  const router = Router();
  const authenticate = verifyFirebaseToken(verify);
  const readJson = json({ limit: '12kb' });

  router.get('/posts', async (_req, res) => { res.json(await store.list()); });

  router.post('/media/sign', authenticate, readJson, async (req, res) => {
    const input = mediaInputSchema.parse(req.body);
    const author: Author = res.locals.author;
    const timestamp = Math.floor(Date.now() / 1000);
    const ticket = { ...input, authorUid: author.uid, uploadId: randomUUID(),
      expiresAt: new Date((timestamp + uploadTtl) * 1000) };
    const signature = media.sign(ticket, timestamp);
    await store.saveTicket(ticket);
    res.status(201).json(signature);
  });

  router.post('/posts', authenticate, readJson, async (req, res) => {
    const input = publishSchema.parse(req.body);
    const author: Author = res.locals.author;
    const existing = await store.findPost(input.uploadId);
    if (existing) {
      if (existing.authorUid !== author.uid) throw new HttpError(403, 'Media belongs to another user.');
      res.json(existing);
      return;
    }
    const ticket = await store.findTicket(input.uploadId);
    if (!ticket || ticket.expiresAt.getTime() <= Date.now()) {
      throw new HttpError(422, 'The upload ticket is missing or expired.');
    }
    if (ticket.authorUid !== author.uid) throw new HttpError(403, 'Media belongs to another user.');
    const mediaUrl = await media.verify(ticket);
    const { post, created } = await store.createPost({
      ...input, authorUid: author.uid, username: author.name, mediaUrl,
    });
    if (created) {
      try { await notify(post); }
      catch { process.stderr.write('HW1: post saved but Pusher delivery failed.\n'); }
    }
    res.status(created ? 201 : 200).json(post);
  });
  return router;
}
