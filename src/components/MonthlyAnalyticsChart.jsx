import { useState } from 'react';
import { formatCurrency } from '../utils/formatters';

function buildSmoothPath(points) {
  if (!points.length) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx.toFixed(1)} ${p0.y.toFixed(1)}, ${cx.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

const MONTH_INFO = {
  '2026-11': { short: 'Nov', full: 'November 2026', daysInMonth: 30, defaultEndDay: 30 },
  '2026-12': { short: 'Dec', full: 'December 2026', daysInMonth: 31, defaultEndDay: 15 },
};

export function MonthlyAnalyticsChart({ transactions, totalBudget, currency = 'USD', monthPrefix = '2026-12' }) {
  const [mode, setMode] = useState('cumulative');
  const [hoveredDayIdx, setHoveredDayIdx] = useState(null);

  const info = MONTH_INFO[monthPrefix] || MONTH_INFO['2026-12'];
  const monthExpenseTx = transactions.filter(
    (tx) => tx.type === 'expense' && tx.date.startsWith(monthPrefix)
  );
  const maxTxDay = monthExpenseTx.reduce((maxD, tx) => {
    const dayNum = Number(tx.date.slice(8, 10)) || 0;
    return Math.max(maxD, dayNum);
  }, 0);
  const endDay = Math.min(info.daysInMonth, Math.max(info.defaultEndDay, maxTxDay));

  const days = Array.from({ length: endDay }, (_, i) => {
    const dayNum = i + 1;
    const dateKey = `${monthPrefix}-${String(dayNum).padStart(2, '0')}`;
    const daySpend = monthExpenseTx
      .filter((tx) => tx.date === dateKey)
      .reduce((sum, tx) => sum + tx.amount, 0);
    return {
      day: dayNum,
      label: `${info.short} ${dayNum}`,
      daily: daySpend,
      paceTarget: (totalBudget / info.daysInMonth) * dayNum,
    };
  });

  let running = 0;
  const series = days.map((d) => {
    running += d.daily;
    return { ...d, cumulative: running };
  });

  const width = 620;
  const height = 225;
  const padLeft = 50;
  const padRight = 16;
  const padTop = 18;
  const padBottom = 30;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const rawMax =
    mode === 'cumulative'
      ? Math.max(...series.map((s) => Math.max(s.cumulative, s.paceTarget)), 1000)
      : Math.max(...series.map((s) => s.daily), 400);
  const yMax = Math.ceil(rawMax / 500) * 500;

  const points = series.map((s, idx) => {
    const x = padLeft + (idx / Math.max(series.length - 1, 1)) * plotW;
    const val = mode === 'cumulative' ? s.cumulative : s.daily;
    const y = padTop + plotH - (val / yMax) * plotH;
    return { x, y, ...s, val };
  });

  const targetPoints = series.map((s, idx) => {
    const x = padLeft + (idx / Math.max(series.length - 1, 1)) * plotW;
    const y = padTop + plotH - (s.paceTarget / yMax) * plotH;
    return { x, y };
  });

  const linePath = buildSmoothPath(points);
  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : '';
  const targetPath = buildSmoothPath(targetPoints);

  const yTicks = [0, 0.33, 0.66, 1].map((t) => ({
    value: yMax * t,
    y: padTop + plotH - t * plotH,
  }));

  const labelIndices = new Set([
    0,
    Math.floor((points.length - 1) * 0.33),
    Math.floor((points.length - 1) * 0.66),
    points.length - 1,
  ]);

  const activePoint = hoveredDayIdx !== null && hoveredDayIdx < points.length ? points[hoveredDayIdx] : null;
  const tooltipPct = activePoint ? (activePoint.x / width) * 100 : 0;
  const sliceW = plotW / Math.max(points.length, 1);

  return (
    <div className="card" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div className="card-header">
        <div>
          <h3 className="card-title">Monthly Spending Analytics</h3>
          <p className="card-subtitle">{info.full} burn rate vs. planned budget pace</p>
        </div>
        <div className="segmented-control">
          <button
            type="button"
            className={`segmented-btn ${mode === 'cumulative' ? 'active' : ''}`}
            onClick={() => setMode('cumulative')}
          >
            Cumulative
          </button>
          <button
            type="button"
            className={`segmented-btn ${mode === 'daily' ? 'active' : ''}`}
            onClick={() => setMode('daily')}
          >
            Daily
          </button>
        </div>
      </div>

      <div className="chart-container" style={{ flex: 1 }}>
        {activePoint && (
          <div
            className="chart-tooltip"
            style={{
              left: `${Math.min(82, Math.max(18, tooltipPct))}%`,
              top: '18%',
            }}
          >
            <div style={{ fontWeight: 700, marginBottom: 4 }}>{activePoint.label}, 2026</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span style={{ color: '#94A3B8' }}>{mode === 'cumulative' ? 'Total Spent' : 'Day Spend'}</span>
              <span className="tabular" style={{ fontWeight: 700, color: '#A5B4FC' }}>
                {formatCurrency(activePoint.val, currency)}
              </span>
            </div>
            {mode === 'cumulative' && (
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginTop: 2 }}>
                <span style={{ color: '#94A3B8' }}>Budget Pace</span>
                <span className="tabular" style={{ fontWeight: 600 }}>
                  {formatCurrency(activePoint.paceTarget, currency)}
                </span>
              </div>
            )}
          </div>
        )}

        <svg
          viewBox={`0 0 ${width} ${height}`}
          style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
          onMouseLeave={() => setHoveredDayIdx(null)}
        >
          <defs>
            <linearGradient id="spendingAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366F1" stopOpacity="0.26" />
              <stop offset="100%" stopColor="#6366F1" stopOpacity="0.01" />
            </linearGradient>
          </defs>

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
              <text x={padLeft - 8} y={tick.y + 4} textAnchor="end" fontSize="11" fill="#94A3B8">
                {formatCurrency(tick.value, currency, { compact: true, decimals: 0 })}
              </text>
            </g>
          ))}

          <path d={areaPath} fill="url(#spendingAreaGrad)" />

          {mode === 'cumulative' && (
            <path
              d={targetPath}
              fill="none"
              stroke="#94A3B8"
              strokeWidth="1.75"
              strokeDasharray="5 5"
            />
          )}

          <path d={linePath} fill="none" stroke="#4F46E5" strokeWidth="2.6" strokeLinecap="round" />

          {activePoint && (
            <line
              x1={activePoint.x}
              y1={padTop}
              x2={activePoint.x}
              y2={padTop + plotH}
              stroke="#C7D2FE"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
          )}

          {points.map((pt, idx) => {
            const isHovered = hoveredDayIdx === idx;
            return (
              <g key={pt.day}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHovered ? 5.5 : 2.8}
                  fill={isHovered ? '#4F46E5' : '#FFFFFF'}
                  stroke={isHovered ? '#FFFFFF' : '#4F46E5'}
                  strokeWidth="2.2"
                  style={{ transition: 'all 120ms ease' }}
                />
                {labelIndices.has(idx) && (
                  <text
                    x={pt.x}
                    y={height - 8}
                    textAnchor="middle"
                    fontSize="11"
                    fill={isHovered ? '#0B1528' : '#64748B'}
                    fontWeight={isHovered ? '700' : '500'}
                  >
                    {pt.label}
                  </text>
                )}
                <rect
                  x={pt.x - sliceW / 2}
                  y={padTop}
                  width={sliceW}
                  height={plotH}
                  fill="transparent"
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() => setHoveredDayIdx(idx)}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
