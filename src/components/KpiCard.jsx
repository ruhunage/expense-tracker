import { ArrowDownRight, ArrowUpRight } from 'lucide-react';

export function KpiCard({
  label,
  value,
  delta,
  deltaLabel,
  positiveIsGood = true,
  icon: Icon,
  iconBg,
  iconColor,
  hero = false,
  sparkline = [],
}) {
  const isPositiveDelta = delta >= 0;
  const isGood = positiveIsGood ? isPositiveDelta : !isPositiveDelta;

  const renderSparkline = () => {
    if (!sparkline.length) return null;
    const min = Math.min(...sparkline);
    const max = Math.max(...sparkline);
    const range = max - min || 1;
    const width = 74;
    const height = 26;
    const points = sparkline
      .map((v, idx) => {
        const x = (idx / Math.max(sparkline.length - 1, 1)) * width;
        const y = height - ((v - min) / range) * (height - 4) - 2;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

    return (
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill="none" aria-hidden="true">
        <polyline
          fill="none"
          stroke={hero ? '#A5B4FC' : isGood ? '#10B981' : '#F43F5E'}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
        />
      </svg>
    );
  };

  return (
    <div className={`kpi-card ${hero ? 'hero-navy' : ''}`}>
      <div className="kpi-top">
        <span className="kpi-label">{label}</span>
        <span
          className="kpi-icon-wrap"
          style={{
            background: hero ? 'rgba(255, 255, 255, 0.12)' : iconBg,
            color: hero ? '#E0E7FF' : iconColor,
          }}
        >
          {Icon && <Icon size={18} strokeWidth={2.1} />}
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10 }}>
        <div className="kpi-value tabular">{value}</div>
        {renderSparkline()}
      </div>

      <div className="kpi-bottom">
        <span className={`delta-pill ${hero ? 'neutral' : isGood ? 'up' : 'down'}`}>
          {isPositiveDelta ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
          {Math.abs(delta).toFixed(1)}%
        </span>
        <span className="kpi-foot">{deltaLabel}</span>
      </div>
    </div>
  );
}
