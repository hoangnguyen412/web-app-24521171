import React from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'

// Both snapshots must resolve demo mode before their modules are evaluated.
window.history.replaceState({}, '', '/?mode=demo')
const App = (await import('./App.jsx')).default
afterEach(() => { cleanup(); localStorage.clear(); vi.unstubAllGlobals() })

it('runs both slide contracts in one routed demo without HTTP or touching older namespaces', async () => {
  localStorage.setItem('lab4-hw1-session', 'preserve-hw1')
  localStorage.setItem('lab4-hw2-demo-v1', 'preserve-hw2')
  const fetchMock = vi.fn().mockRejectedValue(new Error('Demo must not fetch'))
  vi.stubGlobal('fetch', fetchMock)
  render(<MemoryRouter initialEntries={['/swipe?mode=demo']}><App /></MemoryRouter>)
  await screen.findByRole('article', { name: 'Hồ sơ Mai' })
  fireEvent.click(screen.getByRole('button', { name: 'Thích' }))
  await screen.findByRole('article', { name: 'Hồ sơ Minh' })
  fireEvent.click(screen.getByRole('link', { name: 'FairPlay · 33' }))
  await screen.findByRole('region', { name: 'Hồ sơ Himass' })
  fireEvent.click(screen.getByRole('button', { name: 'Điền ví dụ' }))
  fireEvent.click(screen.getByRole('checkbox'))
  const submit = screen.getByRole('button', { name: 'Gửi đơn demo ↗' })
  await waitFor(() => expect(submit.disabled).toBe(false))
  fireEvent.click(submit)
  await screen.findByText('Đã tiếp nhận đơn')
  fireEvent.click(screen.getByRole('link', { name: 'SwipeDeck · 31–32' }))
  await screen.findByRole('article', { name: 'Hồ sơ Minh' })
  expect(fetchMock).not.toHaveBeenCalled()
  expect(localStorage.getItem('lab4-hw1-session')).toBe('preserve-hw1')
  expect(localStorage.getItem('lab4-hw2-demo-v1')).toBe('preserve-hw2')
  expect(Object.keys(localStorage)).toEqual(expect.arrayContaining(['lab4-hw4-swipe-session', 'lab4-hw4-appeals-session', 'lab4-hw4-appeals-demo-v1']))
})

it('opens the TanVuu deep route and keeps mode while moving to the swipe route', async () => {
  render(<MemoryRouter initialEntries={['/dossier/tanvuu?mode=demo']}><App /></MemoryRouter>)
  await screen.findByRole('region', { name: 'Hồ sơ TanVuu' })
  const swipeLink = screen.getByRole('link', { name: 'SwipeDeck · 31–32' })
  expect(swipeLink.getAttribute('href')).toBe('/swipe?mode=demo')
  fireEvent.click(swipeLink)
  await screen.findByRole('article', { name: 'Hồ sơ Mai' })
})
