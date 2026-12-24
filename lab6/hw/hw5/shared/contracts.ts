import { z } from 'zod';

export const maxSteps = 15;
export const names = ['scan_env_secrets', 'audit_wcag_route', 'propose_a11y_patch'] as const;
export const toolName = z.enum(names);
export const scanInput = z.strictObject({ directory: z.string().trim().min(1).max(160) });
export const auditInput = z.strictObject({ url: z.string().max(400).pipe(z.url()) });
export const patchInput = z.strictObject({ proposalId: z.uuid() });
export const auditRef = z.strictObject({ auditId: z.uuid() });
export const decisionInput = patchInput.extend({ decision: z.enum(['approve', 'reject']) });

export const scanOutput = z.object({
  filesChecked: z.number().int().nonnegative(),
  limited: z.boolean(),
  findings: z.array(z.object({
    file: z.string(), line: z.number().int().positive(),
    rule: z.enum(['credential-literal', 'credential-pattern', 'local-env']),
    source: z.enum(['AST', 'Regex', 'Git']),
    preview: z.literal('[REDACTED]'),
  })),
});
export const auditOutput = z.object({
  auditId: z.uuid(),
  url: z.url(),
  engine: z.literal('Playwright MCP + axe-core'),
  snapshotEntries: z.number().int().nonnegative(),
  violationCount: z.number().int().nonnegative(),
  violations: z.array(z.object({
    rule: z.string(),
    impact: z.enum(['minor', 'moderate', 'serious', 'critical', 'unknown']),
    description: z.string(),
    elements: z.number().int().positive(),
  })),
});
export const auditBaseline = auditOutput.pick({ auditId: true, url: true, violationCount: true });
export type AuditBaseline = z.infer<typeof auditBaseline>;
export const proposalOutput = z.object({
  proposalId: z.uuid(),
  file: z.string(),
  diff: z.string(),
  fixes: z.number().int().positive(),
  baseline: auditBaseline.optional(),
  state: z.enum(['pending', 'rejected', 'applied']),
});
export const runOutput = z.object({
  id: z.uuid(),
  mode: z.enum(['demo', 'gemini']),
  state: z.enum(['running', 'complete', 'awaiting-review', 'failed']),
  steps: z.array(z.object({ number: z.number().int(), tools: z.array(toolName), status: z.string() })),
  proposal: proposalOutput.nullable(),
  scan: scanOutput.nullable(),
  audit: auditOutput.nullable(),
});
export const stateOutput = z.object({
  mode: z.enum(['demo', 'gemini']), url: z.url(), csrf: z.uuid(),
  connected: z.boolean(), tools: z.array(toolName),
});
export type ToolName = z.infer<typeof toolName>;
export type Scan = z.infer<typeof scanOutput>;
export type Audit = z.infer<typeof auditOutput>;
export type Proposal = z.infer<typeof proposalOutput>;
export type Run = z.infer<typeof runOutput>;
