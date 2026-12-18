import {z} from 'zod';
export interface Credentials { email:string; password:string }
export interface Registration extends Credentials { name:string }
export const login = z.object({email:z.email(), password:z.string().min(8)});
export const register = login.extend({name:z.string().trim().min(1).max(60)});
export const post = z.object({_id:z.string(), authorUid:z.string(), caption:z.string(), mediaUrl:z.string(), createdAt:z.string()});
export type Post = z.infer<typeof post>;
export function merge<T extends {_id:string}>(posts:T[], delta:T):T[] {
  return [delta, ...posts.filter(item => item._id !== delta._id)];
}
