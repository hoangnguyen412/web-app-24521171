import { z } from 'zod';
import {
  assertFreshUpload, mediaFormats, mediaInputSchema, postSchema, publishSchema, signedUploadSchema, type SignedUpload,
} from '../../../../shared/contracts';
import type { FeedClient } from './feed';

async function json(response: Response): Promise<unknown> {
  const body: unknown = await response.json();
  if (!response.ok) {
    const result = z.object({ error: z.string() }).safeParse(body);
    throw new Error(result.success ? result.data.error : 'The request failed.');
  }
  return body;
}

function upload(ticket: SignedUpload, file: File, progress: (value: number) => void): Promise<void> {
  const form = new FormData();
  form.set('file', file);
  form.set('api_key', ticket.apiKey);
  form.set('timestamp', String(ticket.timestamp));
  form.set('folder', ticket.folder);
  form.set('public_id', ticket.uploadId);
  form.set('overwrite', 'false');
  form.set('allowed_formats', ticket.allowedFormats);
  form.set('signature', ticket.signature);

  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open('POST', 'https://api.cloudinary.com/v1_1/' + ticket.cloudName + '/image/upload');
    request.timeout = 120_000;
    request.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total) progress(Math.min(99, Math.round(event.loaded / event.total * 100)));
    };
    request.onload = () => {
      if (request.status >= 200 && request.status < 300) resolve();
      else reject(new Error('Cloudinary rejected the image. Check the file and try again.'));
    };
    request.onerror = () => reject(new Error('The upload connection failed.'));
    request.ontimeout = () => reject(new Error('The upload timed out.'));
    request.onabort = () => reject(new Error('The upload was interrupted.'));
    request.send(form);
  });
}

export const apiFeed: FeedClient = {
  async list(signal) {
    return z.array(postSchema).parse(await json(await fetch('/api/v2/posts', { signal })));
  },
  async publish(session, draft, progress) {
    const input = mediaInputSchema.parse({ mime: draft.file.type, bytes: draft.file.size });
    const headers = { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await session.token() };
    const sign = await fetch('/api/v2/media/sign', { method: 'POST', headers, body: JSON.stringify(input) });
    const ticket = signedUploadSchema.parse(await json(sign));
    assertFreshUpload(ticket);
    if (ticket.allowedFormats !== mediaFormats[input.mime]) throw new Error('The signature does not match this image type.');
    await upload(ticket, draft.file, progress);
    progress(100);
    const payload = publishSchema.parse({ uploadId: ticket.uploadId, caption: draft.caption });
    const result = await fetch('/api/v2/posts', { method: 'POST', headers, body: JSON.stringify(payload) });
    return postSchema.parse(await json(result));
  },
};
