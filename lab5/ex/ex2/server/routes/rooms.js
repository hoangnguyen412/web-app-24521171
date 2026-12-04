import { Router } from 'express'
import { Message } from '../models/Message.js'
import authenticate from '../middleware/verifyFirebaseToken.js'

const ROOM_ID = /^[a-z0-9-]{1,80}$/i

function serialize(message) {
  return {
    _id: String(message._id),
    roomId: message.roomId,
    senderUid: message.senderUid,
    senderName: message.senderName,
    role: message.role,
    text: message.text,
    createdAt: message.createdAt,
    updatedAt: message.updatedAt,
  }
}

export function createRoomRouter({ MessageModel = Message, authMiddleware = authenticate } = {}) {
  const router = Router()

  router.get('/:roomId/messages', authMiddleware, async (req, res, next) => {
    if (!ROOM_ID.test(req.params.roomId)) return res.status(400).json({ error: { code: 'INVALID_ROOM', message: 'Room id is invalid.' } })
    try {
      const messages = await MessageModel.find({ roomId: req.params.roomId }).sort({ createdAt: 1 }).limit(100).lean()
      return res.json(messages.map(serialize))
    } catch (error) { return next(error) }
  })

  router.post('/:roomId/messages', authMiddleware, async (req, res, next) => {
    if (!ROOM_ID.test(req.params.roomId)) return res.status(400).json({ error: { code: 'INVALID_ROOM', message: 'Room id is invalid.' } })
    const body = req.body
    if (!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).some((key) => key !== 'text')) {
      return res.status(400).json({ error: { code: 'INVALID_PAYLOAD', message: 'Body may contain only a text field.' } })
    }
    if (typeof body.text !== 'string' || !body.text.trim() || body.text.trim().length > 2000) {
      return res.status(400).json({ error: { code: 'INVALID_PAYLOAD', message: 'Message text must contain 1–2000 characters.' } })
    }
    try {
      const created = await MessageModel.create({
        roomId: req.params.roomId,
        senderUid: req.user.uid,
        senderName: req.user.name,
        role: 'user',
        text: body.text.trim(),
      })
      return res.status(201).json(serialize(created))
    } catch (error) { return next(error) }
  })

  return router
}

export default createRoomRouter()
