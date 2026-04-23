import { getAdherenceColor } from '../../utils/helpers.js';

export function AdherenceBar({ rate, showLabel = true, height = 6, animate = true }) {
  const color = getAdherenceColor(rate);
  return (
    <div className="flex items-center gap-3 w-full">
      <div className="flex-1 rounded-full overflow-hidden" style={{ height, background: 'var(--ring-track)' }}>
        <div className="h-full rounded-full transition-all duration-1000"
          style={{ width: animate ? `${rate}%` : `${rate}%`, background: `linear-gradient(90deg, ${color}99, ${color})`, boxShadow: `0 0 8px ${color}66` }} />
      </div>
      {showLabel && (
        <span className="text-sm font-bold w-10 text-right" style={{ fontFamily: 'JetBrains Mono', color }}>{rate}%</span>
      )}
    </div>
  );
}
