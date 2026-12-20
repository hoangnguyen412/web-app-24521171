import { useEffect, useRef, useState } from 'react';
import { Aperture, ArrowRight, BookOpen, CircleAlert, Images, LayoutGrid, LogIn, LogOut, Plus } from 'lucide-react';
import { AuthPanel } from './components/AuthPanel';
import { EvidencePostCard } from './components/EvidencePostCard';
import { IncidentStories } from './components/IncidentStories';
import { UploadModal } from './components/UploadModal';
import { useSocialFeed } from './hooks/useSocialFeed';
import type { AuthClient, Session } from './lib/auth';
import type { FeedClient } from './lib/feed';

export function App({ auth, client, demo, artwork }: {
  auth: AuthClient; client: FeedClient; demo: boolean; artwork?: string;
}) {
  const [session, setSession] = useState<Session | null>(null);
  const [showAuth, setShowAuth] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [notice, setNotice] = useState('');
  const [active, setActive] = useState('feed');
  const heading = useRef<HTMLHeadingElement>(null);
  const focusFeed = useRef(false);
  const focusAuth = useRef(false);
  const feed = useSocialFeed(client);
  useEffect(() => auth.observe(setSession), [auth]);
  useEffect(() => {
    if (showAuth && !session && focusAuth.current) {
      document.getElementById('email')?.focus();
      focusAuth.current = false;
    } else if ((!showAuth || session) && focusFeed.current) {
      heading.current?.focus();
      focusFeed.current = false;
    }
  }, [showAuth, session]);

  function signIn() {
    focusAuth.current = true;
    focusFeed.current = true;
    setShowAuth(true);
    window.scrollTo(0, 0);
  }
  function closeAuth() { setShowAuth(false); }
  function openUpload() {
    setNotice('');
    if (session) setShowUpload(true);
    else signIn();
  }

  const authScreen = showAuth && !session;
  return <>
    <a className="skip" href="#main-content">Skip to content</a>
    <header className="topbar">
      <div className="topbar-inner">
        <a className="brand" href={authScreen ? '#' : '#feed'} onClick={closeAuth}>
          <span className="brand-icon"><Aperture size={23} aria-hidden="true" /></span>
          <span>Witness <small>COMMUNITY ARCHIVE</small></span>
        </a>
        <div className="top-actions">
          {demo && <span className="demo-pill">Demo mode</span>}
          {session ? <button className="secondary" onClick={() => {
            closeAuth();
            void auth.logout().catch(() => setNotice('Sign-out failed. Please try again.'));
          }}><LogOut size={16} aria-hidden="true" />Sign out</button>
            : !authScreen && <button className="secondary" onClick={signIn}><LogIn size={16} aria-hidden="true" />Sign in</button>}
        </div>
      </div>
    </header>
    {authScreen ? <AuthPanel auth={auth} demo={demo} onBack={closeAuth} /> : <div className="layout">
      <aside className="sidebar">
        <nav aria-label="Archive navigation">
          <a href="#feed" className={active === 'feed' ? 'active' : undefined}
            aria-current={active === 'feed' ? 'location' : undefined} onClick={() => setActive('feed')}>
            <LayoutGrid size={19} aria-hidden="true" /> Newsfeed
          </a>
          <a href="#stories" className={active === 'stories' ? 'active' : undefined}
            aria-current={active === 'stories' ? 'location' : undefined} onClick={() => setActive('stories')}>
            <Images size={19} aria-hidden="true" /> Stories
          </a>
        </nav>
        <button className="primary wide sidebar-publish" onClick={openUpload}><Plus size={20} aria-hidden="true" /> New post</button>
      </aside>
      <main id="main-content" tabIndex={-1}>
        <section className="hero" id="feed" aria-labelledby="feed-title">
          {artwork && <img src={artwork} alt="" className="hero-art" />}
          <div className="hero-content">
            <p className="project-name">#JusticeForHimassTanVuu</p>
            <h1 id="feed-title" tabIndex={-1} ref={heading}>Community archive</h1>
            <p>Follow photo stories and contribute media with context.</p>
          </div>
        </section>
        <IncidentStories posts={feed.posts} />
        <section aria-labelledby="newsfeed-title" className="newsfeed">
          <header className="section-header">
            <div><h2 id="newsfeed-title">Newsfeed</h2><p>Latest photo posts</p></div>
            <button className="primary" onClick={openUpload}><Plus size={19} aria-hidden="true" /> New post</button>
          </header>
          <p className="feedback" role="status">{notice}</p>
          {feed.loading && <p className="empty-state" role="status">Loading posts…</p>}
          {feed.error && <div className="empty-state"><p role="alert">{feed.error}</p>
            <button className="secondary" onClick={feed.retry}>Retry</button></div>}
          {!feed.loading && !feed.error && feed.posts.length === 0 && !feed.pending
            && <p className="empty-state">No posts yet. Publish the first photo to start the archive.</p>}
          {feed.pending && <EvidencePostCard key={feed.pending._id} post={feed.pending} pending />}
          {feed.posts.map((post) => <EvidencePostCard key={post._id} post={post} />)}
        </section>
        <aside className="mobile-about" aria-label="About this archive">
          {demo ? 'Demo content is illustrative.' : 'Posts are contributed by community members.'}
        </aside>
      </main>
      <aside className="context" aria-label="About this archive">
        <div className="context-card">
          <span className="context-icon"><BookOpen size={20} aria-hidden="true" /></span>
          <h2>About this archive</h2>
          <p>Share photos with a clear description so readers can understand their context.</p>
          {demo && <div className="sample-note"><CircleAlert size={17} aria-hidden="true" />
            <p><strong>Illustrative content</strong><br />Sample images and posts are fictional and do not document the incident.</p>
          </div>}
        </div>
        {!session && <button className="text-button contribution" onClick={signIn}>
          Sign in to contribute <ArrowRight size={16} aria-hidden="true" />
        </button>}
      </aside>
    </div>}
    {showUpload && session && <UploadModal progress={feed.progress} onClose={() => setShowUpload(false)}
      onPublish={async (file, caption) => {
        await feed.publish(session, file, caption);
        setNotice(demo ? 'Photo published in demo mode.' : 'Photo published.');
        setShowUpload(false);
      }} />}
  </>;
}
