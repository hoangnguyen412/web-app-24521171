import { describe, expect, it } from 'vitest';
import * as ex0 from '../../ex0/src/feed.ts';
import * as ex1 from '../../ex1/src/feed.ts';
import { imageMetadata, maxBytes, verifyImage } from '../../ex1/media.mjs';
import { createReviewQueue, readComponent } from '../../ex2/workspace.mjs';
import { stopWhen } from '../../ex2/agent.mjs';

describe.each([['Ex0', ex0], ['Ex1', ex1]])('%s feed regressions', (_name, feed) => {
  it('rejects malformed credentials and a whitespace-only registration name', () => {
    expect(feed.login.safeParse({ email: 'bad', password: 'short' }).success).toBe(false);
    expect(feed.register.safeParse({ email: 'dev@example.com', password: 'valid-password', name: '  ' }).success).toBe(false);
  });

  it('applies replayed Pusher deltas without duplicating a post or dropping neighbors', () => {
    const earlier = { _id: 'a', caption: 'Original' };
    const neighbor = { _id: 'b', caption: 'Another post' };
    const update = { _id: 'a', caption: 'Updated' };
    const first = feed.merge([earlier, neighbor], update);
    expect(feed.merge(first, update)).toEqual([update, neighbor]);
    expect(feed.post.safeParse({ _id: 'a', caption: 'Incomplete payload' }).success).toBe(false);
  });
});

describe('Ex1 upload regressions', () => {
  it('rejects media above the size cap and bytes disguised as a PNG', async () => {
    expect(imageMetadata.safeParse({ type: 'image/png', size: maxBytes }).success).toBe(true);
    expect(imageMetadata.safeParse({ type: 'image/png', size: maxBytes + 1 }).success).toBe(false);
    await expect(verifyImage(Buffer.from('not an image'), 'image/png')).rejects.toMatchObject({ status: 415 });
  });
});

describe('Ex2 QA boundaries', () => {
  it('keeps the source intact during proposal and rejects later approval after rejection', async () => {
    const queue = createReviewQueue();
    const source = await readComponent('main.tsx');
    const patch = await queue.propose({ file: 'main.tsx', before: 'Life in', after: 'Life through' });
    expect(await readComponent('main.tsx')).toBe(source);
    await queue.review(patch.id, 'reject');
    await expect(queue.review(patch.id, 'approve')).rejects.toThrow(/No pending patch/);
    expect(await readComponent('main.tsx')).toBe(source);
  });

  it('blocks secret paths and stops the agent on step twenty', async () => {
    await expect(readComponent('../.env')).rejects.toThrow(/allowlist/);
    expect(stopWhen({ steps: Array(19) })).toBe(false);
    expect(stopWhen({ steps: Array(20) })).toBe(true);
  });
});
