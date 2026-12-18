import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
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
test('explicit approval writes a unique replacement and protects stale proposals',async t=>{
  const root=await mkdtemp(join(tmpdir(),'fieldnotes-review-'));
  t.after(()=>rm(root,{recursive:true,force:true}));
  const file=join(root,'main.tsx');
  await writeFile(file,'<h1>Hello</h1>');
  const queue=createReviewQueue({root});
  const first=await queue.propose({file:'main.tsx',before:'Hello',after:'Welcome'});
  const stale=await queue.propose({file:'main.tsx',before:'Hello',after:'Goodbye'});
  assert.equal(await readFile(file,'utf8'),'<h1>Hello</h1>');
  assert.equal((await queue.review(first.id,'approve')).status,'applied');
  await assert.rejects(queue.review(stale.id,'approve'),/Source changed/);
  assert.equal(await readFile(file,'utf8'),'<h1>Welcome</h1>');
});
