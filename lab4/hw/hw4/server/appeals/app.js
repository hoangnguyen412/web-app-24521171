import express from 'express'
import { Appeal, Dossier } from './models.js'
import { isUuid, normalizeAppeal, validateAppeal } from '../../shared/appeals/contracts.js'

export const app = express()
app.use(express.json({ limit: '16kb' }))
app.get('/api/time', (_req, res) => { res.set('Cache-Control', 'no-store'); res.json({ serverNowMs: Date.now() }) })
app.get('/api/dossiers', async (_req, res) => res.json(await Dossier.find().sort({ _id: 1 }).lean()))
app.get('/api/dossiers/:playerId', async (req, res) => {
  const dossier = await Dossier.findById(req.params.playerId).lean()
  if (!dossier) return res.status(404).json({ error: 'Không tìm thấy hồ sơ.' })
  res.json(dossier)
})
app.get('/api/dossiers/:playerId/appeals', async (req, res) => {
  if (!isUuid(req.query.sessionId)) return res.status(400).json({ error: 'sessionId không hợp lệ.' })
  res.set('Cache-Control', 'no-store')
  res.json(await Appeal.find({ sessionId: req.query.sessionId, playerId: req.params.playerId }).sort({ createdAt: -1 }).lean())
})
app.post('/api/appeals', async (req, res, next) => {
  try {
    const { id, sessionId, playerId } = req.body || {}
    const values = normalizeAppeal(req.body)
    const errors = validateAppeal(values)
    if (!isUuid(id) || !isUuid(sessionId) || typeof playerId !== 'string') return res.status(400).json({ error: 'Mã thao tác, phiên hoặc hồ sơ không hợp lệ.' })
    if (Object.keys(errors).length) return res.status(400).json({ error: 'Kiểm tra các trường trong đơn.', errors })
    const existing = await Appeal.findById(id).lean()
    if (existing) {
      const same = existing.sessionId === sessionId && existing.playerId === playerId && Object.keys(values).every(key => existing[key] === values[key])
      return same ? res.json(existing) : res.status(409).json({ error: 'Mã thao tác đã được dùng cho nội dung khác.' })
    }
    const dossier = await Dossier.findById(playerId).lean()
    if (!dossier) return res.status(404).json({ error: 'Không tìm thấy hồ sơ.' })
    if (Date.now() >= dossier.deadlineEpochMs) return res.status(410).json({ error: 'Đã hết hạn tiếp nhận kháng nghị.' })
    const record = await Appeal.create({ _id: id, sessionId, playerId, ...values, status: 'RECEIVED' })
    res.status(201).json(record)
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ error: 'Phiên này đã có đơn cho hồ sơ. Tải lại để xem kết quả.' })
    if (error.name === 'ValidationError') return res.status(400).json({ error: 'Dữ liệu đơn không hợp lệ.' })
    next(error)
  }
})
app.use('/api', (_req, res) => res.status(404).json({ error: 'API không tồn tại.' }))
app.use((error, _req, res, _next) => {
  const status = error.type === 'entity.parse.failed' ? 400 : error.status === 413 ? 413 : 500
  res.status(status).json({ error: status === 400 ? 'JSON không hợp lệ.' : status === 413 ? 'Nội dung quá lớn.' : 'Không thể xử lý dữ liệu. Vui lòng thử lại.' })
})
