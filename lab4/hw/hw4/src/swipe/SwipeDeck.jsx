import { useCallback, useEffect, useRef, useState } from 'react'
import { getSessionId, request } from './api.js'
import { actionTypes, deriveDeck, gestureDirection } from './deck.js'
import { getAppMode } from './mode.js'

const labels = { LIKE: 'Thích', PASS: 'Bỏ qua', SUPER_LIKE: 'Đặc biệt' }
const keys = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', Backspace: 'undo' }

export default function SwipeDeck() {
  const isDemo = getAppMode() === 'demo'
  const [sessionId] = useState(getSessionId)
  const [profiles, setProfiles] = useState([])
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('Sẵn sàng cho một cuộc gặp mới?')
  const [drag, setDrag] = useState(null)
  const lock = useRef(false)
  const pointer = useRef(null)
  const operation = useRef(null)
  const mounted = useRef(false)
  const { queue, score, likes } = deriveDeck(profiles, history)
  const active = queue[0]

  const load = useCallback(async (signal) => {
    const [nextProfiles, nextHistory] = await Promise.all([
      request('/profiles', { signal }), request(`/swipes?sessionId=${sessionId}`, { signal }),
    ])
    if (signal.aborted || !mounted.current) return
    setProfiles(nextProfiles)
    setHistory(nextHistory)
    setError('')
  }, [sessionId])

  const reload = useCallback(async () => {
    if (lock.current) return
    lock.current = true
    setLoading(true)
    const controller = new AbortController()
    operation.current = controller
    try { await load(controller.signal) } catch (err) {
      if (!controller.signal.aborted && mounted.current) setError(err.message)
    } finally {
      lock.current = false
      if (mounted.current && !controller.signal.aborted) setLoading(false)
    }
  }, [load])

  useEffect(() => {
    mounted.current = true
    const controller = new AbortController()
    setLoading(true)
    load(controller.signal).catch(err => {
      if (!controller.signal.aborted) setError(err.message)
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false)
    })
    return () => {
      mounted.current = false
      controller.abort()
      operation.current?.abort()
    }
  }, [load])

  async function act(direction) {
    if (lock.current || loading || error || (direction === 'undo' ? !history.length : !active)) return
    lock.current = true
    setBusy(true)
    setDrag(null)
    pointer.current = null
    const controller = new AbortController()
    operation.current = controller
    try {
      if (direction === 'undo') {
        const last = history.at(-1)
        await request(`/swipe/${last._id}?sessionId=${sessionId}`, { method: 'DELETE', signal: controller.signal })
        if (mounted.current) { setHistory(previous => previous.slice(0, -1)); setNotice('Đã hoàn tác lượt cuối.') }
      } else {
        const type = actionTypes[direction]
        const record = await request('/swipe', {
          method: 'POST', signal: controller.signal,
          body: JSON.stringify({ id: crypto.randomUUID(), sessionId, profileId: active._id, type }),
        })
        if (mounted.current) {
          setHistory(previous => [...previous, record])
          setNotice(`${labels[type]} ${active.name} · ${type === 'LIKE' ? '+10' : '−5'} điểm`)
        }
      }
    } catch (err) {
      // A failed response may follow a committed write. Require reconciliation before continuing.
      if (!controller.signal.aborted && mounted.current) setError(`${err.message} Hãy tải lại để đồng bộ lịch sử.`)
    } finally {
      lock.current = false
      if (mounted.current) setBusy(false)
    }
  }

  function onKeyDown(event) {
    if (event.target.closest('button, input, textarea, select, a, [contenteditable="true"]') || event.altKey || event.ctrlKey || event.metaKey) return
    const direction = keys[event.key]
    if (!direction) return
    event.preventDefault()
    if (!event.repeat) act(direction)
  }

  function onPointerDown(event) {
    if (!active || loading || busy || error || !event.isPrimary || event.button !== 0 || pointer.current) return
    event.currentTarget.setPointerCapture(event.pointerId)
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
    setDrag({ x: 0, y: 0 })
  }

  function onPointerMove(event) {
    const start = pointer.current
    if (start?.id !== event.pointerId) return
    setDrag({ x: event.clientX - start.x, y: event.clientY - start.y })
  }

  function onPointerUp(event) {
    const start = pointer.current
    if (start?.id !== event.pointerId) return
    pointer.current = null
    setDrag(null)
    event.currentTarget.releasePointerCapture(event.pointerId)
    const direction = gestureDirection(event.clientX - start.x, event.clientY - start.y)
    if (direction) act(direction)
  }

  function cancelPointer() { pointer.current = null; setDrag(null) }
  const disabled = loading || busy || Boolean(error)

  async function resetDemo() {
    if (!isDemo || lock.current || loading) return
    lock.current = true
    setBusy(true)
    const controller = new AbortController()
    operation.current = controller
    try {
      await request(`/demo-history?sessionId=${sessionId}`, { method: 'DELETE', signal: controller.signal })
      await load(controller.signal)
      if (mounted.current) setNotice('Demo đã bắt đầu lại. Chọn một cuộc gặp mới nhé!')
    } catch (err) {
      if (mounted.current && !controller.signal.aborted) setError(err.message)
    } finally {
      lock.current = false
      if (mounted.current) setBusy(false)
    }
  }

  return (
    <div className="app" onKeyDown={onKeyDown}>
      <header className="topbar"><a className="brand" href={isDemo ? '?mode=demo' : '?mode=database'}>hẹn<span>hò.</span></a><span className="edition">LAB 04 / HW 04 - SLIDE 31-32</span><span className="live-dot">Một chút kết nối</span></header>
      <section className={`mode-banner ${isDemo ? 'demo-mode' : 'database-mode'}`} aria-label="Chế độ dữ liệu">
        <div><strong>{isDemo ? 'DEMO · Dữ liệu mẫu' : 'MONGODB · API thật'}</strong><p>{isDemo ? 'Không cần backend. Lượt vuốt lưu riêng trong trình duyệt, không ghi MongoDB.' : 'Hồ sơ và lịch sử lấy từ backend Express kết nối MongoDB.'}</p></div>
        <nav aria-label="Chọn chế độ"><a href="?mode=demo" aria-current={isDemo ? 'page' : undefined}>Bản demo</a><a href="?mode=database" aria-current={!isDemo ? 'page' : undefined}>MongoDB thật</a>{isDemo && <button disabled={busy || loading} onClick={resetDemo}>Chơi lại demo</button>}</nav>
      </section>
      <main>
        <section className="intro"><p className="eyebrow">GẶP NHAU LÀ MỘT BẮT ĐẦU</p><h1>Hẹn hò,<br /><em>nhưng không yêu.</em></h1><p>Không áp lực, không lời hứa.<br />Chỉ một cú vuốt và một câu chuyện mới.</p><div className="intro-note"><span>✳</span><p>Mỗi lựa chọn đều có điểm.<br />Còn cảm xúc? Cứ để tự nhiên.</p></div><p className="sample-note">Trải nghiệm học tập · Hồ sơ hoàn toàn hư cấu</p></section>
        <section className="deck-panel" aria-label="Bộ thẻ hẹn hò" tabIndex={0}>
          <div className="deck-heading"><span>KHÁM PHÁ</span><span>{history.length} / {profiles.length} đã gặp</span></div>
          <div className="progress" role="progressbar" aria-label="Tiến độ bộ thẻ" aria-valuenow={history.length} aria-valuemin={0} aria-valuemax={profiles.length}><span style={{ width: `${profiles.length ? history.length / profiles.length * 100 : 0}%` }} /></div>
          <div className="card-area">
            {loading ? <div className="state-card" role="status"><span className="state-icon">◌</span><h2>Đang tìm cuộc gặp mới…</h2><p>{isDemo ? 'Đang mở bộ thẻ mẫu và lịch sử demo.' : 'Đang tải hồ sơ và lịch sử từ server.'}</p></div> : error ? <div className="state-card"><span className="state-icon">↻</span><h2>Cần kết nối lại</h2><p role="alert">{error}</p><button onClick={reload}>Tải lại dữ liệu</button>{!isDemo && <a className="demo-link" href="?mode=demo">Chưa có MongoDB? Mở bản demo</a>}</div> : !active ? <div className="state-card"><span className="state-icon">✦</span><h2>{profiles.length ? 'Bạn đã gặp hết rồi!' : 'Chưa có hồ sơ'}</h2><p>{profiles.length ? 'Một bộ thẻ, nhiều lựa chọn. Hoàn tác để xem lại cuộc gặp cuối nhé.' : 'Chạy npm run seed trước rồi tải lại, hoặc chọn Bản demo.'}</p>{!profiles.length && <button onClick={reload}>Tải lại dữ liệu</button>}</div> : <>
              {queue.length > 1 && <div className="back-card" aria-hidden="true" />}
              <article className={`profile-card ${drag ? 'dragging' : ''}`} aria-label={`Hồ sơ ${active.name}`} style={{ '--card-color': active.color, transform: drag ? `translate(${Math.max(-64, Math.min(64, drag.x))}px, ${Math.max(-64, Math.min(64, drag.y))}px) rotate(${Math.max(-8, Math.min(8, drag.x / 20))}deg)` : undefined }} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={cancelPointer} onLostPointerCapture={cancelPointer}>
                <div className="portrait"><span className="profile-no">CUỘC GẶP {String(profiles.indexOf(active) + 1).padStart(2, '0')}</span><span className="portrait-emoji" aria-hidden="true">{active.emoji}</span><span className="portrait-caption">a little hello, a new story</span>{drag && gestureDirection(drag.x, drag.y) && <strong className="gesture-label">{labels[actionTypes[gestureDirection(drag.x, drag.y)]]}</strong>}</div>
                <div className="profile-content"><h2>{active.name}<span>, {active.age}</span><span className="verified" aria-label="Hồ sơ mẫu">✳</span></h2><p className="occupation">{active.occupation}</p><p className="bio">{active.bio}</p><ul className="tags">{active.interests.map(interest => <li key={interest}>{interest}</li>)}</ul></div>
              </article>
            </>}
          </div>
          <div className="controls">
            <button className="undo" disabled={disabled || !history.length} onClick={() => act('undo')} aria-label="Hoàn tác"><span>↶</span><small>Hoàn tác</small></button>
            <button className="pass" disabled={disabled || !active} onClick={() => act('left')} aria-label="Bỏ qua"><span>×</span><small>Bỏ qua</small></button>
            <button className="super" disabled={disabled || !active} onClick={() => act('up')} aria-label="Đặc biệt"><span>☆</span><small>Đặc biệt</small></button>
            <button className="like" disabled={disabled || !active} onClick={() => act('right')} aria-label="Thích"><span>♡</span><small>Thích</small></button>
          </div>
          <p className="notice" role="status" aria-live="polite">{busy ? 'Đang lưu lựa chọn…' : notice}</p>
          <p className="touch-hint">Kéo thẻ sang trái, phải hoặc lên trên · Hoặc dùng các nút chọn</p>
          <p className="keyboard-hint">Focus vào bộ thẻ: <kbd>←</kbd> bỏ qua <kbd>↑</kbd> đặc biệt <kbd>→</kbd> thích <kbd>⌫</kbd> hoàn tác</p>
        </section>
        <aside className="stats"><p className="eyebrow">CHUYỆN CỦA BẠN</p><div className="score"><span>Điểm kết nối</span><strong>{score}</strong><p>Thích +10 · Bỏ qua −5<br />Đặc biệt −5</p></div><div className="stat-row likes-stat"><span>Đã thích</span><strong>{likes}</strong></div><div className="stat-row remaining-stat"><span>Còn chờ gặp</span><strong>{queue.length}</strong></div><div className="history"><h2>Những lựa chọn gần đây</h2>{history.length ? <ol>{history.slice(-4).reverse().map(action => <li key={action._id}><span>{profiles.find(profile => profile._id === action.profileId)?.name || action.profileId}<small>{labels[action.type]}</small></span><b>{action.type === 'LIKE' ? '+10' : '−5'}</b></li>)}</ol> : <p>Chưa có lựa chọn nào.<br />Câu chuyện bắt đầu từ bạn.</p>}</div><p className="saved-note">↗ {isDemo ? 'Lịch sử demo lưu trong trình duyệt này. Xóa dữ liệu trình duyệt sẽ mất lượt demo.' : 'Lịch sử được lưu trên MongoDB theo phiên của trình duyệt này.'}</p></aside>
      </main>
      <footer><span>THÊM MỘT CUỘC GẶP. THÊM MỘT CÂU CHUYỆN.</span><span>Express + Mongoose 8 / React</span></footer>
    </div>
  )
}
