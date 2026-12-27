import express from 'express';
import mongoose from 'mongoose';
import multer from 'multer';
import {applicationDefault, initializeApp} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
import {S3Client, PutObjectCommand, GetObjectCommand, CopyObjectCommand} from '@aws-sdk/client-s3';
import {signImageUpload} from './storage.mjs';
import Pusher from 'pusher';
import {createHash,randomUUID} from 'node:crypto';
import {z} from 'zod/v4';
import {imageMetadata,imageMime,maxBytes,verifyImage,httpError} from './media.mjs';

const env = z.object({
  MONGODB_URI:z.string().min(1), FIREBASE_PROJECT_ID:z.string().min(1),
  AWS_REGION:z.string().min(1), S3_BUCKET:z.string().min(1), MEDIA_BASE_URL:z.url(),
  CLIENT_ORIGIN:z.url(), PORT:z.coerce.number().int().default(4100)
}).parse(process.env);
const s3 = new S3Client({region:env.AWS_REGION,requestChecksumCalculation:'WHEN_REQUIRED'});
const Bucket = env.S3_BUCKET;
const base = env.MEDIA_BASE_URL.replace(/\/$/,'');
initializeApp({credential:applicationDefault(),projectId:env.FIREBASE_PROJECT_ID});
const schema = new mongoose.Schema({
  authorUid:{type:String,required:true},mediaUrl:{type:String,required:true,unique:true},caption:{type:String,maxlength:500,default:''}
},{timestamps:true,versionKey:false});
schema.index({createdAt:-1,_id:-1});
schema.index({authorUid:1,createdAt:-1,_id:-1});
const Post = mongoose.model('Post',schema);
const Avatar = mongoose.model('Avatar',new mongoose.Schema({authorUid:{type:String,unique:true},mediaUrl:String}));
const pusher = process.env.PUSHER_SECRET ? new Pusher({
  appId:process.env.PUSHER_APP_ID,key:process.env.PUSHER_KEY,secret:process.env.PUSHER_SECRET,cluster:process.env.PUSHER_CLUSTER,useTLS:true
}) : null;
const app = express();
app.use((req,res,next)=>{
  if (req.headers.origin === env.CLIENT_ORIGIN) {
    res.set({'Access-Control-Allow-Origin':env.CLIENT_ORIGIN,'Access-Control-Allow-Headers':'Authorization, Content-Type',
      'Access-Control-Allow-Methods':'GET, POST, OPTIONS',Vary:'Origin'});
  }
  if (req.method === 'OPTIONS') return res.sendStatus(req.headers.origin === env.CLIENT_ORIGIN ? 204 : 403);
  next();
});
app.use(express.json({limit:'16kb'}));
async function authenticate(req,res,next) {
  const match = /^Bearer (\S+)$/.exec(req.headers.authorization ?? '');
  if (!match) throw httpError(401,'Sign in to continue.');
  try {req.uid = (await getAuth().verifyIdToken(match[1])).uid;}
  catch {throw httpError(401,'Invalid Firebase token.');}
  next();
}
function owner(uid) {return createHash('sha256').update(uid).digest('hex');}
app.get('/posts', async (_req,res)=>res.json(await Post.find().sort({createdAt:-1,_id:-1}).limit(50).lean()));
app.post('/uploads',authenticate,async(req,res)=>{
  if (req.body?.size > maxBytes) throw httpError(413,'Image exceeds 5 MB.');
  const {type,size} = imageMetadata.parse(req.body);
  const uploadId = randomUUID();
  const Key = 'staging/'+owner(req.uid)+'/'+uploadId;
  const url = await signImageUpload(s3,{Bucket,Key,type,size});
  res.json({url,uploadId,mediaUrl:base+'/posts/'+owner(req.uid)+'/'+uploadId});
});
app.post('/posts',authenticate,async(req,res)=>{
  const {uploadId,mediaUrl,caption} = z.object({uploadId:z.uuid(),mediaUrl:z.url(),caption:z.string().trim().max(500)}).parse(req.body);
  const suffix = owner(req.uid)+'/'+uploadId;
  const Key = 'posts/'+suffix;
  if (mediaUrl !== base+'/'+Key) throw httpError(403,'Media URL does not belong to this upload.');
  const previous = await Post.findOne({mediaUrl});
  if (previous) return res.json(previous);
  const source = 'staging/'+suffix;
  const sample = await s3.send(new GetObjectCommand({Bucket,Key:source,Range:'bytes=0-4095'})).catch(error=>{
    if (error.$metadata?.httpStatusCode === 404) throw httpError(409,'Finish uploading before publishing.');
    throw error;
  });
  const size = Number(sample.ContentRange?.split('/').at(-1));
  if (!Number.isFinite(size) || size > maxBytes) {
    sample.Body?.destroy();
    throw httpError(413,'Image exceeds 5 MB.');
  }
  await verifyImage(await sample.Body.transformToByteArray(),sample.ContentType);
  await s3.send(new CopyObjectCommand({Bucket,Key,CopySource:Bucket+'/'+source,CopySourceIfMatch:sample.ETag,
    MetadataDirective:'REPLACE',ContentType:sample.ContentType,CacheControl:'public, max-age=31536000, immutable'}));
  const post = await Post.findOneAndUpdate({mediaUrl},{$setOnInsert:{authorUid:req.uid,caption,createdAt:new Date(),updatedAt:new Date()}},
    {upsert:true,new:true,setDefaultsOnInsert:true,timestamps:false}).catch(async error=>{
      if (error.code === 11000) return Post.findOne({mediaUrl});
      throw error;
    });
  if (pusher) await pusher.trigger('feed','post-updated',post.toJSON()).catch(error=>console.error(error.message));
  res.status(201).json(post);
});
const avatar = multer({
  storage:multer.memoryStorage(),
  limits:{fileSize:maxBytes,files:1,fields:0,parts:2},
  fileFilter(_req,file,callback) {
    if (!imageMime.safeParse(file.mimetype).success) {
      callback(httpError(415,'Image bytes do not match a supported format.'));
      return;
    }
    callback(null,true);
  }
});
app.post('/avatar',authenticate,avatar.single('avatar'),async(req,res)=>{
  if (!req.file) throw httpError(400,'Choose an avatar.');
  await verifyImage(req.file.buffer,req.file.mimetype);
  const Key = 'avatars/'+owner(req.uid)+'/'+randomUUID();
  await s3.send(new PutObjectCommand({Bucket,Key,Body:req.file.buffer,ContentType:req.file.mimetype}));
  const mediaUrl = base+'/'+Key;
  await Avatar.updateOne({authorUid:req.uid},{$set:{mediaUrl}},{upsert:true});
  res.status(201).json({mediaUrl});
});
app.use((error,_req,res,_next)=>{
  const status = error.code === 'LIMIT_FILE_SIZE' ? 413 :
    error instanceof multer.MulterError || error instanceof z.ZodError ? 400 : error.status ?? 500;
  if (status >= 500) console.error(error.message);
  res.status(status).json({error:status >= 500 ? 'Request could not be completed.' : error.message});
});
await mongoose.connect(env.MONGODB_URI);
app.listen(env.PORT,'127.0.0.1',()=>console.error('Media API listening on '+env.PORT));
