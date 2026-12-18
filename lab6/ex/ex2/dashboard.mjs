import express from 'express';
import {randomBytes} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {once} from 'node:events';
import {createReviewQueue} from './workspace.mjs';
import {httpServer} from './mcp.mjs';
import {analyze,collectBrowserEvidence,maxSteps,useWorkspace} from './agent.mjs';

const port=Number(process.env.PORT ?? 4200);
const origin='http://127.0.0.1:'+port;
const demo=process.argv.includes('--demo');
const token=randomBytes(32).toString('hex');
const queue=createReviewQueue({demo});
const mcp=httpServer(queue,0,origin,token);
await once(mcp,'listening');
const workspace=run=>useWorkspace(mcp.address().port,token,run);
const app=express();
const state={demo,status:'Ready',steps:0,maxSteps,evidence:{},findings:'',tools:[],output:null};
let running=false;

app.use((req,res,next)=>{
  if (req.headers.host!==new URL(origin).host) return res.sendStatus(403);
  if (req.method==='POST' && (req.headers.origin!==origin || req.headers['x-review-token']!==token)) return res.sendStatus(403);
  res.set('Cache-Control','no-store');
  next();
});
app.use(express.json({limit:'8kb'}));
app.get('/api/state',(_req,res)=>res.json({...state,patches:queue.list(),token}));
app.post('/api/inspect',async(_req,res)=>{
  state.output=await workspace(client=>client.callTool({name:'inspect_component',arguments:{}}));
  res.json(state.output);
});
app.post('/api/run',(_req,res)=>{
  if (running) return res.status(409).json({error:'A run is already active.'});
  running=true;
  Object.assign(state,{status:'Collecting browser evidence',steps:0,evidence:{},findings:''});
  res.status(202).json({accepted:true});
  void run();
});
async function run() {
  try {
    await collectBrowserEvidence((key,value)=>{state.evidence[key]=value;});
    if (demo) {
      state.findings='Review example: replace the forced line break in the feed heading. Inspect the accessibility snapshot and trace below for actual local browser evidence.';
      await workspace(client=>client.callTool({name:'propose_patch',arguments:{file:'main.tsx',before:'Life in<br/> snapshots.',after:'Life in snapshots.'}}));
    } else {
      state.status='Analyzing browser evidence';
      const result=await workspace(client=>analyze({
        workspace:client,evidence:state.evidence,signal:AbortSignal.timeout(180_000),
        onStepFinish:()=>{state.steps+=1;}
      }));
      state.findings=result.text;
    }
    state.status='Complete';
  } catch(error) {state.status='Run failed';state.findings=error.message;}
  finally {running=false;}
}
app.post('/api/review',async(req,res)=>{
  if (running) return res.status(409).json({error:'Wait until the run completes.'});
  try {res.json(await queue.review(req.body.id,req.body.decision));}
  catch(error) {res.status(409).json({error:error.message});}
});
app.use(express.static(fileURLToPath(new URL('./public',import.meta.url))));
state.tools=(await workspace(client=>client.listTools())).tools;
app.listen(port,'127.0.0.1',()=>console.error('QA dashboard at '+origin));
