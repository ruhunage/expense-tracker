import { useEffect, useRef, useState } from 'react';
import { BellRing, Check, CreditCard, RotateCcw, ShieldCheck, UserCheck } from 'lucide-react';
import { CURRENCY_CONFIG } from '../data/mockData';
import { formatCurrency, fromBaseUsd, getInitials, toBaseUsd } from '../utils/formatters';

function ToggleSwitch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`switch ${checked ? 'on' : ''}`}
      onClick={() => onChange(!checked)}
    >
      <span className="switch-thumb" />
    </button>
  );
}

export function SettingsView({
  profile,
  onUpdateProfile,
  preferences,
  onUpdatePreferences,
  accounts,
  onToggleAccount,
  onResetDemoData,
}) {
  const buildDraft = (prof) => ({
    ...prof,
    monthlySavingsGoalDisplay: Math.round(fromBaseUsd(prof.monthlySavingsGoal, prof.currency)),
    emergencyFundTargetDisplay: Math.round(fromBaseUsd(prof.emergencyFundTarget, prof.currency)),
  });

  const [draft, setDraft] = useState(() => buildDraft(profile));
  const [savedFlag, setSavedFlag] = useState(false);
  const [formError, setFormError] = useState('');
  const savedTimerRef = useRef(null);

  useEffect(() => {
    setDraft(buildDraft(profile));
    setFormError('');
  }, [profile]);

  useEffect(() => {
    return () => {
      if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    };
  }, []);

  const handleCurrencyChange = (nextCurrency) => {
    const prevCurrency = draft.currency || 'USD';
    const monthlyUsd = toBaseUsd(draft.monthlySavingsGoalDisplay, prevCurrency);
    const vaultUsd = toBaseUsd(draft.emergencyFundTargetDisplay, prevCurrency);
    setDraft({
      ...draft,
      currency: nextCurrency,
      monthlySavingsGoalDisplay: Math.round(fromBaseUsd(monthlyUsd, nextCurrency)),
      emergencyFundTargetDisplay: Math.round(fromBaseUsd(vaultUsd, nextCurrency)),
    });
  };

  const handleProfileSave = (e) => {
    e.preventDefault();
    if (!draft.name.trim()) {
      setFormError('Full name cannot be empty.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }
    const monthlyGoalVal = Number(draft.monthlySavingsGoalDisplay);
    const vaultTargetVal = Number(draft.emergencyFundTargetDisplay);
    if (!Number.isFinite(monthlyGoalVal) || monthlyGoalVal < 0) {
      setFormError('Monthly savings goal must be zero or positive.');
      return;
    }
    if (!Number.isFinite(vaultTargetVal) || vaultTargetVal <= 0) {
      setFormError('Emergency reserve target must be greater than zero.');
      return;
    }

    setFormError('');
    const monthlyUsd = Math.round(toBaseUsd(monthlyGoalVal, draft.currency));
    const vaultUsd = Math.round(toBaseUsd(vaultTargetVal, draft.currency));

    onUpdateProfile({
      name: draft.name.trim(),
      role: draft.role.trim() || 'Member',
      email: draft.email.trim(),
      location: draft.location,
      currency: draft.currency,
      monthlySavingsGoal: monthlyUsd,
      emergencyFundTarget: Math.max(100, vaultUsd),
      emergencyFundCurrent: profile.emergencyFundCurrent,
    });

    setSavedFlag(true);
    if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    savedTimerRef.current = setTimeout(() => setSavedFlag(false), 2000);
  };

  return (
    <>
      <div className="page-header-row">
        <div className="page-header-copy">
          <h2>Settings &amp; Profile</h2>
          <p>Personalize your workspace currency, savings targets, notifications, and accounts.</p>
        </div>
      </div>

      <section className="grid-12">
        {/* Profile Form Card */}
        <div className="col-7 card">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span className="avatar-circle lg">{getInitials(draft.name)}</span>
              <div>
                <h3 className="card-title" style={{ fontSize: 17 }}>{draft.name || 'Your Profile'}</h3>
                <p className="card-subtitle">{draft.role} • {draft.location}</p>
              </div>
            </div>
            <span className="status-badge indigo">
              <UserCheck size={13} />
              Verified Member
            </span>
          </div>

          <form onSubmit={handleProfileSave} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {formError && (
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
                {formError}
              </div>
            )}

            <div className="form-grid-2">
              <div className="form-field">
                <label htmlFor="prof-name">Full Name</label>
                <input
                  id="prof-name"
                  type="text"
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="prof-role">Role / Title</label>
                <input
                  id="prof-role"
                  type="text"
                  value={draft.role}
                  onChange={(e) => setDraft({ ...draft, role: e.target.value })}
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <label htmlFor="prof-email">Email Address</label>
                <input
                  id="prof-email"
                  type="email"
                  value={draft.email}
                  onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="prof-currency">Display Currency</label>
                <select
                  id="prof-currency"
                  value={draft.currency}
                  onChange={(e) => handleCurrencyChange(e.target.value)}
                >
                  {Object.values(CURRENCY_CONFIG).map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} ({c.symbol.trim()})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <label htmlFor="prof-monthly-goal">Monthly Savings Goal ({draft.currency})</label>
                <input
                  id="prof-monthly-goal"
                  type="number"
                  min="0"
                  step="50"
                  value={draft.monthlySavingsGoalDisplay}
                  onChange={(e) => setDraft({ ...draft, monthlySavingsGoalDisplay: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="prof-vault-target">Emergency Reserve Target ({draft.currency})</label>
                <input
                  id="prof-vault-target"
                  type="number"
                  min="100"
                  step="500"
                  value={draft.emergencyFundTargetDisplay}
                  onChange={(e) => setDraft({ ...draft, emergencyFundTargetDisplay: e.target.value })}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, paddingTop: 6 }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setDraft(buildDraft(profile));
                  setFormError('');
                }}
              >
                Discard
              </button>
              <button type="submit" className="btn btn-primary">
                {savedFlag ? (
                  <>
                    <Check size={15} />
                    Saved
                  </>
                ) : (
                  'Save Profile Changes'
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Preferences & Alerts */}
        <div className="col-5" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Alerts &amp; Workspace Preferences</h3>
                <p className="card-subtitle">Fine-tune automated monitoring</p>
              </div>
              <BellRing size={18} color="var(--accent-indigo)" />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13.5 }}>Budget Threshold Alerts</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    Highlight categories above {preferences.alertThreshold}% usage
                  </div>
                </div>
                <ToggleSwitch
                  checked={preferences.budgetAlerts}
                  onChange={(v) => onUpdatePreferences({ ...preferences, budgetAlerts: v })}
                  label="Budget threshold alerts"
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13.5 }}>Weekly Cashflow Digest</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    Include cashflow summary in notifications
                  </div>
                </div>
                <ToggleSwitch
                  checked={preferences.weeklyDigest}
                  onChange={(v) => onUpdatePreferences({ ...preferences, weeklyDigest: v })}
                  label="Weekly cashflow digest"
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13.5 }}>Compact Ledger Density</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    Display more transactions per viewport
                  </div>
                </div>
                <ToggleSwitch
                  checked={preferences.compactRows}
                  onChange={(v) => onUpdatePreferences({ ...preferences, compactRows: v })}
                  label="Compact ledger rows"
                />
              </div>

              <div className="form-grid-2" style={{ paddingTop: 4 }}>
                <div className="form-field">
                  <label htmlFor="alert-threshold">Budget Warning (%)</label>
                  <select
                    id="alert-threshold"
                    value={preferences.alertThreshold}
                    onChange={(e) =>
                      onUpdatePreferences({ ...preferences, alertThreshold: Number(e.target.value) })
                    }
                  >
                    <option value={70}>70% — Early</option>
                    <option value={80}>80% — Standard</option>
                    <option value={90}>90% — Strict</option>
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="large-tx-threshold">Large Expense Alert</label>
                  <select
                    id="large-tx-threshold"
                    value={preferences.largeTxThreshold}
                    onChange={(e) =>
                      onUpdatePreferences({ ...preferences, largeTxThreshold: Number(e.target.value) })
                    }
                  >
                    <option value={200}>{formatCurrency(200, profile.currency, { decimals: 0 })}+</option>
                    <option value={300}>{formatCurrency(300, profile.currency, { decimals: 0 })}+</option>
                    <option value={500}>{formatCurrency(500, profile.currency, { decimals: 0 })}+</option>
                    <option value={1000}>{formatCurrency(1000, profile.currency, { decimals: 0 })}+</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="card" style={{ background: 'var(--bg-subtle)' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 700, fontSize: 14 }}>
                  <ShieldCheck size={16} color="var(--accent-indigo)" />
                  In-Memory Session Mode
                </div>
                <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 4, lineHeight: 1.5 }}>
                  Changes stay active in memory during your session. Restore the curated portfolio sample data anytime.
                </p>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onResetDemoData}
              style={{ marginTop: 12 }}
            >
              <RotateCcw size={14} />
              Restore Sample Dataset
            </button>
          </div>
        </div>
      </section>

      {/* Connected Accounts */}
      <section className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Connected Accounts &amp; Cards</h3>
            <p className="card-subtitle">Toggle active accounts included in your total net balance</p>
          </div>
        </div>

        <div className="grid-12">
          {accounts.map((acc) => (
            <div
              key={acc.id}
              className="col-4"
              style={{
                padding: 18,
                borderRadius: 14,
                border: '1px solid var(--border-hairline)',
                background: acc.active ? '#FFFFFF' : 'var(--bg-subtle)',
                opacity: acc.active ? 1 : 0.72,
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="cat-icon-box" style={{ background: 'var(--accent-tint)' }}>
                    <CreditCard size={17} color="var(--accent-indigo)" />
                  </span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{acc.name}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                      {acc.institution} •••• {acc.mask}
                    </div>
                  </div>
                </div>

                <ToggleSwitch
                  checked={acc.active}
                  onChange={() => onToggleAccount(acc.id)}
                  label={`Toggle ${acc.name}`}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', paddingTop: 6 }}>
                <span className="tabular" style={{ fontFamily: 'var(--font-display)', fontSize: 19, fontWeight: 700 }}>
                  {formatCurrency(acc.balanceOffset, profile.currency)}
                </span>
                <span className="status-badge indigo">{acc.apy}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
