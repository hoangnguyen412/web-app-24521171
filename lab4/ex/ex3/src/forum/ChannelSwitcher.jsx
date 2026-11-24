import React, { useState } from 'react'
import { useForumMessages } from '../hooks/useForumMessages'

const channels = [
  { id: 'nasa', label: 'NASA' },
  { id: 'esports-tribunal', label: 'Esports Tribunal' },
  { id: 'notNasa', label: 'Not NASA' },
]

export default function ChannelSwitcher() {
  const [channelId, setChannelId] = useState('nasa')
  const { messages, loading, error } = useForumMessages(channelId)
  const channelLabel = channels.find((channel) => channel.id === channelId)?.label

  return (
    <section className="forum-page" aria-labelledby="forum-title">
      <p className="eyebrow">SPRINT 3 · EXPRESS API</p>
      <h1 id="forum-title">Live channel messages</h1>
      <p className="forum-intro">Messages load from the Exercise 3 backend for the selected channel.</p>

      <div className="channel-control">
        <label htmlFor="forum-channel">Channel</label>
        <select
          id="forum-channel"
          value={channelId}
          onChange={(event) => setChannelId(event.target.value)}
        >
          {channels.map((channel) => (
            <option key={channel.id} value={channel.id}>{channel.label}</option>
          ))}
        </select>
      </div>

      {loading && <p className="forum-status" role="status" aria-live="polite">Loading {channelLabel} messages…</p>}
      {error && <p className="forum-error" role="alert">Could not load messages: {error}</p>}
      {!loading && !error && messages.length === 0 && (
        <p className="forum-status" role="status">No messages in this channel yet.</p>
      )}
      {!loading && !error && messages.length > 0 && (
        <dl className="forum-messages">
          {messages.map((message) => (
            <React.Fragment key={message.id}>
              <dt>{message.author}</dt>
              <dd>{message.text}</dd>
            </React.Fragment>
          ))}
        </dl>
      )}
    </section>
  )
}
