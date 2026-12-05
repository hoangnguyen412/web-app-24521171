import React from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import SwipeDeck from './SwipeDeck.jsx'
import { request } from './api.js'
import * as mode from './mode.js'

vi.mock('./api.js', () => ({ getSessionId: () => 'f00b0000-0000-4000-8000-000000000000', request: vi.fn() }))
const profiles = ['Mai', 'Minh', 'Linh'].map((name, index) => ({ _id: `${index}`, name, age: 24, bio: 'Demo', interests: ['Sách'], emoji: '🌻' }))
let history

beforeEach(() => {
  history = []
  request.mockReset().mockImplementation(async (path, options = {}) => {
    if (path === '/profiles') return profiles
    if (options.method === 'POST') {
      const body = JSON.parse(options.body)
      const record = { ...body, _id: body.id }
      history.push(record)
      return record
    }
    if (options.method === 'DELETE') { history.pop(); return null }
    return [...history]
  })
})
afterEach(() => { cleanup(); vi.restoreAllMocks() })

it('keyboard swipes, ignores repeat, undoes in LIFO order, survives history reload', async () => {
  const view = render(<SwipeDeck />)
  await screen.findByRole('article', { name: 'Hồ sơ Mai' })
  const deck = screen.getByRole('region', { name: 'Bộ thẻ hẹn hò' })
  fireEvent.keyDown(deck, { key: 'ArrowRight' })
  fireEvent.keyDown(deck, { key: 'ArrowRight' })
  await screen.findByRole('article', { name: 'Hồ sơ Minh' })
  expect(history).toHaveLength(1)
  fireEvent.keyDown(deck, { key: 'ArrowUp', repeat: true })
  expect(history).toHaveLength(1)
  fireEvent.keyDown(deck, { key: 'ArrowUp' })
  await screen.findByRole('article', { name: 'Hồ sơ Linh' })
  expect(screen.getByText('5', { selector: '.score strong' })).toBeTruthy()
  view.unmount()
  render(<SwipeDeck />)
  await screen.findByRole('article', { name: 'Hồ sơ Linh' })
  fireEvent.keyDown(screen.getByRole('region', { name: 'Bộ thẻ hẹn hò' }), { key: 'Backspace' })
  await screen.findByRole('article', { name: 'Hồ sơ Minh' })
  fireEvent.click(screen.getByRole('button', { name: 'Hoàn tác' }))
  await screen.findByRole('article', { name: 'Hồ sơ Mai' })
  expect(screen.getByText('0', { selector: '.score strong' })).toBeTruthy()
})

it('supports pointer capture, upward swipe, cancellation and subthreshold gestures', async () => {
  // jsdom lacks native PointerEvent/capture; browser behavior is verified separately.
  class TestPointerEvent extends MouseEvent {
    constructor(type, props) { super(type, props); this.pointerId = props.pointerId; this.isPrimary = props.isPrimary ?? true }
  }
  vi.stubGlobal('PointerEvent', TestPointerEvent)
  render(<SwipeDeck />)
  const card = await screen.findByRole('article', { name: 'Hồ sơ Mai' })
  card.setPointerCapture = vi.fn()
  card.releasePointerCapture = vi.fn()
  const down = () => fireEvent.pointerDown(card, { pointerId: 1, clientX: 100, clientY: 100, button: 0 })
  down()
  fireEvent.pointerUp(card, { pointerId: 1, clientX: 120, clientY: 100 })
  expect(history).toHaveLength(0)
  down()
  fireEvent.pointerCancel(card, { pointerId: 1 })
  fireEvent.pointerUp(card, { pointerId: 1, clientX: 200, clientY: 100 })
  expect(history).toHaveLength(0)
  down()
  fireEvent.pointerMove(card, { pointerId: 1, clientX: 100, clientY: 20 })
  fireEvent.pointerUp(card, { pointerId: 1, clientX: 100, clientY: 20 })
  await screen.findByRole('article', { name: 'Hồ sơ Minh' })
  expect(history[0].type).toBe('SUPER_LIKE')
  vi.unstubAllGlobals()
})

it('blocks actions after a failed write until successful reconciliation', async () => {
  render(<SwipeDeck />)
  await screen.findByRole('article', { name: 'Hồ sơ Mai' })
  request.mockRejectedValueOnce(new Error('Network lost'))
  fireEvent.click(screen.getByRole('button', { name: 'Thích' }))
  await screen.findByRole('alert')
  expect(screen.getByRole('button', { name: 'Thích' }).disabled).toBe(true)
  fireEvent.click(screen.getByRole('button', { name: 'Tải lại dữ liệu' }))
  await screen.findByRole('article', { name: 'Hồ sơ Mai' })
  await waitFor(() => expect(screen.getByRole('button', { name: 'Thích' }).disabled).toBe(false))
})

it('handles exhausted deck and keeps undo available', async () => {
  request.mockImplementation(async (path, options = {}) => {
    if (path === '/profiles') return [profiles[0]]
    if (options.method === 'POST') return { ...JSON.parse(options.body), _id: 'op' }
    return []
  })
  render(<SwipeDeck />)
  await screen.findByRole('article', { name: 'Hồ sơ Mai' })
  fireEvent.click(screen.getByRole('button', { name: 'Bỏ qua' }))
  await screen.findByText('Bạn đã gặp hết rồi!')
  expect(screen.getByRole('button', { name: 'Hoàn tác' }).disabled).toBe(false)
  expect(screen.getByRole('button', { name: 'Thích' }).disabled).toBe(true)
})

it('shows the seed instruction for an empty database and allows reload', async () => {
  request.mockResolvedValue([])
  render(<SwipeDeck />)
  await screen.findByText('Chưa có hồ sơ')
  expect(screen.getByRole('button', { name: 'Tải lại dữ liệu' })).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Hoàn tác' }).disabled).toBe(true)
})

it('labels demo storage explicitly and lets the presenter restart a demo', async () => {
  vi.spyOn(mode, 'getAppMode').mockReturnValue('demo')
  render(<SwipeDeck />)
  await screen.findByRole('article', { name: 'Hồ sơ Mai' })
  expect(screen.getByText('DEMO · Dữ liệu mẫu')).toBeTruthy()
  expect(screen.getByText(/Lịch sử demo lưu trong trình duyệt này/)).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Thích' }))
  await screen.findByRole('article', { name: 'Hồ sơ Minh' })
  fireEvent.click(screen.getByRole('button', { name: 'Chơi lại demo' }))
  await screen.findByRole('article', { name: 'Hồ sơ Mai' })
  expect(request).toHaveBeenCalledWith(expect.stringContaining('/demo-history?'), expect.objectContaining({ method: 'DELETE' }))
})
