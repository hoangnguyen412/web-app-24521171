import mongoose from 'mongoose';

const { Schema } = mongoose;
const evidenceReelSchema = new Schema({
  _id: String, player: { type: String, required: true }, stage: { type: String, required: true },
  title: { type: String, required: true }, videoSrc: { type: String, required: true },
  sourceFps: { type: Number, required: true }, telemetry: {
    fps: Number, verticalRecoilDeg: Number, syncOffsetMs: Number,
  }, provenance: { kind: String, video: String, telemetry: String },
  endorsements: { type: Number, default: 0, min: 0 },
}, { versionKey: false });

const appealSignatureSchema = new Schema({
  reelId: { type: String, required: true, ref: 'EvidenceReel' },
  voterHash: { type: String, required: true },
}, { timestamps: true, versionKey: false });
appealSignatureSchema.index({ reelId: 1, voterHash: 1 }, { unique: true });

export const EvidenceReel = mongoose.model('EvidenceReel', evidenceReelSchema);
export const AppealSignature = mongoose.model('AppealSignature', appealSignatureSchema);
