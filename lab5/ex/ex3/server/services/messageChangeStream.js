import Pusher from 'pusher'
import { Message } from '../models/Message.js'

export function createPusherClient(env = process.env) {
  const { PUSHER_APP_ID, PUSHER_KEY, PUSHER_SECRET, PUSHER_CLUSTER } = env
  if (![PUSHER_APP_ID, PUSHER_KEY, PUSHER_SECRET, PUSHER_CLUSTER].every(Boolean)) return null
  return new Pusher({ appId: PUSHER_APP_ID, key: PUSHER_KEY, secret: PUSHER_SECRET, cluster: PUSHER_CLUSTER, useTLS: true })
}

export function startMessageChangeStream({ MessageModel = Message, pusher = createPusherClient(), logger = console } = {}) {
  if (!pusher) {
    logger.warn('Pusher is not configured; MongoDB messages will persist but will not be broadcast.')
    return null
  }

  const stream = MessageModel.watch([{ $match: { operationType: 'insert' } }])
  stream.on('change', async (change) => {
    const message = change.fullDocument
    if (!message) return
    try {
      await pusher.trigger(`room-${message.roomId}`, 'chat-message', {
        _id: String(message._id),
        roomId: message.roomId,
        senderUid: message.senderUid,
        senderName: message.senderName,
        role: message.role,
        text: message.text,
        createdAt: message.createdAt,
        updatedAt: message.updatedAt,
      })
    } catch (error) { logger.error('Could not broadcast inserted chat message:', error.message) }
  })
  stream.on('error', (error) => logger.error('MongoDB message Change Stream error:', error.message))
  return stream
}
