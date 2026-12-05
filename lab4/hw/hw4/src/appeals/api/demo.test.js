import { beforeEach, expect, it } from 'vitest'
import { createDemoClient } from './demo.js'

const sessionId = 'f00b0000-0000-4000-8000-000000000000'
const values = { appellantName: 'Demo User', email: 'demo@example.com', grounds: 'PROPORTIONALITY', statement: 'Đây là đơn kháng nghị hoàn toàn mô phỏng để thử nghiệm luồng gửi đơn và theo dõi biên nhận học tập.', evidenceUrl: '', consent: true }
const post = (id = crypto.randomUUID(), playerId = 'himass') => ({ method: 'POST', body: JSON.stringify({ ...values, id, sessionId, playerId }) })
beforeEach(() => localStorage.clear())

it('anchors deadlines across reload and persists isolated appeals with idempotency', async () => {
  const first = createDemoClient(localStorage, () => 100000)
  const dossier = await first('/dossiers/himass')
  const later = createDemoClient(localStorage, () => 200000)
  expect((await later('/dossiers/himass')).deadlineEpochMs).toBe(dossier.deadlineEpochMs)
  const options = post()
  const record = await later('/appeals', options)
  expect(await later('/appeals', options)).toEqual(record)
  await expect(later('/appeals', post())).rejects.toMatchObject({ status: 409 })
  expect(await later(`/dossiers/himass/appeals?sessionId=${sessionId}`)).toHaveLength(1)
  expect(await later('/dossiers/himass/appeals?sessionId=other')).toEqual([])
  expect(await later(`/dossiers/tanvuu/appeals?sessionId=${sessionId}`)).toEqual([])
})

it('rejects expired/invalid appeals and reset clears only the demo namespace', async () => {
  const client = createDemoClient(localStorage, () => 100000)
  await client('/dossiers')
  const expired = createDemoClient(localStorage, () => 100000 + 7 * 3600000)
  await expect(expired('/appeals', post())).rejects.toMatchObject({ status: 410 })
  await expect(client('/dossiers/missing')).rejects.toMatchObject({ status: 404 })
  await expect(client('/appeals', { method: 'POST', body: JSON.stringify({}) })).rejects.toMatchObject({ status: 400 })
  localStorage.setItem('untouched', 'keep')
  await client('/demo/reset', { method: 'POST' })
  expect(localStorage.getItem('untouched')).toBe('keep')
  expect((await expired('/dossiers/himass')).deadlineEpochMs).toBe(100000 + 13 * 3600000)
})

it('reports corrupt storage, allows reset, and respects abort', async () => {
  localStorage.setItem('lab4-hw4-appeals-demo-v1', '{')
  const client = createDemoClient(localStorage)
  await expect(client('/dossiers')).rejects.toThrow('không hợp lệ')
  await client('/demo/reset', { method: 'POST' })
  expect(await client('/dossiers')).toHaveLength(2)
  const controller = new AbortController()
  controller.abort()
  await expect(client('/dossiers', { signal: controller.signal })).rejects.toMatchObject({ name: 'AbortError' })
})
