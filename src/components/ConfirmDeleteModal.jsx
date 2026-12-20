import { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

export function ConfirmDeleteModal({ transaction, currency, onCancel, onConfirm }) {
  useEffect(() => {
    if (!transaction) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [transaction, onCancel]);

  if (!transaction) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onCancel}>
      <div className="modal-panel" style={{ maxWidth: 410 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="cat-icon-box" style={{ background: 'var(--danger-tint)' }}>
              <AlertTriangle size={18} color="var(--danger)" />
            </span>
            <h3 style={{ fontSize: 16, fontWeight: 700 }}>Delete Transaction</h3>
          </div>
          <button type="button" className="action-icon-btn" onClick={onCancel} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
            Are you sure you want to remove <strong>{transaction.title}</strong> (
            <span className="tabular">{formatCurrency(transaction.amount, currency)}</span>)? Your dashboard
            totals and budget progress will update immediately.
          </p>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Keep Entry
          </button>
          <button type="button" className="btn btn-danger" onClick={() => onConfirm(transaction.id)}>
            Delete Transaction
          </button>
        </div>
      </div>
    </div>
  );
}
