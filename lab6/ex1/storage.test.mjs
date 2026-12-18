import {test} from 'node:test';
import assert from 'node:assert/strict';
import {S3Client} from '@aws-sdk/client-s3';
import {signImageUpload} from './storage.mjs';
test('S3 signer binds image MIME, size, and write-once header for five minutes',async()=>{
  const s3=new S3Client({
    region:'us-east-1',credentials:{accessKeyId:'TEST_EXAMPLE',secretAccessKey:'local-test-only'},
    requestChecksumCalculation:'WHEN_REQUIRED'
  });
  const {searchParams}=new URL(await signImageUpload(s3,{Bucket:'fieldnotes-example',Key:'staging/example',type:'image/png',size:250}));
  assert.equal(searchParams.get('X-Amz-Expires'),'300');
  assert.deepEqual(searchParams.get('X-Amz-SignedHeaders')?.split(';'),['content-length','content-type','host','if-none-match']);
});
