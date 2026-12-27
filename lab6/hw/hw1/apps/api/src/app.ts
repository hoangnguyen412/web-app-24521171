import express, { type ErrorRequestHandler } from 'express';
import helmet from 'helmet';
import { ZodError } from 'zod';
import { HttpError } from './lib/errors';
import { feedRoutes, signingHandlers, type FeedDependencies } from './routes/feed';

const errors: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) { next(error); return; }
  if (error instanceof HttpError) {
    res.status(error.status).json({ error: error.message });
  } else if (error instanceof ZodError) {
    res.status(400).json({ error: error.issues[0]?.message ?? 'Invalid input.' });
  } else if (error?.type === 'entity.too.large') {
    res.status(413).json({ error: 'The request body is too large.' });
  } else if (error?.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Malformed JSON.' });
  } else {
    process.stderr.write('HW1: an API request failed.\n');
    res.status(500).json({ error: 'The request could not be completed.' });
  }
};

export function createApp(dependencies: FeedDependencies, webDirectory?: string) {
  const app = express();
  app.use(helmet({ contentSecurityPolicy: { directives: {
    imgSrc: ["'self'", 'blob:', 'https://res.cloudinary.com'],
    connectSrc: ["'self'", 'https://*.googleapis.com', 'https://api.cloudinary.com',
      'https://*.pusher.com', 'wss://*.pusher.com'],
  } } }));
  app.use('/api', (_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });
  app.get('/api/v2/health', (_req, res) => { res.json({ status: 'ok' }); });
  app.post('/sign-cloudinary', ...signingHandlers(dependencies));
  app.use('/api/v2', feedRoutes(dependencies));
  app.use('/api', (_req, res) => { res.status(404).json({ error: 'Route not found.' }); });
  if (webDirectory) app.use(express.static(webDirectory));
  app.use(errors);
  return app;
}
