import { execFile } from 'node:child_process';
import { lstat, readdir } from 'node:fs/promises';
import { promisify } from 'node:util';
import ts from 'typescript';
import type { Scan } from '../../../../shared/contracts.ts';
import { ToolError } from '../errors.ts';
import { checkedPath, maxFileSize, readSource, relativeName } from '../workspace.ts';

const git = promisify(execFile);
const maxFiles = 250;
const maxEntries = 2500;
const maxBytes = 4 * 1024 * 1024;
const credentialName = /api[-_]?key|secret|token|password|credential|private[-_]?key/i;
const tokenPattern = /(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk_(?:live|test)_[A-Za-z0-9]{12,}|AIza[\w-]{30,}|-----BEGIN (?:[\w ]+ )?PRIVATE KEY-----|eyJ[\w-]{5,}\.eyJ[\w-]{5,}\.[\w-]{8,}|\b(?:Bearer|Basic)\s+[A-Za-z0-9_+/=-]{16,}|[\w+.-]+:\/\/[^\s/:]+:[^\s/@]+@)/i;
const keyValue = /(?:^|[\s"'[{,])(?:export\s+)?["']?([\w.-]+)["']?\s*[:=]\s*(.*)/;
const sourceFile = /\.(?:[cm]?[jt]sx?|json|ya?ml|toml|ini|html|css|conf|config|properties|sh|ps1)$/i;
const envFile = /^\.env(?:\..+)?$/i;
const sampleFile = /\.(?:example|sample|template)$/i;
type Finding = Scan['findings'][number];

function actualValue(raw: string) {
  const value = raw.trim().replace(/^['"`]|['"`,;]+$/g, '').trim();
  return value.length > 0 && !/^(?:null|undefined|false|true|process\b|import\b|env\b|\$\{|\$[\w]|<|\{\{|#)/i.test(value);
}

export function inspectCredentialLines(name: string, source: string) {
  const findings = new Map<number, Pick<Finding, 'line' | 'rule' | 'source'>>();
  if (/\.[cm]?[jt]sx?$/i.test(name)) {
    const tree = ts.createSourceFile(name, source, ts.ScriptTarget.Latest, true);
    function visit(node: ts.Node) {
      if ((ts.isVariableDeclaration(node) || ts.isPropertyAssignment(node) || ts.isPropertyDeclaration(node))
        && node.initializer && ts.isStringLiteralLike(node.initializer)
        && credentialName.test(node.name.getText(tree)) && actualValue(node.initializer.text)) {
        const line = tree.getLineAndCharacterOfPosition(node.initializer.getStart(tree)).line + 1;
        findings.set(line, { line, rule: 'credential-literal', source: 'AST' });
      }
      ts.forEachChild(node, visit);
    }
    visit(tree);
  }
  source.split(/\r?\n/).forEach((lineText, index) => {
    const line = index + 1;
    if (tokenPattern.test(lineText)) {
      if (!findings.has(line)) findings.set(line, { line, rule: 'credential-pattern', source: 'Regex' });
      return;
    }
    const match = keyValue.exec(lineText);
    if (match?.[1] && match[2] && credentialName.test(match[1]) && actualValue(match[2]) && !findings.has(line)) {
      findings.set(line, { line, rule: 'credential-literal', source: 'Regex' });
    }
  });
  return [...findings.values()].sort((a, b) => a.line - b.line);
}

async function gitNames(root: string, args: string[]) {
  try {
    const { stdout } = await git('git', args, { cwd: root, timeout: 3000, maxBuffer: 1024 * 1024 });
    return new Set(stdout.split('\0'));
  } catch { return new Set<string>(); }
}

export async function scanWorkspace(root: string, directory: string): Promise<Scan> {
  const scope = relativeName(directory);
  let path: string;
  try { path = await checkedPath(root, scope); }
  catch (error) {
    if (error instanceof ToolError) throw error;
    throw new ToolError('The scan directory does not exist.');
  }
  if (!(await lstat(path)).isDirectory()) throw new ToolError('Select a workspace directory.');
  const [tracked, changed] = await Promise.all([
    gitNames(root, ['ls-files', '-z', '--', scope]),
    gitNames(root, ['diff', 'HEAD', '--name-only', '-z', '--relative', '--', scope]),
  ]);
  const state: Scan = { filesChecked: 0, findings: [], limited: false };
  let bytes = 0;
  let entries = 0;
  async function walk(dir: string, folder: string): Promise<void> {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      if (++entries > maxEntries || state.filesChecked >= maxFiles || bytes >= maxBytes) {
        state.limited = true;
        return;
      }
      if (entry.isSymbolicLink()) continue;
      const name = folder === '.' ? entry.name : folder + '/' + entry.name;
      try { relativeName(name); } catch { continue; }
      if (entry.isDirectory()) {
        await walk(await checkedPath(root, name), name);
        if (entries > maxEntries || state.filesChecked >= maxFiles || bytes >= maxBytes || state.findings.length >= 100) return;
        continue;
      }
      const isEnv = envFile.test(entry.name);
      if (!entry.isFile() || (!isEnv && !sourceFile.test(entry.name))) continue;
      const file = name.split('/').map((part) => tokenPattern.test(part) ? '[REDACTED]' : part).join('/');
      if (isEnv && !sampleFile.test(entry.name) && (!tracked.has(name) || changed.has(name))) {
        state.findings.push({ file, line: 1, rule: 'local-env', source: 'Git', preview: '[REDACTED]' });
      }
      const canonical = await checkedPath(root, name);
      const info = await lstat(canonical);
      if (bytes + info.size > maxBytes) { state.limited = true; return; }
      if (info.size > maxFileSize) { state.limited = true; continue; }
      const { data } = await readSource(root, name);
      bytes += data.byteLength;
      state.filesChecked++;
      if (data.includes(0)) continue;
      for (const finding of inspectCredentialLines(name, data.toString('utf8'))) {
        state.findings.push({ file, ...finding, preview: '[REDACTED]' });
        if (state.findings.length >= 100) { state.limited = true; return; }
      }
    }
  }
  await walk(path, scope);
  return state;
}
