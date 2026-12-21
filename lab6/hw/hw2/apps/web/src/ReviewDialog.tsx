import { useEffect, useRef } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import type { Proposal } from '../../../shared/contracts.ts';

export function ReviewDialog({ proposal, busy, error, onClose, onDecision }: {
  proposal: Proposal; busy: boolean; error: string; onClose: () => void;
  onDecision: (decision: 'approve' | 'reject') => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const reject = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    const previous = document.activeElement;
    dialog?.showModal();
    reject.current?.focus();
    return () => {
      dialog?.close();
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, []);
  return <dialog ref={ref} className="decision-dialog" aria-labelledby="decision-title"
    aria-describedby="decision-body" onCancel={(event) => { event.preventDefault(); if (!busy) onClose(); }}>
    <button className="icon-button close-dialog" aria-label="Close review" onClick={onClose} disabled={busy}>
      <X size={21} aria-hidden="true" />
    </button>
    <div className="tile-icon amber"><ShieldCheck aria-hidden="true" size={23} /></div>
    <h2 id="decision-title">Approve this patch?</h2>
    <p id="decision-body">Apply the reviewed diff to <code>{proposal.file}</code>. The workspace file is written only after approval.</p>
    <div className="review-summary">{proposal.fixes} accessibility {proposal.fixes === 1 ? 'fix' : 'fixes'} · {proposal.file}</div>
    {error && <p role="alert" className="error">{error}</p>}
    <div className="dialog-actions">
      <button className="secondary" ref={reject} disabled={busy} onClick={() => onDecision('reject')}>Reject patch</button>
      <button className="primary" disabled={busy} onClick={() => onDecision('approve')}>Approve and apply</button>
    </div>
  </dialog>;
}
