import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { lstat, mkdtemp, mkdir, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { maxSteps, patchInput, proposalOutput, scanOutput, type Run } from '../../shared/contracts.ts';
import { localPlan, runAgent } from '../../packages/mcp-audit-server/src/agent.ts';
import type { Configuration } from '../../packages/mcp-audit-server/src/config.ts';
import { callTool, connectTools, evidenceStore } from '../../packages/mcp-audit-server/src/server.ts';
import { scanWorkspace } from '../../packages/mcp-audit-server/src/tools/scan.ts';
import { reviewQueue } from '../../packages/mcp-audit-server/src/tools/patch.ts';
import type { Repair } from '../../packages/mcp-audit-server/src/tools/auditWcag.ts';
import { workspaceRoot } from '../../packages/mcp-audit-server/src/workspace.ts';

const planted = 'DELIBERATELY_FAKE_CREDENTIAL_FOR_TESTS';
const source = '<main><h1>Form</h1><h3 id="part">Section</h3><button id="save" data-qa-label="Save"> </button></main>';
const repairs: Repair[] = [{ id: 'save', tag: 'button', label: 'Save' }, { id: 'part', tag: 'h3', heading: 2 }];
let root: string;
let config: Configuration;

beforeEach(async () => {
  root = await workspaceRoot(await mkdtemp(join(tmpdir(), 'hw5-contract-')));
  await mkdir(join(root, 'src'));
  await writeFile(join(root, 'src', 'keys.ts'), 'const API_KEY = "' + planted + '";\n');
  await writeFile(join(root, '.env.local'), 'SERVICE_TOKEN=' + planted + '\n');
  await writeFile(join(root, 'index.html'), source);
  config = { root, url: 'http://127.0.0.1:4315/fixture', file: 'index.html', mode: 'demo',
    port: 4315, geminiModel: 'fixture', suppliedWorkspace: true };
});
afterEach(async () => { await rm(root, { recursive: true, force: true }); });

function services() {
  return { ...config, evidence: evidenceStore(), reviews: reviewQueue(root, config.file) };
}

it('registers typed tools over stdio, masks values, and survives tool errors', async () => {
  const transport = new StdioClientTransport({
    command: process.execPath, args: ['packages/mcp-audit-server/src/stdio.ts'],
    env: { HW5_WORKSPACE: root, HW5_AUDIT_URL: config.url, HW5_MODE: 'demo' }, stderr: 'pipe',
  });
  const client = new Client({ name: 'contract-tests', version: '1.0.0' });
  const errors: Error[] = [];
  const diagnostics: Buffer[] = [];
  transport.stderr?.on('data', (part: Buffer) => diagnostics.push(part));
  client.onerror = (error) => errors.push(error);
  try {
    await client.connect(transport);
    const { tools } = await client.listTools();
    expect(tools.map(({ name }) => name)).toEqual(['scan_env_secrets', 'audit_wcag_route', 'propose_a11y_patch']);
    expect(tools.map(({ annotations }) => annotations?.readOnlyHint)).toEqual([true, true, false]);
    expect(tools.every((tool) => tool.inputSchema && tool.outputSchema)).toBe(true);
    const output = await callTool(client, 'scan_env_secrets', { directory: '.' }, scanOutput);
    expect(output.findings.map((item) => item.source)).toEqual(expect.arrayContaining(['AST', 'Regex', 'Git']));
    expect(output.findings.every((item) => item.preview === '[REDACTED]')).toBe(true);
    expect(JSON.stringify(output)).not.toContain(planted);
    const wire = await client.callTool({ name: 'scan_env_secrets', arguments: { directory: '.' } });
    const message = wire.content[0];
    expect(message?.type).toBe('text');
    if (message?.type === 'text') expect(JSON.parse(message.text)).toEqual(wire.structuredContent);
    expect(await readFile(join(root, 'src', 'keys.ts'), 'utf8')).toBe('const API_KEY = "' + planted + '";\n');
    const invalid = await client.callTool({ name: 'scan_env_secrets', arguments: { directory: '../' } });
    expect(invalid.isError).toBe(true);
    const patch = await client.callTool({ name: 'propose_a11y_patch', arguments: patchInput.parse({ proposalId: randomUUID() }) });
    expect(patch.isError).toBe(true);
    expect((await client.listTools()).tools).toHaveLength(3);
    expect(errors).toEqual([]);
    expect(Buffer.concat(diagnostics).toString('utf8')).not.toContain(planted);
  } finally { await client.close(); }
}, 20_000);

it('only applies the approved proposal via the privileged channel and rejects replays', async () => {
  const context = services();
  const client = await connectTools(context);
  const operator = await connectTools(context, true);
  try {
    const first = await context.reviews.prepare(repairs);
    expect(first.diff).toContain('--- a/index.html');
    expect(first.diff).toContain('+++ b/index.html');
    expect(first.diff).toContain('<h2 id="part">Section</h2>');
    const args = { proposalId: first.proposalId };
    await expect(callTool(operator, 'propose_a11y_patch', args, proposalOutput)).rejects.toThrow('approval');
    context.reviews.decide(first.proposalId, 'approve');
    await expect(callTool(client, 'propose_a11y_patch', args, proposalOutput)).rejects.toThrow('approval');
    expect(await readFile(join(root, 'index.html'), 'utf8')).toBe(source);
    const result = await callTool(operator, 'propose_a11y_patch', args, proposalOutput);
    expect(result.state).toBe('applied');
    expect(await readFile(join(root, 'index.html'), 'utf8')).toContain('aria-label="Save"');
    await expect(callTool(operator, 'propose_a11y_patch', args, proposalOutput)).rejects.toThrow('unavailable');
  } finally { await Promise.all([client.close(), operator.close()]); }
});

it('rejects rejected, stale, out-of-scope, linked and credential-bearing patch targets', async () => {
  const reviews = reviewQueue(root, 'index.html');
  const rejected = await reviews.prepare(repairs);
  reviews.decide(rejected.proposalId, 'reject');
  await expect(reviews.apply(rejected.proposalId)).rejects.toThrow('unavailable');
  const stale = await reviews.prepare(repairs);
  await writeFile(join(root, 'index.html'), source + '\n<!-- edited -->', 'utf8');
  reviews.decide(stale.proposalId, 'approve');
  await expect(reviews.apply(stale.proposalId)).rejects.toThrow('Source changed');
  expect(await readFile(join(root, 'index.html'), 'utf8')).toContain('edited');
  await expect(reviewQueue(root, '../index.html').prepare(repairs)).rejects.toThrow('relative path');
  await symlink(join(root, 'src'), join(root, 'linked'), 'junction');
  expect((await lstat(join(root, 'linked'))).isSymbolicLink()).toBe(true);
  await expect(reviewQueue(root, 'linked/index.html').prepare(repairs)).rejects.toThrow('Linked files');
  await writeFile(join(root, 'index.html'), source + '\n<!-- apiKey = ' + planted + ' -->');
  await expect(reviews.prepare(repairs)).rejects.toThrow('credential-like');
});

it('stops the real ToolLoopAgent after precisely 15 scripted tool steps', async () => {
  const context = services();
  const client = await connectTools(context);
  try {
    const run: Run = { id: randomUUID(), mode: 'demo', state: 'running', steps: [], proposal: null, scan: null, audit: null };
    let calls = 0;
    await runAgent(config, context, client, run, localPlan(() => {
      calls++;
      return { name: 'scan_env_secrets', args: { directory: 'src' } };
    }));
    expect(run.state).toBe('complete');
    expect(calls).toBe(maxSteps);
    expect(run.steps.map(({ number }) => number)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
    expect(run.scan?.findings).toHaveLength(1);
  } finally { await client.close(); }
}, 30_000);

it('distinguishes committed environment files from local or modified configuration', async () => {
  const git = (...args: string[]) => execFileSync('git', args, { cwd: root, stdio: 'ignore' });
  git('init', '--quiet');
  git('add', '-f', '.env.local');
  git('-c', 'user.name=HW5 Fixture', '-c', 'user.email=fixture@example.test', '-c', 'commit.gpgSign=false',
    'commit', '--quiet', '-m', 'Fixture baseline');
  const committed = await scanWorkspace(root, '.');
  expect(committed.findings.some((entry) => entry.file === '.env.local' && entry.rule === 'local-env')).toBe(false);
  await writeFile(join(root, '.env.local'), 'SERVICE_TOKEN=REVISED_FAKE_CREDENTIAL\n');
  const changed = await scanWorkspace(root, '.');
  expect(changed.findings.some((entry) => entry.file === '.env.local' && entry.rule === 'local-env')).toBe(true);
  expect(JSON.stringify(changed)).not.toContain('REVISED_FAKE_CREDENTIAL');
});

it('applies the reviewed native JSX changes and leaves spread props untouched', async () => {
  const name = 'src/Feedback.tsx';
  const original = 'export const Feedback = () => <main><h1>Form</h1><h3 id="part">Section</h3>'
    + '<button id="save" data-qa-label="Save" />'
    + '<button id="spread" data-qa-label="Skip" {...options} /></main>;';
  await writeFile(join(root, name), original);
  const reviews = reviewQueue(root, name);
  const preview = await reviews.prepare([...repairs, { id: 'spread', tag: 'button', label: 'Skip' }]);
  expect(preview.fixes).toBe(2);
  expect(await readFile(join(root, name), 'utf8')).toBe(original);
  reviews.decide(preview.proposalId, 'approve');
  expect((await reviews.apply(preview.proposalId)).state).toBe('applied');
  const patched = await readFile(join(root, name), 'utf8');
  expect(patched).toContain('<h2 id="part">Section</h2>');
  expect(patched).toContain('<button aria-label="Save" id="save"');
  expect(patched).toContain('<button id="spread" data-qa-label="Skip" {...options} />');
});


it('continues scanning after skipping an oversized file', async () => {
  await writeFile(join(root, 'aaa.ts'), Buffer.alloc(280 * 1024, 65));
  const result = await scanWorkspace(root, '.');
  expect(result.limited).toBe(true);
  expect(result.findings).toEqual(expect.arrayContaining([expect.objectContaining({ file: 'src/keys.ts' })]));
});
