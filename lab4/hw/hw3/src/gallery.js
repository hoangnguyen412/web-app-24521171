function normalize(value) { return value.trim().toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd') }

export function filterPhotos(photos, query, collection) {
  const needle = normalize(query)
  return photos.filter(photo => (collection === 'all' || photo.collection === collection) && normalize([photo.title, photo.author, photo.description, ...photo.tags].join(' ')).includes(needle))
}

export function editQuery(current, changes) {
  const next = new URLSearchParams(current)
  for (const [name, value] of Object.entries(changes)) {
    if (value === null || value === '') next.delete(name)
    else next.set(name, value)
  }
  return next
}
