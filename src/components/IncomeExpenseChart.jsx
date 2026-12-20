import { useState } from 'react';
import { formatCurrency } from '../utils/formatters';

export function IncomeExpenseChart({ data, currency = 'USD' }) {
  const [range, setRange] = useState('6M');
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const visibleData = range === '6M' ? data.slice(-6) : data;
  const maxVal = Math.max(...visibleData.flatMap((d) => [d.income, d.expenses]), 1000);
  const yCeiling = Math.ceil(maxVal / 2000) * 2000;

  const width = 680;
  const height = 270;
  const padLeft = 52;
  const padRight = 18;
  const padTop = 20;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
    value: yCeiling * t,
    y: padTop + plotH - t * plotH,
  }));

  const groupWidth = plotW / visibleData.length;
  const barWidth = Math.min(20, Math.max(10, groupWidth * 0.26));
  const barGap = 5;

  const savingsPoints = visibleData
    .map((d, idx) => {
      const cx = padLeft + idx * groupWidth + groupWidth / 2;
      const net = Math.max(0, d.income - d.expenses);
      const cy = padTop + plotH - (net / yCeiling) * plotH;
      return `${cx.toFixed(1)},${cy.toFixed(1)}`;
    })
    .join(' ');

  const activeItem = hoveredIdx !== null ? visibleData[hoveredIdx] : null;
  const tooltipLeftPct =
    hoveredIdx !== null ? ((padLeft + hoveredIdx * groupWidth + groupWidth / 2) / width) * 100 : 0;

  return (
    <div className="card" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div className="card-header">
        <div>
          <h3 className="card-title">Income vs. Expenses</h3>
          <p className="card-subtitle">Cashflow comparison &amp; net savings trajectory</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 12, color: 'var(--text-muted)' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 9, height: 9, borderRadius: 3, background: '#1E293B' }} />
              Income
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 9, height: 9, borderRadius: 3, background: '#818CF8' }} />
              Expenses
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 12, height: 2.5, borderRadius: 2, background: '#10B981' }} />
              Net Savings
            </span>
          </div>
          <div className="segmented-control" role="tablist" aria-label="Chart timeframe">
            {['6M', '12M'].map((opt) => (
              <button
                key={opt}
                type="button"
                className={`segmented-btn ${range === opt ? 'active' : ''}`}
                onClick={() => {
                  setRange(opt);
                  setHoveredIdx(null);
                }}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="chart-container" style={{ flex: 1, minHeight: 240 }}>
        {activeItem && (
          <div
            className="chart-tooltip"
            style={{
              left: `${Math.min(84, Math.max(16, tooltipLeftPct))}%`,
              top: '14%',
            }}
          >
            <div style={{ fontWeight: 700, marginBottom: 5, color: '#E2E8F0' }}>{activeItem.month} 2026</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 14, marginBottom: 3 }}>
              <span style={{ color: '#94A3B8' }}>Income</span>
              <span className="tabular" style={{ fontWeight: 600, color: '#FFFFFF' }}>
                {formatCurrency(activeItem.income, currency)}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 14, marginBottom: 4 }}>
              <span style={{ color: '#94A3B8' }}>Expenses</span>
              <span className="tabular" style={{ fontWeight: 600, color: '#A5B4FC' }}>
                {formatCurrency(activeItem.expenses, currency)}
              </span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: 14,
                paddingTop: 4,
                borderTop: '1px solid rgba(255,255,255,0.12)',
              }}
            >
              <span style={{ color: '#34D399' }}>Net Saved</span>
              <span className="tabular" style={{ fontWeight: 700, color: '#34D399' }}>
                {formatCurrency(activeItem.income - activeItem.expenses, currency)}
              </span>
            </div>
          </div>
        )}

        <svg
          viewBox={`0 0 ${width} ${height}`}
          style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
          onMouseLeave={() => setHoveredIdx(null)}
        >
          <defs>
            <linearGradient id="incomeBarGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0B1528" />
              <stop offset="100%" stopColor="#312E81" />
            </linearGradient>
            <linearGradient id="expenseBarGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366F1" />
              <stop offset="100%" stopColor="#A5B4FC" />
            </linearGradient>
          </defs>

          {/* Horizontal Gridlines & Y Labels */}
          {yTicks.map((tick, i) => (
            <g key={i}>
              <line
                x1={padLeft}
                y1={tick.y}
                x2={width - padRight}
                y2={tick.y}
                stroke={i === 0 ? '#CBD5E1' : '#EEF2F7'}
                strokeDasharray={i === 0 ? undefined : '4 4'}
              />
              <text
                x={padLeft - 10}
                y={tick.y + 4}
                textAnchor="end"
                fontSize="11"
                fill="#94A3B8"
                fontFamily="var(--font-sans)"
              >
                {formatCurrency(tick.value, currency, { compact: true, decimals: 0 })}
              </text>
            </g>
          ))}

          {/* Hover Column Highlight & Grouped Bars */}
          {visibleData.map((d, idx) => {
            const cx = padLeft + idx * groupWidth + groupWidth / 2;
            const incH = Math.max(4, (d.income / yCeiling) * plotH);
            const expH = Math.max(4, (d.expenses / yCeiling) * plotH);
            const incY = padTop + plotH - incH;
            const expY = padTop + plotH - expH;
            const isHovered = hoveredIdx === idx;

            return (
              <g
                key={d.key}
                onMouseEnter={() => setHoveredIdx(idx)}
                style={{ cursor: 'pointer' }}
              >
                <rect
                  x={padLeft + idx * groupWidth + 4}
                  y={padTop}
                  width={Math.max(0, groupWidth - 8)}
                  height={plotH}
                  rx="8"
                  fill={isHovered ? '#F1F5FF' : 'transparent'}
                />

                {/* Income Bar */}
                <rect
                  x={cx - barWidth - barGap / 2}
                  y={incY}
                  width={barWidth}
                  height={incH}
                  rx="5"
                  fill="url(#incomeBarGrad)"
                  opacity={hoveredIdx === null || isHovered ? 1 : 0.65}
                  style={{ transition: 'opacity 150ms ease' }}
                />

                {/* Expense Bar */}
                <rect
                  x={cx + barGap / 2}
                  y={expY}
                  width={barWidth}
                  height={expH}
                  rx="5"
                  fill="url(#expenseBarGrad)"
                  opacity={hoveredIdx === null || isHovered ? 1 : 0.65}
                  style={{ transition: 'opacity 150ms ease' }}
                />

                {/* Month Label */}
                <text
                  x={cx}
                  y={height - 10}
                  textAnchor="middle"
                  fontSize="11.5"
                  fontWeight={isHovered ? '700' : '500'}
                  fill={isHovered ? '#0B1528' : '#64748B'}
                >
                  {d.month}
                </text>
              </g>
            );
          })}

          {/* Net Savings Line Overlay */}
          <polyline
            fill="none"
            stroke="#10B981"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={savingsPoints}
            style={{ pointerEvents: 'none' }}
          />
          {visibleData.map((d, idx) => {
            const cx = padLeft + idx * groupWidth + groupWidth / 2;
            const net = Math.max(0, d.income - d.expenses);
            const cy = padTop + plotH - (net / yCeiling) * plotH;
            const isHovered = hoveredIdx === idx;
            return (
              <circle
                key={`dot-${d.key}`}
                cx={cx}
                cy={cy}
                r={isHovered ? 5 : 3.2}
                fill="#FFFFFF"
                stroke="#10B981"
                strokeWidth="2.2"
                style={{ pointerEvents: 'none', transition: 'r 140ms ease' }}
              />
            );
          })}
        </svg>
      </div>
    </div>
  );
}
