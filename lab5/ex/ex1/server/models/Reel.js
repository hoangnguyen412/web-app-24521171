import mongoose from 'mongoose'

const reelSchema = new mongoose.Schema({
  player: { type: String, required: true, trim: true },
  title: { type: String, required: true, trim: true },
  caption: { type: String, required: true, trim: true },
  map: { type: String, required: true, trim: true },
  round: { type: String, required: true, trim: true },
  tint: { type: String, required: true, trim: true },
  video: { type: String, required: true, trim: true },
  endorsements: { type: Number, default: 0, min: 0, validate: Number.isFinite },
}, { timestamps: true })

export const Reel = mongoose.models.Reel || mongoose.model('Reel', reelSchema)
