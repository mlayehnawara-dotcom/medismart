import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Bell, Sun, Moon, Search, AlertTriangle } from 'lucide-react';
import useAppStore from '../../store/appStore';
import { alertService } from '../../services/alertService.js';

const pageLabels = {
  '/app': 'Dashboard Principal',
  '/app/queue': "File d'Attente Priorisee",
  '/app/patients/new': 'Nouveau Patient',
  '/app/vitals': 'Constantes Vitales',
  '/app/prescriptions': 'Prescriptions',
  '/app/therapeutic': 'Suivi Therapeutique',
  '/app/alerts': 'Alertes & Recommandations',
  '/app/decision': 'Aide a la Decision',
  '/app/analytics': 'Rapports & KPIs',
  '/app/users': 'Gestion des Utilisateurs',
  '/app/audit': "Journal d'Audit",
  '/app/settings': 'Parametres Systeme',
  '/app/profile': 'Profil Utilisateur',
  '/app/monitoring': 'Monitoring Systeme',
};

const severityStyles = {
  critical: {
    dot: '#FF2D55',
    pillBg: 'rgba(255,45,85,0.15)',
    pillBorder: 'rgba(255,45,85,0.35)',
    pillText: '#FF2D55',
    label: 'Critique',
  },
  warning: {
    dot: '#FF9500',
    pillBg: 'rgba(255,149,0,0.15)',
    pillBorder: 'rgba(255,149,0,0.35)',
    pillText: '#FF9500',
    label: 'A surveiller',
  },
  info: {
    dot: '#00D4FF',
    pillBg: 'rgba(0,212,255,0.12)',
    pillBorder: 'rgba(0,212,255,0.25)',
    pillText: '#00D4FF',
    label: 'Info',
  },
};

const mapSeverity = (type) => {
  if (type === 'CRITICAL') return 'critical';
  if (type === 'WARNING') return 'warning';
  return 'info';
};

export default function TopBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isDark, toggleDark } = useAppStore();

  const [showNotifs, setShowNotifs] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const notifRef = useRef(null);

  const pageLabel = pageLabels[location.pathname] || 'MediSmart';
  const now = new Date().toLocaleString('fr-TN', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  });

  useEffect(() => {
    let mounted = true;

    const loadAlerts = async () => {
      try {
        const rows = await alertService.getAll({ includeAcknowledged: false });
        if (!mounted) return;

        const mapped = (rows || []).slice(0, 8).map((alert) => ({
          id: alert.id,
          label: alert.title || alert.message || 'Alerte clinique',
          time: new Date(alert.triggeredAt).toLocaleTimeString('fr-TN', { hour: '2-digit', minute: '2-digit' }),
          severity: mapSeverity(alert.type),
        }));

        setNotifications(mapped);
      } catch {
        if (!mounted) return;
        setNotifications([]);
      }
    };

    loadAlerts();
    const interval = setInterval(loadAlerts, 20000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  const criticalCount = useMemo(
    () => notifications.filter((n) => n.severity === 'critical').length,
    [notifications]
  );

  useEffect(() => {
    if (!showNotifs) return undefined;

    const onClickOutside = (event) => {
      if (!notifRef.current) return;
      if (!notifRef.current.contains(event.target)) {
        setShowNotifs(false);
      }
    };

    const onEscape = (event) => {
      if (event.key === 'Escape') setShowNotifs(false);
    };

    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onEscape);

    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onEscape);
    };
  }, [showNotifs]);

  return (
    <header
      className={`relative z-30 h-14 flex items-center gap-4 px-6 border-b flex-shrink-0 transition-all ${
        isDark
          ? 'bg-[#080D1E]/80 border-[rgba(0,212,255,0.08)] backdrop-blur-xl'
          : 'bg-white/90 border-gray-200 backdrop-blur-xl shadow-sm'
      }`}
    >
      <div className="flex-1">
        <h1 className="font-semibold text-base" style={{ fontFamily: 'Syne', color: isDark ? '#E8ECF4' : '#0A1628' }}>
          {pageLabel}
        </h1>
        <p className="text-[11px] text-gray-500 capitalize">{now}</p>
      </div>

      <div
        className={`hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm text-gray-500 cursor-pointer transition-all ${
          isDark ? 'bg-white/5 border border-white/10 hover:border-[rgba(0,212,255,0.3)]' : 'bg-gray-100 border border-gray-200'
        }`}
      >
        <Search size={14} />
        <span>Rechercher... (?K)</span>
      </div>

      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold" style={{ background: 'rgba(255,45,85,0.15)', color: '#FF2D55', border: '1px solid rgba(255,45,85,0.35)' }}>
        <AlertTriangle size={12} />
        {criticalCount} critiques
      </div>

      <div ref={notifRef} className="relative">
        <button
          onClick={() => setShowNotifs((prev) => !prev)}
          className={`relative p-2 rounded-lg transition-all ${isDark ? 'hover:bg-white/10' : 'hover:bg-gray-100'}`}
          style={{ color: isDark ? '#E8ECF4' : '#0A1628' }}
          aria-label="Ouvrir les notifications"
          aria-expanded={showNotifs}
        >
          <Bell size={18} />
          {notifications.length > 0 && <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#FF2D55]" />}
        </button>

        {showNotifs && (
          <div
            className={`absolute right-0 top-[calc(100%+10px)] w-[360px] max-w-[calc(100vw-24px)] rounded-2xl shadow-2xl z-[90] overflow-hidden ${
              isDark ? 'bg-[#0B1634]/95 border border-[rgba(0,212,255,0.18)] backdrop-blur-xl' : 'bg-white/95 border border-gray-200 backdrop-blur-xl'
            }`}
            style={{ boxShadow: isDark ? '0 18px 45px rgba(0,0,0,0.45)' : '0 14px 34px rgba(10,37,64,0.18)' }}
          >
            <div className={`px-4 py-3 border-b flex items-center justify-between ${isDark ? 'border-white/10' : 'border-gray-200'}`}>
              <h3 className="font-semibold text-sm" style={{ fontFamily: 'Syne' }}>Notifications</h3>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full" style={{ color: '#00D4FF', background: 'rgba(0,212,255,0.12)', border: '1px solid rgba(0,212,255,0.25)' }}>
                {notifications.length}
              </span>
            </div>

            <div className="p-2 max-h-80 overflow-y-auto space-y-1.5">
              {notifications.map((item) => {
                const tone = severityStyles[item.severity] || severityStyles.info;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      navigate('/app/alerts');
                      setShowNotifs(false);
                    }}
                    className={`w-full text-left rounded-xl p-3 flex items-start gap-3 transition-colors ${isDark ? 'hover:bg-white/6' : 'hover:bg-gray-50'}`}
                  >
                    <span className="mt-1 h-2.5 w-2.5 rounded-full flex-shrink-0" style={{ background: tone.dot }} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm leading-5 font-medium break-words" style={{ color: isDark ? '#E8ECF4' : '#0A1628' }}>{item.label}</p>
                      <div className="mt-1.5 flex items-center gap-2">
                        <span className="text-[11px] text-gray-500">{item.time}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full font-semibold" style={{ background: tone.pillBg, border: `1px solid ${tone.pillBorder}`, color: tone.pillText }}>
                          {tone.label}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}

              {notifications.length === 0 && (
                <div className="px-3 py-5 text-sm text-gray-500 text-center">Aucune notification active</div>
              )}
            </div>

            <div className={`px-3 py-2.5 border-t ${isDark ? 'border-white/10' : 'border-gray-200'}`}>
              <button
                onClick={() => {
                  navigate('/app/alerts');
                  setShowNotifs(false);
                }}
                className="w-full rounded-lg py-2 text-center text-sm font-semibold transition-all"
                style={{ color: '#00D4FF', background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.2)' }}
              >
                Voir toutes les alertes
              </button>
            </div>
          </div>
        )}
      </div>

      <button
        onClick={toggleDark}
        className={`p-2 rounded-lg transition-all ${isDark ? 'hover:bg-white/10' : 'hover:bg-gray-100'}`}
        style={{ color: isDark ? '#E8ECF4' : '#0A1628' }}
      >
        {isDark ? <Sun size={18} /> : <Moon size={18} />}
      </button>
    </header>
  );
}
