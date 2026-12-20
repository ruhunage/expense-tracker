import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CreditCard,
  Download,
  PiggyBank,
  Search,
  TrendingDown,
  TrendingUp,
  Wallet,
  Wifi,
} from 'lucide-react';
import { CategoryDonutChart } from '../components/CategoryDonutChart';
import { CategoryIcon } from '../components/CategoryIcon';
import { IncomeExpenseChart } from '../components/IncomeExpenseChart';
import { KpiCard } from '../components/KpiCard';
import { MonthlyAnalyticsChart } from '../components/MonthlyAnalyticsChart';
import { TransactionTable } from '../components/TransactionTable';
import { formatCurrency, formatPercent } from '../utils/formatters';

function calcDelta(current, previous) {
  if (!previous) return 0;
  return ((current - previous) / Math.abs(previous)) * 100;
}

export function OverviewView({
  transactions,
  categories,
  categoryMap,
  accountMap,
  accounts,
  budgets,
  monthlySeries,
  profile,
  compactRows,
  alertThreshold,
  globalSearch,
  onGlobalSearchChange,
  onEditTx,
  onDeleteTx,
  onNavigate,
  onExportCsv,
}) {
  const [period, setPeriod] = useState('2026-12');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const periodTransactions = useMemo(() => {
    if (period === 'all') return transactions;
    return transactions.filter((tx) => tx.date.startsWith(period));
  }, [transactions, period]);

  const summary = useMemo(() => {
    const income = periodTransactions
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + t.amount, 0);
    const expenses = periodTransactions
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0);
    const savings = income - expenses;
    const savingsRate = income > 0 ? (savings / income) * 100 : 0;

    const baseBalance = accounts
      .filter((a) => a.active)
      .reduce((s, a) => s + a.balanceOffset, 0);
    const decNet = transactions
      .filter((t) => t.date.startsWith('2026-12'))
      .reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0);
    const totalBalance = baseBalance + decNet;

    // Reference month for real comparison deltas
    const novData = monthlySeries.find((m) => m.key === '2026-11') || { income: 9420, expenses: 4860 };
    const octData = monthlySeries.find((m) => m.key === '2026-10') || { income: 9600, expenses: 5150 };
    const prev = period === '2026-11' ? octData : novData;
    const prevSavings = prev.income - prev.expenses;

    const incomeDelta = period === 'all' ? 14.2 : calcDelta(income, prev.income);
    const expenseDelta = period === 'all' ? -3.1 : calcDelta(expenses, prev.expenses);
    const savingsDelta = period === 'all' ? 18.5 : calcDelta(savings, prevSavings);
    const balanceDelta = baseBalance > 0 ? calcDelta(totalBalance, baseBalance) : 0;
    const comparisonLabel =
      period === '2026-12' ? 'vs Nov 2026' : period === '2026-11' ? 'vs Oct 2026' : 'across all records';

    return {
      totalBalance,
      baseBalance,
      income,
      expenses,
      savings,
      savingsRate,
      incomeDelta,
      expenseDelta,
      savingsDelta,
      balanceDelta,
      comparisonLabel,
    };
  }, [periodTransactions, accounts, transactions, monthlySeries, period]);

  const categoryBreakdown = useMemo(() => {
    const expenseCats = categories.filter((c) => c.type === 'expense');
    return expenseCats
      .map((cat) => {
        const amount = periodTransactions
          .filter((tx) => tx.type === 'expense' && tx.categoryId === cat.id)
          .reduce((s, tx) => s + tx.amount, 0);
        return { ...cat, amount, budget: budgets[cat.id] ?? cat.defaultBudget };
      })
      .sort((a, b) => b.amount - a.amount);
  }, [categories, periodTransactions, budgets]);

  const totalBudget = useMemo(
    () => Object.values(budgets).reduce((s, v) => s + v, 0),
    [budgets]
  );

  const recentFiltered = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return periodTransactions
      .filter((tx) => {
        if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
        if (categoryFilter !== 'all' && tx.categoryId !== categoryFilter) return false;
        if (q) {
          const catName = categoryMap[tx.categoryId]?.name?.toLowerCase() || '';
          const match =
            tx.title.toLowerCase().includes(q) ||
            tx.merchant.toLowerCase().includes(q) ||
            catName.includes(q);
          if (!match) return false;
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 6);
  }, [periodTransactions, typeFilter, categoryFilter, globalSearch, categoryMap]);

  const incomeSpark = monthlySeries.slice(-6).map((m) => m.income);
  const expenseSpark = monthlySeries.slice(-6).map((m) => m.expenses);
  const savingsSpark = monthlySeries.slice(-6).map((m) => Math.max(0, m.income - m.expenses));
  const balanceSpark = useMemo(() => {
    let running = summary.baseBalance - 14000;
    return monthlySeries.slice(-6).map((m, idx, arr) => {
      running += m.income - m.expenses;
      return idx === arr.length - 1 ? summary.totalBalance : running;
    });
  }, [monthlySeries, summary.baseBalance, summary.totalBalance]);

  const activeAccountCount = accounts.filter((a) => a.active).length;

  return (
    <>
      <div className="page-header-row">
        <div className="page-header-copy">
          <h2>Welcome back, {profile.name.split(' ')[0]}</h2>
          <p>
            You saved{' '}
            <strong
              className="tabular"
              style={{ color: summary.savingsRate >= 0 ? 'var(--positive)' : 'var(--danger)' }}
            >
              {formatPercent(summary.savingsRate)}
            </strong>{' '}
            of your income in {period === '2026-12' ? 'December 2026' : period === '2026-11' ? 'November 2026' : 'All Periods'}.
          </p>
        </div>

        <div className="page-actions">
          <div className="segmented-control" role="tablist" aria-label="Period selector">
            {[
              { id: '2026-12', label: 'Dec 2026' },
              { id: '2026-11', label: 'Nov 2026' },
              { id: 'all', label: 'All Time' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                className={`segmented-btn ${period === item.id ? 'active' : ''}`}
                onClick={() => setPeriod(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button type="button" className="btn btn-secondary" onClick={() => onExportCsv(periodTransactions)}>
            <Download size={15} />
            Export CSV
          </button>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <section className="kpi-grid" aria-label="Key financial metrics">
        <KpiCard
          hero
          label="Total Net Balance"
          value={formatCurrency(summary.totalBalance, profile.currency)}
          delta={summary.balanceDelta}
          deltaLabel={`${activeAccountCount} active ${activeAccountCount === 1 ? 'account' : 'accounts'}`}
          icon={Wallet}
          sparkline={balanceSpark}
        />
        <KpiCard
          label={period === 'all' ? 'Total Income' : 'Monthly Income'}
          value={formatCurrency(summary.income, profile.currency)}
          delta={summary.incomeDelta}
          deltaLabel={summary.comparisonLabel}
          positiveIsGood
          icon={TrendingUp}
          iconBg="var(--positive-tint)"
          iconColor="var(--positive)"
          sparkline={incomeSpark}
        />
        <KpiCard
          label={period === 'all' ? 'Total Expenses' : 'Monthly Expenses'}
          value={formatCurrency(summary.expenses, profile.currency)}
          delta={summary.expenseDelta}
          deltaLabel={summary.comparisonLabel}
          positiveIsGood={false}
          icon={TrendingDown}
          iconBg="var(--accent-tint)"
          iconColor="var(--accent-indigo)"
          sparkline={expenseSpark}
        />
        <KpiCard
          label="Net Savings"
          value={formatCurrency(summary.savings, profile.currency)}
          delta={summary.savingsDelta}
          deltaLabel={`${formatPercent(summary.savingsRate)} savings rate`}
          positiveIsGood
          icon={PiggyBank}
          iconBg="#F0F9FF"
          iconColor="#0284C7"
          sparkline={savingsSpark}
        />
      </section>

      {/* Primary Charts Row */}
      <section className="grid-12">
        <div className="col-8">
          <IncomeExpenseChart data={monthlySeries} currency={profile.currency} />
        </div>
        <div className="col-4">
          <CategoryDonutChart
            breakdown={categoryBreakdown}
            totalExpenses={summary.expenses}
            currency={profile.currency}
          />
        </div>
      </section>

      {/* Secondary Row: Monthly Analytics + Virtual Card & Budget Snapshot */}
      <section className="grid-12">
        <div className="col-7">
          <MonthlyAnalyticsChart
            transactions={transactions}
            totalBudget={totalBudget}
            currency={profile.currency}
            monthPrefix={period === '2026-11' ? '2026-11' : '2026-12'}
          />
        </div>

        <div className="col-5" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Finora Platinum Treasury Card */}
          <div className="fintech-card-visual">
            <div className="fintech-card-glow" />
            <div className="fintech-card-top">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div className="fintech-card-chip" />
                <Wifi size={17} color="rgba(255,255,255,0.75)" style={{ transform: 'rotate(90deg)' }} />
              </div>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: '#C7D2FE',
                }}
              >
                Finora Platinum
              </span>
            </div>

            <div className="fintech-card-number">4532 &bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull; 4829</div>

            <div className="fintech-card-bottom">
              <div>
                <div style={{ fontSize: 10.5, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Available Liquidity
                </div>
                <div className="tabular" style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, marginTop: 2 }}>
                  {formatCurrency(summary.totalBalance, profile.currency)}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 10.5, color: '#94A3B8' }}>Monthly Goal</div>
                <div className="tabular" style={{ fontSize: 13, fontWeight: 600, color: '#A5B4FC', marginTop: 2 }}>
                  {formatCurrency(profile.monthlySavingsGoal, profile.currency, { decimals: 0 })} / mo
                </div>
              </div>
            </div>
          </div>

          {/* Budget Watchlist Snapshot */}
          <div className="card" style={{ flex: 1 }}>
            <div className="card-header" style={{ marginBottom: 12 }}>
              <div>
                <h3 className="card-title">Budget Watchlist</h3>
                <p className="card-subtitle">Top spending limits this month</p>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => onNavigate('budgets')}
                style={{ color: 'var(--accent-indigo)' }}
              >
                Manage
                <ArrowRight size={14} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
              {categoryBreakdown.slice(0, 4).map((cat) => {
                const rawPct = cat.budget > 0 ? (cat.amount / cat.budget) * 100 : cat.amount > 0 ? 100 : 0;
                const pct = Math.min(100, rawPct);
                const barColor =
                  rawPct >= 100 ? 'var(--danger)' : rawPct >= alertThreshold ? 'var(--warning)' : cat.color;

                return (
                  <div key={cat.id}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: 6,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span
                          className="cat-icon-box"
                          style={{ width: 28, height: 28, borderRadius: 8, background: cat.tint }}
                        >
                          <CategoryIcon name={cat.icon} size={14} color={cat.color} />
                        </span>
                        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
                          {cat.name}
                        </span>
                      </div>
                      <span className="tabular" style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                        <strong style={{ color: 'var(--text-primary)' }}>
                          {formatCurrency(cat.amount, profile.currency, { decimals: 0 })}
                        </strong>{' '}
                        / {formatCurrency(cat.budget, profile.currency, { decimals: 0 })}
                      </span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${pct}%`, background: barColor }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Recent Transactions Card */}
      <section className="card">
        <div className="card-header" style={{ marginBottom: 14 }}>
          <div>
            <h3 className="card-title">Recent Transactions</h3>
            <p className="card-subtitle">Latest activity across connected Finora accounts</p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onNavigate('transactions')}
          >
            <CreditCard size={14} />
            View Full Ledger
          </button>
        </div>

        <div className="toolbar-row">
          <div className="filter-group">
            <div className="search-field">
              <Search size={14} />
              <input
                type="search"
                className="input-control"
                placeholder="Filter by merchant or title..."
                value={globalSearch}
                onChange={(e) => onGlobalSearchChange(e.target.value)}
              />
            </div>

            <div className="segmented-control">
              {['all', 'income', 'expense'].map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`segmented-btn ${typeFilter === t ? 'active' : ''}`}
                  onClick={() => setTypeFilter(t)}
                >
                  {t === 'all' ? 'All' : t === 'income' ? 'Income' : 'Expenses'}
                </button>
              ))}
            </div>
          </div>

          <select
            className="select-control"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <TransactionTable
          transactions={recentFiltered}
          categoryMap={categoryMap}
          accountMap={accountMap}
          currency={profile.currency}
          compact={compactRows}
          onEdit={onEditTx}
          onDelete={onDeleteTx}
          onResetFilters={() => {
            onGlobalSearchChange('');
            setTypeFilter('all');
            setCategoryFilter('all');
          }}
        />
      </section>
    </>
  );
}
