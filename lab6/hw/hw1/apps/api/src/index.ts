import { fileURLToPath } from 'node:url';
import { applicationDefault, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import mongoose from 'mongoose';
import Pusher from 'pusher';
import { z } from 'zod';
import { feedChannel, postCreatedEvent } from '../../../shared/contracts';
import { createApp } from './app';
import { cloudinaryMedia } from './lib/cloudinary';
import { mongoUriSchema } from './lib/mongoConfig';
import { openStore } from './models/store';

const value = z.string().trim().min(1);
const env = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(3071),
  HOST: value.default('127.0.0.1'),
  MONGODB_URI: mongoUriSchema,
  FIREBASE_PROJECT_ID: value,
  CLOUDINARY_CLOUD_NAME: value.regex(/^[a-zA-Z0-9_-]+$/),
  CLOUDINARY_API_KEY: value, CLOUDINARY_API_SECRET: value,
  PUSHER_APP_ID: value, PUSHER_KEY: value, PUSHER_SECRET: value, PUSHER_CLUSTER: value,
}).safeParse(process.env);

try {
  if (!env.success) {
    throw new Error('Missing or invalid configuration: ' + env.error.issues.map(({ path }) => path.join('.')).join(', '));
  }
  if (process.env.FIREBASE_AUTH_EMULATOR_HOST) throw new Error('Remove FIREBASE_AUTH_EMULATOR_HOST.');
  const config = env.data;
  const auth = getAuth(initializeApp({ credential: applicationDefault(), projectId: config.FIREBASE_PROJECT_ID }));
  const media = cloudinaryMedia({ cloudName: config.CLOUDINARY_CLOUD_NAME, apiKey: config.CLOUDINARY_API_KEY,
    apiSecret: config.CLOUDINARY_API_SECRET });
  const pusher = new Pusher({
    appId: config.PUSHER_APP_ID, key: config.PUSHER_KEY, secret: config.PUSHER_SECRET,
    cluster: config.PUSHER_CLUSTER, useTLS: true, timeout: 5000,
  });
  const store = await openStore(config.MONGODB_URI);
  const webDirectory = fileURLToPath(new URL('../../web/dist/production/', import.meta.url));
  const app = createApp({
    store, media,
    async verify(token) {
      const identity = await auth.verifyIdToken(token, true);
      const name = typeof identity.name === 'string' ? identity.name.trim().slice(0, 100) : '';
      return { uid: identity.uid, name: name || 'Community member' };
    },
    async notify(post) { await pusher.trigger(feedChannel, postCreatedEvent, post); },
  }, webDirectory);
  const server = app.listen(config.PORT, config.HOST,
    () => process.stdout.write('HW1 API listening on port ' + config.PORT + '\n'));
  server.on('error', () => {
    process.stderr.write('HW1: unable to listen on the configured interface.\n');
    process.exitCode = 1;
    void mongoose.disconnect();
  });
  for (const signal of ['SIGINT', 'SIGTERM'] as const) {
    process.once(signal, () => server.close(() => { void mongoose.disconnect(); }));
  }
} catch (error) {
  const startupMessage = error instanceof Error && /^Missing or invalid configuration:|^Remove FIREBASE_AUTH_EMULATOR_HOST/.test(error.message)
    ? error.message : 'Unable to initialize production services.';
  process.stderr.write('HW1: ' + startupMessage + '\n');
  await mongoose.disconnect();
  process.exitCode = 1;
}
