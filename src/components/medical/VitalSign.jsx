import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

const trendIcon = { up: TrendingUp, down: TrendingDown, stable: Minus };
const trendColor = { up: '#FF2D55', down: '#30D158', stable: '#8888AA' };

export function VitalSign({ label, value, unit, trend, status = 'normal', size = 'md' }) {
  const TrendIcon = trendIcon[trend] || Minus;
  const statusColors = { normal: '#30D158', warning: '#FF9500', critical: '#FF2D55', unknown: '#8888AA' };
  const color = statusColors[status] || statusColors.normal;
  const sizes = { sm: { val: 'text-lg', label: 'text-[9px]' }, md: { val: 'text-2xl', label: 'text-[10px]' }, lg: { val: 'text-3xl', label: 'text-xs' } };
  const s = sizes[size] || sizes.md;

  return (
    <div className="flex flex-col items-center gap-1 p-3 rounded-xl"
      style={{ background: `${color}10`, border: `1px solid ${color}25` }}>
      <div className="flex items-end gap-1">
        <span style={{ fontFamily: 'JetBrains Mono', fontWeight: 500, color, fontSize: s.val.replace('text-','').replace('lg','18px').replace('2xl','24px').replace('3xl','30px') }}
          className={`font-mono ${s.val}`}>
          {value ?? '—'}
        </span>
        {unit && <span className="text-[10px] text-gray-500 pb-0.5">{unit}</span>}
      </div>
      <div className="flex items-center gap-1">
        <span className={`${s.label} text-gray-500 uppercase tracking-wide font-semibold`}>{label}</span>
        {trend && <TrendIcon size={10} color={trendColor[trend] || '#8888AA'} />}
      </div>
    </div>
  );
}
