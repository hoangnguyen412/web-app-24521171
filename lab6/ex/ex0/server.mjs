import express from 'express';
import multer from 'multer';
import mongoose from 'mongoose';
import {fileTypeFromBuffer} from 'file-type';
import {applicationDefault,initializeApp} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
import Pusher from 'pusher';
import {mkdir,unlink,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {randomUUID} from 'node:crypto';
import {z} from 'zod/v4';

const env=z.object({
  FIREBASE_PROJECT_ID:z.string().min(1),MONGODB_URI:z.string().min(1),
  CLIENT_ORIGIN:z.url(),MEDIA_BASE_URL:z.url(),PORT:z.coerce.number().int().default(4100)
}).parse(process.env);
const mediaPath=resolve(process.env.MEDIA_DIRECTORY ?? '.media');
await mkdir(mediaPath,{recursive:true});
initializeApp({credential:applicationDefault(),projectId:env.FIREBASE_PROJECT_ID});
const pusher=process.env.PUSHER_SECRET ? new Pusher({
  appId:process.env.PUSHER_APP_ID,key:process.env.PUSHER_KEY,secret:process.env.PUSHER_SECRET,cluster:process.env.PUSHER_CLUSTER,useTLS:true
}) : null;
const schema=new mongoose.Schema({authorUid:String,caption:String,mediaUrl:String},{timestamps:true,versionKey:false});
schema.index({createdAt:-1,_id:-1});
const Post=mongoose.model('Exercise0Post',schema);
const app=express();
app.use((req,res,next)=>{
  if (req.headers.origin===env.CLIENT_ORIGIN) {
    res.set({'Access-Control-Allow-Origin':env.CLIENT_ORIGIN,'Access-Control-Allow-Headers':'Authorization, Content-Type',
      'Access-Control-Allow-Methods':'GET, POST, OPTIONS',Vary:'Origin'});
  }
  if (req.method==='OPTIONS') return res.sendStatus(req.headers.origin===env.CLIENT_ORIGIN ? 204 : 403);
  next();
});
app.use('/media',express.static(mediaPath,{dotfiles:'deny',index:false,setHeaders:res=>res.set('X-Content-Type-Options','nosniff')}));
app.get('/posts',async(_req,res)=>res.json(await Post.find().sort({createdAt:-1,_id:-1}).limit(50).lean()));
async function authenticate(req,res,next) {
  const token=/^Bearer (\S+)$/.exec(req.headers.authorization ?? '')?.[1];
  if (!token) return res.status(401).json({error:'Sign in to continue.'});
  try {req.uid=(await getAuth().verifyIdToken(token)).uid;}
  catch {return res.status(401).json({error:'Invalid Firebase token.'});}
  next();
}
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:5*1024*1024,files:1,fields:1,parts:3,fieldSize:2048}});
app.post('/posts',authenticate,upload.single('media'),async(req,res)=>{
  const caption=z.string().trim().max(500).parse(req.body.caption);
  if (!req.file) return res.status(400).json({error:'Choose a photo.'});
  const type=await fileTypeFromBuffer(req.file.buffer).catch(()=>null);
  if (!type || !['image/jpeg','image/png','image/webp'].includes(type.mime) || type.mime!==req.file.mimetype) {
    return res.status(415).json({error:'Image bytes do not match a supported format.'});
  }
  const filename=randomUUID()+'.'+type.ext;
  const path=join(mediaPath,filename);
  const mediaUrl=env.MEDIA_BASE_URL.replace(/\/$/,'')+'/media/'+filename;
  await writeFile(path,req.file.buffer,{flag:'wx'});
  let post;
  try {post=await Post.create({authorUid:req.uid,caption,mediaUrl});}
  catch(error) {await unlink(path).catch(problem=>console.error(problem.message));throw error;}
  if (pusher) await pusher.trigger('feed','post-updated',post.toJSON()).catch(error=>console.error(error.message));
  res.status(201).json(post);
});
app.use((error,_req,res,_next)=>{
  const status=error.code==='LIMIT_FILE_SIZE' ? 413 :
    error instanceof multer.MulterError || error instanceof z.ZodError ? 400 : error.status ?? 500;
  if (status>=500) console.error(error.message);
  res.status(status).json({error:status>=500 ? 'Request could not be completed.' : error.message});
});
await mongoose.connect(env.MONGODB_URI);
app.listen(env.PORT,'127.0.0.1',()=>console.error('Feed API listening on '+env.PORT));
