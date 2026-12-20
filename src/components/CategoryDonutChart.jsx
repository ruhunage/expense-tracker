import { useState } from 'react';
import { formatCurrency, formatPercent } from '../utils/formatters';

export function CategoryDonutChart({ breakdown, totalExpenses, currency = 'USD' }) {
  const [hoveredId, setHoveredId] = useState(null);

  const size = 196;
  const strokeWidth = 22;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const nonZero = breakdown.filter((item) => item.amount > 0);
  const gapLength = nonZero.length > 1 ? 4 : 0;

  let cumulativeOffset = 0;
  const segments = nonZero.map((item) => {
    const share = totalExpenses > 0 ? item.amount / totalExpenses : 0;
    const rawLen = share * circumference;
    const dashLen = Math.max(0, rawLen - gapLength);
    const segment = {
      ...item,
      sharePct: share * 100,
      dashArray: `${dashLen} ${circumference - dashLen}`,
      dashOffset: -cumulativeOffset,
    };
    cumulativeOffset += rawLen;
    return segment;
  });

  const activeItem = segments.find((s) => s.id === hoveredId) || null;

  return (
    <div className="card" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div className="card-header">
        <div>
          <h3 className="card-title">Spending by Category</h3>
          <p className="card-subtitle">Current month expense allocation</p>
        </div>
        <span className="status-badge indigo">{nonZero.length} Active</span>
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 18,
          flex: 1,
          justifyContent: 'space-between',
        }}
      >
        <div style={{ position: 'relative', width: size, height: size }}>
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            style={{ transform: 'rotate(-90deg)' }}
            onMouseLeave={() => setHoveredId(null)}
          >
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="#F1F5F9"
              strokeWidth={strokeWidth}
            />
            {segments.map((seg) => {
              const isHovered = hoveredId === seg.id;
              return (
                <circle
                  key={seg.id}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                  strokeDasharray={seg.dashArray}
                  strokeDashoffset={seg.dashOffset}
                  strokeLinecap="round"
                  opacity={hoveredId === null || isHovered ? 1 : 0.38}
                  style={{ cursor: 'pointer', transition: 'all 180ms ease' }}
                  onMouseEnter={() => setHoveredId(seg.id)}
                />
              );
            })}
          </svg>

          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              pointerEvents: 'none',
              padding: 24,
            }}
          >
            <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {activeItem ? activeItem.name : 'Total Spend'}
            </span>
            <span
              className="tabular"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 20,
                fontWeight: 700,
                color: 'var(--text-primary)',
                marginTop: 2,
              }}
            >
              {formatCurrency(activeItem ? activeItem.amount : totalExpenses, currency, { decimals: 0 })}
            </span>
            <span style={{ fontSize: 11.5, fontWeight: 600, color: activeItem ? activeItem.color : 'var(--accent-indigo)', marginTop: 2 }}>
              {activeItem ? formatPercent(activeItem.sharePct) : 'December 2026'}
            </span>
          </div>
        </div>

        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 7 }}>
          {segments.slice(0, 5).map((seg) => {
            const isHovered = hoveredId === seg.id;
            return (
              <div
                key={seg.id}
                onMouseEnter={() => setHoveredId(seg.id)}
                onMouseLeave={() => setHoveredId(null)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '6px 9px',
                  borderRadius: 9,
                  background: isHovered ? 'var(--bg-subtle)' : 'transparent',
                  cursor: 'pointer',
                  transition: 'background 140ms ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                  <span
                    style={{
                      width: 9,
                      height: 9,
                      borderRadius: '50%',
                      background: seg.color,
                      flexShrink: 0,
                    }}
                  />
                  <span
                    style={{
                      fontSize: 12.5,
                      fontWeight: 500,
                      color: 'var(--text-secondary)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {seg.name}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="tabular" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {formatPercent(seg.sharePct, 0)}
                  </span>
                  <span className="tabular" style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-primary)' }}>
                    {formatCurrency(seg.amount, currency, { decimals: 0 })}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
