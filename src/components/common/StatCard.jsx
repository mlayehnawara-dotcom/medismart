import { TrendingUp } from 'lucide-react';

export function StatCard({ title, value, subtitle, icon: Icon, color = '#00D4FF', trend, onClick }) {
  return (
    <div className="stat-card cursor-pointer card-glow-hover" onClick={onClick}>
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: `${color}15`, border: `1px solid ${color}30` }}>
          {Icon && <Icon size={18} color={color} />}
        </div>
        {trend != null && (
          <div className="flex items-center gap-1 text-xs font-semibold"
            style={{ color: trend >= 0 ? '#30D158' : '#FF2D55' }}>
            <TrendingUp size={12} style={{ transform: trend < 0 ? 'scaleY(-1)' : undefined }} />
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <div className="font-bold text-2xl" style={{ fontFamily: 'Syne', color }}>{value}</div>
      <div className="text-sm font-semibold mt-0.5 text-gray-300">{title}</div>
      {subtitle && <div className="text-xs text-gray-500 mt-0.5">{subtitle}</div>}
    </div>
  );
}

export default StatCard;
