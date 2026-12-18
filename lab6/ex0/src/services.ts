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
  const body = new FormData();
  body.append('media',file);
  body.append('caption',caption);
  return post.parse(await api('/posts',{method:'POST',body}));
}
