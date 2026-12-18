import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {Client} from '@modelcontextprotocol/client';
import {StdioClientTransport} from '@modelcontextprotocol/client/stdio';
test('stdio client can list tools and receive an expected MCP error',async t=>{
  const client=new Client({name:'stdio-test',version:'1'});
  const transport=new StdioClientTransport({
    command:process.execPath,args:[fileURLToPath(new URL('./mcp.mjs',import.meta.url))],stderr:'pipe'
  });
  t.after(()=>client.close());
  await client.connect(transport);
  assert.equal((await client.listTools()).tools.length,3);
  const bad=await client.callTool({name:'read_component',arguments:{file:'.env'}});
  assert.equal(bad.isError,true);
  assert.equal(bad.content[0].type,'text');
  assert.equal((await client.callTool({name:'inspect_component',arguments:{}})).structuredContent.dialog,true);
});
