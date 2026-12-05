import mongoose from 'mongoose'

const profileSchema = new mongoose.Schema({
  _id: String,
  name: { type: String, required: true },
  age: { type: Number, required: true, min: 18 },
  occupation: String,
  bio: String,
  interests: [String],
  color: String,
  emoji: String,
  order: { type: Number, required: true },
}, { versionKey: false })

const swipeSchema = new mongoose.Schema({
  _id: String,
  sessionId: { type: String, required: true },
  profileId: { type: String, required: true, ref: 'Profile' },
  type: { type: String, enum: ['LIKE', 'PASS', 'SUPER_LIKE'], required: true },
  position: { type: Number, required: true, min: 0 },
}, { timestamps: true, versionKey: false })
swipeSchema.index({ sessionId: 1, position: 1 }, { unique: true })
swipeSchema.index({ sessionId: 1, profileId: 1 }, { unique: true })

export const Profile = mongoose.model('Profile', profileSchema)
export const Swipe = mongoose.model('Swipe', swipeSchema)
