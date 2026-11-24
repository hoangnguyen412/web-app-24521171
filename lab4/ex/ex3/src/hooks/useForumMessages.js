import { useEffect, useState } from 'react'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001'

export function useForumMessages(channelId, apiBaseUrl = API_BASE_URL) {
  const apiUrl = apiBaseUrl.replace(/\/+$/, '')
  const [requestState, setRequestState] = useState({
    channelId,
    apiBaseUrl,
    messages: [],
    loading: Boolean(channelId),
    error: null,
  })

  useEffect(() => {
    if (!channelId) {
      setRequestState({ channelId, apiBaseUrl, messages: [], loading: false, error: null })
      return undefined
    }

    const controller = new AbortController()
    setRequestState({ channelId, apiBaseUrl, messages: [], loading: true, error: null })

    async function loadMessages() {
      try {
        const response = await fetch(
          `${apiUrl}/api/channels/${encodeURIComponent(channelId)}/messages`,
          { signal: controller.signal },
        )

        if (!response.ok) {
          const body = await response.json().catch(() => null)
          throw new Error(body?.error?.message || `Request failed (${response.status}).`)
        }

        const messages = await response.json()
        if (!Array.isArray(messages)) {
          throw new Error('The API response was not a message list.')
        }

        if (!controller.signal.aborted) {
          setRequestState({ channelId, apiBaseUrl, messages, loading: false, error: null })
        }
      } catch (error) {
        if (controller.signal.aborted) {
          return
        }

        if (error instanceof Error && error.name === 'AbortError') {
          setRequestState({ channelId, apiBaseUrl, messages: [], loading: false, error: null })
          return
        }

        setRequestState({
          channelId,
          apiBaseUrl,
          messages: [],
          loading: false,
          error: error instanceof Error ? error.message : 'Unable to load messages.',
        })
      }
    }

    loadMessages()
    return () => controller.abort()
  }, [channelId, apiBaseUrl, apiUrl])

  if (requestState.channelId !== channelId || requestState.apiBaseUrl !== apiBaseUrl) {
    return { messages: [], loading: Boolean(channelId), error: null }
  }

  return {
    messages: requestState.messages,
    loading: requestState.loading,
    error: requestState.error,
  }
}
