import {readFile,realpath,writeFile,rename,unlink} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {join,normalize} from 'node:path';
import {randomUUID} from 'node:crypto';
import {z} from 'zod/v4';

const sourceRoot = fileURLToPath(new URL('../ex1/src/',import.meta.url));
const files = ['main.tsx','style.css'];
export const patchSchema = z.object({file:z.enum(files),before:z.string().min(1).max(3000),after:z.string().max(3000)});
async function componentPath(file,root=sourceRoot) {
  if (!files.includes(file)) throw new Error('Component is outside the source allowlist.');
  const path = join(root,file);
  if (normalize(await realpath(path)) !== normalize(path)) throw new Error('Linked component paths are unsupported.');
  return path;
}
export async function readComponent(file) {
  return readFile(await componentPath(file),'utf8');
}
export function createReviewQueue({demo=false,root=sourceRoot}={}) {
  const pending = new Map();
  return {
    async propose(patch) {
      patch = patchSchema.parse(patch);
      const source = await readFile(await componentPath(patch.file,root),'utf8');
      if (source.split(patch.before).length !== 2 || patch.before === patch.after) {
        throw new Error('The replacement must change exactly one source fragment.');
      }
      const proposal={...patch,id:randomUUID(),status:'pending'};
      pending.set(proposal.id,{proposal,source});
      return proposal;
    },
    list:()=>[...pending.values()].map(entry=>entry.proposal),
    async review(id,decision) {
      const entry = pending.get(id);
      if (!entry || entry.proposal.status !== 'pending' || !['approve','reject'].includes(decision)) throw new Error('No pending patch with that decision.');
      const {proposal,source}=entry;
      proposal.status='reviewing';
      try {
        if (decision === 'approve' && !demo) {
          const path=await componentPath(proposal.file,root);
          if (await readFile(path,'utf8') !== source) throw new Error('Source changed. Generate a new proposal.');
          const temp=path+'.'+randomUUID()+'.tmp';
          try {
            await writeFile(temp,source.replace(proposal.before,()=>proposal.after),{flag:'wx'});
            if (await readFile(path,'utf8') !== source) throw new Error('Source changed. Generate a new proposal.');
            await rename(temp,path);
          } finally {await unlink(temp).catch(()=>{});}
        }
        proposal.status=decision==='reject' ? 'rejected' : demo ? 'demo approved' : 'applied';
        return proposal;
      } catch(error) {proposal.status='failed';throw error;}
    }
  };
}
