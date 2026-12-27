import { useId, useState } from 'react';
import { Check, Eye, Image as ImageIcon } from 'lucide-react';
import type { Post } from '../../../../shared/contracts';

const formatDate = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' });

interface PostCardProps {
  post: Post;
  pending?: boolean;
}

export function EvidencePostCard({ post, pending }: PostCardProps) {
  const scope = useId();
  const [verified, setVerified] = useState(false);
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
      <button type="button" className="review-button" aria-pressed={verified} aria-describedby={scope}
        disabled={pending} onClick={() => setVerified(!verified)}>
        {verified ? <Check size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
        {verified ? 'Evidence Verified' : 'Verify Evidence'}
      </button>
      <span id={scope}>{verified ? 'Local review recorded. Authenticity is unconfirmed.' : 'Local review only'}</span>
    </footer>
  </article>;
}
