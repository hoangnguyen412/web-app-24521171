import express from 'express'
import { Profile, Swipe } from './models.js'

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const isUuid = value => typeof value === 'string' && uuid.test(value)
const types = ['LIKE', 'PASS', 'SUPER_LIKE']
const locks = new Map()

// Serialize writes for each demo session, including requests from multiple tabs.
async function withSession(sessionId, operation) {
  const previous = locks.get(sessionId) || Promise.resolve()
  const current = previous.catch(() => {}).then(operation)
  locks.set(sessionId, current)
  try { return await current } finally {
    if (locks.get(sessionId) === current) locks.delete(sessionId)
  }
}

export const app = express()
app.use(express.json({ limit: '8kb' }))

app.get('/api/profiles', async (_req, res) => {
  const profiles = await Profile.find().sort({ order: 1, _id: 1 }).lean()
  res.json(profiles)
})

app.get('/api/swipes', async (req, res) => {
  if (!isUuid(req.query.sessionId)) return res.status(400).json({ error: 'Invalid sessionId' })
  const history = await Swipe.find({ sessionId: req.query.sessionId }).sort({ position: 1 }).lean()
  res.json(history)
})

app.post('/api/swipe', async (req, res, next) => {
  try {
    const { id, sessionId, profileId, type } = req.body || {}
    if (!isUuid(id) || !isUuid(sessionId) || typeof profileId !== 'string' || !types.includes(type)) {
      return res.status(400).json({ error: 'Valid id, sessionId, profileId and type are required' })
    }
    await withSession(sessionId, async () => {
      const existing = await Swipe.findById(id).lean()
      if (existing) {
        if (existing.sessionId !== sessionId || existing.profileId !== profileId || existing.type !== type) {
          return res.status(409).json({ error: 'Operation id already used' })
        }
        return res.status(200).json(existing)
      }
      const [profiles, history] = await Promise.all([
        Profile.find().sort({ order: 1, _id: 1 }).lean(),
        Swipe.find({ sessionId }).sort({ position: 1 }).lean(),
      ])
      const used = new Set(history.map(item => item.profileId))
      const first = profiles.find(profile => !used.has(profile._id))
      if (!profiles.some(profile => profile._id === profileId)) {
        return res.status(400).json({ error: 'Unknown profile' })
      }
      if (first?._id !== profileId) return res.status(409).json({ error: 'Deck changed. Reload before swiping.' })
      const record = await Swipe.create({ _id: id, sessionId, profileId, type, position: history.length })
      res.status(201).json(record)
    })
  } catch (err) {
    if (err.name === 'ValidationError') return res.status(400).json({ error: err.message })
    if (err.code === 11000) return res.status(409).json({ error: 'Deck changed. Reload before swiping.' })
    next(err)
  }
})

app.delete('/api/swipe/:id', async (req, res) => {
  const { sessionId } = req.query
  if (!isUuid(sessionId) || !isUuid(req.params.id)) return res.status(400).json({ error: 'Invalid id or sessionId' })
  await withSession(sessionId, async () => {
    const last = await Swipe.findOne({ sessionId }).sort({ position: -1 }).lean()
    if (!last || last._id !== req.params.id) return res.status(409).json({ error: 'Only the latest swipe can be undone. Reload the deck.' })
    await Swipe.deleteOne({ _id: last._id, sessionId })
    res.status(204).end()
  })
})

app.use('/api', (_req, res) => res.status(404).json({ error: 'API route not found' }))
app.use((err, _req, res, _next) => {
  const status = err.type === 'entity.parse.failed' ? 400 : err.status === 413 ? 413 : 500
  res.status(status).json({ error: status === 400 ? 'Invalid JSON' : status === 413 ? 'Request too large' : 'Database request failed. Please reload and retry.' })
})
