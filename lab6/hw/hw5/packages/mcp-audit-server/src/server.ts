import { randomUUID } from 'node:crypto';
import { Client } from '@modelcontextprotocol/client';
import { InMemoryTransport, McpServer, type CallToolResult } from '@modelcontextprotocol/server';
import { z } from 'zod';
import {
  auditInput, auditOutput, patchInput, proposalOutput, scanInput, scanOutput, type ToolName,
} from '../../../shared/contracts.ts';
import { detail, ToolError } from './errors.ts';
import { approvedUrl, auditRoute, type Evidence } from './tools/auditWcag.ts';
import { scanWorkspace } from './tools/scan.ts';
import type { reviewQueue } from './tools/patch.ts';

export function evidenceStore() {
  const values = new Map<string, Evidence>();
  return {
    remember(evidence: Evidence) {
      if (values.size >= 40) {
        const oldest = values.keys().next().value;
        if (oldest) values.delete(oldest);
      }
      values.set(evidence.audit.auditId, evidence);
    },
    read(id: string) {
      const result = values.get(id);
      if (!result) throw new ToolError('Run a fresh accessibility audit before requesting a preview.');
      return result;
    },
  };
}

export type ToolContext = {
  root: string; url: string; evidence: ReturnType<typeof evidenceStore>;
  reviews: ReturnType<typeof reviewQueue>;
};

export function createToolServer(context: ToolContext, reviewChannel = false) {
  const server = new McpServer({ name: 'web-developer-qa', version: '1.0.0' });
  function register<I extends z.ZodObject, O extends z.ZodObject>(
    name: ToolName, description: string, readOnlyHint: boolean, inputSchema: I, outputSchema: O,
    run: (input: z.infer<I>) => Promise<z.infer<O>>,
  ) {
    server.registerTool<z.ZodObject, z.ZodObject>(name, {
      description, inputSchema, outputSchema, annotations: { readOnlyHint, openWorldHint: false },
    }, async (input): Promise<CallToolResult> => {
      try {
        const structuredContent = outputSchema.parse(await run(inputSchema.parse(input))) as Record<string, unknown>;
        return { structuredContent, content: [{ type: 'text', text: JSON.stringify(structuredContent) }] };
      } catch (error) {
        if (!(error instanceof ToolError)) process.stderr.write('HW5 MCP: a tool failed.\n');
        return { isError: true, content: [{ type: 'text', text: detail(error) }] };
      }
    });
  }
  register('scan_env_secrets', 'Find credential-like values in the approved workspace and return only redacted metadata.',
    true, scanInput, scanOutput, ({ directory }) => scanWorkspace(context.root, directory));
  register('audit_wcag_route', 'Audit the configured local URL using a Playwright MCP accessibility snapshot and axe rules.',
    true, auditInput, auditOutput, async ({ url }) => {
      const result = await auditRoute(approvedUrl(url, context.url), randomUUID());
      context.evidence.remember(result);
      return result.audit;
    });
  register('propose_a11y_patch', 'Apply the exact reviewed accessibility patch after an explicit developer approval.',
    false, patchInput, proposalOutput, async ({ proposalId }) => {
      if (!reviewChannel) throw new ToolError('This tool requires an explicit dashboard approval.');
      return context.reviews.apply(proposalId);
    });
  return server;
}

export async function connectTools(context: ToolContext, reviewChannel = false) {
  const server = createToolServer(context, reviewChannel);
  const client = new Client({ name: 'hw5-workbench', version: '1.0.0' });
  const [serverSide, clientSide] = InMemoryTransport.createLinkedPair();
  await server.connect(serverSide);
  await client.connect(clientSide);
  return client;
}

export async function callTool<S extends z.ZodObject>(
  client: Client, name: ToolName, args: Record<string, unknown>, schema: S,
): Promise<z.infer<S>> {
  const result = await client.callTool({ name, arguments: args }, { timeout: 65_000 });
  if (result.isError) {
    const message = Array.isArray(result.content) && result.content[0]?.type === 'text'
      ? result.content[0].text : 'The MCP tool failed.';
    throw new ToolError(message);
  }
  return schema.parse(result.structuredContent);
}
