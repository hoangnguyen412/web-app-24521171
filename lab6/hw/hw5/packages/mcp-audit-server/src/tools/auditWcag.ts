import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createConnection } from '@playwright/mcp';
import axe from 'axe-core';
import { chromium } from 'playwright';
import { z } from 'zod';
import type { Audit } from '../../../../shared/contracts.ts';
import { ToolError } from '../errors.ts';

const descriptions = new Map([
  ['label', 'Form controls need an accessible name.'],
  ['button-name', 'Buttons need an accessible name.'],
  ['heading-order', 'Heading levels should follow the page hierarchy.'],
  ['image-alt', 'Images need an appropriate text alternative.'],
  ['link-name', 'Links need an accessible name.'],
  ['color-contrast', 'Text should meet minimum contrast requirements.'],
  ['document-title', 'The page needs a descriptive title.'],
  ['html-has-lang', 'The document needs a language declaration.'],
]);

export type Repair = { id: string; tag: string; label?: string; heading?: number };
export type Evidence = { audit: Audit; repairs: Repair[] };

export function approvedUrl(raw: string, allowed: string) {
  let url: URL;
  try { url = new URL(raw); }
  catch { throw new ToolError('Enter a valid URL.'); }
  if (url.protocol !== 'http:' || url.hostname !== '127.0.0.1' || url.username || url.password
    || url.search || url.hash || url.href !== allowed) {
    throw new ToolError('Use the exact operator-approved loopback URL shown in the dashboard.');
  }
  return url;
}

export async function auditRoute(url: URL, auditId: string): Promise<Evidence> {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH });
  const client = new Client({ name: 'hw5-accessibility', version: '1.0.0' });
  let bridge: Awaited<ReturnType<typeof createConnection>> | undefined;
  try {
    const context = await browser.newContext({ serviceWorkers: 'block', bypassCSP: true, acceptDownloads: false });
    await context.routeWebSocket('**/*', (socket) => socket.close());
    await context.route('**/*', async (route) => {
      const request = route.request();
      if (new URL(request.url()).origin !== url.origin || !['GET', 'HEAD'].includes(request.method())) {
        await route.abort();
        return;
      }
      try {
        const response = await route.fetch({ maxRedirects: 0, timeout: 5000 });
        if (response.status() >= 300 && response.status() < 400) await route.abort();
        else await route.fulfill({ response });
      } catch { await route.abort(); }
    });
    bridge = await createConnection({}, async () => context);
    const [browserSide, clientSide] = InMemoryTransport.createLinkedPair();
    await bridge.connect(browserSide);
    await client.connect(clientSide);
    const navigation = await client.callTool({ name: 'browser_navigate', arguments: { url: url.href } });
    if (navigation.isError) throw new ToolError('Playwright MCP could not open the configured route.');
    const snapshot = await client.callTool({ name: 'browser_snapshot', arguments: {} });
    if (snapshot.isError) throw new ToolError('Playwright MCP could not inspect the configured route.');
    const page = context.pages().find((candidate) => candidate.url() === url.href);
    if (!page) throw new ToolError('The audit route did not load or attempted to redirect.');
    // Count tree rows from the text payload without returning page text or labels.
    const parts = z.array(z.object({ type: z.string(), text: z.string().optional() })).safeParse(snapshot.content);
    if (!parts.success) throw new ToolError('Playwright MCP returned an unexpected snapshot format.');
    const entries = parts.data.reduce((count, item) => item.type === 'text' && item.text
      ? count + (item.text.match(/^\s*-\s+\S/gm)?.length ?? 0)
      : count, 0);
    await page.addScriptTag({ content: axe.source });
    const result = await page.evaluate(async (ruleIds) => {
      const runner = (window as Window & { axe?: typeof axe }).axe;
      if (!runner) throw new Error('axe did not load');
      return runner.run({ runOnly: { type: 'rule', values: ruleIds } });
    }, [...descriptions.keys()]);
    const repairs: Repair[] = [];
    for (const rule of result.violations) {
      if (!['label', 'button-name', 'heading-order'].includes(rule.id)) continue;
      for (const node of rule.nodes.slice(0, 20)) {
        const selector = node.target[0];
        if (node.target.length !== 1 || typeof selector !== 'string') continue;
        const repair = await page.locator(selector).evaluate((element, kind) => {
          if (!/^[a-z][a-z\d_-]{0,39}$/i.test(element.id)) return null;
          const tag = element.tagName.toLowerCase();
          if (kind === 'heading-order' && /^h[2-6]$/.test(tag)) {
            const headings = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')];
            const previous = headings[headings.indexOf(element) - 1];
            const nextLevel = previous ? Number(previous.tagName[1]) + 1 : 1;
            return nextLevel < Number(tag[1]) ? { id: element.id, tag, heading: nextLevel } : null;
          }
          const label = element.getAttribute('data-qa-label')?.trim();
          if (!label || label.length > 80 || !['button', 'input', 'select', 'textarea'].includes(tag)) return null;
          return { id: element.id, tag, label };
        }, rule.id, { timeout: 1500 }).catch(() => null);
        if (repair) repairs.push(repair);
      }
    }
    const violations = result.violations.map((rule) => ({
      rule: rule.id, impact: rule.impact ?? 'unknown' as const, elements: rule.nodes.length,
      description: descriptions.get(rule.id) ?? 'Review this accessibility finding.',
    }));
    return { audit: { auditId, url: url.href, engine: 'Playwright MCP + axe-core', snapshotEntries: entries,
      violationCount: violations.length, violations }, repairs };
  } finally {
    await Promise.allSettled([client.close(), bridge?.close()]);
    await browser.close();
  }
}
