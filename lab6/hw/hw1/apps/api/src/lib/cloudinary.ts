import { v2 as cloudinary } from 'cloudinary';
import { z } from 'zod';
import { mediaFormats, uploadTtl } from '../../../../shared/contracts';
import { HttpError } from './errors';
import type { Media } from './ports';

const folder = 'evidence-feed';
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
      const allowedFormats = mediaFormats[ticket.mime];
      const signature = cloudinary.utils.api_sign_request({
        timestamp, folder, public_id: ticket.uploadId, allowed_formats: allowedFormats, overwrite: false,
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
      if (!asset.success || asset.data.public_id !== publicId || asset.data.format !== mediaFormats[ticket.mime]
        || asset.data.bytes !== ticket.bytes) {
        throw new HttpError(422, 'Cloudinary image metadata differs from the upload ticket.');
      }
      const url = new URL(asset.data.secure_url);
      if (url.origin !== 'https://res.cloudinary.com'
        || url.username || url.password || url.search || url.hash
        || !url.pathname.startsWith('/' + cloudName + '/image/upload/')
        || url.pathname.slice(('/' + cloudName + '/image/upload/').length).replace(/^v\d+\//, '')
          !== publicId + '.' + asset.data.format) {
        throw new HttpError(422, 'Unexpected Cloudinary delivery URL.');
      }
      return url.href;
    },
  };
}
