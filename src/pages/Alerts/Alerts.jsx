import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Info,
  CheckCircle2,
  Clock,
  ChevronDown,
  ChevronUp,
  RefreshCw,
} from 'lucide-react';
import { Button } from '../../components/common/Button.jsx';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import useAppStore from '../../store/appStore.js';
import { getAlertConfig, formatDateTime } from '../../utils/helpers.js';
import { alertService } from '../../services/alertService.js';

const alertIcons = { CRITICAL: AlertTriangle, WARNING: AlertTriangle, INFO: Info };

export default function Alerts() {
  const { isDark, currentUser } = useAppStore();
  const [alerts, setAlerts] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [expanded, setExpanded] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const loadAlerts = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await alertService.getAll({ includeAcknowledged: true });
      setAlerts(rows);
    } catch (error) {
      console.error('Erreur chargement alertes', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAlerts();
  }, [loadAlerts]);

  const filtered = useMemo(
    () =>
      alerts.filter((a) =>
        filter === 'ALL'
          ? true
          : filter === 'ACTIVE'
            ? a.status === 'ACTIVE'
            : a.type === filter
      ),
    [alerts, filter]
  );

  const activeCount = alerts.filter((a) => a.status === 'ACTIVE').length;
  const critCount = alerts.filter((a) => a.type === 'CRITICAL' && a.status === 'ACTIVE').length;

  const acknowledge = async (id) => {
    setBusyId(id);
    try {
      const updated = await alertService.acknowledge(id, currentUser);
      setAlerts((prev) =>
        prev.map((a) => (String(a.id) === String(updated.id) ? updated : a))
      );
    } catch (error) {
      console.error('Erreur acquittement alerte', error);
    } finally {
      setBusyId(null);
    }
  };

  const cardBg = isDark ? 'var(--surface)' : 'var(--surface-elevated)';

  return (
    <div className="space-y-5 pb-6">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <PageHeader
          title="Alertes & Recommandations"
          subtitle="Systeme de surveillance clinique en temps reel"
          badge={{ text: `${critCount} CRITIQUE(S)`, color: '#FF2D55' }}
        />
        <Button icon={RefreshCw} variant="secondary" size="sm" onClick={loadAlerts} loading={loading}>
          Actualiser
        </Button>
      </div>

      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Actives', count: activeCount, color: '#FF2D55', filter: 'ACTIVE' },
          { label: 'Critiques', count: critCount, color: '#FF2D55', filter: 'CRITICAL' },
          {
            label: 'Warnings',
            count: alerts.filter((a) => a.type === 'WARNING' && a.status === 'ACTIVE').length,
            color: '#FF9500',
            filter: 'WARNING',
          },
          {
            label: 'Infos',
            count: alerts.filter((a) => a.type === 'INFO' && a.status === 'ACTIVE').length,
            color: '#00D4FF',
            filter: 'INFO',
          },
        ].map((s, i) => (
          <button
            key={i}
            onClick={() => setFilter(filter === s.filter ? 'ALL' : s.filter)}
            className="rounded-xl p-3 text-center transition-all"
            style={{
              background: filter === s.filter ? `${s.color}20` : 'var(--surface-strong)',
              border: `1px solid ${filter === s.filter ? s.color : 'var(--border-soft)'}`,
            }}
          >
            <div className="text-xl font-bold" style={{ fontFamily: 'Syne', color: s.color }}>
              {s.count}
            </div>
            <div className="text-[9px] font-bold text-gray-500 mt-0.5">{s.label}</div>
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        {['ALL', 'ACTIVE', 'CRITICAL', 'WARNING', 'INFO'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`text-xs font-semibold px-3 py-2 rounded-xl transition-all ${
              filter === f
                ? 'bg-[#00D4FF] text-[#070B14]'
                : 'bg-white/8 text-gray-400 hover:bg-white/12'
            }`}
          >
            {f === 'ALL' ? 'Toutes' : f.charAt(0) + f.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {loading && filtered.length === 0 && (
          <div
            className="rounded-2xl p-6 text-sm text-center text-gray-500"
            style={{ background: cardBg, border: '1px solid var(--border-soft)' }}
          >
            Chargement des alertes depuis la base de donnees...
          </div>
        )}

        {!loading &&
          filtered.map((alert) => {
            const c = getAlertConfig(alert.type);
            const Icon = alertIcons[alert.type] || Info;
            const isExp = expanded === alert.id;
            return (
              <div
                key={alert.id}
                className="rounded-2xl overflow-hidden transition-all"
                style={{
                  background: c.bg,
                  border: `1px solid ${c.border}`,
                  opacity: alert.status === 'ACKNOWLEDGED' ? 0.72 : 1,
                }}
              >
                <div
                  className="p-4 flex items-start gap-4 cursor-pointer"
                  onClick={() => setExpanded(isExp ? null : alert.id)}
                >
                  <div className="relative flex-shrink-0 mt-0.5">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{ background: `${c.color}20`, border: `1px solid ${c.color}35` }}
                    >
                      <Icon size={18} color={c.color} />
                    </div>
                    {alert.status === 'ACTIVE' && alert.type === 'CRITICAL' && (
                      <span
                        className="absolute -top-1 -right-1 w-3 h-3 rounded-full animate-ping"
                        style={{ background: c.color, opacity: 0.6 }}
                      />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className="text-[9px] font-bold px-2 py-0.5 rounded-full"
                            style={{ background: `${c.color}20`, color: c.color }}
                          >
                            {alert.type}
                          </span>
                          <span className="text-[10px] text-gray-500">{alert.category}</span>
                        </div>
                        <h3 className="font-bold text-sm mt-1" style={{ color: c.color }}>
                          {alert.title}
                        </h3>
                        <p className="text-xs text-gray-400 mt-0.5">
                          Patient : <strong className="text-gray-300">{alert.patientName}</strong>
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="text-xs text-gray-500 flex items-center gap-1">
                          <Clock size={10} /> {formatDateTime(alert.triggeredAt)}
                        </div>
                        {alert.status === 'ACKNOWLEDGED' ? (
                          <span className="text-[10px] text-[#30D158] flex items-center gap-1 mt-1 justify-end">
                            <CheckCircle2 size={10} /> Acquitte par{' '}
                            {(alert.acknowledgedBy || '').split(' ').pop() || '---'}
                          </span>
                        ) : (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              acknowledge(alert.id);
                            }}
                            disabled={busyId === alert.id}
                            className="mt-1 text-[10px] font-bold px-2 py-0.5 rounded-lg transition-all disabled:opacity-60"
                            style={{ background: `${c.color}25`, color: c.color }}
                          >
                            {busyId === alert.id ? 'Acquittement...' : 'Acquitter'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <button className="text-gray-500 flex-shrink-0 mt-1">
                    {isExp ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                </div>

                {isExp && (
                  <div className="px-4 pb-4 border-t border-white/10 pt-3 space-y-3">
                    <p className="text-sm text-gray-300">{alert.message}</p>
                    <div
                      className="p-2.5 rounded-xl text-xs"
                      style={{ background: 'var(--surface-soft)', border: '1px solid var(--border-soft)' }}
                    >
                      <span className="text-gray-500">Regle declenchee : </span>
                      <span style={{ fontFamily: 'JetBrains Mono', color: c.color }}>
                        {alert.ruleTriggered}
                      </span>
                    </div>
                    {alert.recommendations?.length > 0 && (
                      <div>
                        <div className="text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">
                          Recommandations
                        </div>
                        <ul className="space-y-1.5">
                          {alert.recommendations.map((r, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm">
                              <span
                                className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5"
                                style={{ background: `${c.color}20`, color: c.color }}
                              >
                                {i + 1}
                              </span>
                              <span className="text-gray-300">{r}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

        {!loading && filtered.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <CheckCircle2 size={40} className="mx-auto mb-3 text-[#30D158] opacity-50" />
            <p>Aucune alerte dans cette categorie</p>
          </div>
        )}
      </div>
    </div>
  );
}

