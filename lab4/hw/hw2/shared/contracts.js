export const grounds = {
  PROPORTIONALITY: 'Mức xử lý chưa tương xứng',
  PROCEDURE: 'Cần xem xét quy trình',
  NEW_EVIDENCE: 'Có thông tin bổ sung',
}
export const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
export const isUuid = value => typeof value === 'string' && uuidPattern.test(value)
export const emptyValues = { appellantName: '', email: '', grounds: '', statement: '', evidenceUrl: '', consent: false }

export function normalizeAppeal(values = {}) {
  return Object.fromEntries(Object.keys(emptyValues).map(key => [key, key === 'consent' ? values[key] === true : typeof values[key] === 'string' ? values[key].trim() : '']))
}

export function validateAppeal(input) {
  const value = normalizeAppeal(input)
  const errors = {}
  if (value.appellantName.length < 2 || value.appellantName.length > 80) errors.appellantName = 'Tên cần từ 2 đến 80 ký tự.'
  if (value.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email)) errors.email = 'Nhập email hợp lệ.'
  if (!Object.hasOwn(grounds, value.grounds)) errors.grounds = 'Chọn một lý do xem xét.'
  if (value.statement.length < 50 || value.statement.length > 3000) errors.statement = 'Nội dung cần từ 50 đến 3000 ký tự, không tính khoảng trắng đầu/cuối.'
  if (value.evidenceUrl) {
    try {
      const url = new URL(value.evidenceUrl)
      if (url.protocol !== 'https:' || url.username || url.password || value.evidenceUrl.length > 2048) throw new Error('invalid')
    } catch { errors.evidenceUrl = 'Dùng URL HTTPS hợp lệ, không chứa tài khoản/mật khẩu.' }
  }
  if (!value.consent) errors.consent = 'Cần xác nhận đây là dữ liệu mô phỏng phục vụ học tập.'
  return errors
}

export function computeMatrix(dossier) {
  return dossier.comparisons.map(item => {
    const ratio = item.referenceDays > 0 ? dossier.sanctionDays / item.referenceDays : null
    return { ...item, ratio, deltaDays: dossier.sanctionDays - item.referenceDays, level: ratio === null ? 'UNKNOWN' : ratio >= 2 ? 'HIGH' : ratio > 1 ? 'ELEVATED' : 'WITHIN' }
  })
}
