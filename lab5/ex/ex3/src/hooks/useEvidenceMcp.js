import { useEffect, useRef, useState } from 'react'
import { queryEvidenceClips } from '../data/evidenceClips'

function getModelContext() {
  return typeof navigator !== 'undefined' ? navigator.modelContext : undefined
}

/** Registers read-only evidence search and user-confirmed message tools when supported. */
export function useEvidenceMcp({ clips, onSendSupportMessage }) {
  const latest = useRef({ clips, onSendSupportMessage })
  const [available, setAvailable] = useState(false)
  const [notice, setNotice] = useState('')
  useEffect(() => { latest.current = { clips, onSendSupportMessage } }, [clips, onSendSupportMessage])

  useEffect(() => {
    const modelContext = getModelContext()
    if (!modelContext?.registerTool || !modelContext?.unregisterTool) {
      setAvailable(false)
      setNotice('WebMCP is unavailable in this browser. Chat and manual evidence browsing still work.')
      return undefined
    }
    const registered = []
    try {
      modelContext.registerTool({
        name: 'searchEvidenceClips',
        description: 'Search evidence clips and FPS telemetry by player name.',
        parameters: { type: 'object', properties: { player: { type: 'string', description: 'Player name to search for' } }, required: ['player'], additionalProperties: false },
        readOnlyHint: true,
        execute: async ({ player }) => queryEvidenceClips(latest.current.clips, player),
      })
      registered.push('searchEvidenceClips')
      modelContext.registerTool({
        name: 'sendSupportMessage',
        description: 'Send a support message to the selected authenticated chat room after explicit user confirmation.',
        parameters: { type: 'object', properties: { roomId: { type: 'string' }, message: { type: 'string', maxLength: 2000 } }, required: ['roomId', 'message'], additionalProperties: false },
        execute: async ({ roomId, message }) => {
          const requestUserInteraction = getModelContext()?.requestUserInteraction
          if (typeof requestUserInteraction !== 'function') throw new Error('This browser cannot request user approval; no message was sent.')
          const approved = await requestUserInteraction({ type: 'confirm', prompt: `Send this message to room ${roomId}?\n\n${message}` })
          if (!approved) throw new Error('Message canceled by user; no request was sent.')
          return latest.current.onSendSupportMessage(roomId, message)
        },
      })
      registered.push('sendSupportMessage')
      setAvailable(true)
      setNotice('WebMCP tools are available. Sending a message always asks for your approval.')
    } catch {
      for (const name of registered) modelContext.unregisterTool(name)
      setAvailable(false)
      setNotice('WebMCP tool registration failed. Chat and manual evidence browsing still work.')
      return undefined
    }
    return () => { for (const name of registered) modelContext.unregisterTool(name) }
  }, [])

  return { available, notice }
}
