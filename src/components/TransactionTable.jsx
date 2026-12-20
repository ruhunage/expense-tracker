import { Pencil, Repeat, Trash2 } from 'lucide-react';
import { formatCurrency, formatDate } from '../utils/formatters';
import { CategoryIcon } from './CategoryIcon';
import { EmptyLedgerIllustration } from './Illustrations';

export function TransactionTable({
  transactions,
  categoryMap,
  accountMap,
  currency,
  compact = false,
  onEdit,
  onDelete,
  onResetFilters,
}) {
  if (!transactions.length) {
    return (
      <div
        style={{
          padding: '38px 20px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 10,
        }}
      >
        <EmptyLedgerIllustration />
        <h4 style={{ fontSize: 15, fontWeight: 700 }}>No matching transactions</h4>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', maxWidth: 340 }}>
          Try adjusting your search query, category filter, or add a new transaction to see it listed here.
        </p>
        {onResetFilters && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={onResetFilters}>
            Clear all filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className={`tx-table ${compact ? 'compact' : ''}`}>
        <thead>
          <tr>
            <th>Transaction</th>
            <th>Category</th>
            <th>Account</th>
            <th>Date</th>
            <th>Status</th>
            <th style={{ textAlign: 'right' }}>Amount</th>
            <th style={{ textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx) => {
            const cat = categoryMap[tx.categoryId] || {
              name: tx.categoryId,
              icon: 'CreditCard',
              color: '#475569',
              tint: '#F1F5F9',
            };
            const acc = accountMap[tx.accountId];
            const isIncome = tx.type === 'income';

            return (
              <tr key={tx.id}>
                <td>
                  <div className="tx-merchant-cell">
                    <span className="cat-icon-box" style={{ background: cat.tint }}>
                      <CategoryIcon name={cat.icon} size={17} color={cat.color} />
                    </span>
                    <div>
                      <div className="tx-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span>{tx.title}</span>
                        {tx.recurring && (
                          <span
                            title="Recurring monthly"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              color: 'var(--accent-indigo)',
                            }}
                          >
                            <Repeat size={12} />
                          </span>
                        )}
                      </div>
                      <div className="tx-sub">{tx.merchant}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: 12.5,
                      fontWeight: 600,
                      color: cat.color,
                      background: cat.tint,
                      padding: '4px 10px',
                      borderRadius: 999,
                    }}
                  >
                    {cat.name}
                  </span>
                </td>
                <td>
                  <span style={{ fontSize: 12.5, color: 'var(--text-secondary)', fontWeight: 500 }}>
                    {acc ? `${acc.name} ••${acc.mask}` : 'Primary'}
                  </span>
                </td>
                <td>
                  <span className="tabular" style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                    {formatDate(tx.date, 'medium')}
                  </span>
                </td>
                <td>
                  <span className={`status-badge ${tx.status === 'Completed' ? 'completed' : 'pending'}`}>
                    <span
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        background: 'currentColor',
                      }}
                    />
                    {tx.status}
                  </span>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <span className={`tx-amount tabular ${isIncome ? 'income' : 'expense'}`}>
                    {isIncome ? '+' : '-'}
                    {formatCurrency(tx.amount, currency)}
                  </span>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <div className="row-actions">
                    <button
                      type="button"
                      className="action-icon-btn"
                      onClick={() => onEdit(tx)}
                      aria-label={`Edit ${tx.title}`}
                      title="Edit transaction"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      className="action-icon-btn delete"
                      onClick={() => onDelete(tx)}
                      aria-label={`Delete ${tx.title}`}
                      title="Delete transaction"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
