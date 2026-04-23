import { getScoreColor } from '../../utils/helpers.js';
import { getPriorityLevel } from '../../utils/scoring.js';

export function ScoreRing({ score, size = 80, showLabel = true }) {
  const color = getScoreColor(score);
  const level = getPriorityLevel(score);
  const r = (size / 2) - 6;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--ring-track)" strokeWidth="5" />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth="5"
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.4,0,0.2,1)', filter: `drop-shadow(0 0 6px ${color}88)` }}
        />
        <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle"
          fill={color} fontSize={size < 70 ? "13" : "16"} fontWeight="700" fontFamily="JetBrains Mono"
          style={{ transform: `rotate(90deg) translateX(-${size/2}px)`, transformOrigin: `${size/2}px ${size/2}px` }}>
          {score}
        </text>
      </svg>
      {showLabel && (
        <span className="text-[9px] font-bold tracking-wider" style={{ color }}>{level.label}</span>
      )}
    </div>
  );
}
