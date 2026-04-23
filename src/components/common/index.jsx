import { TrendingUp, TrendingDown, Minus, AlertTriangle } from 'lucide-react';

export function PriorityBadge({ level, size = 'normal' }) {
  const map = {
    'CRITIQUE': 'critical',
    'URGENT': 'urgent',
    'SEMI-URGENT': 'semi',
    'NON URGENT': 'non',
  };
  const cls = map[level] || 'info';
  const style = size === 'sm' ? { fontSize: '10px', padding: '2px 8px' } : {};
  return <span className={`badge badge-${cls}`} style={style}>{level}</span>;
}

export function ScoreDisplay({ score, size = 'normal' }) {
  const color = score >= 80 ? '#FF3B3B' : score >= 60 ? '#FF8C42' : score >= 40 ? '#FFD166' : '#06D6A0';
  const big = size === 'large';
  const fontSize = big ? '2.5rem' : '1.5rem';

  return (
    <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width={big ? 90 : 60} height={big ? 90 : 60} viewBox="0 0 60 60">
        <circle cx="30" cy="30" r="26" fill="none" stroke="var(--border)" strokeWidth="4" />
        <circle
          cx="30" cy="30" r="26" fill="none"
          stroke={color} strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={`${2 * Math.PI * 26}`}
          strokeDashoffset={`${2 * Math.PI * 26 * (1 - score / 100)}`}
          transform="rotate(-90 30 30)"
          style={{ transition: 'stroke-dashoffset 1s ease' }}
        />
      </svg>
      <div style={{ position: 'absolute', fontSize: big ? '1.1rem' : '0.8rem', fontWeight: 700, fontFamily: 'var(--font-mono)', color }}>
        {score}
      </div>
    </div>
  );
}

export function TrendIndicator({ trend }) {
  if (trend === 'up') return <TrendingUp size={14} className="trend-up" />;
  if (trend === 'down') return <TrendingDown size={14} className="trend-down" />;
  return <Minus size={14} className="trend-stable" />;
}

export function AlertBadge({ type }) {
  const map = {
    CRITICAL: { cls: 'critical', label: 'CRITIQUE' },
    WARNING: { cls: 'warning', label: 'WARNING' },
    INFO: { cls: 'info', label: 'INFO' },
  };
  const m = map[type] || map.INFO;
  return <span className={`badge badge-${m.cls}`}>{m.label}</span>;
}

export function VitalValue({ value, unit, label, status = 'normal' }) {
  return (
    <div className="vital-card">
      <div className={`vital-value vital-${status}`} style={{ fontFamily: 'var(--font-mono)' }}>
        {value} <span className="vital-unit">{unit}</span>
      </div>
      <div className="vital-label">{label}</div>
    </div>
  );
}

export function AdherenceBar({ value, showLabel = true }) {
  const cls = value >= 80 ? 'adherence-high' : value >= 60 ? 'adherence-mid' : 'adherence-low';
  const color = value >= 80 ? '#06D6A0' : value >= 60 ? '#FF8C42' : '#FF3B3B';
  return (
    <div>
      {showLabel && (
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13 }}>
          <span style={{ color: 'var(--text-secondary)' }}>Adhérence</span>
          <span style={{ fontWeight: 600, color, fontFamily: 'var(--font-mono)' }}>{value}%</span>
        </div>
      )}
      <div className="adherence-bar">
        <div
          className={`adherence-fill ${cls}`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

export function LiveDot({ color = 'green' }) {
  return <div className={`live-dot ${color === 'red' ? 'red' : color === 'orange' ? 'orange' : ''}`} />;
}

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, fontFamily: 'var(--font-display)', lineHeight: 1.2 }}>{title}</h1>
        {subtitle && <p style={{ color: 'var(--text-muted)', marginTop: 4, fontSize: 13 }}>{subtitle}</p>}
      </div>
      {actions && <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>{actions}</div>}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, subtitle }) {
  return (
    <div style={{ textAlign: 'center', padding: '3rem 2rem', color: 'var(--text-muted)' }}>
      {Icon && <Icon size={48} style={{ marginBottom: '1rem', opacity: 0.3 }} />}
      <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>{title}</h3>
      {subtitle && <p style={{ fontSize: 13 }}>{subtitle}</p>}
    </div>
  );
}
