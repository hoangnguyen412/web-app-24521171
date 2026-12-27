import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Activity, ArrowDownRight, ArrowRight, Braces, Check, CircleAlert, CodeXml, Eye, Fingerprint,
  GitPullRequest, LayoutGrid, Play, ScanLine, ShieldCheck, Terminal, Workflow,
} from 'lucide-react';
import {
  auditInput, auditOutput, maxSteps, proposalOutput, runOutput, scanInput, scanOutput, stateOutput,
  type Audit, type Proposal, type Run, type Scan,
} from '../../../shared/contracts.ts';
import { z } from 'zod';
import { request } from './api.ts';
import { ReviewDialog } from './ReviewDialog.tsx';

const pages = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'scan', label: 'Secret scan', icon: ScanLine },
  { id: 'audit', label: 'Route audit', icon: Eye },
  { id: 'agent', label: 'QA agent', icon: Workflow },
  { id: 'patch', label: 'Patch review', icon: GitPullRequest },
] as const;
type Page = typeof pages[number]['id'];
const registry = [
  { name: 'scan_env_secrets', title: 'Secrets scanner', description: 'Find credential-like values with AST and regex checks.', icon: Fingerprint, color: 'mint' },
  { name: 'audit_wcag_route', title: 'Accessibility audit', description: 'Inspect a local route with Playwright MCP and axe.', icon: Eye, color: 'violet' },
  { name: 'propose_a11y_patch', title: 'Accessibility patch', description: 'Review a unified diff before applying source changes.', icon: GitPullRequest, color: 'amber' },
] as const;
const rules = { 'credential-literal': 'Credential-like assignment', 'credential-pattern': 'Known token pattern', 'local-env': 'Local environment file' };
const busyText = { scan: 'Scanning…', audit: 'Auditing…', preview: 'Preparing preview…', run: 'Starting…', review: 'Saving decision…' };
type Busy = keyof typeof busyText;
type Connection = z.infer<typeof stateOutput>;

export function Workbench() {
  const heading = useRef<HTMLHeadingElement>(null);
  const focusHeading = useRef(false);
  const [page, setPage] = useState<Page>('overview');
  const hostedPreview = import.meta.env.MODE === 'public-preview';
  const [connection, setConnection] = useState<Connection | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [directory, setDirectory] = useState('.');
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState<Busy | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [scan, setScan] = useState<Scan | null>(null);
  const [audit, setAudit] = useState<Audit | null>(null);
  const [run, setRun] = useState<Run | null>(null);
  const [afterPatch, setAfterPatch] = useState<{ proposalId: string; audit: Audit } | null>(null);
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [review, setReview] = useState(false);
  const runId = run?.state === 'running' ? run.id : null;

  useEffect(() => {
    if (hostedPreview) return;
    const abort = new AbortController();
    void request('state', stateOutput, undefined, abort.signal).then((state) => {
      setConnection(state);
      setUrl(state.url);
    }).catch(() => { if (!abort.signal.aborted) setLoadError(true); });
    return () => abort.abort();
  }, [retry, hostedPreview]);

  useEffect(() => {
    if (focusHeading.current) {
      heading.current?.focus();
      focusHeading.current = false;
    }
  }, [page]);

  useEffect(() => {
    if (!runId) return;
    const abort = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    async function poll() {
      try {
        const next = await request('runs/' + runId, runOutput, undefined, abort.signal);
        if (abort.signal.aborted) return;
        setRun(next);
        if (next.scan) setScan(next.scan);
        if (next.audit) setAudit(next.audit);
        if (next.state === 'running') timer = setTimeout(() => void poll(), 350);
      } catch {
        if (!abort.signal.aborted) {
          setError('The run status could not be loaded.');
          setRun((previous) => previous ? { ...previous, state: 'failed' } : previous);
        }
      }
    }
    void poll();
    return () => { abort.abort(); clearTimeout(timer); };
  }, [runId]);

  function navigate(next: Page) {
    if (next === page) return;
    focusHeading.current = true;
    setError('');
    setNotice('');
    setPage(next);
  }

  async function perform<T>(task: Busy, action: (csrf: string) => Promise<T>, done: (value: T) => void) {
    if (!connection || busy) return;
    setError('');
    setNotice('');
    setBusy(task);
    try { done(await action(connection.csrf)); }
    catch (failure) { setError(failure instanceof Error ? failure.message : 'The request failed.'); }
    finally { setBusy(null); }
  }

  function runScan(event: FormEvent) {
    event.preventDefault();
    const input = scanInput.safeParse({ directory });
    if (!input.success) { setError('Enter a relative workspace directory.'); return; }
    void perform('scan', (csrf) => request('scan', scanOutput, { csrf, body: input.data }), setScan);
  }
  function runAudit(event: FormEvent) {
    event.preventDefault();
    const input = auditInput.safeParse({ url });
    if (!input.success) { setError('Enter a valid local route URL.'); return; }
    void perform('audit', (csrf) => request('audit', auditOutput, { csrf, body: input.data }), setAudit);
  }
  function preview() {
    if (!audit) return;
    void perform('preview', (csrf) => request('preview', proposalOutput, { csrf, body: { auditId: audit.auditId } }),
      (value) => { setProposal(value); navigate('patch'); });
  }
  function verifyPatch() {
    if (proposal?.state !== 'applied' || !proposal.baseline) return;
    const { proposalId, baseline } = proposal;
    void perform('audit', (csrf) => request('audit', auditOutput, { csrf, body: { url: baseline.url } }),
      (value) => {
        setAudit(value);
        setAfterPatch({ proposalId, audit: value });
      });
  }

  function startRun() {
    void perform('run', (csrf) => request('runs', runOutput, { csrf, body: {} }), setRun);
  }
  function decide(decision: 'approve' | 'reject') {
    if (!proposal) return;
    void perform('review', (csrf) => request('review', proposalOutput, {
      csrf, body: { proposalId: proposal.proposalId, decision },
    }), (value) => {
      setProposal(value);
      setRun((current) => current?.proposal?.proposalId === value.proposalId
        ? { ...current, proposal: value, state: 'complete' } : current);
      setNotice(value.state === 'applied' ? 'Patch applied to the workspace.' : 'Patch rejected. No changes were written.');
      setReview(false);
    });
  }

  const descriptions: Record<Page, string> = {
    overview: 'Run local quality checks and review proposed accessibility fixes.',
    scan: 'Inspect an approved workspace directory for credential-like values.',
    audit: 'Check accessible names, heading order and other automated accessibility rules.',
    agent: 'Run the QA tools in a bounded loop with a developer review checkpoint.',
    patch: 'Inspect the exact source changes before making a decision.',
  };
  const active = pages.find((item) => item.id === page);
  const comparison = afterPatch?.proposalId === proposal?.proposalId ? afterPatch?.audit : undefined;
  const running = run?.state === 'running';
  return <>
    <a className="skip" href="#main-content">Skip to content</a>
    <div className="shell">
      <aside className="rail">
        <button className="brand" onClick={() => navigate('overview')}>
          <span className="brand-icon"><Terminal size={22} aria-hidden="true" /></span>
          <span><strong>Workbench</strong><small>Web Developer QA</small></span>
        </button>
        <nav aria-label="Dashboard">
          {pages.map(({ id, label, icon: Icon }) => <button key={id} aria-current={page === id ? 'page' : undefined}
            className={page === id ? 'selected' : ''} onClick={() => navigate(id)}>
            <Icon size={18} aria-hidden="true" /> {label}
          </button>)}
        </nav>
        <div className="rail-policy"><ShieldCheck size={18} aria-hidden="true" />
          <div><strong>Developer approval</strong><p>Source writes require review.</p></div>
        </div>
      </aside>
      <div className="work-area">
        <header className="topbar">
          <div className="crumb"><Braces size={19} aria-hidden="true" /> Workspace <span>/</span> {active?.label}</div>
          <div className="status-group">
            <span className="badge neutral">{hostedPreview ? 'Public UI preview' : connection?.mode === 'gemini' ? 'Gemini mode' : 'Local demo'}</span>
            <span role="status" className={'badge ' + (connection?.connected ? 'success' : 'neutral')}>
              <span className="status-dot" aria-hidden="true" />
              {hostedPreview ? 'Local MCP required' : connection?.connected ? 'MCP connected' : loadError ? 'MCP disconnected' : 'Connecting…'}
            </span>
          </div>
        </header>
        <main id="main-content" tabIndex={-1}>
          <div className="page-head">
            <div>
              <h1 tabIndex={-1} ref={heading}>{page === 'overview' ? 'QA Dashboard' : active?.label}</h1>
              <p>{descriptions[page]}</p>
            </div>
            {page === 'overview' && <button className="primary" onClick={() => navigate('agent')}>
              <Play size={17} aria-hidden="true" /> QA agent <ArrowRight size={16} aria-hidden="true" />
            </button>}
          </div>
          {hostedPreview && <p className="operation" role="status">Public interface preview. Run this homework locally to connect the real MCP tools and review workspace patches.</p>}
          {loadError && <div className="panel" role="alert">Could not connect to MCP.
            <button className="secondary" onClick={() => { setLoadError(false); setRetry(retry + 1); }}>Retry connection</button>
          </div>}
          {error && !review && <p role="alert" className="error"><CircleAlert size={18} aria-hidden="true" />{error}</p>}
          {notice && <p role="status" className="success-note"><Check size={18} aria-hidden="true" />{notice}</p>}
          {busy && !review && <p role="status" className="operation">{busyText[busy]}</p>}

          {page === 'overview' && <>
            <section className="overview-grid" aria-label="Quality checks">
              {registry.map(({ title, name, description, color, icon: Icon }, i) => {
                const text = i === 0 ? scan ? scan.findings.length + ' findings' : 'Ready to scan'
                  : i === 1 ? audit ? audit.violationCount + ' rules flagged' : 'Ready to audit'
                    : proposal ? proposal.state : 'Approval required';
                const target = i === 0 ? 'scan' : i === 1 ? 'audit' : 'patch';
                return <button key={name} className="overview-tile" onClick={() => navigate(target)}>
                  <span className={'tile-icon ' + color}><Icon size={21} aria-hidden="true" /></span>
                  <ArrowDownRight className="tile-arrow" size={18} aria-hidden="true" />
                  <strong>{title}</strong><span>{description}</span><small>{text}</small>
                </button>;
              })}
            </section>
            <section className="panel registry" aria-labelledby="registry-title">
              <div className="panel-head"><div><h2 id="registry-title">MCP tool registry</h2>
                <p>{connection ? connection.tools.length + ' tools registered' : hostedPreview ? 'Run locally to connect' : 'Waiting for MCP'}</p></div>
                <span className="badge neutral">MCP v2</span>
              </div>
              {registry.map(({ name, description, color, icon: Icon }, i) => <div className="tool-row" key={name}>
                <span className={'tile-icon compact ' + color}><Icon size={18} aria-hidden="true" /></span>
                <div><code>{name}</code><p>{description}</p></div>
                <span className={'badge ' + (i === 2 ? 'warning' : 'success')}>{i === 2 ? 'Write — human approval' : 'Read only — autonomous'}</span>
              </div>)}
            </section>
            <div className="shell-note"><Activity size={18} aria-hidden="true" />
              {connection?.mode === 'gemini' ? 'Gemini uses the configured local tools.' : 'Demo uses real local MCP tools and a scripted QA loop.'}
            </div>
          </>}

          {page === 'scan' && <>
            <section className="panel">
              <h2>Workspace scan</h2>
              <form className="toolbar" onSubmit={runScan} noValidate>
                <div className="field"><label htmlFor="scan-directory">Relative directory</label>
                  <input id="scan-directory" value={directory} maxLength={160} onChange={(event) => setDirectory(event.target.value)}
                    aria-describedby="scan-hint" required />
                  <small id="scan-hint">Use . for the workspace root, or enter a relative subdirectory.</small>
                </div>
                <button className="primary" disabled={!connection || Boolean(busy)}><ScanLine size={17} aria-hidden="true" /> Run scan</button>
              </form>
            </section>
            <section className="panel results" aria-labelledby="findings-title">
              <div className="panel-head"><div><h2 id="findings-title">Scan findings</h2>
                <p>{scan ? scan.filesChecked + ' files inspected' + (scan.limited ? ' · scan limit reached' : '') : 'Secrets are masked before results leave MCP.'}</p></div>
                {scan && <span className="badge warning">{scan.findings.length} findings</span>}
              </div>
              {scan?.findings.length ? <ul className="result-list">
                {scan.findings.map((finding, index) => <li key={finding.file + finding.line + finding.rule + index}>
                  <div><strong>{rules[finding.rule]}</strong><code>{finding.file}:{finding.line}</code></div>
                  <span className="badge neutral">{finding.source}</span><code className="redacted">{finding.preview}</code>
                </li>)}
              </ul> : <div className="empty">{scan ? 'No credential-like values found in the inspected files.' : 'Run a scan to see redacted findings.'}</div>}
            </section>
          </>}

          {page === 'audit' && <>
            <section className="panel">
              <h2>Route configuration</h2>
              <form className="toolbar" onSubmit={runAudit} noValidate>
                <div className="field"><label htmlFor="audit-url">Approved route URL</label>
                  <input id="audit-url" type="url" value={url} maxLength={400}
                    onChange={(event) => setUrl(event.target.value)} aria-describedby="route-hint" required />
                  <small id="route-hint">The route must match the operator-approved loopback URL.</small>
                </div>
                <button className="primary" disabled={!connection || Boolean(busy)}><Eye size={17} aria-hidden="true" /> Run audit</button>
              </form>
            </section>
            <section className="panel results" aria-labelledby="violations-title">
              <div className="panel-head"><div><h2 id="violations-title">Accessibility findings</h2>
                <p>{audit ? audit.engine + ' · ' + audit.snapshotEntries + ' snapshot entries' : 'Playwright MCP and axe-core'}</p></div>
                {audit && <span className="badge warning">{audit.violationCount} rules flagged</span>}
              </div>
              {audit?.violations.length ? <ul className="result-list">
                {audit.violations.map((issue) => <li key={issue.rule}>
                  <div><strong>{issue.description}</strong><code>{issue.rule}</code></div>
                  <span className="badge warning">{issue.impact}</span><span>{issue.elements} affected</span>
                </li>)}
              </ul> : <div className="empty">{audit ? 'The selected automated rules found no violations.' : 'Run an audit to collect accessibility evidence.'}</div>}
              <div className="result-footer"><p>Automated checks cover selected rules.</p>
                {Boolean(audit?.violationCount) && <button className="secondary" onClick={preview} disabled={Boolean(busy)}>
                  Preview patch <ArrowRight size={18} aria-hidden="true" />
                </button>}
              </div>
            </section>
          </>}

          {page === 'agent' && <section className="panel results" aria-labelledby="agent-title">
            <div className="panel-head"><div><h2 id="agent-title">Execution steps</h2>
              <p>{connection?.mode === 'gemini' ? 'Gemini' : 'Scripted local demo'} · {run?.steps.length ?? 0} / {maxSteps} steps</p></div>
              <button className="primary" disabled={!connection || Boolean(busy) || running} onClick={startRun}>
                <Play size={17} aria-hidden="true" /> {running ? 'Run in progress' : 'Run QA agent'}
              </button>
            </div>
            {run?.steps.length ? <ol className="result-list steps">
              {run.steps.map((step) => <li key={step.number}>
                <span className="step-index">{step.number}</span>
                <div>{step.tools.length ? step.tools.map((name, index) => <code key={name + index}>{name}</code>) : <strong>Finish</strong>}</div>
                <span className={'badge ' + (step.status === 'Complete' ? 'success' : 'warning')}>{step.status}</span>
              </li>)}
            </ol> : <div className="empty">{running ? 'Waiting for the first step…' : 'Start a run to see the steps here.'}</div>}
            {run && <div className="result-footer">
              <p role="status">{run.state === 'awaiting-review' ? 'Paused for developer review.'
                : run.state === 'complete' ? 'Run finished.' : run.state === 'failed' ? 'Run ended with an error.' : 'QA run in progress.'}</p>
              {run.proposal && <button className="secondary" onClick={() => { setProposal(run.proposal); navigate('patch'); }}>
                View patch <ArrowRight size={18} aria-hidden="true" />
              </button>}
            </div>}
          </section>}

          {page === 'patch' && <section className="panel results" aria-labelledby="diff-title">
            <div className="panel-head"><div><h2 id="diff-title">Unified diff</h2>
              <p>{proposal ? proposal.file + ' · ' + proposal.fixes + ' proposed fixes' : 'Run a route audit to generate a reviewable patch.'}</p></div>
              {proposal && <span className={'badge ' + (proposal.state === 'applied' ? 'success' : 'warning')}>
                {proposal.state === 'pending' ? 'Pending approval' : proposal.state === 'applied' ? 'Applied' : 'Rejected'}
              </span>}
            </div>
            {proposal ? <>
              <pre className="diff" aria-label="Proposed source changes"><code>{proposal.diff.trimEnd().split('\n').map((line, index) =>
                <span className={line.startsWith('+') ? 'add' : line.startsWith('-') ? 'remove' : undefined} key={index}>{line}{'\n'}</span>)}</code></pre>
              {proposal.state === 'applied' && proposal.baseline && <div className="audit-comparison">
                <h3>Accessibility before and after</h3>
                <dl><div><dt>Before patch</dt><dd>{proposal.baseline.violationCount} rules flagged</dd></div>
                  <div><dt>After patch</dt><dd aria-live="polite">{comparison
                    ? comparison.violationCount + ' rules flagged' : 'Awaiting re-audit'}</dd></div></dl>
                <button className="secondary" onClick={verifyPatch} disabled={Boolean(busy)}>Re-audit route</button>
              </div>}
              {proposal.state === 'pending' && <div className="result-footer"><p>Review the changes before writing to the workspace.</p>
                <button className="primary" onClick={() => { setError(''); setReview(true); }} disabled={Boolean(busy)}>
                  <ShieldCheck size={17} aria-hidden="true" /> Review decision
                </button></div>}
            </> : <div className="empty"><CodeXml size={25} aria-hidden="true" /><p>No patch to review.</p>
              <button className="secondary" onClick={() => navigate('audit')}>Open route audit</button>
            </div>}
          </section>}
        </main>
      </div>
    </div>
    {review && proposal && <ReviewDialog proposal={proposal} busy={busy === 'review'} error={error}
      onClose={() => setReview(false)} onDecision={decide} />}
  </>;
}
