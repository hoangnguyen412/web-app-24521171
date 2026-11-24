import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router'
import App from '../App'
import ChannelSwitcher from './ChannelSwitcher'
import { useForumMessages } from '../hooks/useForumMessages'

vi.mock('../hooks/useForumMessages', () => ({
  useForumMessages: vi.fn(),
}))

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

const nasaMessages = [
  { id: 'nasa-001', channelId: 'nasa', author: 'Mission Control', text: 'Telemetry is ready.' },
]

beforeEach(() => {
  useForumMessages.mockReturnValue({ messages: nasaMessages, loading: false, error: null })
})

describe('ChannelSwitcher', () => {
  it('offers exactly the three required channels and fetches the selected one', () => {
    useForumMessages.mockImplementation((channelId) => ({
      messages: channelId === 'esports-tribunal'
        ? [{ id: 'tribunal-001', channelId, author: 'Moderator', text: 'Review opened.' }]
        : nasaMessages,
      loading: false,
      error: null,
    }))
    render(<ChannelSwitcher />)

    const channelSelect = screen.getByRole('combobox', { name: 'Channel' })
    expect([...channelSelect.options].map((option) => option.value)).toEqual([
      'nasa', 'esports-tribunal', 'notNasa',
    ])

    fireEvent.change(channelSelect, { target: { value: 'esports-tribunal' } })

    expect(useForumMessages).toHaveBeenLastCalledWith('esports-tribunal')
    expect(screen.getByText('Review opened.')).toBeTruthy()
  })

  it('renders messages in a semantic definition list', () => {
    render(<ChannelSwitcher />)

    const list = document.querySelector('.forum-messages')
    expect(list?.tagName).toBe('DL')
    expect(list.querySelector('dt').textContent).toBe('Mission Control')
    expect(list.querySelector('dd').textContent).toBe('Telemetry is ready.')
  })

  it('shows the loading state', () => {
    useForumMessages.mockReturnValue({ messages: [], loading: true, error: null })
    render(<ChannelSwitcher />)

    expect(screen.getByRole('status').textContent).toContain('Loading')
  })

  it('shows API errors without rendering stale messages', () => {
    useForumMessages.mockReturnValue({ messages: [], loading: false, error: 'Service unavailable.' })
    render(<ChannelSwitcher />)

    expect(screen.getByRole('alert').textContent).toContain('Service unavailable.')
    expect(screen.queryByText('Telemetry is ready.')).toBeNull()
  })

  it('shows an empty state when the selected channel has no messages', () => {
    useForumMessages.mockReturnValue({ messages: [], loading: false, error: null })
    render(<ChannelSwitcher />)

    expect(screen.getByRole('status').textContent).toContain('No messages')
  })

  it('is reachable through the /forum route and active navigation link', () => {
    render(
      <MemoryRouter initialEntries={['/forum']}>
        <App />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: 'Live channel messages' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Forum' }).className).toContain('active')
  })
})
