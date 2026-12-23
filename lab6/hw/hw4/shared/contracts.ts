import { z } from 'zod';

export const mediaTypes = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const maxImageBytes = 5 * 1024 * 1024;
export const mediaFormats = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' } as const;
export const uploadTtl = 3600;
export const feedChannel = 'hw4-evidence-feed';
export const postCreatedEvent = 'post-created';
export const mediaInputSchema = z.strictObject({
  mime: z.enum(mediaTypes, { error: 'Choose a JPG, PNG or WebP image.' }),
  bytes: z.number().int().min(1).max(maxImageBytes, 'Images must be at most 5 MB.'),
});
export const captionSchema = z.string().trim().min(1, 'Enter a caption.').max(500);
export const mediaIdSchema = z.uuid();
export const publishSchema = z.strictObject({
  uploadId: mediaIdSchema,
  caption: captionSchema,
});
export const postSchema = z.object({
  _id: z.string().min(1),
  authorUid: z.string().min(1),
  username: z.string().min(1).max(100),
  mediaUrl: z.string().min(1),
  caption: captionSchema,
  createdAt: z.iso.datetime(),
});
export const signedUploadSchema = z.object({
  uploadId: mediaIdSchema,
  cloudName: z.string().regex(/^[a-zA-Z0-9_-]+$/),
  apiKey: z.string().min(1),
  folder: z.literal('evidence-feed'),
  timestamp: z.number().int().positive(),
  ttl: z.literal(uploadTtl),
  signature: z.string().regex(/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/),
  publicId: z.string().startsWith('evidence-feed/'),
  allowedFormats: z.enum(['jpg', 'png', 'webp']),
}).refine((ticket) => ticket.publicId === ticket.folder + '/' + ticket.uploadId, 'Invalid signed asset ID.');
export type SignedUpload = z.infer<typeof signedUploadSchema>;
export type MediaInput = z.infer<typeof mediaInputSchema>;
export type Post = z.infer<typeof postSchema>;

export function assertFreshUpload(ticket: SignedUpload, now = Date.now()) {
  if (now >= (ticket.timestamp + ticket.ttl) * 1000) {
    throw new Error('The upload signature expired. Select Publish photo to get a new one.');
  }
}
