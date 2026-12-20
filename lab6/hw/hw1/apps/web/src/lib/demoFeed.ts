import type { Post } from '../../../../shared/contracts';
import bridge from '../assets/bridge.webp';
import walk from '../assets/waterfront.webp';
import { mergePosts, type FeedClient } from './feed';

export const demoArtwork = bridge;

function photo(bytes: Uint8Array, type: string) {
  switch (type) {
    case 'image/jpeg': return bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
    case 'image/png': return [137, 80, 78, 71, 13, 10, 26, 10].every((byte, i) => bytes[i] === byte);
    case 'image/webp': return String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF'
      && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP';
    default: return false;
  }
}

function readPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('The demo could not read this image.'));
    reader.readAsDataURL(file);
  });
}

const specimens = [
  ['Archive studio', bridge, 'A quiet canal at blue hour. An illustration of how a photo and its context appear in the archive.'],
  ['Field notes', walk, 'Illustrative waterfront at dawn, with brick steps and rain-wet stone.'],
  ['Image desk', bridge, 'Illustrative study of lamplight along the canal.'],
  ['Context desk', walk, 'Illustrative view of a riverside walkway after the rain.'],
  ['Sample collection', bridge, 'Illustrative overview of the evening waterfront.'],
] as const;

export function demoFeed(): FeedClient {
  let posts: Post[] = specimens.map(([username, mediaUrl, caption], i) => ({
    _id: 'sample-' + i, authorUid: 'example', username, mediaUrl, caption,
    createdAt: new Date(Date.UTC(2026, 4, 18 - i, 12)).toISOString(),
  }));
  return {
    async list() { return posts; },
    async publish(session, draft, progress) {
      for (const step of [24, 51, 77, 100]) {
        await new Promise((resolve) => setTimeout(resolve, 340));
        progress(step);
      }
      const header = new Uint8Array(await draft.file.slice(0, 12).arrayBuffer());
      if (!photo(header, draft.file.type)) throw new Error('This file does not match its image type.');
      const post: Post = { _id: crypto.randomUUID(), authorUid: 'demo-member', username: session.name,
        mediaUrl: await readPhoto(draft.file), caption: draft.caption, createdAt: new Date().toISOString() };
      posts = mergePosts(posts, [post]);
      return post;
    },
  };
}
