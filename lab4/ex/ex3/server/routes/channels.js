import { Router } from 'express'
import { messagesByChannel } from '../data/messages.js'

const router = Router()

router.get('/:channelId/messages', (request, response) => {
  const messages = messagesByChannel[request.params.channelId]

  if (!messages) {
    return response.status(404).json({
      error: {
        code: 'CHANNEL_NOT_FOUND',
        message: `Unknown channel: ${request.params.channelId}.`,
      },
    })
  }

  return response.json(messages)
})

export default router
