import {
  ArrowLeftRight,
  BarChart3,
  LayoutDashboard,
  PieChart,
  Settings,
  X,
} from 'lucide-react';
import { formatCurrency } from '../utils/formatters';
import { FinoraLogoMark, SavingsVaultIllustration } from './Illustrations';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'budgets', label: 'Budgets', icon: PieChart },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({
  activeTab,
  onSelectTab,
  mobileOpen,
  onCloseMobile,
  txCount,
  alertsCount,
  profile,
}) {
  const goalPct = Math.min(
    100,
    Math.round((profile.emergencyFundCurrent / Math.max(profile.emergencyFundTarget, 1)) * 100)
  );

  const handleNav = (id) => {
    onSelectTab(id);
    onCloseMobile();
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />

      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`} aria-label="Primary navigation">
        <div className="sidebar-brand">
          <div className="brand-lockup">
            <FinoraLogoMark size={34} />
            <div>
              <div className="brand-title">Finora</div>
              <div className="brand-subtitle">Treasury &amp; Ledger</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className="brand-badge">Pro</span>
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={onCloseMobile}
              aria-label="Close sidebar"
              style={{
                width: 30,
                height: 30,
                background: 'rgba(255,255,255,0.08)',
                borderColor: 'rgba(255,255,255,0.14)',
                color: '#FFFFFF',
              }}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="sidebar-section-label">Workspace</div>
        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const badge =
              item.id === 'transactions'
                ? txCount
                : item.id === 'budgets' && alertsCount > 0
                  ? `${alertsCount}!`
                  : null;

            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => handleNav(item.id)}
              >
                <span className="nav-item-left">
                  <Icon size={18} strokeWidth={isActive ? 2.2 : 1.9} />
                  <span>{item.label}</span>
                </span>
                {badge !== null && <span className="nav-pill tabular">{badge}</span>}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-goal-card">
          <div className="sidebar-goal-header">
            <div>
              <div className="sidebar-goal-title">Emergency Reserve</div>
              <div className="sidebar-goal-sub">High-Yield Vault • 4.65%</div>
            </div>
            <SavingsVaultIllustration />
          </div>

          <div className="sidebar-goal-progress-track">
            <div className="sidebar-goal-progress-fill" style={{ width: `${goalPct}%` }} />
          </div>

          <div className="sidebar-goal-meta tabular">
            <span>{formatCurrency(profile.emergencyFundCurrent, profile.currency, { decimals: 0 })}</span>
            <span style={{ color: '#A5B4FC', fontWeight: 700 }}>{goalPct}% funded</span>
          </div>

          <button
            type="button"
            onClick={() => handleNav('settings')}
            style={{
              marginTop: 11,
              width: '100%',
              height: 31,
              borderRadius: 8,
              border: '1px solid rgba(255,255,255,0.14)',
              background: 'rgba(255,255,255,0.06)',
              color: '#E2E8F0',
              fontSize: 12,
              fontWeight: 600,
              transition: 'background 150ms ease',
            }}
          >
            Adjust Target
          </button>
        </div>
      </aside>
    </>
  );
}
