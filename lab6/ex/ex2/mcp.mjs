import {McpServer,createMcpHandler} from '@modelcontextprotocol/server';
import {StdioServerTransport} from '@modelcontextprotocol/server/stdio';
import {createServer} from 'node:http';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {z} from 'zod/v4';
import {createReviewQueue,readComponent,patchSchema} from './workspace.mjs';

export function createToolServer(queue=createReviewQueue()) {
  const server=new McpServer({name:'fieldnotes-qa',version:'1.0.0'});
  function register(name,description,inputSchema,outputSchema,run) {
    server.registerTool(name,{description,inputSchema,outputSchema},async input=>{
      try {
        const structuredContent=await run(input);
        return {content:[{type:'text',text:JSON.stringify(structuredContent)}],structuredContent};
      } catch(error) {
        return {isError:true,content:[{type:'text',text:error.message}]};
      }
    });
  }
  register('read_component','Read the local Exercise 1 component or stylesheet.',
    z.object({file:z.string()}),z.object({source:z.string()}),
    async ({file})=>({source:await readComponent(file)}));
  register('inspect_component','Report basic structural evidence from the local Exercise 1 component.',
    z.object({}),z.object({dialog:z.boolean(),labels:z.number(),buttons:z.number()}),async ()=>{
      const source=await readComponent('main.tsx');
      return {dialog:source.includes('<dialog'),labels:[...source.matchAll(/<label\b/g)].length,buttons:[...source.matchAll(/<button\b/g)].length};
    });
  register('propose_patch','Queue a targeted component replacement for human review.',
    patchSchema,patchSchema.extend({id:z.uuid(),status:z.string()}),patch=>queue.propose(patch));
  return server;
}
export function httpServer(queue,port,allowedOrigin,token) {
  const handler=createMcpHandler(()=>createToolServer(queue));
  return createServer(async(req,res)=>{
    if (req.headers.origin && req.headers.origin!==allowedOrigin) {res.writeHead(403).end();return;}
    if (req.headers.host !== '127.0.0.1:'+res.socket.localPort) {res.writeHead(403).end();return;}
    if (token && req.headers.authorization!=='Bearer '+token) {res.writeHead(401).end();return;}
    if (req.url!=='/mcp') {res.writeHead(404).end();return;}
    try {
      const body=req.method==='POST' ? Buffer.from(await readBody(req)) : undefined;
      const request=new Request('http://127.0.0.1:'+res.socket.localPort+req.url,{method:req.method,headers:req.headers,body});
      const response=await handler.fetch(request);
      res.writeHead(response.status,Object.fromEntries(response.headers));
      if (response.body) {
        for await (const chunk of response.body) res.write(chunk);
      }
      res.end();
    } catch(error) {if (!res.headersSent) res.writeHead(error.status ?? 500);res.end();}
  }).listen(port,'127.0.0.1');
}
async function readBody(req) {
  const chunks=[];
  let length=0;
  for await (const chunk of req) {
    length+=chunk.length;
    if (length>64*1024) throw Object.assign(new Error('Body too large'),{status:413});
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}
if (process.argv[1] && fileURLToPath(import.meta.url)===resolve(process.argv[1])) {
  if (process.argv.includes('--http')) {
    if (!process.env.MCP_TOKEN) throw new Error('Set MCP_TOKEN for HTTP transport.');
    httpServer(createReviewQueue(),Number(process.env.MCP_PORT ?? 4201),process.env.MCP_ORIGIN,process.env.MCP_TOKEN);
  } else await createToolServer().connect(new StdioServerTransport());
}
