import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readComponent,createReviewQueue} from './workspace.mjs';
test('rejects paths outside the component allowlist',async()=>{
  await assert.rejects(readComponent('../.env'));
});
test('rejecting a proposal never writes and consumes its ID',async()=>{
  const queue=createReviewQueue();
  const source=await readComponent('main.tsx');
  const patch=await queue.propose({file:'main.tsx',before:'Life in',after:'Life through'});
  assert.equal((await queue.review(patch.id,'reject')).status,'rejected');
  await assert.rejects(queue.review(patch.id,'approve'));
  assert.equal(await readComponent('main.tsx'),source);
});
