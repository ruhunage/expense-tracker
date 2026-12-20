import { useMemo, useState } from 'react';
import { Award, Flame, Gauge, Sparkles } from 'lucide-react';
import { CategoryIcon } from '../components/CategoryIcon';
import { EmptyLedgerIllustration, FintechAnalyticsBannerGraphic } from '../components/Illustrations';
import { IncomeExpenseChart } from '../components/IncomeExpenseChart';
import { MonthlyAnalyticsChart } from '../components/MonthlyAnalyticsChart';
import { formatCurrency, formatPercent } from '../utils/formatters';

export function AnalyticsView({
  transactions,
  categories,
  budgets,
  monthlySeries,
  currency,
}) {
  const [selectedMonth, setSelectedMonth] = useState('2026-12');
  const monthLabel = selectedMonth === '2026-12' ? 'December 2026' : 'November 2026';

  const monthTx = useMemo(
    () => transactions.filter((t) => t.date.startsWith(selectedMonth)),
    [transactions, selectedMonth]
  );

  const metrics = useMemo(() => {
    const income = monthTx.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expense = monthTx.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const recurringExpense = monthTx
      .filter((t) => t.type === 'expense' && t.recurring)
      .reduce((s, t) => s + t.amount, 0);

    const daysInMonth = selectedMonth === '2026-11' ? 30 : 31;
    const maxDay = monthTx.reduce((m, tx) => Math.max(m, Number(tx.date.slice(8, 10)) || 0), 0);
    const elapsedDays = selectedMonth === '2026-11' ? 30 : Math.max(15, maxDay);

    const dailyAvg = expense / elapsedDays;
    const projectedMonthEnd = selectedMonth === '2026-11' ? expense : dailyAvg * daysInMonth;
    const savingsRate = income > 0 ? ((income - expense) / income) * 100 : 0;

    const prevSix = monthlySeries.slice(-7, -1);
    const avg6MRate = prevSix.length
      ? prevSix.reduce((s, m) => s + (m.income > 0 ? ((m.income - m.expenses) / m.income) * 100 : 0), 0) /
        prevSix.length
      : 40;

    return {
      income,
      expense,
      recurringExpense,
      dailyAvg,
      projectedMonthEnd,
      savingsRate,
      avg6MRate,
    };
  }, [monthTx, selectedMonth, monthlySeries]);

  const topMerchants = useMemo(() => {
    const map = {};
    monthTx
      .filter((t) => t.type === 'expense')
      .forEach((tx) => {
        if (!map[tx.merchant]) {
          map[tx.merchant] = { merchant: tx.merchant, total: 0, count: 0, categoryId: tx.categoryId };
        }
        map[tx.merchant].total += tx.amount;
        map[tx.merchant].count += 1;
      });
    return Object.values(map)
      .sort((a, b) => b.total - a.total)
      .slice(0, 6);
  }, [monthTx]);

  const categoryEfficiency = useMemo(() => {
    return categories
      .filter((c) => c.type === 'expense')
      .map((cat) => {
        const spent = monthTx
          .filter((t) => t.type === 'expense' && t.categoryId === cat.id)
          .reduce((s, t) => s + t.amount, 0);
        const limit = budgets[cat.id] ?? cat.defaultBudget;
        const share = metrics.expense > 0 ? (spent / metrics.expense) * 100 : 0;
        return { ...cat, spent, limit, share };
      })
      .sort((a, b) => b.spent - a.spent);
  }, [categories, monthTx, budgets, metrics.expense]);

  const totalBudget = Object.values(budgets).reduce((s, v) => s + v, 0);
  const maxMerchant = topMerchants[0]?.total || 1;
  const outperforming = metrics.savingsRate >= metrics.avg6MRate;

  return (
    <>
      <div className="page-header-row">
        <div className="page-header-copy">
          <h2>Spending &amp; Cashflow Analytics</h2>
          <p>Analyze daily burn velocity, top merchants, and category variance.</p>
        </div>

        <div className="segmented-control" role="tablist" aria-label="Analytics month">
          {[
            { id: '2026-12', label: 'Dec 2026' },
            { id: '2026-11', label: 'Nov 2026' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              className={`segmented-btn ${selectedMonth === m.id ? 'active' : ''}`}
              onClick={() => setSelectedMonth(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Executive Analytics Hero Banner */}
      <section
        className="card"
        style={{
          background: 'linear-gradient(135deg, #0B1528 0%, #172554 60%, #312E81 100%)',
          color: '#FFFFFF',
          borderColor: 'rgba(129, 140, 248, 0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 20,
        }}
      >
        <div style={{ maxWidth: 620 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11.5, fontWeight: 700, color: '#A5B4FC', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
            <Sparkles size={14} />
            Finora Cashflow Intelligence • {monthLabel}
          </div>
          <h2 style={{ color: '#FFFFFF', fontSize: 22, marginTop: 6 }}>
            {outperforming
              ? 'Savings velocity is outperforming your 6-month average'
              : 'Spending is pacing higher than your 6-month average'}
          </h2>
          <p style={{ color: '#CBD5E1', fontSize: 13.5, marginTop: 6, lineHeight: 1.55 }}>
            Your current savings rate is{' '}
            <strong className="tabular" style={{ color: metrics.savingsRate >= 0 ? '#34D399' : '#FCA5A5' }}>
              {formatPercent(metrics.savingsRate)}
            </strong>{' '}
            (6-mo avg {formatPercent(metrics.avg6MRate)}) with a daily burn of{' '}
            <strong className="tabular" style={{ color: '#FFFFFF' }}>
              {formatCurrency(metrics.dailyAvg, currency)}/day
            </strong>
            . Recurring commitments represent{' '}
            <strong className="tabular" style={{ color: '#C7D2FE' }}>
              {formatCurrency(metrics.recurringExpense, currency)}
            </strong>{' '}
            of this month&apos;s outflows.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 11.5, color: '#94A3B8' }}>
              {selectedMonth === '2026-11' ? 'November Total Spend' : 'Projected Month-End Spend'}
            </div>
            <div className="tabular" style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700, marginTop: 2 }}>
              {formatCurrency(metrics.projectedMonthEnd, currency, { decimals: 0 })}
            </div>
            <div style={{ fontSize: 11.5, color: metrics.projectedMonthEnd <= totalBudget ? '#34D399' : '#FBBF24', marginTop: 2 }}>
              {metrics.projectedMonthEnd <= totalBudget ? 'Within total monthly budget' : 'Above monthly budget pace'}
            </div>
          </div>
          <FintechAnalyticsBannerGraphic />
        </div>
      </section>

      {/* Analytical Mini KPIs */}
      <section className="grid-12">
        <div className="col-4 card" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span className="cat-icon-box" style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--accent-tint)' }}>
            <Gauge size={20} color="var(--accent-indigo)" />
          </span>
          <div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>Daily Burn Rate</div>
            <div className="tabular" style={{ fontFamily: 'var(--font-display)', fontSize: 21, fontWeight: 700 }}>
              {formatCurrency(metrics.dailyAvg, currency)}
            </div>
          </div>
        </div>

        <div className="col-4 card" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span className="cat-icon-box" style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--positive-tint)' }}>
            <Award size={20} color={metrics.savingsRate >= 0 ? 'var(--positive)' : 'var(--danger)'} />
          </span>
          <div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>Net Savings Rate</div>
            <div
              className="tabular"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 21,
                fontWeight: 700,
                color: metrics.savingsRate >= 0 ? 'var(--positive)' : 'var(--danger)',
              }}
            >
              {formatPercent(metrics.savingsRate)}
            </div>
          </div>
        </div>

        <div className="col-4 card" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span className="cat-icon-box" style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--warning-tint)' }}>
            <Flame size={20} color="var(--warning)" />
          </span>
          <div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>Fixed Recurring Spend</div>
            <div className="tabular" style={{ fontFamily: 'var(--font-display)', fontSize: 21, fontWeight: 700 }}>
              {formatCurrency(metrics.recurringExpense, currency)}
            </div>
          </div>
        </div>
      </section>

      <section className="grid-12">
        <div className="col-6">
          <IncomeExpenseChart data={monthlySeries} currency={currency} />
        </div>
        <div className="col-6">
          <MonthlyAnalyticsChart
            transactions={transactions}
            totalBudget={totalBudget}
            currency={currency}
            monthPrefix={selectedMonth}
          />
        </div>
      </section>

      <section className="grid-12">
        {/* Top Merchants */}
        <div className="col-5 card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Top Merchants</h3>
              <p className="card-subtitle">Highest spend counterparties in {monthLabel}</p>
            </div>
          </div>

          {topMerchants.length === 0 ? (
            <div style={{ padding: '26px 12px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 8 }}>
              <EmptyLedgerIllustration />
              <div style={{ fontSize: 13.5, fontWeight: 600 }}>No expense merchants recorded</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Add expenses for {monthLabel} to rank top merchants.</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {topMerchants.map((m, idx) => {
                const cat = categories.find((c) => c.id === m.categoryId);
                const pct = (m.total / maxMerchant) * 100;
                return (
                  <div key={m.merchant}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span
                          className="tabular"
                          style={{
                            width: 22,
                            height: 22,
                            borderRadius: 6,
                            background: 'var(--bg-muted)',
                            color: 'var(--text-secondary)',
                            fontSize: 11,
                            fontWeight: 700,
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          {idx + 1}
                        </span>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 600 }}>{m.merchant}</div>
                          <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                            {cat?.name} • {m.count} {m.count === 1 ? 'charge' : 'charges'}
                          </div>
                        </div>
                      </div>
                      <span className="tabular" style={{ fontWeight: 700, fontSize: 13.5 }}>
                        {formatCurrency(m.total, currency)}
                      </span>
                    </div>
                    <div className="progress-track" style={{ height: 6 }}>
                      <div
                        className="progress-fill"
                        style={{
                          width: `${pct}%`,
                          background: cat?.color || 'var(--accent-indigo)',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Category Efficiency Table */}
        <div className="col-7 card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Category Distribution &amp; Budget Variance</h3>
              <p className="card-subtitle">Share of {monthLabel} spending and remaining headroom</p>
            </div>
          </div>

          <div className="table-wrap">
            <table className="tx-table compact">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Share</th>
                  <th>Spent</th>
                  <th>Budget</th>
                  <th style={{ textAlign: 'right' }}>Remaining</th>
                </tr>
              </thead>
              <tbody>
                {categoryEfficiency.map((cat) => {
                  const diff = cat.limit - cat.spent;
                  return (
                    <tr key={cat.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                          <span className="cat-icon-box" style={{ width: 28, height: 28, borderRadius: 8, background: cat.tint }}>
                            <CategoryIcon name={cat.icon} size={14} color={cat.color} />
                          </span>
                          <span style={{ fontWeight: 600, fontSize: 13 }}>{cat.name}</span>
                        </div>
                      </td>
                      <td className="tabular" style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                        {formatPercent(cat.share)}
                      </td>
                      <td className="tabular" style={{ fontWeight: 600 }}>
                        {formatCurrency(cat.spent, currency, { decimals: 0 })}
                      </td>
                      <td className="tabular" style={{ color: 'var(--text-muted)' }}>
                        {formatCurrency(cat.limit, currency, { decimals: 0 })}
                      </td>
                      <td
                        className="tabular"
                        style={{
                          textAlign: 'right',
                          fontWeight: 700,
                          color: diff >= 0 ? 'var(--positive)' : 'var(--danger)',
                        }}
                      >
                        {formatCurrency(diff, currency, { showSign: true, decimals: 0 })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
