import { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, AlertTriangle, Zap, RefreshCw } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Button } from '../../components/common/Button.jsx';
import useAppStore from '../../store/appStore.js';
import { getAlertConfig, formatDateTime } from '../../utils/helpers.js';
import { alertService } from '../../services/alertService.js';

const toRuleCategory = (alert) => {
  const raw = String(alert?.category || '').toUpperCase();
  if (!raw) return 'General';
  return raw.charAt(0) + raw.slice(1).toLowerCase();
};

const buildRulesFromAlerts = (alerts = []) => {
  const grouped = new Map();

  alerts.forEach((alert) => {
    const key = String(alert.ruleTriggered || alert.title || 'REGLE_INCONNUE');
    const current = grouped.get(key) || {
      id: key,
      name: key,
      description: alert.message || alert.title || 'Regle clinique active',
      category: toRuleCategory(alert),
      active: true,
      triggeredCount: 0,
    };

    current.triggeredCount += 1;
    grouped.set(key, current);
  });

  return Array.from(grouped.values()).sort((a, b) => b.triggeredCount - a.triggeredCount);
};

export default function DecisionSupport() {
  const { isDark } = useAppStore();
  const [activeTab, setActiveTab] = useState('alerts');
  const [alertList, setAlertList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const cardBg = isDark ? 'var(--surface)' : 'var(--surface-elevated)';

  const loadAlerts = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await alertService.getAll({ includeAcknowledged: true });
      setAlertList(rows);
    } catch {
      setAlertList([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAlerts();
  }, [loadAlerts]);

  const acknowledge = async (id) => {
    setBusyId(id);
    try {
      const updated = await alertService.acknowledge(id);
      setAlertList((prev) => prev.map((a) => (String(a.id) === String(updated.id) ? updated : a)));
    } finally {
      setBusyId(null);
    }
  };

  const activeAlerts = useMemo(() => alertList.filter((a) => a.status === 'ACTIVE'), [alertList]);
  const acknowledgedAlerts = useMemo(() => alertList.filter((a) => a.status === 'ACKNOWLEDGED'), [alertList]);
  const rules = useMemo(() => buildRulesFromAlerts(alertList), [alertList]);

  const tabs = [
    { id: 'alerts', label: 'Alertes actives', count: activeAlerts.length },
    { id: 'rules', label: 'Regles cliniques', count: rules.length },
    { id: 'history', label: 'Historique', count: acknowledgedAlerts.length },
  ];

  return (
    <div className="space-y-5 pb-6">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <PageHeader
          title="Aide a la Decision Clinique"
          subtitle="Regles expertes, recommandations structurees, alertes hierarchisees"
          badge={{ text: `${activeAlerts.length} actives`, color: '#BF5AF2' }}
        />
        <Button icon={RefreshCw} variant="secondary" size="sm" onClick={loadAlerts} loading={loading}>
          Actualiser
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Alertes critiques', v: activeAlerts.filter((a) => a.type === 'CRITICAL').length, color: '#FF2D55', icon: AlertTriangle },
          { label: 'Regles detectees', v: rules.length, color: '#BF5AF2', icon: Zap },
          { label: 'Acquittees (24h)', v: acknowledgedAlerts.length, color: '#30D158', icon: CheckCircle2 },
        ].map((k, i) => (
          <div key={i} className="rounded-2xl p-4 text-center" style={{ background: cardBg, border: `1px solid ${k.color}20`, backdropFilter: 'blur(16px)' }}>
            <k.icon size={20} color={k.color} className="mx-auto mb-2" />
            <div className="text-2xl font-bold" style={{ fontFamily: 'Syne', color: k.color }}>{k.v}</div>
            <div className="text-xs text-gray-500 mt-1">{k.label}</div>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              activeTab === t.id ? 'bg-[#00D4FF] text-[#070B14]' : 'text-gray-400 hover:text-white hover:bg-white/8'
            }`}
            style={{ fontFamily: 'Syne' }}
          >
            {t.label}
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${activeTab === t.id ? 'bg-[#070B14]/20' : 'bg-white/10'}`}>
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {activeTab === 'alerts' && (
        <div className="space-y-3">
          {loading && activeAlerts.length === 0 && (
            <div className="rounded-2xl p-6 text-sm text-center text-gray-500" style={{ background: cardBg, border: '1px solid var(--border-soft)' }}>
              Chargement des alertes depuis la base de donnees...
            </div>
          )}

          {!loading && activeAlerts.map((alert) => {
            const c = getAlertConfig(alert.type);
            return (
              <div key={alert.id} className="rounded-2xl overflow-hidden" style={{ background: c.bg, border: `1px solid ${c.border}` }}>
                <div className="p-4">
                  <div className="flex items-start gap-4">
                    <div className="relative flex-shrink-0">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${c.color}20`, border: `1px solid ${c.color}35` }}>
                        <AlertTriangle size={18} color={c.color} />
                      </div>
                      {alert.type === 'CRITICAL' && <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full animate-ping" style={{ background: c.color, opacity: 0.6 }} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <div>
                          <span className="text-[9px] font-bold px-2 py-0.5 rounded-full" style={{ background: `${c.color}20`, color: c.color }}>
                            {alert.type}
                          </span>
                          <h3 className="font-bold text-sm mt-1" style={{ color: c.color }}>{alert.title}</h3>
                          <p className="text-xs text-gray-400 mt-0.5">Patient : <strong className="text-gray-300">{alert.patientName}</strong></p>
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-gray-500">{formatDateTime(alert.triggeredAt)}</div>
                          <button
                            onClick={() => acknowledge(alert.id)}
                            disabled={busyId === alert.id}
                            className="mt-1 text-[11px] font-bold px-3 py-1 rounded-lg transition-all hover:opacity-80 disabled:opacity-60"
                            style={{ background: `${c.color}25`, color: c.color }}
                          >
                            {busyId === alert.id ? 'Acquittement...' : 'Acquitter'}
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-gray-300 mt-2">{alert.message}</p>
                      <div className="mt-2 p-2 rounded-lg text-xs" style={{ background: 'var(--surface-soft)' }}>
                        <span className="text-gray-500">Regle : </span>
                        <span style={{ fontFamily: 'JetBrains Mono', color: c.color }}>{alert.ruleTriggered}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {!loading && activeAlerts.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-gray-500">
              <CheckCircle2 size={40} color="#30D158" className="mb-3 opacity-60" />
              <p>Aucune alerte active</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'rules' && (
        <div className="space-y-3">
          {rules.map((rule) => (
            <div key={rule.id} className="rounded-2xl p-4 flex items-center gap-4" style={{ background: cardBg, border: '1px solid rgba(0,212,255,0.1)', backdropFilter: 'blur(16px)' }}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(0,212,255,0.12)', border: '1px solid rgba(0,212,255,0.3)' }}>
                <Zap size={16} color="#00D4FF" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: '#00D4FF' }}>{rule.name}</span>
                  <span className="text-[9px] px-2 py-0.5 rounded-full bg-white/8 text-gray-500">{rule.category}</span>
                </div>
                <div className="text-sm text-gray-400 mt-0.5">{rule.description}</div>
              </div>
              <div className="text-right flex-shrink-0">
                <div className="text-xs text-gray-500">Declenchee</div>
                <div className="font-bold" style={{ fontFamily: 'Syne', color: '#00D4FF' }}>{rule.triggeredCount}x</div>
              </div>
              <div className="w-2 h-2 rounded-full bg-[#30D158] animate-pulse" />
            </div>
          ))}

          {rules.length === 0 && (
            <div className="rounded-2xl p-6 text-sm text-center text-gray-500" style={{ background: cardBg, border: '1px solid var(--border-soft)' }}>
              Aucune regle detectee pour le moment.
            </div>
          )}
        </div>
      )}

      {activeTab === 'history' && (
        <div className="space-y-3">
          {acknowledgedAlerts.map((alert) => {
            const c = getAlertConfig(alert.type);
            return (
              <div key={alert.id} className="rounded-2xl p-4 opacity-70" style={{ background: cardBg, border: '1px solid var(--border-soft)', backdropFilter: 'blur(16px)' }}>
                <div className="flex items-center gap-3">
                  <CheckCircle2 size={16} color="#30D158" />
                  <div className="flex-1">
                    <div className="font-semibold text-sm" style={{ color: c.color }}>{alert.title}</div>
                    <div className="text-xs text-gray-500">
                      Patient : {alert.patientName} | Acquitte par {alert.acknowledgedBy || '---'} le {formatDateTime(alert.acknowledgedAt || alert.triggeredAt)}
                    </div>
                  </div>
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-full" style={{ background: `${c.color}15`, color: c.color }}>{alert.type}</span>
                </div>
              </div>
            );
          })}

          {!loading && acknowledgedAlerts.length === 0 && (
            <div className="rounded-2xl p-6 text-sm text-center text-gray-500" style={{ background: cardBg, border: '1px solid var(--border-soft)' }}>
              Aucune alerte acquittee pour le moment.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
