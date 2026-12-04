import { useCallback, useEffect, useRef, useState } from 'react'
import { useAuth } from '../auth/AuthProvider'
import { apiRequest } from '../lib/api'
import { useRealtimeRoom } from '../hooks/useRealtimeRoom'

const rooms = [
  { id: 'general', label: 'General' },
  { id: 'justice-for-himass-tanvuu', label: 'Himass & TanVuu' },
]

function addUnique(current, message) {
  return current.some((item) => item._id === message._id) ? current : [...current, message]
}

function mergeMessages(history, liveMessages) {
  const messagesById = new Map(history.map((message) => [message._id, message]))
  liveMessages.forEach((message) => {
    if (!messagesById.has(message._id)) messagesById.set(message._id, message)
  })
  return [...messagesById.values()].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
}

function formatTime(value) {
  return new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' }).format(new Date(value))
}

export default function ChatRoom() {
  const { user, logOut } = useAuth()
  const [roomId, setRoomId] = useState(rooms[0].id)
  const [messages, setMessages] = useState([])
  const [draft, setDraft] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const bottomRef = useRef(null)

  const receiveMessage = useCallback((message) => {
    if (message.roomId === roomId) setMessages((current) => addUnique(current, message))
  }, [roomId])
  const connectionState = useRealtimeRoom(roomId, receiveMessage)

  useEffect(() => {
    const controller = new AbortController()
    setMessages([])
    setLoading(true)
    setError('')
    apiRequest(`/api/v2/rooms/${encodeURIComponent(roomId)}/messages`, user, { signal: controller.signal })
      .then((items) => { if (!controller.signal.aborted) setMessages((current) => mergeMessages(items, current)) })
      .catch((requestError) => { if (!controller.signal.aborted) setError(requestError.message) })
      .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [roomId, user])

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [messages])

  async function send(event) {
    event.preventDefault()
    const text = draft.trim()
    if (!text || sending) return
    setSending(true)
    setError('')
    try {
      const created = await apiRequest(`/api/v2/rooms/${encodeURIComponent(roomId)}/messages`, user, {
        method: 'POST', body: JSON.stringify({ text }),
      })
      setMessages((current) => addUnique(current, created))
      setDraft('')
    } catch (requestError) { setError(requestError.message) }
    finally { setSending(false) }
  }

  const statusLabel = connectionState === 'connected' ? 'LIVE' : connectionState === 'unconfigured' ? 'PUSHER NOT CONFIGURED' : connectionState.toUpperCase()

  return (
    <main className="chat-shell">
      <aside className="room-sidebar">
        <a className="brand" href="#top"><span className="brand-mark">S3</span><span>FIELDNOTES<small>REALTIME ROOMS</small></span></a>
        <p className="sidebar-label">YOUR ROOMS</p>
        <nav className="room-list" aria-label="Chat rooms">
          {rooms.map((room) => <button type="button" key={room.id} className={roomId === room.id ? 'selected' : ''} onClick={() => setRoomId(room.id)}><span className="room-dot" />{room.label}<span className="room-arrow">›</span></button>)}
        </nav>
        <div className="sidebar-profile"><img src={user.photoURL || ''} alt="" /><span>{user.displayName || user.email}<small>VERIFIED ACCOUNT</small></span><button type="button" onClick={() => logOut()} aria-label="Sign out">↗</button></div>
      </aside>

      <section className="chat-main" aria-label="Room conversation">
        <header className="chat-header"><div><p className="eyebrow">OPEN CONVERSATION / 0{rooms.findIndex((room) => room.id === roomId) + 1}</p><h1>{rooms.find((room) => room.id === roomId)?.label}</h1></div><span className={`connection-pill ${connectionState === 'connected' ? 'online' : ''}`}><i />{statusLabel}</span></header>
        <div className="chat-context"><span>COMMUNITY EVIDENCE ROOM</span><span>Be respectful · Keep discussion grounded in the record</span></div>
        {error && <p className="chat-error" role="alert">{error}</p>}
        <div className="message-list" aria-live="polite" aria-relevant="additions text">
          {loading && <p className="message-state" role="status">Loading room history…</p>}
          {!loading && messages.length === 0 && <p className="message-state" role="status">No messages yet. Start the conversation.</p>}
          {messages.map((message) => {
            const ownMessage = message.senderUid === user.uid
            return <article key={message._id} className={`message ${ownMessage ? 'own-message' : ''}`}>
              <div className="message-avatar">{(message.senderName || '?').slice(0, 1).toUpperCase()}</div>
              <div className="message-body"><div className="message-meta"><strong>{ownMessage ? 'You' : message.senderName}</strong><span>{message.role}</span><time dateTime={message.createdAt}>{formatTime(message.createdAt)}</time></div><p>{message.text}</p></div>
            </article>
          })}
          <div ref={bottomRef} />
        </div>
        <form className="composer" onSubmit={send}>
          <label className="sr-only" htmlFor="chat-message">Write a message</label>
          <textarea id="chat-message" rows="1" maxLength="2000" placeholder="Share a thoughtful note…" value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); event.currentTarget.form.requestSubmit() } }} />
          <div className="composer-footer"><span>ENTER TO SEND · SHIFT + ENTER FOR A NEW LINE</span><button type="submit" disabled={!draft.trim() || sending}>{sending ? 'Sending…' : 'Send message'} <span aria-hidden="true">↗</span></button></div>
        </form>
      </section>
      <footer className="chat-footer"><span>CONNECTION / {connectionState.toUpperCase()}</span><span>Room data is stored securely · Signed in with Firebase</span></footer>
    </main>
  )
}
