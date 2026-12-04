import { useEffect, useRef, useState } from 'react'
import Pusher from 'pusher-js'

const PUSHER_KEY = import.meta.env.VITE_PUSHER_KEY
const PUSHER_CLUSTER = import.meta.env.VITE_PUSHER_CLUSTER

export function useRealtimeRoom(roomId, onMessage) {
  const callbackRef = useRef(onMessage)
  const [connectionState, setConnectionState] = useState(!PUSHER_KEY || !PUSHER_CLUSTER ? 'unconfigured' : 'disconnected')

  useEffect(() => { callbackRef.current = onMessage }, [onMessage])

  useEffect(() => {
    if (!roomId || !PUSHER_KEY || !PUSHER_CLUSTER) {
      return undefined
    }

    const client = new Pusher(PUSHER_KEY, { cluster: PUSHER_CLUSTER, forceTLS: true })
    const channelName = `room-${roomId}`
    const channel = client.subscribe(channelName)
    const handleMessage = (message) => callbackRef.current?.(message)
    const handleSubscription = () => setConnectionState('connected')
    const handleSubscriptionError = () => setConnectionState('error')
    const handleStateChange = ({ current }) => setConnectionState(current)

    channel.bind('chat-message', handleMessage)
    channel.bind('pusher:subscription_succeeded', handleSubscription)
    channel.bind('pusher:subscription_error', handleSubscriptionError)
    client.connection.bind('state_change', handleStateChange)

    return () => {
      channel.unbind('chat-message', handleMessage)
      channel.unbind('pusher:subscription_succeeded', handleSubscription)
      channel.unbind('pusher:subscription_error', handleSubscriptionError)
      client.connection.unbind('state_change', handleStateChange)
      client.unsubscribe(channelName)
      client.disconnect()
    }
    // The connection lifecycle is intentionally keyed to roomId only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId])

  return connectionState
}
