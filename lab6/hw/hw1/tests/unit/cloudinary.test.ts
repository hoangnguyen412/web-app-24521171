import { v2 as cloudinary } from 'cloudinary';
import { afterEach, expect, it, vi } from 'vitest';
import { assertFreshUpload, signedUploadSchema } from '../../shared/contracts';
import { cloudinaryMedia } from '../../apps/api/src/lib/cloudinary';
import type { Ticket } from '../../apps/api/src/lib/ports';

const ticket: Ticket = {
  uploadId: '95d91c9c-75aa-44de-8d30-08454db1218b', authorUid: 'alice',
  mime: 'image/jpeg', bytes: 404, expiresAt: new Date('2026-05-19T12:00:00Z'),
};

const media = cloudinaryMedia({ cloudName: 'fixture', apiKey: 'test-key', apiSecret: 'test-only' });
afterEach(() => { vi.restoreAllMocks(); });

it('uses the provider SDK to sign the correct ticket fields and disables overwrite', () => {
  const sdk = vi.spyOn(cloudinary.utils, 'api_sign_request');
  const result = media.sign(ticket, 1779105600);
  expect(sdk).toHaveBeenCalledExactlyOnceWith({
    timestamp: result.timestamp, folder: 'evidence-feed', public_id: ticket.uploadId,
    allowed_formats: 'jpg', overwrite: false,
  }, 'test-only');
  expect(result.signature).toBeTruthy();
  expect(result).not.toHaveProperty('apiSecret');
});

it('validates publisher-owned image size, format, and delivery origin against provider metadata', async () => {
  const publicId = 'evidence-feed/' + ticket.uploadId;
  const asset = { public_id: publicId, resource_type: 'image', type: 'upload', bytes: ticket.bytes,
    format: 'jpg', secure_url: 'https://res.cloudinary.com/fixture/image/upload/' + publicId + '.jpg' };
  const resource = vi.spyOn(cloudinary.api, 'resource').mockResolvedValue(asset);
  await expect(media.verify(ticket)).resolves.toBe(asset.secure_url);
  expect(resource).toHaveBeenCalledWith(publicId, { resource_type: 'image', type: 'upload' });
  for (const mismatch of [
    { public_id: 'other' }, { format: 'webp' }, { bytes: ticket.bytes + 1 },
    { secure_url: 'https://example.test/media.jpg' },
    { secure_url: 'https://res.cloudinary.com/fixture/image/upload/evidence-feed/other.jpg' },
  ]) {
    resource.mockResolvedValueOnce({ ...asset, ...mismatch });
    await expect(media.verify(ticket)).rejects.toMatchObject({ status: 422 });
  }
});

it('binds the signed timestamp and fails closed at the one-hour boundary', () => {
  const now = 1779105600;
  const result = signedUploadSchema.parse(media.sign(ticket, now));
  const next = media.sign(ticket, now + 1);
  expect(next.signature).not.toBe(result.signature);
  expect(() => assertFreshUpload(result, (now + 3600) * 1000 - 1)).not.toThrow();
  expect(() => assertFreshUpload(result, (now + 3600) * 1000)).toThrow('expired');
  expect(signedUploadSchema.safeParse({ ...result, publicId: 'evidence-feed/other' }).success).toBe(false);
});
