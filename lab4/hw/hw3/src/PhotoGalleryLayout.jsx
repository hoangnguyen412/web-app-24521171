import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { collections, photos } from './data/photos.js'
import { editQuery, filterPhotos } from './gallery.js'
import PhotoImage from './components/PhotoImage.jsx'
import PhotoDialog from './components/PhotoDialog.jsx'

export default function PhotoGalleryLayout() {
  const [searchParams, setSearchParams] = useSearchParams()
  const selectedPhotoId = searchParams.get('photoId')
  const selectedPhoto = photos.find(photo => photo.id === selectedPhotoId)
  const query = searchParams.get('q') || ''
  const rawCollection = searchParams.get('collection') || 'all'
  const collection = Object.hasOwn(collections, rawCollection) ? rawCollection : 'all'
  const visiblePhotos = filterPhotos(photos, query, collection)
  const dialogRef = useRef(null)
  const closeButtonRef = useRef(null)
  const triggerRef = useRef(null)
  const headingRef = useRef(null)
  const latestSelection = useRef(selectedPhotoId)
  const pendingProgrammaticCloses = useRef(0)
  const [dialogError, setDialogError] = useState('')
  latestSelection.current = selectedPhotoId

  function closeSelection() {
    setSearchParams(editQuery(searchParams, { photoId: null }), { replace: true, preventScrollReset: true })
  }
  function restoreFocus() {
    const trigger = triggerRef.current
    const target = trigger?.isConnected && !trigger.disabled ? trigger : headingRef.current
    target?.focus({ preventScroll: true })
  }
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (selectedPhotoId !== null && !dialog.open) {
      if (typeof dialog.showModal !== 'function') {
        setDialogError('Trình duyệt chưa hỗ trợ native dialog. Hãy mở bằng Chrome, Edge hoặc Firefox hiện đại.')
        return
      }
      try { dialog.showModal(); closeButtonRef.current?.focus({ preventScroll: true }); setDialogError('') } catch {
        setDialogError('Chưa thể mở cửa sổ ảnh. Đóng lựa chọn rồi thử lại.')
      }
    } else if (selectedPhotoId === null && dialog.open) {
      pendingProgrammaticCloses.current += 1
      dialog.close()
    }
  }, [selectedPhotoId])

  function onDialogClose() {
    if (pendingProgrammaticCloses.current > 0) {
      pendingProgrammaticCloses.current -= 1
      if (latestSelection.current === null && !dialogRef.current?.open) restoreFocus()
      return
    }
    // An older queued close event must not clear a newer selection that is already open.
    if (dialogRef.current?.open) return
    restoreFocus()
    if (latestSelection.current !== null) closeSelection()
  }
  function openPhoto(photo, event) {
    triggerRef.current = event.currentTarget
    setSearchParams(editQuery(searchParams, { photoId: photo.id }), { preventScrollReset: true })
  }
  function movePhoto(direction) {
    const current = photos.findIndex(photo => photo.id === selectedPhotoId)
    const next = photos[(current + direction + photos.length) % photos.length]
    setSearchParams(editQuery(searchParams, { photoId: next.id }), { replace: true, preventScrollReset: true })
  }
  function changeFilter(changes) {
    setSearchParams(editQuery(searchParams, { ...changes, photoId: null }), { replace: true, preventScrollReset: true })
  }

  return <div className="gallery-app">
    <a className="skip-link" href="#gallery-content">Đến bộ sưu tập</a>
    <header className="topbar"><a className="wordmark" href="/" aria-label="Stillframe — về bộ sưu tập"><span className="brand-icon" aria-hidden="true">✳</span>stillframe<span className="brand-period">.</span></a><span className="header-note">A LITTLE SPACE TO LOOK CLOSER</span><span className="lab-badge">LAB 04 / HW 03</span></header>
    <main id="gallery-content"><section className="hero"><div className="hero-copy"><p className="eyebrow">THE EVERYDAY ARCHIVE — VOL. 01</p><h1 ref={headingRef} tabIndex={-1}>Chậm một nhịp.<br /><em>Nhìn thêm một chút.</em></h1><p>Những khung hình đáng để dừng lại.<br />Từ khoảng trời rộng đến những điều rất nhỏ.</p><div className="demo-badge"><span /> DEMO · {photos.length} ảnh mẫu lưu cục bộ</div></div><div className="hero-art" aria-hidden="true"><div className="hero-photo"><img src={photos[0].localSrc} alt="" width={1000} height={750} /><span>01 / A DIFFERENT PERSPECTIVE</span></div><span className="hero-stamp">TAKE A<br />CLOSER<br />LOOK ↗</span></div></section>
      <section className="collection-section" aria-labelledby="collection-heading"><div className="collection-heading"><div><p className="eyebrow">EXPLORE THE COLLECTION</p><h2 id="collection-heading">Một thế giới, nhiều góc nhìn<span> ({String(visiblePhotos.length).padStart(2, '0')})</span></h2></div><p>Chọn một ảnh để xem lớn ↗</p></div><div className="gallery-tools"><nav className="collection-tabs" aria-label="Lọc chủ đề">{Object.entries(collections).map(([value, label]) => <button key={value} aria-pressed={collection === value} onClick={() => changeFilter({ collection: value === 'all' ? null : value })}>{label}{value === 'all' && <span>{photos.length}</span>}</button>)}</nav><div className="search-box"><label className="sr-only" htmlFor="photo-search">Tìm ảnh hoặc tác giả</label><span aria-hidden="true">⌕</span><input id="photo-search" type="search" value={query} maxLength={120} placeholder="Tìm ảnh, tác giả…" onChange={event => changeFilter({ q: event.target.value })} /></div></div>
        <p className="result-summary" role="status" aria-live="polite">{visiblePhotos.length} ảnh{collection !== 'all' ? ` · ${collections[collection]}` : ''}{query ? ` · tìm “${query}”` : ''}</p>
        {dialogError && selectedPhotoId !== null && <div className="dialog-error" role="alert"><p>{dialogError}</p><button onClick={closeSelection}>Đóng lựa chọn ảnh</button></div>}
        {visiblePhotos.length ? <div className="photo-grid">{visiblePhotos.map((photo, index) => <article className="photo-card" key={photo.id}><button className="thumbnail" aria-label={`Mở ảnh ${photo.title} — ${photo.id}`} onClick={event => openPhoto(photo, event)}><PhotoImage photo={photo} loading={index < 3 ? 'eager' : 'lazy'} /><span className="image-number">{String(photos.indexOf(photo) + 1).padStart(2, '0')}</span><span className="expand-icon" aria-hidden="true">↗</span></button><div className="card-caption"><div><p>{collections[photo.collection]}</p><h3>{photo.title}</h3></div><span className="card-dot" aria-hidden="true">•</span></div><p className="card-credit">Ảnh: {photo.author}</p></article>)}</div> : <div className="empty-gallery"><span>⌕</span><h3>Chưa có ảnh phù hợp</h3><p>Thử một từ khóa khác hoặc xem lại toàn bộ bộ sưu tập.</p><button onClick={() => changeFilter({ q: null, collection: null })}>Xóa bộ lọc</button></div>}
      </section><section className="gallery-note"><span aria-hidden="true">✳</span><p>Mỗi khung hình là một lời mời<br /><strong>nhìn thế giới chậm hơn.</strong></p><small>URL lưu ảnh đang mở.<br />Escape để đóng, ← → để khám phá.</small></section></main>
    <footer><span>STILLFRAME © DEMO HỌC TẬP / KHÔNG CÓ UPLOAD HOẶC TÀI KHOẢN</span><span>Ảnh: Unsplash qua Lorem Picsum · Có credit trong mỗi ảnh</span></footer>
    <PhotoDialog dialogRef={dialogRef} closeButtonRef={closeButtonRef} photo={selectedPhoto} selectedPhotoId={selectedPhotoId} count={photos.length} index={photos.findIndex(photo => photo.id === selectedPhotoId)} onClose={onDialogClose} onCancel={event => { event.preventDefault(); closeSelection() }} requestClose={closeSelection} onMove={movePhoto} />
  </div>
}
