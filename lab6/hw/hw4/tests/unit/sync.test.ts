import { expect, it, vi } from 'vitest';
import { mergePosts } from '../../apps/web/src/lib/feed';
import { subscribeToPosts } from '../../apps/web/src/lib/pusher';
import { feedChannel, postCreatedEvent, type Post } from '../../shared/contracts';

const first: Post = {
  _id: 'item1', authorUid: 'sample-user', username: 'Sample', caption: 'Photo',
  createdAt: '2026-05-18T12:00:00.000Z', mediaUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
};

it('merges out-of-order snapshots and repeated realtime deltas by stable ID', () => {
  const newer = { ...first, _id: 'item2', createdAt: '2026-05-19T12:00:00.000Z' };
  expect(mergePosts(mergePosts([newer], [first]), [first, newer, first])).toEqual([newer, first]);
});

it('validates Pusher messages and releases every registered handler and connection', () => {
  const listeners = new Map<string, (payload: unknown) => void>();
  const bind = vi.fn((key: string, callback: (payload: unknown) => void) => listeners.set(key, callback));
  const unbind = vi.fn((key: string) => listeners.delete(key));
  const connection = {
    subscribe: vi.fn(() => ({ bind, unbind })), unsubscribe: vi.fn(), disconnect: vi.fn(),
  };
  const receive = vi.fn();
  const ready = vi.fn();
  const stop = subscribeToPosts(connection, receive, ready);
  expect(connection.subscribe).toHaveBeenCalledWith(feedChannel);
  const listener = listeners.get(postCreatedEvent);
  expect(listener).toBeDefined();
  listener?.({ caption: 'malformed' });
  listener?.(first);
  listeners.get('pusher:subscription_succeeded')?.({});
  expect(receive).toHaveBeenCalledExactlyOnceWith(first);
  expect(ready).toHaveBeenCalledOnce();
  stop();
  listener?.(first);
  expect(receive).toHaveBeenCalledOnce();
  expect(unbind).toHaveBeenCalledTimes(2);
  expect(connection.unsubscribe).toHaveBeenCalledWith(feedChannel);
  expect(connection.disconnect).toHaveBeenCalledOnce();
});
