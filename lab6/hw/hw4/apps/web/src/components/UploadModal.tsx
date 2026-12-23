import { useEffect, useState, type FormEvent } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { captionSchema, mediaInputSchema, mediaTypes } from '../../../../shared/contracts';
import { Modal } from './Modal';

export function UploadModal({ onClose, onPublish, progress, demo }: {
  onClose: () => void; onPublish: (file: File, caption: string) => Promise<void>; progress: number | null; demo: boolean;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const [error, setError] = useState('');
  const busy = progress !== null;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const caption = captionSchema.safeParse(data.get('caption'));
    if (!file) { setError('Choose an image to publish.'); return; }
    if (!caption.success) { setError(caption.error.issues[0]?.message ?? 'Check the caption.'); return; }
    setError('');
    try {
      await onPublish(file, caption.data);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Upload failed. Please try again.');
    }
  }

  return <Modal title="Publish a photo" onClose={() => { if (!busy) onClose(); }}>
    <button type="button" className="icon-button dialog-close" onClick={onClose} disabled={busy}
      aria-label="Close upload"><X size={20} aria-hidden="true" /></button>
    <p>{demo ? 'Demo upload. Transfer progress is simulated in this tab.' : 'Your browser sends the image directly to Cloudinary using a signed upload.'}</p>
    <form onSubmit={submit} noValidate>
      <label className="file-picker" htmlFor="photo">
        <ImagePlus aria-hidden="true" size={24} />
        <span>{file?.name ?? 'Choose an image'}</span>
        <small id="file-hint">JPG, PNG or WebP · up to 5 MB</small>
      </label>
      <input className="file-input" id="photo" type="file" accept={mediaTypes.join(',')} disabled={busy}
        aria-describedby="file-hint" onChange={(event) => {
          const candidate = event.currentTarget.files?.[0];
          setError('');
          setPreview('');
          if (!candidate) { setFile(null); return; }
          const metadata = mediaInputSchema.safeParse({ mime: candidate.type, bytes: candidate.size });
          if (!metadata.success) {
            setError(metadata.error.issues[0]?.message ?? 'Invalid image.');
            event.currentTarget.value = '';
            setFile(null);
            return;
          }
          setFile(candidate);
        }} />
      {preview && <figure className="upload-preview">
        <img src={preview} alt="Selected image preview" />
      </figure>}
      <label htmlFor="caption">Caption</label>
      <textarea id="caption" name="caption" placeholder="Describe what this photo shows" rows={3}
        maxLength={500} disabled={busy} />
      {error && <p className="form-error" role="alert">{error}</p>}
      {progress !== null && <div className="progress">
        <label htmlFor="upload-progress">{progress === 100 ? 'Saving evidence metadata…' : 'Uploading photo · ' + progress + '%'}</label>
        <progress id="upload-progress" max="100" value={progress} />
      </div>}
      <div className="dialog-actions">
        <button type="button" className="secondary" onClick={onClose} disabled={busy}>Cancel</button>
        <button className="primary" disabled={busy}>{busy ? 'Publishing…' : 'Publish photo'}</button>
      </div>
    </form>
  </Modal>;
}
