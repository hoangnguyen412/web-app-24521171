import { useEffect, useRef, useState } from 'react';
import type { Post } from '../../../../shared/contracts';
import type { Session } from '../lib/auth';
import { mergePosts, type FeedClient } from '../lib/feed';

export function useSocialFeed(client: FeedClient) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [pending, setPending] = useState<Post | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const inFlight = useRef(false);

  useEffect(() => {
    const abort = new AbortController();
    function receive(post: Post) {
      if (!abort.signal.aborted) setPosts((current) => mergePosts(current, [post]));
    }
    function refresh() {
      void client.list(abort.signal).then((snapshot) => {
        if (!abort.signal.aborted) {
          setPosts((current) => mergePosts(current, snapshot));
          setError('');
        }
      }).catch(() => {
        if (!abort.signal.aborted) setError('The feed could not load. Please try again.');
      }).finally(() => {
        if (!abort.signal.aborted) setLoading(false);
      });
    }
    refresh();
    const unsubscribe = client.subscribe?.(receive, refresh);
    return () => {
      abort.abort();
      unsubscribe?.();
    };
  }, [client, revision]);

  async function publish(session: Session, file: File, caption: string) {
    if (inFlight.current) return;
    inFlight.current = true;
    const preview = URL.createObjectURL(file);
    setProgress(0);
    setPending({
      _id: 'pending-' + crypto.randomUUID(), authorUid: '', username: session.name, caption,
      mediaUrl: preview, createdAt: new Date().toISOString(),
    });
    try {
      const post = await client.publish(session, { file, caption, preview }, setProgress);
      setPosts((current) => mergePosts(current, [post]));
    } finally {
      setPending(null);
      setProgress(null);
      URL.revokeObjectURL(preview);
      inFlight.current = false;
    }
  }
  return { posts, pending, progress, loading, error, publish, retry: () => {
    setLoading(true);
    setRevision((value) => value + 1);
  } };
}
