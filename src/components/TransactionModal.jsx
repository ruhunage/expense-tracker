import { useEffect, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, X } from 'lucide-react';
import { CATEGORIES, CURRENCY_CONFIG } from '../data/mockData';
import { fromBaseUsd, toBaseUsd } from '../utils/formatters';

export function TransactionModal({
  isOpen,
  onClose,
  onSave,
  editingTransaction,
  accounts,
  currency = 'USD',
}) {
  const [form, setForm] = useState({
    type: 'expense',
    title: '',
    merchant: '',
    amount: '',
    categoryId: 'dining',
    accountId: 'platinum',
    date: '2026-12-15',
    status: 'Completed',
    recurring: false,
    notes: '',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const decimals = currency === 'LKR' ? 0 : 2;
    if (editingTransaction) {
      const converted = fromBaseUsd(editingTransaction.amount, currency);
      setForm({
        type: editingTransaction.type,
        title: editingTransaction.title,
        merchant: editingTransaction.merchant || '',
        amount: converted.toFixed(decimals),
        categoryId: editingTransaction.categoryId,
        accountId: editingTransaction.accountId || 'checking',
        date: editingTransaction.date,
        status: editingTransaction.status || 'Completed',
        recurring: Boolean(editingTransaction.recurring),
        notes: editingTransaction.notes || '',
      });
    } else {
      setForm({
        type: 'expense',
        title: '',
        merchant: '',
        amount: '',
        categoryId: 'dining',
        accountId: accounts[1]?.id || accounts[0]?.id || 'checking',
        date: '2026-12-15',
        status: 'Completed',
        recurring: false,
        notes: '',
      });
    }
    setError('');
  }, [isOpen, editingTransaction, accounts, currency]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const availableCategories = CATEGORIES.filter((c) => c.type === form.type);
  const currencyInfo = CURRENCY_CONFIG[currency] || CURRENCY_CONFIG.USD;

  const handleTypeChange = (nextType) => {
    const firstCat = CATEGORIES.find((c) => c.type === nextType);
    setForm((prev) => ({
      ...prev,
      type: nextType,
      categoryId: firstCat ? firstCat.id : prev.categoryId,
      accountId: nextType === 'income' ? 'checking' : prev.accountId,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const numericAmount = parseFloat(form.amount);
    if (!form.title.trim()) {
      setError('Please enter a transaction title.');
      return;
    }
    if (form.title.trim().length > 80) {
      setError('Title must be 80 characters or fewer.');
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Please enter a valid positive amount.');
      return;
    }
    const usdAmount = toBaseUsd(numericAmount, currency);
    if (usdAmount > 10_000_000) {
      setError('Amount exceeds maximum single transaction limit.');
      return;
    }
    if (!form.date || !/^\d{4}-\d{2}-\d{2}$/.test(form.date)) {
      setError('Please select a valid transaction date.');
      return;
    }

    onSave({
      ...(editingTransaction || {}),
      id: editingTransaction ? editingTransaction.id : `tx-${Date.now()}`,
      type: form.type,
      title: form.title.trim(),
      merchant: form.merchant.trim() || form.title.trim(),
      amount: Math.round(usdAmount * 100) / 100,
      categoryId: form.categoryId,
      accountId: form.accountId,
      date: form.date,
      status: form.status,
      recurring: form.recurring,
      notes: form.notes.trim(),
    });
    onClose();
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="tx-modal-title" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 id="tx-modal-title" style={{ fontSize: 17, fontWeight: 700 }}>
              {editingTransaction ? 'Edit Transaction' : 'New Transaction'}
            </h3>
            <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
              {editingTransaction
                ? 'Update transaction details and recalculate balances'
                : 'Record an income deposit or expense entry'}
            </p>
          </div>
          <button type="button" className="action-icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            <div className="type-toggle">
              <button
                type="button"
                className={`type-toggle-btn ${form.type === 'expense' ? 'active-expense' : ''}`}
                onClick={() => handleTypeChange('expense')}
              >
                <ArrowUpRight size={16} />
                Expense
              </button>
              <button
                type="button"
                className={`type-toggle-btn ${form.type === 'income' ? 'active-income' : ''}`}
                onClick={() => handleTypeChange('income')}
              >
                <ArrowDownLeft size={16} />
                Income
              </button>
            </div>

            {error && (
              <div
                role="alert"
                style={{
                  padding: '9px 12px',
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

            <div className="form-grid-2">
              <div className="form-field">
                <label htmlFor="tx-title">Description / Title</label>
                <input
                  id="tx-title"
                  type="text"
                  placeholder={form.type === 'expense' ? 'e.g. Whole Foods Market' : 'e.g. Consulting Retainer'}
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label htmlFor="tx-amount">Amount ({currencyInfo.code})</label>
                <input
                  id="tx-amount"
                  type="number"
                  step={currency === 'LKR' ? '1' : '0.01'}
                  min="0.01"
                  placeholder={currency === 'LKR' ? '0' : '0.00'}
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <label htmlFor="tx-category">Category</label>
                <select
                  id="tx-category"
                  value={form.categoryId}
                  onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                >
                  {availableCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="tx-account">Account</label>
                <select
                  id="tx-account"
                  value={form.accountId}
                  onChange={(e) => setForm({ ...form, accountId: e.target.value })}
                >
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} (•••• {acc.mask})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <label htmlFor="tx-date">Date</label>
                <input
                  id="tx-date"
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label htmlFor="tx-status">Settlement Status</label>
                <select
                  id="tx-status"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  <option value="Completed">Completed</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="tx-merchant">Merchant / Counterparty (Optional)</label>
              <input
                id="tx-merchant"
                type="text"
                placeholder="e.g. Stripe, Amazon, Apple Inc."
                value={form.merchant}
                onChange={(e) => setForm({ ...form, merchant: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label htmlFor="tx-notes">Notes (Optional)</label>
              <textarea
                id="tx-notes"
                rows={2}
                placeholder="Add context, receipt tag, or memo..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 9,
                fontSize: 13,
                color: 'var(--text-secondary)',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={form.recurring}
                onChange={(e) => setForm({ ...form, recurring: e.target.checked })}
                style={{ width: 16, height: 16, accentColor: 'var(--accent-indigo)' }}
              />
              Mark as recurring monthly transaction
            </label>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingTransaction ? 'Save Changes' : 'Add Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
