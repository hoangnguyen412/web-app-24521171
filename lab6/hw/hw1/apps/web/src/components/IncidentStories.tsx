import { useState } from 'react';
import { ChevronLeft, ChevronRight, X, Images } from 'lucide-react';
import type { Post } from '../../../../shared/contracts';
import { Modal } from './Modal';

const visibleCount = 4;
export function IncidentStories({ posts }: { posts: Post[] }) {
  const stories = posts.slice(0, 12);
  const [offset, setOffset] = useState(0);
  const [selected, setSelected] = useState<Post | null>(null);
  const limit = Math.max(0, stories.length - visibleCount);
  const start = Math.min(offset, limit);
  return <section className="stories" id="stories" aria-labelledby="stories-title">
    <header className="section-header">
      <div><h2 id="stories-title">Incident stories</h2><p>Recent images from the archive</p></div>
      <div className="carousel-controls">
        <button className="icon-button" aria-label="Previous stories" disabled={start === 0}
          onClick={() => setOffset(start - 1)}><ChevronLeft aria-hidden="true" size={20} /></button>
        <button className="icon-button" aria-label="Next stories" disabled={start >= limit}
          onClick={() => setOffset(start + 1)}><ChevronRight aria-hidden="true" size={20} /></button>
      </div>
    </header>
    {stories.length === 0 ? <p className="empty-state">Stories appear when images are published.</p>
      : <div className="story-grid" aria-label="Recent photo stories">
        {stories.slice(start, start + visibleCount).map((post) => <button className="story" type="button"
          key={post._id} onClick={() => setSelected(post)}
          aria-label={'Open story by ' + post.username + ': ' + post.caption}>
          <img src={post.mediaUrl} alt="" />
          <span className="story-icon"><Images size={16} aria-hidden="true" /></span>
          <span className="story-name">{post.username}</span>
        </button>)}
      </div>}
    {selected && <Modal title="Photo story" onClose={() => setSelected(null)}>
      <button type="button" className="icon-button dialog-close" aria-label="Close story"
        onClick={() => setSelected(null)}><X aria-hidden="true" size={20} /></button>
      <img className="story-preview" src={selected.mediaUrl} alt={selected.caption} />
      <p>{selected.caption}</p>
    </Modal>}
  </section>;
}
