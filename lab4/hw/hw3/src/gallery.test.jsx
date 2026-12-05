import React, { StrictMode } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, useLocation, useNavigate } from 'react-router'
import PhotoGalleryLayout from './PhotoGalleryLayout.jsx'

function HistoryTools() {
  const location = useLocation()
  const navigate = useNavigate()
  return <><output aria-label="Current URL">{location.pathname}{location.search}</output><button onClick={() => navigate(-1)}>Test Back</button><button onClick={() => navigate(1)}>Test Forward</button><button onClick={() => navigate('?photoId=1016&keep=yes')}>Test external photo</button><button onClick={() => navigate('?collection=details')}>Test remove thumbnail</button></>
}
function open(path = '/', options = {}) {
  return render(<StrictMode><MemoryRouter initialEntries={options.entries || [path]} initialIndex={options.index}><HistoryTools /><PhotoGalleryLayout /></MemoryRouter></StrictMode>)
}
beforeEach(() => vi.clearAllMocks())
afterEach(cleanup)

it('derives a native modal from a direct URL and closes without losing other params', async () => {
  open('/?photoId=1015&keep=yes')
  const dialog = await screen.findByRole('dialog')
  expect(dialog.open).toBe(true)
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Đóng ảnh' }))
  fireEvent.click(screen.getByRole('button', { name: 'Đóng ảnh' }))
  await waitFor(() => expect(dialog.open).toBe(false))
  expect(screen.getByLabelText('Current URL').textContent).toBe('/?keep=yes')
  expect(document.activeElement).toBe(screen.getByRole('heading', { level: 1 }))
})

it('opens from a thumbnail, handles Escape and restores focus to the trigger', async () => {
  open()
  const trigger = screen.getByRole('button', { name: /Mở ảnh.*1015/ })
  fireEvent.click(trigger)
  const dialog = await screen.findByRole('dialog')
  expect(screen.getByLabelText('Current URL').textContent).toContain('photoId=1015')
  fireEvent(dialog, new Event('cancel', { cancelable: true }))
  await waitFor(() => expect(dialog.open).toBe(false))
  expect(document.activeElement).toBe(trigger)
})

it('keeps modal in sync with Back/Forward and replaces the selected image in place', async () => {
  open()
  fireEvent.click(screen.getByRole('button', { name: /Mở ảnh.*1015/ }))
  const dialog = await screen.findByRole('dialog')
  fireEvent.click(screen.getByRole('button', { name: 'Test Back' }))
  await waitFor(() => expect(dialog.open).toBe(false))
  fireEvent.click(screen.getByRole('button', { name: 'Test Forward' }))
  await waitFor(() => expect(dialog.open).toBe(true))
  fireEvent.click(screen.getByRole('button', { name: 'Ảnh tiếp theo' }))
  expect(screen.getByLabelText('Current URL').textContent).toContain('photoId=1016')
  expect(dialog.open).toBe(true)
})

it('handles unknown ids, external native close and stale close events', async () => {
  open('/?photoId=missing&keep=yes')
  const dialog = await screen.findByRole('dialog')
  expect(screen.getByText('Không tìm thấy ảnh')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Test external photo' }))
  expect(dialog.open).toBe(true)
  fireEvent(dialog, new Event('close'))
  expect(screen.getByLabelText('Current URL').textContent).toContain('photoId=1016')
  dialog.close()
  await waitFor(() => expect(screen.getByLabelText('Current URL').textContent).toBe('/?keep=yes'))
})

it('filters with URL query, shows empty state, and clears filters without deleting unrelated keys', () => {
  open('/?q=zzzz-no-match&keep=yes')
  expect(screen.getByText('Chưa có ảnh phù hợp')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Xóa bộ lọc' }))
  expect(screen.getByLabelText('Current URL').textContent).toBe('/?keep=yes')
  expect(screen.getAllByRole('button', { name: /Mở ảnh/ })).toHaveLength(8)
})

it('supports arrow navigation and distinguishes content clicks from the backdrop', async () => {
  open('/?photoId=1015')
  const dialog = await screen.findByRole('dialog')
  fireEvent.keyDown(dialog, { key: 'ArrowRight' })
  expect(screen.getByLabelText('Current URL').textContent).toContain('photoId=1016')
  fireEvent.keyDown(dialog, { key: 'ArrowLeft' })
  expect(screen.getByLabelText('Current URL').textContent).toContain('photoId=1015')
  vi.spyOn(dialog, 'getBoundingClientRect').mockReturnValue({ left: 10, top: 10, right: 100, bottom: 100 })
  fireEvent.click(dialog, { clientX: 50, clientY: 50 })
  expect(dialog.open).toBe(true)
  fireEvent.click(dialog, { clientX: 1, clientY: 1 })
  await waitFor(() => expect(dialog.open).toBe(false))
})

it('returns focus to the gallery heading if filtering removes the original thumbnail', async () => {
  open()
  fireEvent.click(screen.getByRole('button', { name: /Mở ảnh.*1015/ }))
  const dialog = await screen.findByRole('dialog')
  fireEvent.click(screen.getByRole('button', { name: 'Test remove thumbnail' }))
  await waitFor(() => expect(dialog.open).toBe(false))
  expect(document.activeElement).toBe(screen.getByRole('heading', { level: 1 }))
})

it('ignores a delayed programmatic close event after a newer photo is opened', async () => {
  const close = HTMLDialogElement.prototype.close
  HTMLDialogElement.prototype.close = vi.fn(function () { this.open = false })
  try {
    open('/?photoId=1015')
    const dialog = await screen.findByRole('dialog')
    fireEvent.click(screen.getByRole('button', { name: 'Đóng ảnh' }))
    fireEvent.click(screen.getByRole('button', { name: 'Test external photo' }))
    fireEvent(dialog, new Event('close'))
    expect(dialog.open).toBe(true)
    expect(screen.getByLabelText('Current URL').textContent).toContain('photoId=1016')
  } finally { HTMLDialogElement.prototype.close = close }
})

it('shows a fallback when a local photo cannot load', () => {
  open()
  const image = screen.getAllByRole('img').find(item => item.getAttribute('src') === '/photos/1015.jpg')
  fireEvent.error(image)
  expect(screen.getByRole('img', { name: /Không tải được ảnh/ })).toBeTruthy()
})
