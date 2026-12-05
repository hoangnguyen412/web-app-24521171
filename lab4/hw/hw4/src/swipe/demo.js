import { profiles } from '../../shared/swipe/profiles.js'

const types = ['LIKE', 'PASS', 'SUPER_LIKE']
const prefix = 'lab4-hw4-swipe-demo-history:'

// The demo never makes HTTP requests and never writes to a MongoDB session.
export function createDemoClient(storage) {
  function read(sessionId) {
    const saved = storage.getItem(prefix + sessionId)
    if (!saved) return []
    let history
    try { history = JSON.parse(saved) } catch { throw new Error('Lịch sử demo bị lỗi. Chọn Chơi lại demo để bắt đầu lại.') }
    if (!Array.isArray(history) || history.length > profiles.length || history.some((item, index) =>
      !item || typeof item._id !== 'string' || !item._id || item.sessionId !== sessionId ||
      item.profileId !== profiles[index]._id || !types.includes(item.type) ||
      history.findIndex(other => other?._id === item._id) !== index,
    )) throw new Error('Lịch sử demo không hợp lệ. Chọn Chơi lại demo để bắt đầu lại.')
    return history
  }

  return async function demoRequest(path, options = {}) {
    options.signal?.throwIfAborted()
    const url = new URL(path, 'http://demo.local')
    const method = options.method || 'GET'
    if (url.pathname === '/profiles' && method === 'GET') return structuredClone(profiles)
    const body = options.body ? JSON.parse(options.body) : {}
    const sessionId = body.sessionId || url.searchParams.get('sessionId')
    if (!sessionId) throw new Error('Thiếu phiên demo')
    if (url.pathname === '/demo-history' && method === 'DELETE') {
      storage.removeItem(prefix + sessionId)
      return null
    }
    const history = read(sessionId)
    if (url.pathname === '/swipes' && method === 'GET') return history
    if (url.pathname === '/swipe' && method === 'POST') {
      const existing = history.find(item => item._id === body.id)
      if (existing) {
        if (existing.type !== body.type || existing.profileId !== body.profileId) throw new Error('Mã thao tác demo đã được dùng')
        return existing
      }
      if (!body.id || !types.includes(body.type) || profiles[history.length]?._id !== body.profileId) {
        throw new Error('Bộ thẻ demo đã thay đổi. Hãy tải lại dữ liệu.')
      }
      const record = { _id: body.id, sessionId, profileId: body.profileId, type: body.type, position: history.length }
      storage.setItem(prefix + sessionId, JSON.stringify([...history, record]))
      return record
    }
    if (url.pathname.startsWith('/swipe/') && method === 'DELETE') {
      if (history.at(-1)?._id !== url.pathname.slice('/swipe/'.length)) throw new Error('Chỉ có thể hoàn tác lượt demo cuối')
      storage.setItem(prefix + sessionId, JSON.stringify(history.slice(0, -1)))
      return null
    }
    throw new Error('Thao tác demo không được hỗ trợ')
  }
}

export async function demoRequest(path, options) {
  try { return await createDemoClient(window.localStorage)(path, options) } catch (error) {
    if (error.name === 'SecurityError' || error.name === 'QuotaExceededError') {
      throw new Error('Không thể lưu demo. Cho phép bộ nhớ trình duyệt hoặc mở cửa sổ thường rồi thử lại.')
    }
    throw error
  }
}
