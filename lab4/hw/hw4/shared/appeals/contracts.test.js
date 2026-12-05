import { expect, it } from 'vitest'
import { computeMatrix, validateAppeal } from './contracts.js'

export const validAppeal = { appellantName: 'Nguyen An', email: 'an@example.com', grounds: 'PROPORTIONALITY', statement: 'Đây là nội dung kháng nghị mô phỏng có đủ thông tin để kiểm tra yêu cầu xem xét lại mức xử lý.', evidenceUrl: 'https://example.com/evidence', consent: true }

it('validates every form field with shared rules and accepts a valid appeal', () => {
  expect(validateAppeal(validAppeal)).toEqual({})
  expect(Object.keys(validateAppeal({}))).toEqual(expect.arrayContaining(['appellantName', 'email', 'grounds', 'statement', 'consent']))
  expect(validateAppeal({ ...validAppeal, evidenceUrl: 'javascript:alert(1)' })).toHaveProperty('evidenceUrl')
  expect(validateAppeal({ ...validAppeal, evidenceUrl: 'https://user:password@example.com' })).toHaveProperty('evidenceUrl')
  expect(validateAppeal({ ...validAppeal, statement: ' '.repeat(60) })).toHaveProperty('statement')
  expect(validateAppeal({ ...validAppeal, evidenceUrl: '' })).toEqual({})
})

it('derives the comparison matrix without mutating data or dividing by zero', () => {
  const dossier = { sanctionDays: 90, comparisons: [{ id: 'a', label: 'A', referenceDays: 30 }, { id: 'b', label: 'B', referenceDays: 90 }, { id: 'c', label: 'C', referenceDays: 0 }] }
  const before = structuredClone(dossier)
  expect(computeMatrix(dossier)).toMatchObject([{ ratio: 3, deltaDays: 60, level: 'HIGH' }, { ratio: 1, deltaDays: 0, level: 'WITHIN' }, { ratio: null, level: 'UNKNOWN' }])
  expect(dossier).toEqual(before)
})
