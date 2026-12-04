import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import EvidenceGrid from './EvidenceGrid'

afterEach(cleanup)

describe('EvidenceGrid derived pagination', () => {
  const clips = Array.from({ length: 7 }, (_, i) => ({ _id: `clip-${i}`, player: 'Himass', title: `Clip ${i}`, description: 'Demo', map: 'Taego', round: 'ROUND 1', accent: 'cyan' }))
  it('slices items during render and keys cards by stable clip id', () => {
    const { rerender } = render(<EvidenceGrid clips={clips} page={1} pageSize={6} />)
    expect(screen.getAllByRole('article')).toHaveLength(6)
    rerender(<EvidenceGrid clips={clips} page={2} pageSize={6} />)
    expect(screen.getAllByRole('article')).toHaveLength(1)
    expect(screen.getByRole('heading', { name: 'Clip 6' })).toBeTruthy()
  })
  it('supports empty clips and a safe positive default page size', () => {
    const { rerender } = render(<EvidenceGrid clips={[]} page={1} />)
    expect(screen.getByText(/No evidence clips/)).toBeTruthy()
    rerender(<EvidenceGrid clips={clips} page={1} pageSize={0} />)
    expect(screen.getAllByRole('article')).toHaveLength(6)
  })
})




