import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "../auth/AuthContext.js";
import { apiRequest } from "../lib/api.js";
import { useRealtimeRoom } from "../hooks/useRealtimeRoom.js";
import { ROOMS, mergeMessages } from "../lib/chat.js";
import "../styles/ChatWorkspace.css";
export default function ChatRoom() {
  const { user, logOut } = useAuth();
  const [roomId, setRoomId] = useState(ROOMS[0].id),
    [drawerOpen, setDrawerOpen] = useState(false);
  const [messages, setMessages] = useState([]),
    [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true),
    [sending, setSending] = useState(false),
    [error, setError] = useState("");
  const headingRef = useRef(null);
  const currentRoomRef = useRef(roomId);
  const receive = useCallback(
    (message) => {
      if (message.roomId === roomId)
        setMessages((current) => mergeMessages(current, [message]));
    },
    [roomId],
  );
  const connection = useRealtimeRoom(roomId, user, receive);
  useEffect(() => {
    const controller = new AbortController();
    apiRequest(`/api/v2/rooms/${roomId}/messages`, user, {
      signal: controller.signal,
    })
      .then((history) => {
        if (!controller.signal.aborted)
          setMessages((current) => mergeMessages(history, current));
      })
      .catch((cause) => {
        if (!controller.signal.aborted) setError(cause.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [roomId, user]);
  function switchRoom(next) {
    currentRoomRef.current = next;
    setRoomId(next);
    setMessages([]);
    setLoading(true);
    setError("");
    setDrawerOpen(false);
    requestAnimationFrame(() => headingRef.current?.focus());
  }
  async function send(event) {
    event.preventDefault();
    const text = draft.trim(),
      targetRoom = roomId;
    if (!text || sending) return;
    setSending(true);
    setError("");
    try {
      const message = await apiRequest(
        `/api/v2/rooms/${targetRoom}/messages`,
        user,
        { method: "POST", body: JSON.stringify({ text }) },
      );
      if (currentRoomRef.current === targetRoom)
        setMessages((current) => mergeMessages(current, [message]));
      setDraft("");
    } catch (cause) {
      setError(cause.message);
    } finally {
      setSending(false);
    }
  }
  const active = ROOMS.find((room) => room.id === roomId);
  return (
    <main className="chat-workspace-container">
      <div className="chat-workspace">
        <aside className="chat-drawer" aria-label="Rooms">
          <div className="brand">
            <span className="brand-mark">S3</span>
            <span>
              FIELDNOTES<small>LIVE ROOMS</small>
            </span>
          </div>
          <p className="eyebrow">YOUR ROOMS</p>
          <nav aria-label="Chat rooms">
            {ROOMS.map((room) => (
              <button
                type="button"
                key={room.id}
                className={room.id === roomId ? "active" : ""}
                aria-current={room.id === roomId ? "page" : undefined}
                onClick={() => switchRoom(room.id)}
              >
                {room.label}
              </button>
            ))}
          </nav>
          <div className="profile">
            <span>{user.displayName || user.email}</span>
            <button type="button" onClick={logOut}>
              Sign out
            </button>
          </div>
        </aside>
        <section className="conversation" aria-label="Room conversation">
          <header className="chat-header">
            <div>
              <p className="eyebrow">ROOM / {active.id}</p>
              <h1 ref={headingRef} tabIndex={-1}>
                {active.label}
              </h1>
              <p>{active.detail}</p>
            </div>
            <div className="header-actions">
              <button
                type="button"
                className="drawer-toggle"
                aria-controls="room-drawer-mobile"
                aria-expanded={drawerOpen}
                onClick={() => setDrawerOpen((value) => !value)}
              >
                Rooms
              </button>
              <span className="connection-pill">{connection}</span>
            </div>
          </header>
          <nav
            id="room-drawer-mobile"
            className="mobile-drawer"
            aria-label="Mobile chat rooms"
            data-open={drawerOpen}
          >
            {ROOMS.map((room) => (
              <button
                type="button"
                key={room.id}
                onClick={() => switchRoom(room.id)}
                aria-current={room.id === roomId ? "page" : undefined}
              >
                {room.label}
              </button>
            ))}
          </nav>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <div className="messages" aria-label="Messages" aria-live="polite">
            {loading && <p role="status">Loading messages…</p>}
            {!loading && messages.length === 0 && (
              <p>No messages yet. Start the conversation.</p>
            )}
            {messages.map((message) => (
              <article
                key={message._id}
                className={`bubble ${message.senderUid === user.uid ? "own" : ""}`}
              >
                <div>
                  <strong>
                    {message.senderUid === user.uid
                      ? "You"
                      : message.senderName}
                  </strong>
                  <time dateTime={message.createdAt}>
                    {new Date(message.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </time>
                </div>
                <p>{message.text}</p>
              </article>
            ))}
          </div>
          <form className="composer" onSubmit={send}>
            <label htmlFor="message">Message</label>
            <textarea
              id="message"
              maxLength={2000}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  event.currentTarget.form.requestSubmit();
                }
              }}
            />
            <div>
              <span>Enter to send · Shift+Enter for a new line</span>
              <button type="submit" disabled={!draft.trim() || sending}>
                {sending ? "Sending…" : "Send message"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
