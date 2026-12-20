import { useEffect, useRef, useState } from 'react';
import { Bell, CheckCheck, Menu, Plus, Search, ShieldAlert, Sparkles } from 'lucide-react';
import { getInitials } from '../utils/formatters';

const TAB_META = {
  overview: { title: 'Financial Overview', subtitle: 'December 2026 • Real-time cashflow & balance intelligence' },
  transactions: { title: 'Transactions Ledger', subtitle: 'Search, filter, audit and manage every inflow & expense' },
  analytics: { title: 'Spending Analytics', subtitle: 'Deep-dive trends, burn velocity & merchant distribution' },
  budgets: { title: 'Budgets & Categories', subtitle: 'Track monthly limits, utilization thresholds & category mix' },
  settings: { title: 'Settings & Profile', subtitle: 'Manage currency, connected accounts, goals & alerts' },
};

export function Topbar({
  activeTab,
  onOpenMobileMenu,
  globalSearch,
  onGlobalSearchChange,
  onAddTransaction,
  notifications,
  unreadCount,
  onMarkAllRead,
  onNavigate,
  profile,
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const popRef = useRef(null);
  const meta = TAB_META[activeTab] || TAB_META.overview;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (popRef.current && !popRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setNotifOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleSearchInput = (e) => {
    const val = e.target.value;
    onGlobalSearchChange(val);
    if (val.trim() && activeTab !== 'transactions' && activeTab !== 'overview') {
      onNavigate('transactions');
    }
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={19} />
        </button>
        <div className="topbar-title-group">
          <h1>{meta.title}</h1>
          <div className="topbar-subtitle">{meta.subtitle}</div>
        </div>
      </div>

      <div className="topbar-right">
        <div className="topbar-search">
          <Search size={15} className="topbar-search-icon" />
          <input
            type="search"
            value={globalSearch}
            onChange={handleSearchInput}
            placeholder="Search transactions..."
            aria-label="Search transactions"
          />
        </div>

        <div className="popover-anchor" ref={popRef}>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Notifications"
            aria-expanded={notifOpen}
          >
            <Bell size={18} />
            {unreadCount > 0 && <span className="notif-dot" />}
          </button>

          {notifOpen && (
            <div className="popover-menu" role="dialog" aria-label="Notifications">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '13px 16px',
                  borderBottom: '1px solid var(--border-hairline)',
                }}
              >
                <span style={{ fontWeight: 700, fontSize: 13.5 }}>
                  Notifications ({unreadCount} unread)
                </span>
                {notifications.length > 0 && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={onMarkAllRead}
                    style={{ padding: '0 8px', height: 26 }}
                  >
                    <CheckCheck size={14} />
                    Mark read
                  </button>
                )}
              </div>

              <div style={{ maxHeight: 300, overflowY: 'auto' }}>
                {notifications.length === 0 ? (
                  <div style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 12.5 }}>
                    All caught up — no active alerts.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        if (n.targetTab) onNavigate(n.targetTab);
                        setNotifOpen(false);
                      }}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        border: 'none',
                        borderBottom: '1px solid #F1F5F9',
                        background: n.read ? '#FFFFFF' : '#F8FAFF',
                        padding: '12px 16px',
                        display: 'flex',
                        gap: 11,
                        alignItems: 'flex-start',
                      }}
                    >
                      <span
                        className="cat-icon-box"
                        style={{
                          width: 30,
                          height: 30,
                          background: n.tone === 'warning' ? 'var(--warning-tint)' : 'var(--accent-tint)',
                        }}
                      >
                        {n.tone === 'warning' ? (
                          <ShieldAlert size={15} color="var(--warning)" />
                        ) : (
                          <Sparkles size={15} color="var(--accent-indigo)" />
                        )}
                      </span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-primary)' }}>{n.title}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{n.message}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-faint)', marginTop: 4 }}>{n.time}</div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <button type="button" className="btn btn-primary topbar-add-btn" onClick={onAddTransaction}>
          <Plus size={16} />
          <span className="topbar-add-label">Add Transaction</span>
          <span className="topbar-add-short">Add</span>
        </button>

        <button
          type="button"
          className="profile-chip"
          onClick={() => onNavigate('settings')}
          title="Open profile & settings"
        >
          <span className="avatar-circle">{getInitials(profile.name)}</span>
          <span className="profile-chip-meta">
            <span className="profile-chip-name">{profile.name}</span>
            <span className="profile-chip-role">{profile.currency} Workspace</span>
          </span>
        </button>
      </div>
    </header>
  );
}
