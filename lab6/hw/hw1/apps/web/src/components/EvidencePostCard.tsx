import { useState } from 'react';
import { Check, Eye, Image as ImageIcon } from 'lucide-react';
import type { Post } from '../../../../shared/contracts';

const formatDate = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' });

export function EvidencePostCard({ post, pending }: { post: Post; pending?: boolean }) {
  const [reviewed, setReviewed] = useState(false);
  return <article className="post-card">
    <header className="post-header">
      <div className="avatar" aria-hidden="true">{post.username.slice(0, 2).toUpperCase()}</div>
      <div>
        <h3>{post.username}</h3>
        <time dateTime={post.createdAt}>{formatDate.format(new Date(post.createdAt))}</time>
      </div>
      <span className="post-label"><ImageIcon size={13} aria-hidden="true" />
        {pending ? 'Publishing…' : 'Photo post'}
      </span>
    </header>
    <p className="post-caption">{post.caption}</p>
    <img className="post-image" src={post.mediaUrl} alt={post.caption} loading="lazy"
      width="1120" height="620" />
    <footer className="post-footer">
      <button type="button" className="review-button" aria-pressed={reviewed}
        disabled={pending} onClick={() => setReviewed(!reviewed)}>
        {reviewed ? <Check size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
        Mark as reviewed
      </button>
      <span>{reviewed ? 'Reviewed on this device' : 'Personal review only'}</span>
    </footer>
  </article>;
}
