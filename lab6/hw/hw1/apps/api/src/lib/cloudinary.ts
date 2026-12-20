import { v2 as cloudinary } from 'cloudinary';
import { z } from 'zod';
import { uploadTtl } from '../../../../shared/contracts';
import { HttpError } from './errors';
import type { Media } from './ports';

const folder = 'evidence-feed';
const formats = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' } as const;
const assetSchema = z.object({
  public_id: z.string(), resource_type: z.literal('image'), type: z.literal('upload'),
  format: z.enum(['jpg', 'png', 'webp']), bytes: z.number().int().positive(), secure_url: z.url(),
});

export function cloudinaryMedia(config: { cloudName: string; apiKey: string; apiSecret: string }): Media {
  const { cloudName, apiKey, apiSecret } = config;
  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });
  return {
    sign(ticket, timestamp) {
      const publicId = folder + '/' + ticket.uploadId;
      const allowedFormats = formats[ticket.mime];
      const signature = cloudinary.utils.api_sign_request({
        timestamp, public_id: publicId, allowed_formats: allowedFormats, overwrite: false,
      }, apiSecret);
      return { uploadId: ticket.uploadId, cloudName, apiKey, folder, timestamp,
        ttl: uploadTtl, signature, publicId, allowedFormats };
    },
    async verify(ticket) {
      const publicId = folder + '/' + ticket.uploadId;
      let result: unknown;
      try {
        result = await cloudinary.api.resource(publicId, { resource_type: 'image', type: 'upload' });
      } catch (error) {
        const status = z.object({ error: z.object({ http_code: z.number() }) }).safeParse(error);
        if (status.success && status.data.error.http_code === 404) {
          throw new HttpError(422, 'The uploaded image is unavailable.');
        }
        throw error;
      }
      const asset = assetSchema.safeParse(result);
      if (!asset.success || asset.data.public_id !== publicId || asset.data.format !== formats[ticket.mime]
        || asset.data.bytes !== ticket.bytes) {
        throw new HttpError(422, 'Cloudinary image metadata differs from the upload ticket.');
      }
      const url = new URL(asset.data.secure_url);
      if (url.origin !== 'https://res.cloudinary.com'
        || !url.pathname.startsWith('/' + cloudName + '/image/upload/')) {
        throw new HttpError(422, 'Unexpected Cloudinary delivery URL.');
      }
      return url.href;
    },
  };
}
