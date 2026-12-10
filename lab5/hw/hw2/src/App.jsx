import { useEffect, useState } from 'react';
import { createTools, registerTools } from './agent/webmcpRegistry.js';

export default function App() {
  const [data, setData] = useState({ items: [], page: 1, total: 0 });
  const [notice, setNotice] = useState('');
  const [draft, setDraft] = useState(null);
  const [chat, setChat] = useState('');
  const [messages, setMessages] = useState([]);
  const [selected, setSelected] = useState(null);
  async function fetchJson(path) { const response = await fetch(path); if (!response.ok) throw new Error(`HTTP ${response.status}`); return response.json(); }
  useEffect(() => { const controller = new AbortController(); fetch('/api/v2/reels?page=1&limit=10', { signal: controller.signal }).then(r => r.json()).then(setData).catch(error => { if (!controller.signal.aborted) setNotice(error.message); }); return () => controller.abort(); }, []);
  useEffect(() => {
    const tools = createTools({ fetchJson, stage: setDraft, requestConsent: async ({ prompt, client }) => {
      if (typeof client?.requestUserInteraction === 'function') return client.requestUserInteraction({ type: 'confirm', prompt });
      return window.confirm(prompt); // Explicit browser dialog on newer API; no staging if denied.
    } });
    try { const registration = registerTools({ tools }); setNotice(registration.supported ? 'WebMCP tools registered' : 'WebMCP unavailable; manual viewer remains usable'); return registration.cleanup; }
    catch { setNotice('WebMCP registration failed; manual viewer remains usable'); }
  }, []);
  function sendChat(event) { event.preventDefault(); const value = chat.trim().slice(0, 1000); if (!value) return; setMessages(old => [...old, value]); setChat(''); }
  return <div className="shell"><header><span className="eyebrow">LAB 05 / HOMEWORK 02</span><h1>Evidence, with context.</h1><p>Human viewer + browser-agent toolkit. All bundled clips and telemetry are <strong>DEMO</strong>.</p></header><main className="columns"><section aria-label="Evidence viewer"><h2>Evidence archive</h2><p className="muted">{data.total} synthetic clips · page {data.page}</p><div className="cards">{data.items.map(reel => <article key={reel._id} className="card"><span className="badge">DEMO · NOT EVIDENCE</span><h3>{reel.title}</h3><p>{reel.player} / {reel.stage}</p><p>Source {reel.sourceFps} fps · HUD {reel.telemetry.fps} fps · recoil {reel.telemetry.verticalRecoilDeg}° · sync {reel.telemetry.syncOffsetMs} ms</p><button onClick={() => setSelected(reel)}>Inspect clip</button></article>)}</div>{selected && <div className="detail"><h3>{selected.title}</h3><video controls playsInline src={selected.videoSrc} aria-label={`Synthetic video for ${selected.title}`} /><p>{selected.provenance.video} {selected.provenance.telemetry}</p></div>}</section><section aria-label="Chat copilot"><h2>Chat copilot</h2><p className="muted">Local notes only. Chat text is untrusted and never runs tools.</p><div className="chat" aria-live="polite">{messages.map((message, i) => <p key={i}>{message}</p>)}</div><form onSubmit={sendChat}><label htmlFor="chat">Your note</label><textarea id="chat" maxLength={1000} value={chat} onChange={e => setChat(e.target.value)} /><button type="submit">Add note</button></form><p role="status">{notice}</p>{draft && <aside className="draft"><h3>Staged draft</h3><p>{draft.verifiedData.summary}</p><p>No appeal was published.</p></aside>}</section></main></div>;
}
