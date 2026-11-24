import { Router } from 'express'
import { randomUUID } from 'node:crypto'
import { channelIds, messagesByChannel } from '../data/messages.js'

const router = Router()

function sendUnknownChannel(response, channelId) {
  return response.status(404).json({
    error: {
      code: 'CHANNEL_NOT_FOUND',
      message: `Unknown channel: ${channelId}.`,
    },
  })
}

router.get('/:channelId/messages', (request, response) => {
  const { channelId } = request.params

  if (!channelIds.includes(channelId)) {
    return sendUnknownChannel(response, channelId)
  }

  return response.json(messagesByChannel[channelId])
})

router.post('/:channelId/messages', (request, response) => {
  const { channelId } = request.params

  if (!channelIds.includes(channelId)) {
    return sendUnknownChannel(response, channelId)
  }

  const payload = request.body
  const expectedKeys = ['author', 'text']
  const keys = payload && typeof payload === 'object' && !Array.isArray(payload)
    ? Object.keys(payload)
    : []

  if (
    keys.length !== expectedKeys.length
    || keys.some((key) => !expectedKeys.includes(key))
    || typeof payload?.author !== 'string'
    || typeof payload?.text !== 'string'
  ) {
    return response.status(400).json({
      error: {
        code: 'INVALID_PAYLOAD',
        message: 'Body must contain only string fields "author" and "text".',
      },
    })
  }

  const author = payload.author.trim()
  const text = payload.text.trim()

  if (!author || author.length > 40 || !text || text.length > 500) {
    return response.status(400).json({
      error: {
        code: 'INVALID_PAYLOAD',
        message: 'Author must be 1–40 characters and text must be 1–500 characters.',
      },
    })
  }

  const message = {
    id: `${channelId}-${randomUUID()}`,
    channelId,
    author,
    text,
  }

  messagesByChannel[channelId].push(message)
  return response.status(201).json(message)
})

export default router
