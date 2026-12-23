import { randomUUID } from 'node:crypto';
import { json, Router, type RequestHandler } from 'express';
import { mediaInputSchema, publishSchema, signedUploadSchema, uploadTtl, type Post } from '../../../../shared/contracts';
import { HttpError } from '../lib/errors';
import type { Author, Media, Store } from '../lib/ports';
import { verifyFirebaseToken, type VerifyToken } from '../middleware/auth';

export type FeedDependencies = {
  store: Store;
  media: Media;
  verify: VerifyToken;
  notify: (post: Post) => Promise<void>;
};

const readJson = json({ limit: '12kb' });

export function signingHandlers({ store, media, verify }: FeedDependencies): RequestHandler[] {
  return [verifyFirebaseToken(verify), readJson, async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const input = mediaInputSchema.parse(req.body);
    const author: Author = res.locals.author;
    const timestamp = Math.floor(Date.now() / 1000);
    const ticket = { ...input, authorUid: author.uid, uploadId: randomUUID(),
      expiresAt: new Date((timestamp + uploadTtl) * 1000) };
    const signature = signedUploadSchema.parse(media.sign(ticket, timestamp));
    await store.saveTicket(ticket);
    res.status(201).json(signature);
  }];
}

export function feedRoutes(dependencies: FeedDependencies) {
  const { store, media, verify, notify } = dependencies;
  const router = Router();
  const authenticate = verifyFirebaseToken(verify);
  router.get('/posts', async (_req, res) => { res.json(await store.list()); });
  router.post(['/media/sign', '/sign-cloudinary'], ...signingHandlers(dependencies));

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
    if (ticket.expiresAt.getTime() <= Date.now()) throw new HttpError(422, 'The upload ticket expired during validation.');
    const { post, created } = await store.createPost({
      ...input, authorUid: author.uid, username: author.name, mediaUrl,
    });
    if (created) {
      try { await notify(post); }
      catch { process.stderr.write('HW4: post saved but Pusher delivery failed.\n'); }
    }
    res.status(created ? 201 : 200).json(post);
  });
  return router;
}
