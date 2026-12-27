import mongoose from 'mongoose';
import { mongoUriSchema } from '../lib/mongoConfig';
import type { Post } from '../../../../shared/contracts';
import type { NewPost, Store, Ticket } from '../lib/ports';

const postFields = new mongoose.Schema({
  uploadId: { type: String, required: true, unique: true },
  authorUid: { type: String, required: true },
  username: { type: String, required: true, maxlength: 100 },
  mediaUrl: { type: String, required: true },
  caption: { type: String, required: true, maxlength: 500 },
}, { timestamps: true });
postFields.index({ createdAt: -1 });
postFields.index({ createdAt: -1, _id: -1 });
const Posts = mongoose.model('Post', postFields);

const ticketFields = new mongoose.Schema<Ticket>({
  uploadId: { type: String, required: true, unique: true },
  authorUid: { type: String, required: true },
  mime: { type: String, required: true },
  bytes: { type: Number, required: true },
  expiresAt: { type: Date, required: true, expires: 0 },
});
const Tickets = mongoose.model('UploadTicket', ticketFields);

function toPost(item: NewPost & { _id: mongoose.Types.ObjectId; createdAt: Date }): Post {
  return {
    _id: item._id.toString(), authorUid: item.authorUid, username: item.username,
    caption: item.caption, mediaUrl: item.mediaUrl, createdAt: item.createdAt.toISOString(),
  };
}

export async function openStore(uri: string): Promise<Store> {
  await mongoose.connect(mongoUriSchema.parse(uri), { serverSelectionTimeoutMS: 8000 });
  await Promise.all([Posts.init(), Tickets.init()]);
  return {
    async list() {
      const rows = await Posts.find().sort({ createdAt: -1, _id: -1 }).limit(50).lean();
      return rows.map(toPost);
    },
    async saveTicket(ticket) { await Tickets.create(ticket); },
    async findTicket(uploadId) { return Tickets.findOne({ uploadId }).lean(); },
    async findPost(uploadId) {
      const row = await Posts.findOne({ uploadId }).lean();
      return row ? toPost(row) : null;
    },
    async createPost(post) {
      try {
        return { post: toPost(await Posts.create(post)), created: true };
      } catch (error) {
        if (!(error instanceof mongoose.mongo.MongoServerError) || error.code !== 11000) throw error;
        const row = await Posts.findOne({ uploadId: post.uploadId }).lean();
        if (!row) throw error;
        return { post: toPost(row), created: false };
      }
    },
  };
}
