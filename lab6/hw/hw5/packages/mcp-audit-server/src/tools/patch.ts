import { randomUUID } from 'node:crypto';
import { lstat, rename, unlink, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { createTwoFilesPatch } from 'diff';
import { parse, type DefaultTreeAdapterMap } from 'parse5';
import { auditBaseline, type AuditBaseline, type Proposal } from '../../../../shared/contracts.ts';
import { ToolError } from '../errors.ts';
import { readSource } from '../workspace.ts';
import type { Repair } from './auditWcag.ts';
import { inspectCredentialLines } from './scan.ts';
import { jsxTags } from './jsx.ts';

type Node = DefaultTreeAdapterMap['node'];
type Element = DefaultTreeAdapterMap['element'];
type Edit = { start: number; end: number; replacement: string };

function escapeAttribute(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

export function patchHtml(source: string, repairs: Repair[]) {
  const tree = parse(source, { sourceCodeLocationInfo: true });
  const byId = new Map<string, Element[]>();
  function visit(node: Node) {
    if ('attrs' in node) {
      const id = node.attrs.find(({ name }) => name === 'id')?.value;
      if (id) byId.set(id, [...(byId.get(id) ?? []), node]);
    }
    if ('childNodes' in node) node.childNodes.forEach(visit);
  }
  visit(tree);
  const edits: Edit[] = [];
  const touched = new Set<string>();
  for (const repair of repairs) {
    if (touched.has(repair.id)) continue;
    const nodes = byId.get(repair.id);
    const element = nodes?.length === 1 ? nodes[0] : undefined;
    const location = element?.sourceCodeLocation;
    if (!element || element.tagName !== repair.tag || !location?.startTag) continue;
    if (repair.heading && location.endTag && /^h[2-6]$/.test(element.tagName)
      && repair.heading >= 1 && repair.heading < Number(element.tagName[1])) {
      const start = location.startTag.startOffset + 1;
      const end = location.endTag.startOffset + 2;
      edits.push({ start, end: start + 2, replacement: 'h' + repair.heading });
      edits.push({ start: end, end: end + 2, replacement: 'h' + repair.heading });
    } else if (repair.label && ['button', 'input', 'select', 'textarea'].includes(element.tagName)
      && !element.attrs.some(({ name }) => name === 'aria-label' || name === 'aria-labelledby')
      && element.attrs.find(({ name }) => name === 'data-qa-label')?.value.trim() === repair.label) {
      const offset = location.startTag.startOffset + element.tagName.length + 1;
      edits.push({ start: offset, end: offset, replacement: ' aria-label="' + escapeAttribute(repair.label) + '"' });
    } else continue;
    touched.add(repair.id);
  }
  return { updated: applyEdits(source, edits), fixes: touched.size };
}

function applyEdits(source: string, edits: Edit[]) {
  return edits.sort((a, b) => b.start - a.start).reduce((text, edit) =>
    text.slice(0, edit.start) + edit.replacement + text.slice(edit.end), source);
}

export function patchJsx(file: string, source: string, repairs: Repair[]) {
  const tags = jsxTags(file, source);
  const edits: Edit[] = [];
  const touched = new Set<string>();
  for (const repair of repairs) {
    if (touched.has(repair.id)) continue;
    const matches = tags.filter(({ id }) => id === repair.id);
    const node = matches.length === 1 ? matches[0] : undefined;
    if (!node || node.tag !== repair.tag || node.hasSpread) continue;
    if (repair.heading && node.end !== undefined && /^h[2-6]$/.test(node.tag)
      && repair.heading >= 1 && repair.heading < Number(node.tag[1])) {
      edits.push({ start: node.start, end: node.start + 2, replacement: 'h' + repair.heading });
      edits.push({ start: node.end, end: node.end + 2, replacement: 'h' + repair.heading });
    } else if (repair.label && ['button', 'input', 'select', 'textarea'].includes(node.tag)
      && !node.boundLabel && node.label === repair.label) {
      const offset = node.start + node.tag.length;
      edits.push({ start: offset, end: offset, replacement: ' aria-label="' + escapeAttribute(repair.label) + '"' });
    } else continue;
    touched.add(repair.id);
  }
  return { updated: applyEdits(source, edits), fixes: touched.size };
}

type Record = {
  proposal: Proposal; before: Buffer; updated: string; expiresAt: number; approved: boolean;
};

export function reviewQueue(root: string, file: string | null) {
  const records = new Map<string, Record>();
  let applying = false;

  function pending(id: string) {
    const record = records.get(id);
    if (!record || record.expiresAt < Date.now() || record.proposal.state !== 'pending') {
      throw new ToolError('This review is unavailable. Generate a fresh preview.');
    }
    return record;
  }

  return {
    async prepare(repairs: Repair[], baseline?: AuditBaseline): Promise<Proposal> {
      if (!file) throw new ToolError('No HTML or JSX source file has been approved for patching.');
      const original = await readSource(root, file);
      const source = original.data.toString('utf8');
      const { updated, fixes } = /\.html?$/i.test(file) ? patchHtml(source, repairs) : patchJsx(file, source, repairs);
      if (!fixes || updated === source) throw new ToolError('No supported fixes match the approved source file.');
      // A unified diff includes removed lines, so check both versions before serializing a preview.
      if (inspectCredentialLines(file, source).length || inspectCredentialLines(file, updated).length) {
        throw new ToolError('This file contains a credential-like value. Review it outside the patch tool.');
      }
      const diff = createTwoFilesPatch('a/' + file, 'b/' + file, source, updated, '', '', { context: 2 });
      const proposal = { proposalId: randomUUID(), file, diff, fixes, baseline: baseline && auditBaseline.parse(baseline), state: 'pending' } as const;
      if (records.size >= 40) {
        const oldest = records.keys().next().value;
        if (oldest) records.delete(oldest);
      }
      records.set(proposal.proposalId, {
        proposal, before: original.data, updated, expiresAt: Date.now() + 10 * 60_000, approved: false,
      });
      return proposal;
    },
    decide(id: string, decision: 'approve' | 'reject') {
      const record = pending(id);
      if (record.approved) throw new ToolError('This decision is already being applied.');
      if (decision === 'reject') record.proposal = { ...record.proposal, state: 'rejected' };
      else record.approved = true;
      return record.proposal;
    },
    async apply(id: string) {
      const record = pending(id);
      if (!record.approved) throw new ToolError('An explicit developer approval is required.');
      record.approved = false;
      if (applying) throw new ToolError('Another patch is being applied. Review the file again.');
      applying = true;
      let temporary: string | undefined;
      try {
        const { path, data } = await readSource(root, record.proposal.file);
        if (!data.equals(record.before)) throw new ToolError('Source changed since review. Generate a fresh preview.');
        temporary = join(dirname(path), '.' + basename(path) + '.hw5-' + randomUUID());
        const { mode } = await lstat(path);
        await writeFile(temporary, record.updated, { flag: 'wx', mode: mode & 0o777 });
        const latest = await readSource(root, record.proposal.file);
        if (latest.path !== path || !latest.data.equals(record.before)) {
          throw new ToolError('Source changed while applying. Generate a fresh preview.');
        }
        await rename(temporary, path);
        temporary = undefined;
        record.proposal = { ...record.proposal, state: 'applied' };
        return record.proposal;
      } catch (error) {
        records.delete(id);
        throw error;
      } finally {
        applying = false;
        if (temporary) await unlink(temporary).catch(() => {});
      }
    },
  };
}
