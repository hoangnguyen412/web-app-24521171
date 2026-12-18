import {PutObjectCommand} from '@aws-sdk/client-s3';
import {getSignedUrl} from '@aws-sdk/s3-request-presigner';

export const uploadExpirySeconds=300;
export function signImageUpload(s3,{Bucket,Key,type,size}) {
  return getSignedUrl(s3,new PutObjectCommand({
    Bucket,Key,ContentType:type,ContentLength:size,IfNoneMatch:'*'
  }),{
    expiresIn:uploadExpirySeconds,
    signableHeaders:new Set(['content-type','content-length','if-none-match'])
  });
}
