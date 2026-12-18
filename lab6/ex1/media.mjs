import {z} from 'zod/v4';
import {fileTypeFromBuffer} from 'file-type';

export const maxBytes = 5 * 1024 * 1024;
export const imageMime = z.enum(['image/jpeg','image/png','image/webp']);
export const imageMetadata = z.object({type:imageMime,size:z.number().int().positive().max(maxBytes)});
export function httpError(status,message) {
  return Object.assign(new Error(message),{status});
}
export async function verifyImage(bytes,mime) {
  const detected = await fileTypeFromBuffer(bytes).catch(() => null);
  if (!detected || detected.mime !== mime || !imageMime.safeParse(mime).success) {
    throw httpError(415,'Image bytes do not match a supported format.');
  }
}
