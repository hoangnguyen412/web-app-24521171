import { cp, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { z } from 'zod';
import { ToolError } from './errors.ts';
import { approvedUrl } from './tools/auditWcag.ts';
import { relativeName, workspaceRoot } from './workspace.ts';

export type Configuration = {
  port: number; root: string; suppliedWorkspace: boolean; url: string; file: string | null;
  mode: 'demo' | 'gemini'; geminiKey?: string; geminiModel: string;
};

export async function loadConfig(): Promise<Configuration> {
  const settings = z.object({
    HW5_PORT: z.coerce.number().int().min(1024).max(65535).default(4315),
    HW5_MODE: z.enum(['demo', 'gemini']).default('demo'),
    HW5_WORKSPACE: z.string().trim().min(1).optional(),
    HW5_AUDIT_URL: z.string().trim().min(1).optional(),
    HW5_PATCH_FILE: z.string().trim().min(1).optional(),
    GEMINI_API_KEY: z.string().min(1).optional(),
    GEMINI_MODEL: z.string().trim().min(1).default('gemini-2.5-flash'),
  }).safeParse(Object.fromEntries(Object.entries(process.env).filter(([, value]) => value !== '')));
  if (!settings.success) throw new ToolError('Check HW5 environment configuration.');
  const env = settings.data;
  if (env.HW5_MODE === 'gemini' && !env.GEMINI_API_KEY) throw new ToolError('Set GEMINI_API_KEY for Gemini mode.');
  if (env.HW5_WORKSPACE && !env.HW5_AUDIT_URL) {
    throw new ToolError('Set HW5_AUDIT_URL when using a custom workspace.');
  }
  const suppliedWorkspace = Boolean(env.HW5_WORKSPACE);
  let root = env.HW5_WORKSPACE;
  if (!root) {
    root = await mkdtemp(join(tmpdir(), 'hw5-workspace-'));
    await cp(resolve('fixtures/workspace'), root, { recursive: true });
    await writeFile(join(root, '.env.local'), 'SERVICE_API_KEY=TRAINING_ONLY_FAKE_ENV_VALUE\n', { flag: 'wx' });
  }
  const url = env.HW5_AUDIT_URL ?? 'http://127.0.0.1:' + env.HW5_PORT + '/fixture';
  approvedUrl(url, url);
  const file = env.HW5_PATCH_FILE ?? (suppliedWorkspace ? null : 'index.html');
  if (file && (!/\.(?:html?|[jt]sx)$/i.test(file) || relativeName(file) === '.')) {
    throw new ToolError('Set HW5_PATCH_FILE to one relative HTML, JSX or TSX source file.');
  }
  return { port: env.HW5_PORT, root: await workspaceRoot(root), url, file,
    suppliedWorkspace, mode: env.HW5_MODE, geminiKey: env.GEMINI_API_KEY, geminiModel: env.GEMINI_MODEL };
}
