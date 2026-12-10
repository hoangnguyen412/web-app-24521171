import { z } from 'zod';

const id = z.object({ reelId: z.string().regex(/^[a-z0-9-]{1,80}$/) }).strict();
const appeal = z.object({ reelId: id.shape.reelId, verifiedData: z.object({ summary: z.string().trim().min(1).max(1000), sources: z.array(z.string().url().startsWith('https://')).min(1).max(5) }).strict() }).strict();
const idSchema = { type: 'object', required: ['reelId'], additionalProperties: false, properties: { reelId: { type: 'string', pattern: '^[a-z0-9-]{1,80}$' } } };
const appealSchema = { type: 'object', required: ['reelId', 'verifiedData'], additionalProperties: false, properties: { reelId: idSchema.properties.reelId, verifiedData: { type: 'object', required: ['summary', 'sources'], additionalProperties: false, properties: { summary: { type: 'string', minLength: 1, maxLength: 1000 }, sources: { type: 'array', minItems: 1, maxItems: 5, items: { type: 'string', format: 'uri' } } } } } };

export function rateLimiter(now = () => Date.now()) {
  const calls = [];
  return () => { const start = now() - 60_000; while (calls[0] <= start) calls.shift(); if (calls.length >= 100) throw new Error('Read-only limit: 100 requests/minute'); calls.push(now()); };
}
export function createTools({ fetchJson, requestConsent, stage, now }) {
  const limit = rateLimiter(now);
  const read = async (input, path) => { const { reelId } = id.parse(input); limit(); return fetchJson(`/api/v2/reels/${encodeURIComponent(reelId)}/${path}`); };
  return [
    { name: 'queryEvidenceTelemetry', description: 'Read FPS, recoil and sync telemetry with provenance', annotations: { readOnlyHint: true }, inputSchema: idSchema, execute: async input => { const data = await read(input, 'telemetry'); return { reelId: data.reelId, fpsStability: data.telemetry.fps, recoilAngleDeg: data.telemetry.verticalRecoilDeg, desyncMs: data.telemetry.syncOffsetMs, provenance: data.provenance }; } },
    { name: 'compareBanTimeline', description: 'Compare verified official ban timestamps with 60fps handcam evidence only when both exist', annotations: { readOnlyHint: true }, inputSchema: idSchema, execute: async input => { await read(input, 'telemetry'); return { status: 'unavailable', reason: 'No verified official ban log and handcam timestamps are available. No comparison was made.' }; } },
    { name: 'draftCommunityAppeal', description: 'Request explicit consent before staging an appeal draft', annotations: { readOnlyHint: false }, inputSchema: appealSchema, execute: async (input, client) => { const data = appeal.parse(input); if (!requestConsent) throw new Error('Consent unavailable'); const approved = await requestConsent({ type: 'confirm', prompt: `Stage appeal draft for ${data.reelId}?`, client }); if (approved !== true) return { staged: false }; stage(data); return { staged: true }; } },
  ];
}

export function registerTools({ legacy = navigator.modelContext, current = document.modelContext, tools }) {
  const context = legacy?.registerTool ? legacy : current?.registerTool ? current : null;
  if (!context) return { supported: false, cleanup() {} };
  const controller = new AbortController();
  const names = [];
  try {
    for (const tool of tools) { context.registerTool(tool, { signal: controller.signal }); names.push(tool.name); }
  } catch (error) { controller.abort(); for (const name of names) context.unregisterTool?.(name); throw error; }
  return { supported: true, cleanup() { controller.abort(); for (const name of names) context.unregisterTool?.(name); } };
}
