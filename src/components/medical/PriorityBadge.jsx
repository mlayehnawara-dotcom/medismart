import { getPriorityConfig } from '../../utils/helpers.js';

export function PriorityBadge({ level, size = 'md', animated = false }) {
  const config = getPriorityConfig(level);
  const sizes = { sm: 'text-[9px] px-2 py-0.5', md: 'text-[11px] px-2.5 py-1', lg: 'text-xs px-3 py-1.5' };

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-bold tracking-wider ${sizes[size]} ${config.class} ${animated && level === 'CRITIQUE' ? 'animate-pulse' : ''}`}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: config.color }} />
      {config.label}
    </span>
  );
}
