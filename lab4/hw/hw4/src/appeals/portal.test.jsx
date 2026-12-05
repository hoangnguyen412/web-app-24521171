import React from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import FairPlayAppealPortal from './FairPlayAppealPortal.jsx'
import { api } from './api/client.js'
import { createDossiers } from '../../shared/appeals/dossiers.js'

vi.mock('./api/client.js', () => ({ mode: 'demo', getSessionId: () => 'f00b0000-0000-4000-8000-000000000000', api: { getDossier: vi.fn(), getAppeals: vi.fn(), getTime: vi.fn(), submit: vi.fn(), resetDemo: vi.fn() } }))
let records
beforeEach(() => {
  vi.clearAllMocks()
  records = []
  const dossiers = createDossiers()
  api.getDossier.mockImplementation(async id => {
    const found = dossiers.find(item => item._id === id)
    if (!found) throw Object.assign(new Error('Không tìm thấy hồ sơ.'), { status: 404 })
    return found
  })
  api.getAppeals.mockImplementation(async id => records.filter(item => item.playerId === id))
  api.getTime.mockImplementation(async () => ({ serverNowMs: Date.now() }))
  api.submit.mockImplementation(async payload => {
    const record = { ...payload, _id: payload.id, status: 'RECEIVED' }
    records.push(record)
    return record
  })
})
afterEach(cleanup)
function open(path = '/dossier/himass') { return render(<MemoryRouter initialEntries={[path]}><FairPlayAppealPortal /></MemoryRouter>) }

it('routes between players, derives matrix and does not leak a form draft', async () => {
  open()
  await screen.findByRole('region', { name: 'Hồ sơ Himass' })
  expect(screen.getByText('3.00×')).toBeTruthy()
  fireEvent.change(screen.getByLabelText('Tên người gửi *'), { target: { value: 'Draft User' } })
  fireEvent.click(screen.getByRole('link', { name: 'Mở hồ sơ TanVuu' }))
  await screen.findByRole('region', { name: 'Hồ sơ TanVuu' })
  expect(screen.getByText('1.50×')).toBeTruthy()
  expect(screen.getByLabelText('Tên người gửi *').value).toBe('')
})

it('validates realtime and locks duplicate submissions; receipt survives route reload', async () => {
  open()
  await screen.findByRole('region', { name: 'Hồ sơ Himass' })
  fireEvent.change(screen.getByLabelText('Email liên hệ *'), { target: { value: 'bad' } })
  expect(screen.getByText('Nhập email hợp lệ.')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Điền ví dụ' }))
  fireEvent.click(screen.getByRole('checkbox'))
  const submit = screen.getByRole('button', { name: 'Gửi đơn demo ↗' })
  await waitFor(() => expect(submit.disabled).toBe(false))
  fireEvent.click(submit)
  fireEvent.click(submit)
  await screen.findByText('Đã tiếp nhận đơn')
  expect(api.submit).toHaveBeenCalledTimes(1)
  fireEvent.click(screen.getByRole('link', { name: 'Mở hồ sơ TanVuu' }))
  await screen.findByRole('region', { name: 'Hồ sơ TanVuu' })
  fireEvent.click(screen.getByRole('link', { name: 'Mở hồ sơ Himass' }))
  await screen.findByText('Đã tiếp nhận đơn')
})

it('shows not-found/loading errors and allows retry; clock failure blocks submit', async () => {
  const view = open('/dossier/unknown')
  await screen.findByText('Không tìm thấy hồ sơ', { selector: 'h1' })
  view.unmount()
  api.getDossier.mockRejectedValueOnce(new Error('offline'))
  open()
  await screen.findByText('Chưa thể tải dữ liệu')
  api.getTime.mockRejectedValue(new Error('clock offline'))
  fireEvent.click(screen.getByRole('button', { name: 'Thử tải lại' }))
  await screen.findByRole('region', { name: 'Hồ sơ Himass' })
  fireEvent.click(screen.getByRole('button', { name: 'Điền ví dụ' }))
  fireEvent.click(screen.getByRole('checkbox'))
  await screen.findByText('○ Chưa thể đồng bộ. Tạm khóa gửi đơn.')
  expect(screen.getByRole('button', { name: 'Gửi đơn demo ↗' }).disabled).toBe(true)
})

it('requires reconciliation after a failed submission and restores a known receipt', async () => {
  open()
  await screen.findByRole('region', { name: 'Hồ sơ Himass' })
  fireEvent.click(screen.getByRole('button', { name: 'Điền ví dụ' }))
  fireEvent.click(screen.getByRole('checkbox'))
  const submit = screen.getByRole('button', { name: 'Gửi đơn demo ↗' })
  await waitFor(() => expect(submit.disabled).toBe(false))
  api.submit.mockImplementationOnce(async payload => { records.push({ ...payload, _id: payload.id }); throw new Error('Mất phản hồi') })
  fireEvent.click(submit)
  await screen.findByRole('alert')
  expect(submit.disabled).toBe(true)
  fireEvent.click(screen.getByRole('button', { name: 'Đồng bộ lại hồ sơ' }))
  await screen.findByText('Đã tiếp nhận đơn')
})

it('disables a valid form after the appeal window expires', async () => {
  api.getDossier.mockResolvedValue({ ...createDossiers()[0], deadlineEpochMs: Date.now() - 1000 })
  open()
  await screen.findByRole('region', { name: 'Hồ sơ Himass' })
  await screen.findByText('Đã đóng tiếp nhận')
  fireEvent.click(screen.getByRole('button', { name: 'Điền ví dụ' }))
  fireEvent.click(screen.getByRole('checkbox'))
  expect(screen.getByRole('button', { name: 'Gửi đơn demo ↗' }).disabled).toBe(true)
  expect(api.submit).not.toHaveBeenCalled()
})
