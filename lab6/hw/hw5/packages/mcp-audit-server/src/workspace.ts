import { lstat, realpath, readFile } from 'node:fs/promises';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';
import { ToolError } from './errors.ts';

export const maxFileSize = 256 * 1024;
const ignored = new Set(['.git', 'node_modules', 'dist', 'coverage', 'test-results', 'playwright-report']);

export async function workspaceRoot(path: string) {
  const root = await realpath(resolve(path));
  if (!(await lstat(root)).isDirectory()) throw new ToolError('Workspace must be a directory.');
  return root;
}

export function relativeName(input: string) {
  if (input === '.') return input;
  const parts = input.split('/');
  if (parts.some((part) => !/^[\w.-]+$/.test(part) || part === '..' || part === '.' || ignored.has(part.toLowerCase()))) {
    throw new ToolError('Use a relative path within the approved workspace.');
  }
  return parts.join('/');
}

export async function checkedPath(root: string, input: string) {
  const name = relativeName(input);
  let current = root;
  for (const part of name === '.' ? [] : name.split('/')) {
    current = join(current, part);
    if ((await lstat(current)).isSymbolicLink()) throw new ToolError('Linked files are outside the approved scan and patch scope.');
  }
  const canonical = await realpath(current);
  const child = relative(root, canonical);
  if (isAbsolute(child) || child === '..' || child.startsWith('..' + sep)) throw new ToolError('Path is outside the workspace.');
  return canonical;
}

export async function readSource(root: string, name: string) {
  const path = await checkedPath(root, name);
  const info = await lstat(path);
  if (!info.isFile() || info.size > maxFileSize) throw new ToolError('Expected a source file no larger than 256 KiB.');
  const data = await readFile(path);
  if (data.length > maxFileSize) throw new ToolError('The source file is too large.');
  return { path, data };
}
