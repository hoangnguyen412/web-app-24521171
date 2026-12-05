import { useState } from 'react'

export default function PhotoImage({ photo, className = '', loading = 'lazy' }) {
  const [failed, setFailed] = useState(false)
  if (failed) return <div className={`image-fallback ${className}`} role="img" aria-label={`Không tải được ảnh: ${photo.title}`}><span>▧</span><p>Không tải được ảnh</p><small>{photo.id} · Kiểm tra file ảnh cục bộ</small></div>
  return <img className={className} src={photo.localSrc} width={photo.width} height={photo.height} alt={photo.alt} loading={loading} decoding="async" onError={() => setFailed(true)} />
}
