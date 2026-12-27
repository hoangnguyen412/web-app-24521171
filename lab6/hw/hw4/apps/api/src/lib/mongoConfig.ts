import { z } from 'zod';

// Mongoose 8 retains driver 6. Apply the vendor workarounds at the connection boundary.
export const mongoUriSchema = z.string().trim().min(1).max(4096).refine((uri) => {
  if (!uri.startsWith('mongodb://')) return false;
  const query = new URLSearchParams(uri.split('?')[1] ?? '');
  for (const [key, value] of query) {
    const name = key.toLowerCase();
    if (name === 'timeoutms' || name === 'authmechanismproperties') return false;
    if (name === 'authmechanism' && !['DEFAULT', 'SCRAM-SHA-1', 'SCRAM-SHA-256'].includes(value.toUpperCase())) return false;
  }
  return true;
}, 'Use a direct mongodb:// seed list with SCRAM authentication and no timeoutMS or authMechanismProperties.');
