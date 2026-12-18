import {test} from 'node:test';
import assert from 'node:assert/strict';
import {imageMetadata, verifyImage, maxBytes} from './media.mjs';
test('signing rejects unsupported and oversized metadata',()=>{
  assert.equal(imageMetadata.safeParse({type:'image/svg+xml',size:1}).success,false);
  assert.equal(imageMetadata.safeParse({type:'image/png',size:maxBytes+1}).success,false);
});
test('rejects bytes inconsistent with the submitted MIME type',async()=>{
  await assert.rejects(verifyImage(Buffer.from('impostor'),'image/png'), {status:415});
});
