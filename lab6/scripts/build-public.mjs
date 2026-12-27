import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..', '..');
const output = resolve(root, 'lab6', '.public');
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
for (let i = 1; i <= 6; i++) {
  const cwd = resolve(root, 'lab6', 'hw', 'hw' + i);
  const media = i === 1 || i === 4;
  const qa = i === 2 || i === 5;
  const args = media ? ['run', 'build:demo']
    : qa ? ['run', 'build', '-w', '@hw' + i + '/web', '--', '--mode', 'public-preview']
      : ['run', 'build'];
  const result = spawnSync(npm, args, { cwd, stdio: 'inherit', shell: process.platform === 'win32' });
  if (result.status !== 0) throw new Error('Public build failed for HW' + i);
  await cp(resolve(cwd, 'apps/web/dist', media ? 'demo' : '.'), resolve(output, 'hw' + i), { recursive: true });
}
await writeFile(resolve(output, '.nojekyll'), '');
await writeFile(resolve(output, '_headers'), [
  '/*',
  '  X-Content-Type-Options: nosniff',
  '  Referrer-Policy: strict-origin-when-cross-origin',
  '  Permissions-Policy: camera=(), microphone=(), geolocation=()',
  '  Strict-Transport-Security: max-age=86400',
  "  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'self' https://chatgpt.com; form-action 'self'",
  '',
  '/hw3/data/*',
  '  Cache-Control: no-store',
  '/hw6/data/*',
  '  Cache-Control: no-store',
  '',
].join('\n'));
const links = Array.from({ length: 6 }, (_, i) => '<li><a href="./hw' + (i+1) + '/">Homework ' + (i+1) + '</a></li>').join('');
await writeFile(resolve(output, 'index.html'), '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lab 6 demos</title><style>body{font:18px system-ui;max-width:760px;margin:64px auto;padding:20px;color:#15352b}li{margin:20px 0}a{color:#075e46}</style><h1>Lab 6 homework demos</h1><p>Media uploads use labeled browser simulations. QA interfaces require their local MCP services.</p><ul>' + links + '</ul></html>');
console.log('Built safe static previews at ' + output);
