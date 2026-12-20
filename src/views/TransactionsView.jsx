import { useMemo, useState } from 'react';
import { Calendar, Download, Plus, Search, SlidersHorizontal } from 'lucide-react';
import { TransactionTable } from '../components/TransactionTable';
import { formatCurrency } from '../utils/formatters';

export function TransactionsView({
  transactions,
  categories,
  categoryMap,
  accountMap,
  accounts,
  currency,
  compactRows,
  globalSearch,
  onGlobalSearchChange,
  onAddTx,
  onEditTx,
  onDeleteTx,
  onExportCsv,
}) {
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [accountFilter, setAccountFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [customFrom, setCustomFrom] = useState('2026-12-01');
  const [customTo, setCustomTo] = useState('2026-12-15');
  const [sortBy, setSortBy] = useState('date-desc');

  const filtered = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    const list = transactions.filter((tx) => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && tx.categoryId !== categoryFilter) return false;
      if (accountFilter !== 'all' && tx.accountId !== accountFilter) return false;

      if (dateFilter === '2026-12' && !tx.date.startsWith('2026-12')) return false;
      if (dateFilter === '2026-11' && !tx.date.startsWith('2026-11')) return false;
      if (dateFilter === 'last-7' && (tx.date < '2026-12-09' || tx.date > '2026-12-15')) {
        return false;
      }
      if (dateFilter === 'custom') {
        if (customFrom && tx.date < customFrom) return false;
        if (customTo && tx.date > customTo) return false;
      }

      if (q) {
        const catName = categoryMap[tx.categoryId]?.name?.toLowerCase() || '';
        const notes = tx.notes?.toLowerCase() || '';
        if (
          !tx.title.toLowerCase().includes(q) &&
          !tx.merchant.toLowerCase().includes(q) &&
          !catName.includes(q) &&
          !notes.includes(q)
        ) {
          return false;
        }
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'date-asc') return a.date.localeCompare(b.date);
      if (sortBy === 'amount-desc') return b.amount - a.amount;
      if (sortBy === 'amount-asc') return a.amount - b.amount;
      return b.date.localeCompare(a.date);
    });
  }, [
    transactions,
    typeFilter,
    categoryFilter,
    accountFilter,
    dateFilter,
    customFrom,
    customTo,
    sortBy,
    globalSearch,
    categoryMap,
  ]);

  const stats = useMemo(() => {
    const inflow = filtered.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const outflow = filtered.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    return { inflow, outflow, net: inflow - outflow };
  }, [filtered]);

  const resetAll = () => {
    onGlobalSearchChange('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setAccountFilter('all');
    setDateFilter('all');
    setCustomFrom('2026-12-01');
    setCustomTo('2026-12-15');
    setSortBy('date-desc');
  };

  return (
    <>
      <div className="page-header-row">
        <div className="page-header-copy">
          <h2>All Transactions</h2>
          <p>Complete audit trail of deposits, card purchases, and recurring subscriptions.</p>
        </div>

        <div className="page-actions">
          <button type="button" className="btn btn-secondary" onClick={() => onExportCsv(filtered)}>
            <Download size={15} />
            Export Filtered ({filtered.length})
          </button>
          <button type="button" className="btn btn-primary" onClick={onAddTx}>
            <Plus size={15} />
            Add Transaction
          </button>
        </div>
      </div>

      {/* Filtered Summary Strip */}
      <div className="grid-12">
        <div className="col-4 card" style={{ padding: '16px 20px' }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)' }}>Filtered Inflows</div>
          <div className="tabular" style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color: 'var(--positive)', marginTop: 4 }}>
            +{formatCurrency(stats.inflow, currency)}
          </div>
        </div>
        <div className="col-4 card" style={{ padding: '16px 20px' }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)' }}>Filtered Outflows</div>
          <div className="tabular" style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', marginTop: 4 }}>
            -{formatCurrency(stats.outflow, currency)}
          </div>
        </div>
        <div className="col-4 card" style={{ padding: '16px 20px' }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)' }}>Net Cashflow ({filtered.length} entries)</div>
          <div
            className="tabular"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 22,
              fontWeight: 700,
              color: stats.net >= 0 ? 'var(--accent-indigo)' : 'var(--danger)',
              marginTop: 4,
            }}
          >
            {formatCurrency(stats.net, currency, { showSign: true })}
          </div>
        </div>
      </div>

      <section className="card">
        <div className="toolbar-row">
          <div className="filter-group">
            <div className="search-field" style={{ minWidth: 230 }}>
              <Search size={14} />
              <input
                type="search"
                className="input-control"
                placeholder="Search title, merchant, notes..."
                value={globalSearch}
                onChange={(e) => onGlobalSearchChange(e.target.value)}
              />
            </div>

            <div className="segmented-control">
              {[
                { id: 'all', label: 'All' },
                { id: 'income', label: 'Income' },
                { id: 'expense', label: 'Expenses' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={`segmented-btn ${typeFilter === tab.id ? 'active' : ''}`}
                  onClick={() => setTypeFilter(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <SlidersHorizontal size={15} color="var(--text-faint)" />
            <select
              className="select-control"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Category filter"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              className="select-control"
              value={accountFilter}
              onChange={(e) => setAccountFilter(e.target.value)}
              aria-label="Account filter"
            >
              <option value="all">All Accounts</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>

            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Calendar size={14} color="var(--text-faint)" />
              <select
                className="select-control"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                aria-label="Date filter"
              >
                <option value="all">All Dates</option>
                <option value="2026-12">December 2026</option>
                <option value="2026-11">November 2026</option>
                <option value="last-7">Last 7 Days (Dec 9–15)</option>
                <option value="custom">Custom Date Range</option>
              </select>
            </div>

            <select
              className="select-control"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort transactions"
            >
              <option value="date-desc">Newest First</option>
              <option value="date-asc">Oldest First</option>
              <option value="amount-desc">Highest Amount</option>
              <option value="amount-asc">Lowest Amount</option>
            </select>
          </div>
        </div>

        {dateFilter === 'custom' && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
              padding: '10px 12px',
              marginBottom: 14,
              borderRadius: 10,
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border-hairline)',
            }}
          >
            <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-secondary)' }}>
              Date Range:
            </span>
            <input
              type="date"
              className="input-control"
              value={customFrom}
              onChange={(e) => setCustomFrom(e.target.value)}
              aria-label="Start date"
            />
            <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>to</span>
            <input
              type="date"
              className="input-control"
              value={customTo}
              onChange={(e) => setCustomTo(e.target.value)}
              aria-label="End date"
            />
          </div>
        )}

        <TransactionTable
          transactions={filtered}
          categoryMap={categoryMap}
          accountMap={accountMap}
          currency={currency}
          compact={compactRows}
          onEdit={onEditTx}
          onDelete={onDeleteTx}
          onResetFilters={resetAll}
        />
      </section>
    </>
  );
}
