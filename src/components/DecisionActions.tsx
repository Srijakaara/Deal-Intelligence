import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';

const REASON_CODES = ['Insufficient evidence', 'Data quality concern', 'Out of mandate', 'Duplicate of existing case'];

export function DecisionActions({ decisionId, onAfterApprove }: { decisionId: string; onAfterApprove?: string }) {
  const resolveDecision = useStore((s) => s.resolveDecision);
  const navigate = useNavigate();
  const [showReject, setShowReject] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [reason, setReason] = useState(REASON_CODES[0]);
  const [editNote, setEditNote] = useState('');

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4 space-y-3">
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => {
            resolveDecision(decisionId, 'approved');
            if (onAfterApprove) navigate(onAfterApprove);
          }}
          className="rounded-lg bg-navy-600 text-white text-sm font-semibold px-4 py-2 hover:bg-navy-700 transition-colors"
        >
          Approve
        </button>
        <button
          onClick={() => setShowEdit((v) => !v)}
          className="rounded-lg border border-[var(--border)] text-sm font-semibold px-4 py-2 hover:bg-[var(--surface-sunken)] transition-colors"
        >
          Edit
        </button>
        <button
          onClick={() => setShowReject((v) => !v)}
          className="rounded-lg border border-danger text-danger text-sm font-semibold px-4 py-2 hover:bg-danger-100 transition-colors"
        >
          Reject
        </button>
      </div>

      {showEdit && (
        <div className="space-y-2 pt-2 border-t border-[var(--border)]">
          <textarea
            value={editNote}
            onChange={(e) => setEditNote(e.target.value)}
            placeholder="Describe the correction…"
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2 text-sm"
            rows={2}
          />
          <button
            onClick={() => {
              resolveDecision(decisionId, 'edited', editNote || 'Manual correction applied');
              setShowEdit(false);
            }}
            className="rounded-lg bg-warning text-white text-sm font-semibold px-3 py-1.5"
          >
            Save correction
          </button>
        </div>
      )}

      {showReject && (
        <div className="space-y-2 pt-2 border-t border-[var(--border)]">
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2 text-sm"
          >
            {REASON_CODES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <button
            onClick={() => {
              resolveDecision(decisionId, 'rejected', reason);
              setShowReject(false);
            }}
            className="rounded-lg bg-danger text-white text-sm font-semibold px-3 py-1.5"
          >
            Confirm rejection
          </button>
        </div>
      )}
    </div>
  );
}
