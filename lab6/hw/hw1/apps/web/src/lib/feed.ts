import type { Post } from '../../../../shared/contracts';
import type { Session } from './auth';

export type Draft = { file: File; caption: string; preview: string };
export type FeedClient = {
  list(signal?: AbortSignal): Promise<Post[]>;
  publish(session: Session, draft: Draft, progress: (value: number) => void): Promise<Post>;
  subscribe?(onPost: (post: Post) => void, onReady: () => void): () => void;
};

export function mergePosts(current: Post[], incoming: Post[]): Post[] {
  const records = new Map(current.map((post) => [post._id, post]));
  for (const post of incoming) records.set(post._id, post);
  return [...records.values()].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt) || b._id.localeCompare(a._id)).slice(0, 50);
}
