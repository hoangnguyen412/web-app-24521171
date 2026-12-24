import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import express, { type ErrorRequestHandler } from 'express';
import helmet from 'helmet';
import { z } from 'zod';
import {
  auditInput, auditOutput, auditRef, decisionInput, names, proposalOutput, scanInput, scanOutput, type Run,
} from '../../../shared/contracts.ts';
import { runAgent } from './agent.ts';
import { loadConfig, type Configuration } from './config.ts';
import { detail, ToolError } from './errors.ts';
import { callTool, connectTools, evidenceStore } from './server.ts';
import { reviewQueue } from './tools/patch.ts';
import { readSource } from './workspace.ts';

export async function createDashboard(config: Configuration) {
  const app = express();
  const host = '127.0.0.1:' + config.port;
  const origin = 'http://' + host;
  const csrf = randomUUID();
  const evidence = evidenceStore();
  const reviews = reviewQueue(config.root, config.file);
  const services = { ...config, evidence, reviews };
  const tools = await connectTools(services);
  const reviewTools = await connectTools(services, true);
  const runs = new Map<string, Run>();
  app.use(helmet({ contentSecurityPolicy: { directives: { upgradeInsecureRequests: null } },
    strictTransportSecurity: false }));
  app.use((req, res, next) => {
    if (req.get('host') !== host || (req.get('origin') && req.get('origin') !== origin)) {
      res.status(403).json({ error: 'Only the configured loopback origin is allowed.' });
      return;
    }
    next();
  });
  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    if (req.method !== 'GET' && (req.method !== 'POST' || req.get('origin') !== origin
      || req.get('x-hw5-form') !== csrf || !req.is('application/json'))) {
      res.status(403).json({ error: 'The dashboard request could not be verified.' });
      return;
    }
    next();
  }, express.json({ limit: '12kb' }));

  app.get('/api/state', async (_req, res) => {
    const result = await tools.listTools();
    res.json({ mode: config.mode, url: config.url, csrf, connected: true,
      tools: result.tools.map((item) => item.name).filter((name) => names.some((known) => known === name)) });
  });
  app.post('/api/scan', async (req, res) => {
    res.json(await callTool(tools, 'scan_env_secrets', scanInput.parse(req.body), scanOutput));
  });
  app.post('/api/audit', async (req, res) => {
    res.json(await callTool(tools, 'audit_wcag_route', auditInput.parse(req.body), auditOutput));
  });
  app.post('/api/preview', async (req, res) => {
    const { auditId } = auditRef.parse(req.body);
    const snapshot = evidence.read(auditId);
    res.json(await reviews.prepare(snapshot.repairs, snapshot.audit));
  });
  app.post('/api/review', async (req, res) => {
    const { proposalId, decision } = decisionInput.parse(req.body);
    const verdict = reviews.decide(proposalId, decision);
    const proposal = decision === 'approve'
      ? await callTool(reviewTools, 'propose_a11y_patch', { proposalId }, proposalOutput) : verdict;
    for (const run of runs.values()) {
      if (run.proposal?.proposalId === proposalId) {
        run.proposal = proposal;
        run.state = 'complete';
      }
    }
    res.json(proposal);
  });
  app.post('/api/runs', (_req, res) => {
    if ([...runs.values()].some(({ state }) => state === 'running')) {
      res.status(409).json({ error: 'A QA run is already in progress.' });
      return;
    }
    if (runs.size >= 20) {
      const oldest = runs.keys().next().value;
      if (oldest) runs.delete(oldest);
    }
    const run: Run = {
      id: randomUUID(), mode: config.mode, state: 'running', scan: null, audit: null, proposal: null, steps: [],
    };
    runs.set(run.id, run);
    res.status(202).json(run);
    void runAgent(config, services, tools, run).catch(() => { run.state = 'failed'; });
  });
  app.get('/api/runs/:id', (req, res) => {
    const run = runs.get(z.uuid().parse(req.params.id));
    if (!run) { res.status(404).json({ error: 'Run not found.' }); return; }
    res.json(run);
  });
  app.use('/api', (_req, res) => { res.status(404).json({ error: 'Endpoint not found.' }); });

  if (!config.suppliedWorkspace) {
    app.get('/fixture', async (_req, res) => {
      const { data } = await readSource(config.root, 'index.html');
      res.set('Cache-Control', 'no-store').type('html').send(data);
    });
  }
  app.use(express.static(resolve('apps/web/dist'), { dotfiles: 'deny' }));
  const onError: ErrorRequestHandler = (error, _req, res, next) => {
    if (res.headersSent) { next(error); return; }
    if (error instanceof z.ZodError || error?.type === 'entity.parse.failed') {
      res.status(400).json({ error: 'Check the submitted fields.' });
    } else if (error?.type === 'entity.too.large') {
      res.status(413).json({ error: 'Request too large.' });
    } else if (error instanceof ToolError) {
      res.status(422).json({ error: detail(error) });
    } else {
      process.stderr.write('HW5: a dashboard request failed.\n');
      res.status(500).json({ error: detail(error) });
    }
  };
  app.use(onError);
  return { app, close: () => Promise.all([tools.close(), reviewTools.close()]) };
}

async function main() {
  try {
    const config = await loadConfig();
    const dashboard = await createDashboard(config);
    const server = dashboard.app.listen(config.port, '127.0.0.1',
      () => process.stderr.write('HW5 dashboard at http://127.0.0.1:' + config.port + '/\n'));
    server.on('error', () => {
      process.stderr.write('HW5: could not listen on the configured port.\n');
      void dashboard.close();
      process.exitCode = 1;
    });
    for (const signal of ['SIGINT', 'SIGTERM'] as const) {
      process.once(signal, () => server.close(() => { void dashboard.close(); }));
    }
  } catch (error) {
    process.stderr.write('HW5: ' + detail(error) + '\n');
    process.exitCode = 1;
  }
}

if (!process.env.VITEST) await main();
