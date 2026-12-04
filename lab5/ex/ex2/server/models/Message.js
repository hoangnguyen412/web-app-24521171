import mongoose from 'mongoose'

const messageSchema = new mongoose.Schema({
  roomId: { type: String, required: true, trim: true, index: true },
  senderUid: { type: String, required: true, trim: true },
  senderName: { type: String, required: true, trim: true, maxlength: 120 },
  role: { type: String, enum: ['user', 'agent'], default: 'user', required: true },
  text: { type: String, required: true, trim: true, maxlength: 2000 },
}, { timestamps: true })

messageSchema.index({ roomId: 1, createdAt: 1 })

export const Message = mongoose.models.Message || mongoose.model('Message', messageSchema)
