import mongoose from 'mongoose'
import { grounds } from '../../shared/appeals/contracts.js'

const dossierSchema = new mongoose.Schema({
  _id: String, playerName: String, initials: String, caseId: String, teamLabel: String, category: String,
  sanctionDays: { type: Number, required: true, min: 0 }, deadlineEpochMs: { type: Number, required: true },
  summary: String, ruleRef: String,
  comparisons: [{ _id: false, id: String, label: String, referenceDays: Number, rationale: String }],
  evidence: [{ _id: false, id: String, title: String, kind: String, description: String }],
  timeline: [{ _id: false, id: String, title: String, detail: String }],
}, { versionKey: false })
const appealSchema = new mongoose.Schema({
  _id: String, sessionId: { type: String, required: true }, playerId: { type: String, ref: 'Dossier', required: true },
  appellantName: { type: String, required: true, minlength: 2, maxlength: 80 }, email: { type: String, required: true, maxlength: 254 },
  grounds: { type: String, enum: Object.keys(grounds), required: true },
  statement: { type: String, required: true, minlength: 50, maxlength: 3000 }, evidenceUrl: String,
  consent: { type: Boolean, required: true }, status: { type: String, enum: ['RECEIVED'], default: 'RECEIVED' },
}, { timestamps: true, versionKey: false })
appealSchema.index({ sessionId: 1, playerId: 1 }, { unique: true })
export const Dossier = mongoose.model('Dossier', dossierSchema)
export const Appeal = mongoose.model('Appeal', appealSchema)
