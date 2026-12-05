import { createDossiers } from '../../../shared/appeals/dossiers.js'
import { isUuid, normalizeAppeal, validateAppeal } from '../../../shared/appeals/contracts.js'

const key = 'lab4-hw4-appeals-demo-v1'
function failure(message, status = 400, errors) { return Object.assign(new Error(message), { status, errors }) }

export function createDemoClient(storage, now = Date.now) {
  function read() {
    const saved = storage.getItem(key)
    if (!saved) {
      const state = { version: 1, dossiers: createDossiers(now()), appeals: [] }
      storage.setItem(key, JSON.stringify(state))
      return state
    }
    try {
      const state = JSON.parse(saved)
      if (state.version !== 1 || !Array.isArray(state.dossiers) || state.dossiers.length !== 2 ||
        state.dossiers.some((item, index) => item._id !== ['himass', 'tanvuu'][index] || !Number.isFinite(item.deadlineEpochMs)) ||
        !Array.isArray(state.appeals) || state.appeals.some(item => !item || !isUuid(item._id) || !isUuid(item.sessionId) || !['himass', 'tanvuu'].includes(item.playerId) || Object.keys(validateAppeal(item)).length)) throw new Error('invalid')
      // Only deadlines are persisted; restore trusted fixture content on every load.
      state.dossiers = createDossiers(now()).map((dossier, index) => ({ ...dossier, deadlineEpochMs: state.dossiers[index].deadlineEpochMs }))
      return state
    } catch { throw failure('Bộ nhớ demo không hợp lệ. Chọn Làm mới demo để khôi phục.', 400) }
  }

  return async function demoRequest(path, options = {}) {
    options.signal?.throwIfAborted()
    if (path === '/time') return { serverNowMs: now() }
    if (path === '/demo/reset' && options.method === 'POST') { storage.removeItem(key); return null }
    const state = read()
    const url = new URL(path, 'http://demo.local')
    if (url.pathname === '/dossiers') return structuredClone(state.dossiers)
    const match = url.pathname.match(/^\/dossiers\/([^/]+)(\/appeals)?$/)
    if (match) {
      const dossier = state.dossiers.find(item => item._id === match[1])
      if (!dossier) throw failure('Không tìm thấy hồ sơ.', 404)
      if (match[2]) return state.appeals.filter(item => item.playerId === match[1] && item.sessionId === url.searchParams.get('sessionId'))
      return structuredClone(dossier)
    }
    if (url.pathname === '/appeals' && options.method === 'POST') {
      const body = JSON.parse(options.body)
      const values = normalizeAppeal(body)
      const errors = validateAppeal(values)
      if (!isUuid(body.id) || !isUuid(body.sessionId) || Object.keys(errors).length) throw failure('Kiểm tra các trường trong đơn.', 400, errors)
      const existing = state.appeals.find(item => item._id === body.id)
      if (existing) {
        if (existing.sessionId !== body.sessionId || existing.playerId !== body.playerId || Object.keys(values).some(field => existing[field] !== values[field])) throw failure('Mã thao tác đã dùng cho đơn khác.', 409)
        return existing
      }
      const dossier = state.dossiers.find(item => item._id === body.playerId)
      if (!dossier) throw failure('Không tìm thấy hồ sơ.', 404)
      if (now() >= dossier.deadlineEpochMs) throw failure('Đã hết hạn tiếp nhận kháng nghị.', 410)
      if (state.appeals.some(item => item.sessionId === body.sessionId && item.playerId === body.playerId)) throw failure('Phiên này đã có đơn cho hồ sơ. Tải lại để xem kết quả.', 409)
      const record = { _id: body.id, sessionId: body.sessionId, playerId: body.playerId, ...values, status: 'RECEIVED', createdAt: new Date(now()).toISOString() }
      storage.setItem(key, JSON.stringify({ ...state, appeals: [...state.appeals, record] }))
      return record
    }
    throw failure('Thao tác không tồn tại.', 404)
  }
}
