import { createHash, timingSafeEqual } from 'node:crypto';

// Local demo identity only. Replace with a verified session/Firebase guard before public deployment.
export function requireDemoUser(req, res, next) {
  const expected = process.env.DEMO_AUTH_TOKEN;
  const uid = process.env.DEMO_USER_UID;
  const supplied = req.get('authorization')?.replace(/^Bearer /, '');
  if (!expected || !uid || !supplied) return res.status(401).json({ error: 'Authenticated user required' });
  const actualDigest = createHash('sha256').update(supplied).digest();
  const expectedDigest = createHash('sha256').update(expected).digest();
  if (!timingSafeEqual(actualDigest, expectedDigest)) return res.status(401).json({ error: 'Unauthorized' });
  req.user = { uid };
  next();
}

export function voterFingerprint(req) {
  if (!req.user?.uid || !req.ip) throw new Error('Verified identity and IP required');
  return createHash('sha256').update(`${req.ip}:${req.user.uid}`).digest('hex');
}
