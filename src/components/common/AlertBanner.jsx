import { AlertTriangle, Info, CheckCircle2, X } from 'lucide-react';
import { useState } from 'react';

const configs = {
  CRITICAL: { icon: AlertTriangle, color: '#FF2D55', bg: 'rgba(255,45,85,0.12)', border: 'rgba(255,45,85,0.3)' },
  WARNING:  { icon: AlertTriangle, color: '#FF9500', bg: 'rgba(255,149,0,0.12)', border: 'rgba(255,149,0,0.3)' },
  INFO:     { icon: Info,          color: '#00D4FF', bg: 'rgba(0,212,255,0.1)',  border: 'rgba(0,212,255,0.3)' },
  SUCCESS:  { icon: CheckCircle2,  color: '#30D158', bg: 'rgba(48,209,88,0.1)', border: 'rgba(48,209,88,0.3)' },
};

export function AlertBanner({ type = 'INFO', title, message, dismissible = true, onAcknowledge }) {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;
  const c = configs[type] || configs.INFO;
  const Icon = c.icon;

  return (
    <div className="rounded-xl p-4 flex items-start gap-3 transition-all"
      style={{ background: c.bg, border: `1px solid ${c.border}` }}>
      <Icon size={18} color={c.color} className="flex-shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        {title && <div className="font-semibold text-sm" style={{ color: c.color }}>{title}</div>}
        {message && <div className="text-sm text-gray-400 mt-0.5">{message}</div>}
        {onAcknowledge && (
          <button onClick={onAcknowledge}
            className="mt-2 text-xs font-semibold px-3 py-1 rounded-lg transition-all"
            style={{ background: `${c.color}20`, color: c.color }}>
            Acquitter
          </button>
        )}
      </div>
      {dismissible && (
        <button onClick={() => setVisible(false)} className="text-gray-500 hover:text-gray-300 transition-colors">
          <X size={14} />
        </button>
      )}
    </div>
  );
}

export default AlertBanner;
