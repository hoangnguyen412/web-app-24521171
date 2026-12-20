import type { RequestHandler } from 'express';
import { HttpError } from '../lib/errors';
import type { Author } from '../lib/ports';

export type VerifyToken = (token: string) => Promise<Author>;

export function verifyFirebaseToken(verify: VerifyToken): RequestHandler {
  return async (req, res, next) => {
    const token = /^Bearer ([^\s]+)$/i.exec(req.get('authorization') ?? '')?.[1];
    if (!token) throw new HttpError(401, 'A valid bearer token is required.');
    try {
      res.locals.author = await verify(token);
    } catch {
      throw new HttpError(401, 'A valid bearer token is required.');
    }
    next();
  };
}
