import Pusher from 'pusher-js';
import { feedChannel, postCreatedEvent, postSchema, type Post } from '../../../../shared/contracts';
import type { FeedClient } from './feed';

const readyEvent = 'pusher:subscription_succeeded';

type Handler = (value: unknown) => void;
type Channel = {
  bind(name: string, listener: Handler): unknown;
  unbind(name: string, listener: Handler): unknown;
};
type Connection = {
  subscribe(name: string): Channel;
  unsubscribe(name: string): void;
  disconnect(): void;
};

export function subscribeToPosts(connection: Connection, onPost: (post: Post) => void, onReady: () => void) {
  const channel = connection.subscribe(feedChannel);
  let active = true;
  function receive(value: unknown) {
    if (!active) return;
    const post = postSchema.safeParse(value);
    if (post.success) onPost(post.data);
  }
  channel.bind(postCreatedEvent, receive);
  channel.bind(readyEvent, onReady);
  return () => {
    active = false;
    channel.unbind(postCreatedEvent, receive);
    channel.unbind(readyEvent, onReady);
    connection.unsubscribe(feedChannel);
    connection.disconnect();
  };
}

export function withRealtime(client: FeedClient): FeedClient {
  const key = import.meta.env.VITE_PUSHER_KEY?.trim();
  const cluster = import.meta.env.VITE_PUSHER_CLUSTER?.trim();
  if (!key || !cluster) throw new Error('Missing Pusher configuration.');
  return {
    ...client,
    subscribe: (onPost, onReady) => subscribeToPosts(new Pusher(key, { cluster, forceTLS: true }), onPost, onReady),
  };
}
