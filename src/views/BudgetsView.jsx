import { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Pencil, Sliders } from 'lucide-react';
import { BudgetEditModal } from '../components/BudgetEditModal';
import { CategoryIcon } from '../components/CategoryIcon';
import { formatCurrency, formatPercent } from '../utils/formatters';

export function BudgetsView({
  transactions,
  categories,
  budgets,
  onUpdateBudget,
  currency,
  alertThreshold,
}) {
  const [editingCat, setEditingCat] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');

  const expenseCategories = useMemo(
    () => categories.filter((c) => c.type === 'expense'),
    [categories]
  );

  const budgetItems = useMemo(() => {
    const decExpenses = transactions.filter(
      (t) => t.type === 'expense' && t.date.startsWith('2026-12')
    );

    return expenseCategories.map((cat) => {
      const catTx = decExpenses.filter((t) => t.categoryId === cat.id);
      const spent = catTx.reduce((s, t) => s + t.amount, 0);
      const limit = budgets[cat.id] ?? cat.defaultBudget;
      const pct = limit > 0 ? (spent / limit) * 100 : spent > 0 ? 100 : 0;
      const remaining = limit - spent;
      const status =
        pct >= 100 ? 'exceeded' : pct >= alertThreshold ? 'warning' : 'healthy';

      return {
        ...cat,
        spent,
        limit,
        pct,
        remaining,
        txCount: catTx.length,
        status,
      };
    });
  }, [expenseCategories, transactions, budgets, alertThreshold]);

  const visibleItems = useMemo(() => {
    if (statusFilter === 'all') return budgetItems;
    return budgetItems.filter((item) => item.status === statusFilter);
  }, [budgetItems, statusFilter]);

  const totals = useMemo(() => {
    const totalLimit = budgetItems.reduce((s, i) => s + i.limit, 0);
    const totalSpent = budgetItems.reduce((s, i) => s + i.spent, 0);
    const overallPct = totalLimit > 0 ? (totalSpent / totalLimit) * 100 : totalSpent > 0 ? 100 : 0;
    return {
      totalLimit,
      totalSpent,
      remaining: totalLimit - totalSpent,
      overallPct,
    };
  }, [budgetItems]);

  const editingData = budgetItems.find((i) => i.id === editingCat?.id);

  return (
    <>
      <div className="page-header-row">
        <div className="page-header-copy">
          <h2>Monthly Budgets &amp; Category Limits</h2>
          <p>
            Configure category ceilings for December 2026. Alerts trigger at{' '}
            <strong>{alertThreshold}%</strong> utilization.
          </p>
        </div>

        <div className="segmented-control" role="tablist" aria-label="Filter budgets by status">
          {[
            { id: 'all', label: `All (${budgetItems.length})` },
            { id: 'healthy', label: 'On Track' },
            { id: 'warning', label: 'Near Limit' },
            { id: 'exceeded', label: 'Over Budget' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`segmented-btn ${statusFilter === tab.id ? 'active' : ''}`}
              onClick={() => setStatusFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Overall Monthly Budget Banner */}
      <section className="card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 18,
            marginBottom: 16,
          }}
        >
          <div>
            <span className="status-badge indigo">
              <Sliders size={12} />
              December 2026 Allocation
            </span>
            <h3 style={{ fontSize: 22, fontWeight: 700, marginTop: 8 }} className="tabular">
              {formatCurrency(totals.totalSpent, currency, { decimals: 0 })}{' '}
              <span style={{ fontSize: 15, fontWeight: 500, color: 'var(--text-muted)' }}>
                spent of {formatCurrency(totals.totalLimit, currency, { decimals: 0 })} total budget
              </span>
            </h3>
          </div>

          <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Remaining Headroom</div>
              <div
                className="tabular"
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 19,
                  fontWeight: 700,
                  color: totals.remaining >= 0 ? 'var(--positive)' : 'var(--danger)',
                }}
              >
                {formatCurrency(totals.remaining, currency, { decimals: 0 })}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Overall Utilization</div>
              <div
                className="tabular"
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 19,
                  fontWeight: 700,
                  color:
                    totals.overallPct >= 100
                      ? 'var(--danger)'
                      : totals.overallPct >= alertThreshold
                        ? 'var(--warning)'
                        : 'var(--accent-indigo)',
                }}
              >
                {formatPercent(totals.overallPct)}
              </div>
            </div>
          </div>
        </div>

        <div className="progress-track" style={{ height: 11 }}>
          <div
            className="progress-fill"
            style={{
              width: `${Math.min(100, totals.overallPct)}%`,
              background:
                totals.overallPct >= 100
                  ? 'var(--danger)'
                  : totals.overallPct >= alertThreshold
                    ? 'var(--warning)'
                    : 'linear-gradient(90deg, #0B1528, #4F46E5)',
            }}
          />
        </div>
      </section>

      {/* Category Cards Grid */}
      {visibleItems.length === 0 ? (
        <section className="card" style={{ textAlign: 'center', padding: '32px 20px' }}>
          <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
            No budget categories match this status filter.
          </p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginTop: 10 }}
            onClick={() => setStatusFilter('all')}
          >
            Show All Categories
          </button>
        </section>
      ) : (
        <section className="grid-12">
          {visibleItems.map((item) => {
            const barColor =
              item.status === 'exceeded'
                ? 'var(--danger)'
                : item.status === 'warning'
                  ? 'var(--warning)'
                  : item.color;

            return (
              <div key={item.id} className="col-6 card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span
                      className="cat-icon-box"
                      style={{ width: 42, height: 42, borderRadius: 12, background: item.tint }}
                    >
                      <CategoryIcon name={item.icon} size={20} color={item.color} />
                    </span>
                    <div>
                      <h4 style={{ fontSize: 15.5, fontWeight: 700 }}>{item.name}</h4>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {item.txCount} {item.txCount === 1 ? 'transaction' : 'transactions'} in Dec
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span
                      className={`status-badge ${
                        item.status === 'exceeded'
                          ? 'danger'
                          : item.status === 'warning'
                            ? 'pending'
                            : 'completed'
                      }`}
                    >
                      {item.status === 'exceeded' || item.status === 'warning' ? (
                        <AlertCircle size={12} />
                      ) : (
                        <CheckCircle2 size={12} />
                      )}
                      {item.status === 'exceeded'
                        ? 'Over Budget'
                        : item.status === 'warning'
                          ? 'Near Limit'
                          : 'On Track'}
                    </span>

                    <button
                      type="button"
                      className="action-icon-btn"
                      onClick={() => setEditingCat(item)}
                      aria-label={`Edit ${item.name} budget`}
                      title="Adjust limit"
                    >
                      <Pencil size={15} />
                    </button>
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 7, fontSize: 13 }}>
                    <span className="tabular" style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                      {formatCurrency(item.spent, currency, { decimals: 0 })} spent
                    </span>
                    <span className="tabular" style={{ color: 'var(--text-muted)' }}>
                      Limit: {formatCurrency(item.limit, currency, { decimals: 0 })}
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${Math.min(100, item.pct)}%`, background: barColor }}
                    />
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingTop: 10,
                    borderTop: '1px solid #F1F5F9',
                    fontSize: 12.5,
                  }}
                >
                  <span className="tabular" style={{ color: 'var(--text-muted)' }}>
                    {formatPercent(item.pct, 0)} utilized
                  </span>
                  <span
                    className="tabular"
                    style={{
                      fontWeight: 600,
                      color: item.remaining >= 0 ? 'var(--positive)' : 'var(--danger)',
                    }}
                  >
                    {item.remaining >= 0
                      ? `${formatCurrency(item.remaining, currency, { decimals: 0 })} left`
                      : `${formatCurrency(Math.abs(item.remaining), currency, { decimals: 0 })} over`}
                  </span>
                </div>
              </div>
            );
          })}
        </section>
      )}

      <BudgetEditModal
        category={editingCat}
        currentLimit={editingData?.limit}
        spent={editingData?.spent || 0}
        currency={currency}
        onClose={() => setEditingCat(null)}
        onSave={onUpdateBudget}
      />
    </>
  );
}
