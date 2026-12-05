import { collections } from '../data/photos.js'
import PhotoImage from './PhotoImage.jsx'

export default function PhotoDialog({ dialogRef, closeButtonRef, photo, selectedPhotoId, count, index, onClose, onCancel, requestClose, onMove }) {
  function onBackdrop(event) {
    if (event.target !== event.currentTarget) return
    const bounds = event.currentTarget.getBoundingClientRect()
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) requestClose()
  }
  function onKeyDown(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest('input, textarea, select, [contenteditable="true"]')) return
    if (photo && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      event.preventDefault()
      onMove(event.key === 'ArrowRight' ? 1 : -1)
    }
  }
  return <dialog className="photo-dialog" ref={dialogRef} aria-labelledby="photo-dialog-title" aria-describedby="photo-dialog-description" onClose={onClose} onCancel={onCancel} onClick={onBackdrop} onKeyDown={onKeyDown}>
    <div className="dialog-toolbar"><span>{photo ? `${String(index + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}` : 'ẢNH KHÔNG TỒN TẠI'}<small>STILLFRAME / VIEWER</small></span><button ref={closeButtonRef} className="close-button" aria-label="Đóng ảnh" onClick={requestClose}>×</button></div>
    {photo ? <div className="dialog-body"><div className="dialog-visual"><PhotoImage key={photo.id} photo={photo} loading="eager" /><div className="viewer-controls"><button onClick={() => onMove(-1)} aria-label="Ảnh trước">←</button><span>Duyệt toàn bộ bộ sưu tập</span><button onClick={() => onMove(1)} aria-label="Ảnh tiếp theo">→</button></div></div><div className="dialog-info"><p className="eyebrow">{collections[photo.collection]} / {photo.id}</p><h2 id="photo-dialog-title">{photo.title}</h2><p id="photo-dialog-description">{photo.description}</p><div className="photo-author"><span className="author-avatar" aria-hidden="true">{photo.author.slice(0, 1)}</span><div><small>ẢNH CỦA</small><strong>{photo.author}</strong></div></div><dl><div><dt>Bản demo cục bộ</dt><dd>{photo.width} × {photo.height} px</dd></div><div><dt>Ảnh gốc</dt><dd>{photo.originalWidth} × {photo.originalHeight} px</dd></div><div><dt>Nguồn</dt><dd>Unsplash qua Lorem Picsum</dd></div></dl><ul className="tags">{photo.tags.map(tag => <li key={tag}>{tag}</li>)}</ul><a className="source-link" href={photo.sourceUrl} target="_blank" rel="noreferrer">Xem ảnh & tác giả gốc ↗</a><p className="viewer-hint"><kbd>←</kbd> <kbd>→</kbd> chuyển ảnh · <kbd>Esc</kbd> đóng<br />URL hiện tại mở lại đúng ảnh này.</p></div></div> : <div className="missing-photo"><span>▧</span><h2 id="photo-dialog-title">Không tìm thấy ảnh</h2><p id="photo-dialog-description">Mã ảnh “{selectedPhotoId || '(trống)'}” không có trong bộ sưu tập mẫu.</p><p>Đóng cửa sổ để chọn một ảnh khác.</p></div>}
  </dialog>
}
