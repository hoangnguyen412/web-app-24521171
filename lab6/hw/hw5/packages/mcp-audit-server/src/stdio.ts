import { StdioServerTransport } from '@modelcontextprotocol/server/stdio';
import { loadConfig } from './config.ts';
import { detail } from './errors.ts';
import { createToolServer, evidenceStore } from './server.ts';
import { reviewQueue } from './tools/patch.ts';

try {
  const config = await loadConfig();
  const reviews = reviewQueue(config.root, config.file);
  const server = createToolServer({ ...config, evidence: evidenceStore(), reviews });
  await server.connect(new StdioServerTransport());
} catch (error) {
  process.stderr.write('HW5 MCP: ' + detail(error) + '\n');
  process.exitCode = 1;
}
