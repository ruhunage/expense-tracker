import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { CURRENCY_CONFIG } from '../data/mockData';
import { formatCurrency, fromBaseUsd, toBaseUsd } from '../utils/formatters';
import { CategoryIcon } from './CategoryIcon';

export function BudgetEditModal({ category, currentLimit, spent, currency = 'USD', onClose, onSave }) {
  const [limit, setLimit] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (category) {
      const converted = fromBaseUsd(currentLimit ?? category.defaultBudget, currency);
      setLimit(String(Math.round(converted)));
      setError('');
    }
  }, [category, currentLimit, currency]);

  useEffect(() => {
    if (!category) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [category, onClose]);

  if (!category) return null;

  const cfg = CURRENCY_CONFIG[currency] || CURRENCY_CONFIG.USD;
  const presetsUsd = [250, 500, 750, 1000, 2000];

  const handleSubmit = (e) => {
    e.preventDefault();
    const val = parseFloat(limit);
    if (!Number.isFinite(val) || val < 0) {
      setError('Please enter a valid non-negative budget limit.');
      return;
    }
    const usdVal = toBaseUsd(val, currency);
    onSave(category.id, Math.round(usdVal));
    onClose();
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal-panel" style={{ maxWidth: 430 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
            <span className="cat-icon-box" style={{ background: category.tint }}>
              <CategoryIcon name={category.icon} size={18} color={category.color} />
            </span>
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 700 }}>Adjust Monthly Budget</h3>
              <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{category.name}</p>
            </div>
          </div>
          <button type="button" className="action-icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 10,
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border-hairline)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>Spent this month</span>
              <span className="tabular" style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                {formatCurrency(spent, currency)}
              </span>
            </div>

            {error && (
              <div
                role="alert"
                style={{
                  padding: '8px 12px',
                  borderRadius: 8,
                  background: 'var(--danger-tint)',
                  color: 'var(--danger)',
                  fontSize: 12.5,
                  fontWeight: 600,
                }}
              >
                {error}
              </div>
            )}

            <div className="form-field">
              <label htmlFor="budget-limit-input">Monthly Limit ({cfg.code})</label>
              <input
                id="budget-limit-input"
                type="number"
                min="0"
                step="10"
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {presetsUsd.map((presetUsd) => {
                const presetDisplay = Math.round(fromBaseUsd(presetUsd, currency));
                return (
                  <button
                    key={presetUsd}
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setLimit(String(presetDisplay))}
                  >
                    {formatCurrency(presetUsd, currency, { decimals: 0 })}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Update Limit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
