import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { TransactionModal } from './components/TransactionModal';
import {
  CATEGORIES,
  HISTORICAL_MONTHLY_DATA,
  INITIAL_ACCOUNTS,
  INITIAL_BUDGETS,
  INITIAL_PREFERENCES,
  INITIAL_PROFILE,
  INITIAL_TRANSACTIONS,
} from './data/mockData';
import { exportTransactionsCsv, formatCurrency } from './utils/formatters';
import { AnalyticsView } from './views/AnalyticsView';
import { BudgetsView } from './views/BudgetsView';
import { OverviewView } from './views/OverviewView';
import { SettingsView } from './views/SettingsView';
import { TransactionsView } from './views/TransactionsView';

export function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [budgets, setBudgets] = useState(INITIAL_BUDGETS);
  const [accounts, setAccounts] = useState(INITIAL_ACCOUNTS);
  const [profile, setProfile] = useState(INITIAL_PROFILE);
  const [preferences, setPreferences] = useState(INITIAL_PREFERENCES);

  const [globalSearch, setGlobalSearch] = useState('');
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [deletingTx, setDeletingTx] = useState(null);
  const [readNotifs, setReadNotifs] = useState({});
  const [toast, setToast] = useState('');
  const toastTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast('');
    }, 2800);
  };

  const categoryMap = useMemo(
    () => CATEGORIES.reduce((acc, c) => ({ ...acc, [c.id]: c }), {}),
    []
  );

  const accountMap = useMemo(
    () => accounts.reduce((acc, a) => ({ ...acc, [a.id]: a }), {}),
    [accounts]
  );

  const monthlySeries = useMemo(() => {
    const novTx = transactions.filter((t) => t.date.startsWith('2026-11'));
    const decTx = transactions.filter((t) => t.date.startsWith('2026-12'));
    const decIncome = decTx.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const decExpenses = decTx.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

    // Keep Nov synced if user edits/adds Nov transactions
    const novExtraIncome = novTx
      .filter((t) => t.type === 'income' && !INITIAL_TRANSACTIONS.some((i) => i.id === t.id))
      .reduce((s, t) => s + t.amount, 0);
    const novExtraExpense = novTx
      .filter((t) => t.type === 'expense' && !INITIAL_TRANSACTIONS.some((i) => i.id === t.id))
      .reduce((s, t) => s + t.amount, 0);

    const history = HISTORICAL_MONTHLY_DATA.map((m) =>
      m.key === '2026-11'
        ? { ...m, income: m.income + novExtraIncome, expenses: m.expenses + novExtraExpense }
        : m
    );

    return [
      ...history,
      { key: '2026-12', month: 'Dec', income: decIncome, expenses: decExpenses },
    ];
  }, [transactions]);

  const budgetAlerts = useMemo(() => {
    if (!preferences.budgetAlerts) return [];
    const decExpenses = transactions.filter(
      (t) => t.type === 'expense' && t.date.startsWith('2026-12')
    );
    return CATEGORIES.filter((c) => c.type === 'expense')
      .map((cat) => {
        const spent = decExpenses
          .filter((t) => t.categoryId === cat.id)
          .reduce((s, t) => s + t.amount, 0);
        const limit = budgets[cat.id] ?? cat.defaultBudget;
        const pct = limit > 0 ? Math.round((spent / limit) * 100) : spent > 0 ? 100 : 0;
        return { cat, spent, limit, pct };
      })
      .filter((item) => item.pct >= preferences.alertThreshold);
  }, [transactions, budgets, preferences]);

  const notifications = useMemo(() => {
    const items = budgetAlerts.map((a) => ({
      id: `budget-${a.cat.id}`,
      title: `${a.cat.name} at ${a.pct}% of budget`,
      message: `Used ${formatCurrency(a.spent, profile.currency, { decimals: 0 })} of ${formatCurrency(a.limit, profile.currency, { decimals: 0 })} limit.`,
      time: 'Updated live',
      tone: 'warning',
      targetTab: 'budgets',
      read: Boolean(readNotifs[`budget-${a.cat.id}`]),
    }));

    const largeExpenses = transactions.filter(
      (t) =>
        t.type === 'expense' &&
        t.date.startsWith('2026-12') &&
        t.amount >= preferences.largeTxThreshold &&
        t.categoryId !== 'housing'
    );
    if (largeExpenses.length > 0) {
      const top = largeExpenses[0];
      items.push({
        id: `large-${top.id}`,
        title: `Large expense flagged (${formatCurrency(top.amount, profile.currency, { decimals: 0 })})`,
        message: `${top.title} exceeded your ${formatCurrency(preferences.largeTxThreshold, profile.currency, { decimals: 0 })} alert threshold.`,
        time: top.date,
        tone: 'warning',
        targetTab: 'transactions',
        read: Boolean(readNotifs[`large-${top.id}`]),
      });
    }

    if (preferences.weeklyDigest) {
      items.push({
        id: 'digest-dec',
        title: 'December Cashflow Positive',
        message: 'Your net savings are tracking ahead of your monthly target.',
        time: 'Today, 09:30 AM',
        tone: 'info',
        targetTab: 'analytics',
        read: Boolean(readNotifs['digest-dec']),
      });
    }

    return items;
  }, [budgetAlerts, transactions, preferences.largeTxThreshold, preferences.weeklyDigest, profile.currency, readNotifs]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleSaveTransaction = (txData) => {
    setTransactions((prev) => {
      const exists = prev.some((t) => t.id === txData.id);
      if (exists) {
        showToast(`Updated "${txData.title}"`);
        return prev.map((t) => (t.id === txData.id ? txData : t));
      }
      showToast(`Added "${txData.title}"`);
      return [txData, ...prev];
    });
    setEditingTx(null);
  };

  const handleDeleteConfirm = (id) => {
    const target = transactions.find((t) => t.id === id);
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    setDeletingTx(null);
    if (target) showToast(`Deleted "${target.title}"`);
  };

  const handleUpdateBudget = (catId, newLimit) => {
    setBudgets((prev) => ({ ...prev, [catId]: newLimit }));
    showToast(`Updated ${categoryMap[catId]?.name || 'category'} budget`);
  };

  const handleToggleAccount = (accId) => {
    const target = accounts.find((a) => a.id === accId);
    setAccounts((prev) =>
      prev.map((a) => (a.id === accId ? { ...a, active: !a.active } : a))
    );
    if (target) {
      showToast(`${target.name} ${target.active ? 'excluded from' : 'included in'} net balance`);
    }
  };

  const handleUpdatePreferences = (nextPrefs) => {
    setPreferences(nextPrefs);
    showToast('Preferences updated');
  };

  const handleExportCsv = (list) => {
    exportTransactionsCsv(list, categoryMap, accountMap);
    showToast(`Exported ${list.length} transactions to CSV`);
  };

  const handleResetDemo = () => {
    setTransactions(INITIAL_TRANSACTIONS);
    setBudgets(INITIAL_BUDGETS);
    setAccounts(INITIAL_ACCOUNTS);
    setProfile(INITIAL_PROFILE);
    setPreferences(INITIAL_PREFERENCES);
    setGlobalSearch('');
    setReadNotifs({});
    showToast('Restored default Finora sample dataset');
  };

  const openAddModal = () => {
    setEditingTx(null);
    setTxModalOpen(true);
  };

  const openEditModal = (tx) => {
    setEditingTx(tx);
    setTxModalOpen(true);
  };

  return (
    <div className="app-shell">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        txCount={transactions.length}
        alertsCount={budgetAlerts.length}
        profile={profile}
      />

      <div className="main-workspace">
        <Topbar
          activeTab={activeTab}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          globalSearch={globalSearch}
          onGlobalSearchChange={setGlobalSearch}
          onAddTransaction={openAddModal}
          notifications={notifications}
          unreadCount={unreadCount}
          onMarkAllRead={() => {
            const next = {};
            notifications.forEach((n) => {
              next[n.id] = true;
            });
            setReadNotifs(next);
          }}
          onNavigate={setActiveTab}
          profile={profile}
        />

        <main className="page-content">
          {activeTab === 'overview' && (
            <OverviewView
              transactions={transactions}
              categories={CATEGORIES}
              categoryMap={categoryMap}
              accountMap={accountMap}
              accounts={accounts}
              budgets={budgets}
              monthlySeries={monthlySeries}
              profile={profile}
              compactRows={preferences.compactRows}
              alertThreshold={preferences.alertThreshold}
              globalSearch={globalSearch}
              onGlobalSearchChange={setGlobalSearch}
              onEditTx={openEditModal}
              onDeleteTx={setDeletingTx}
              onNavigate={setActiveTab}
              onExportCsv={handleExportCsv}
            />
          )}

          {activeTab === 'transactions' && (
            <TransactionsView
              transactions={transactions}
              categories={CATEGORIES}
              categoryMap={categoryMap}
              accountMap={accountMap}
              accounts={accounts}
              currency={profile.currency}
              compactRows={preferences.compactRows}
              globalSearch={globalSearch}
              onGlobalSearchChange={setGlobalSearch}
              onAddTx={openAddModal}
              onEditTx={openEditModal}
              onDeleteTx={setDeletingTx}
              onExportCsv={handleExportCsv}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsView
              transactions={transactions}
              categories={CATEGORIES}
              budgets={budgets}
              monthlySeries={monthlySeries}
              currency={profile.currency}
            />
          )}

          {activeTab === 'budgets' && (
            <BudgetsView
              transactions={transactions}
              categories={CATEGORIES}
              budgets={budgets}
              onUpdateBudget={handleUpdateBudget}
              currency={profile.currency}
              alertThreshold={preferences.alertThreshold}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              profile={profile}
              onUpdateProfile={(next) => {
                setProfile(next);
                showToast('Profile settings updated');
              }}
              preferences={preferences}
              onUpdatePreferences={handleUpdatePreferences}
              accounts={accounts}
              onToggleAccount={handleToggleAccount}
              onResetDemoData={handleResetDemo}
            />
          )}
        </main>
      </div>

      <TransactionModal
        isOpen={txModalOpen}
        onClose={() => {
          setTxModalOpen(false);
          setEditingTx(null);
        }}
        onSave={handleSaveTransaction}
        editingTransaction={editingTx}
        accounts={accounts}
        currency={profile.currency}
      />

      <ConfirmDeleteModal
        transaction={deletingTx}
        currency={profile.currency}
        onCancel={() => setDeletingTx(null)}
        onConfirm={handleDeleteConfirm}
      />

      {toast && (
        <div className="toast-banner" role="status" aria-live="polite">
          <CheckCircle2 size={17} color="#34D399" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export default App;
