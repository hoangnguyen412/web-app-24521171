import { expect, it } from 'vitest'
import { editQuery, filterPhotos } from './gallery.js'
import { photos } from './data/photos.js'

it('filters Vietnamese text without diacritics and combines collection/search', () => {
  expect(filterPhotos(photos, 'thac', 'landscape').map(photo => photo.id)).toEqual(['1039'])
  expect(filterPhotos(photos, 'Rachel Davis', 'all').map(photo => photo.id)).toEqual(['1040'])
  expect(filterPhotos(photos, 'Rachel Davis', 'landscape')).toEqual([])
})

it('edits query immutably and preserves unrelated keys when closing a selection', () => {
  const original = new URLSearchParams('photoId=1015&keep=yes&q=water')
  const next = editQuery(original, { photoId: null, collection: 'landscape' })
  expect(next.get('photoId')).toBe(null)
  expect(next.get('keep')).toBe('yes')
  expect(next.get('q')).toBe('water')
  expect(original.get('photoId')).toBe('1015')
})
