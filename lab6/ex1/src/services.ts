import {initializeApp} from 'firebase/app';
import {getAuth} from 'firebase/auth';
import {post} from './feed';
export const demo = import.meta.env.MODE === 'demo';
const env = import.meta.env;
export const auth = demo ? null : getAuth(initializeApp({
  apiKey:env.VITE_FIREBASE_API_KEY, authDomain:env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:env.VITE_FIREBASE_PROJECT_ID, appId:env.VITE_FIREBASE_APP_ID
}));
export async function api(path:string, init:RequestInit = {}) {
  const headers = new Headers(init.headers);
  const token = await auth?.currentUser?.getIdToken();
  if (token) headers.set('Authorization', 'Bearer ' + token);
  const response = await fetch((env.VITE_API_URL ?? '') + path, {...init, headers});
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(error?.error ?? 'Request failed (' + response.status + ')');
  }
  return response.json();
}
export async function publish(file:File, caption:string, authorUid:string, preview:string, progress:(n:number)=>void) {
  if (demo) {
    progress(50);
    await new Promise(resolve => setTimeout(resolve, 750));
    return { _id:crypto.randomUUID(), authorUid, caption, mediaUrl:preview, createdAt:new Date().toISOString() };
  }
  const headers = {'Content-Type':'application/json'};
  const {url,uploadId,mediaUrl} = await api('/uploads',{
    method:'POST',headers,body:JSON.stringify({type:file.type,size:file.size})
  });
  await new Promise<void>((resolve,reject)=>{
    const request = new XMLHttpRequest();
    request.open('PUT',url);
    request.timeout = 300_000;
    request.setRequestHeader('Content-Type',file.type);
    request.setRequestHeader('If-None-Match','*');
    request.upload.onprogress = event => {if (event.lengthComputable) progress(Math.round(100*event.loaded/event.total));};
    request.onload = () => request.status >= 200 && request.status < 300 ? resolve() : reject(new Error('Storage rejected the upload.'));
    request.onerror = () => reject(new Error('Could not reach object storage.'));
    request.ontimeout = () => reject(new Error('Upload timed out.'));
    request.send(file);
  });
  return post.parse(await api('/posts',{method:'POST',headers,body:JSON.stringify({uploadId,mediaUrl,caption})}));
}
export async function uploadAvatar(file:File) {
  if (demo) return URL.createObjectURL(file);
  const body = new FormData();
  body.append('avatar',file);
  return (await api('/avatar',{method:'POST',body})).mediaUrl as string;
}