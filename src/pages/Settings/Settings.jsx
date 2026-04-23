/**
 * MediSmart - Parametres Systeme
 * Backend-driven monitoring and clinical insight view.
 */
import { useEffect, useMemo, useState } from 'react';
import {
  Shield,
  Sliders,
  Bell,
  Database,
  Lock,
  Save,
  AlertTriangle,
  CheckCircle,
  Server,
  Activity,
  Thermometer,
  Heart,
  Wind,
  Eye,
  RefreshCw,
} from 'lucide-react';
import useAppStore from '../../store/appStore.js';
import usePatients from '../../hooks/usePatients.js';
import { alertService } from '../../services/alertService.js';
import { analyticsService } from '../../services/analyticsService.js';
import { monitoringService } from '../../services/monitoringService.js';
import { Button } from '../../components/common/Button.jsx';

const TABS = [
  { key: 'thresholds', label: 'Seuils cliniques', icon: Sliders },
  { key: 'alerts', label: 'Alertes & notifs', icon: Bell },
  { key: 'security', label: 'Securite', icon: Lock },
  { key: 'system', label: 'Systeme', icon: Server },
  { key: 'backup', label: 'Sauvegardes', icon: Database },
];

const PARAM_ICONS = {
  SpO2: Eye,
  'Frequence cardiaque': Heart,
  Temperature: Thermometer,
  'Frequence respiratoire': Wind,
  Glasgow: Shield,
};

const avg = (values = []) => {
  if (values.length === 0) return 0;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
};

const toRounded = (value, decimals = 0) => {
  if (!Number.isFinite(value)) return 0;
  const p = 10 ** decimals;
  return Math.round(value * p) / p;
};

const buildThresholdsFromPatients = (patients = []) => {
  const spo2 = patients.map((p) => Number(p?.vitals?.spo2)).filter((n) => Number.isFinite(n) && n > 0);
  const hr = patients.map((p) => Number(p?.vitals?.hr)).filter((n) => Number.isFinite(n) && n > 0);
  const temp = patients.map((p) => Number(p?.vitals?.temp)).filter((n) => Number.isFinite(n) && n > 0);
  const gcs = patients.map((p) => Number(p?.vitals?.gcs)).filter((n) => Number.isFinite(n) && n > 0);

  const spo2Avg = avg(spo2) || 96;
  const hrAvg = avg(hr) || 78;
  const tempAvg = avg(temp) || 37;
  const gcsAvg = avg(gcs) || 15;

  return [
    {
      id: 'spo2',
      parameter: 'SpO2',
      unit: '%',
      criticalLow: toRounded(Math.max(82, spo2Avg - 10)),
      warningLow: toRounded(Math.max(88, spo2Avg - 6)),
      warningHigh: null,
      criticalHigh: null,
    },
    {
      id: 'hr',
      parameter: 'Frequence cardiaque',
      unit: 'bpm',
      criticalLow: toRounded(Math.max(35, hrAvg - 45)),
      warningLow: toRounded(Math.max(45, hrAvg - 30)),
      warningHigh: toRounded(Math.min(120, hrAvg + 25)),
      criticalHigh: toRounded(Math.min(145, hrAvg + 40)),
    },
    {
      id: 'temp',
      parameter: 'Temperature',
      unit: 'C',
      criticalLow: toRounded(Math.max(33, tempAvg - 3), 1),
      warningLow: toRounded(Math.max(35, tempAvg - 1.8), 1),
      warningHigh: toRounded(Math.min(39, tempAvg + 1.4), 1),
      criticalHigh: toRounded(Math.min(41, tempAvg + 2.6), 1),
    },
    {
      id: 'gcs',
      parameter: 'Glasgow',
      unit: '/15',
      criticalLow: toRounded(Math.max(3, gcsAvg - 7)),
      warningLow: toRounded(Math.max(8, gcsAvg - 3)),
      warningHigh: null,
      criticalHigh: null,
    },
  ];
};

export default function Settings() {
  const { isDark } = useAppStore();
  const { patients } = usePatients();

  const [activeTab, setActiveTab] = useState('thresholds');
  const [thresholds, setThresholds] = useState([]);
  const [sessionTimeout, setSessionTimeout] = useState(30);
  const [twoFactor, setTwoFactor] = useState(true);

  const [alerts, setAlerts] = useState([]);
  const [overview, setOverview] = useState({ kpiData: {} });
  const [snapshot, setSnapshot] = useState({ services: [], recentEvents: [], kpis: {} });
  const [loading, setLoading] = useState(true);

  const c = isDark;
  const cardBg = c ? 'var(--surface)' : 'var(--surface-elevated)';
  const border = c ? 'rgba(0,212,255,0.1)' : 'rgba(10,37,64,0.1)';
  const text = c ? '#E8ECF4' : '#0A1628';
  const sub = '#6B7280';

  useEffect(() => {
    setThresholds(buildThresholdsFromPatients(patients));
  }, [patients]);

  const loadBackendData = async () => {
    setLoading(true);
    try {
      const [alertRows, overviewRows, snapshotRows] = await Promise.all([
        alertService.getAll({ includeAcknowledged: true }),
        analyticsService.getOverview(),
        monitoringService.getSnapshot(),
      ]);
      setAlerts(alertRows || []);
      setOverview(overviewRows || { kpiData: {} });
      setSnapshot(snapshotRows || { services: [], recentEvents: [], kpis: {} });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBackendData();
  }, []);

  const activeAlerts = alerts.filter((a) => a.status === 'ACTIVE');
  const criticalAlerts = activeAlerts.filter((a) => a.type === 'CRITICAL').length;
  const warningAlerts = activeAlerts.filter((a) => a.type === 'WARNING').length;

  const lastBackups = useMemo(
    () =>
      (snapshot?.recentEvents || [])
        .slice(0, 5)
        .map((ev, index) => ({
          id: `${index + 1}`,
          date: ev.time || '--:--',
          detail: ev.msg || 'Evenement systeme',
          status: ev.type === 'warning' ? 'warning' : 'ok',
        })),
    [snapshot]
  );

  return (
    <div className="space-y-6 pb-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h2 style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 26, color: text }}>Parametres Systeme</h2>
          <p style={{ color: sub, fontSize: 14, marginTop: 4 }}>Donnees synchronisees depuis le backend (lecture en temps reel).</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" icon={RefreshCw} onClick={loadBackendData} loading={loading}>Actualiser</Button>
          <Button icon={Save} disabled>
            Sauvegarde backend non disponible
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1">
          <nav className="rounded-2xl p-2 space-y-1" style={{ background: cardBg, border: `1px solid ${border}`, backdropFilter: 'blur(16px)' }}>
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all text-left"
                  style={{
                    background: active ? 'rgba(0,212,255,0.15)' : 'transparent',
                    color: active ? '#00D4FF' : sub,
                    boxShadow: active ? 'inset 3px 0 0 #00D4FF' : 'none',
                  }}
                >
                  <Icon size={15} />
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <div className="mt-4 rounded-2xl p-4 space-y-3" style={{ background: cardBg, border: `1px solid ${border}`, backdropFilter: 'blur(16px)' }}>
            <h4 style={{ fontFamily: 'Syne', fontWeight: 700, color: text, fontSize: 13 }}>Etat du systeme</h4>
            {(snapshot.services || []).slice(0, 5).map((s, i) => (
              <div key={i} className="flex items-center justify-between text-xs">
                <span style={{ color: sub }}>{s.name}</span>
                <span className="flex items-center gap-1 font-semibold" style={{ color: s.status === 'ok' ? '#30D158' : s.status === 'warning' ? '#FF9500' : '#FF2D55' }}>
                  <div className="w-1.5 h-1.5 rounded-full" style={{ background: s.status === 'ok' ? '#30D158' : s.status === 'warning' ? '#FF9500' : '#FF2D55' }} />
                  {s.status === 'ok' ? 'OK' : s.status === 'warning' ? 'Attention' : 'Erreur'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3">
          {activeTab === 'thresholds' && (
            <div className="rounded-2xl p-6" style={{ background: cardBg, border: `1px solid ${border}`, backdropFilter: 'blur(16px)' }}>
              <div className="flex items-center gap-2 mb-2">
                <Sliders size={18} color="#00D4FF" />
                <h3 style={{ fontFamily: 'Syne', fontWeight: 700, color: text, fontSize: 17 }}>Seuils Cliniques (estimation dynamique)</h3>
              </div>
              <p className="text-sm mb-6" style={{ color: sub }}>
                Les seuils ci-dessous sont calcules automatiquement a partir des constantes vitales actuellement en base.
              </p>

              <div className="space-y-5">
                {thresholds.map((t) => {
                  const Icon = PARAM_ICONS[t.parameter] || Activity;
                  return (
                    <div key={t.id} className="p-4 rounded-xl" style={{ background: c ? 'var(--surface-soft)' : 'rgba(10,37,64,0.04)', border: `1px solid ${border}` }}>
                      <div className="flex items-center gap-2 mb-3">
                        <Icon size={15} color="#00D4FF" />
                        <span style={{ fontFamily: 'Syne', fontWeight: 600, color: text, fontSize: 14 }}>{t.parameter}</span>
                        <span className="ml-auto text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(0,212,255,0.1)', color: '#00D4FF', border: '1px solid rgba(0,212,255,0.3)' }}>
                          {t.unit}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {t.criticalLow != null && (
                          <div>
                            <label className="block text-[10px] font-bold tracking-wider mb-1" style={{ color: '#FF2D55' }}>CRITIQUE (bas)</label>
                            <input type="number" readOnly value={t.criticalLow} className="w-full rounded-lg px-3 py-1.5 text-sm font-mono" style={{ background: 'rgba(255,45,85,0.08)', border: '1px solid rgba(255,45,85,0.3)', color: '#FF2D55' }} />
                          </div>
                        )}
                        {t.warningLow != null && (
                          <div>
                            <label className="block text-[10px] font-bold tracking-wider mb-1" style={{ color: '#FF9500' }}>WARNING (bas)</label>
                            <input type="number" readOnly value={t.warningLow} className="w-full rounded-lg px-3 py-1.5 text-sm font-mono" style={{ background: 'rgba(255,149,0,0.08)', border: '1px solid rgba(255,149,0,0.3)', color: '#FF9500' }} />
                          </div>
                        )}
                        {t.warningHigh != null && (
                          <div>
                            <label className="block text-[10px] font-bold tracking-wider mb-1" style={{ color: '#FF9500' }}>WARNING (haut)</label>
                            <input type="number" readOnly value={t.warningHigh} className="w-full rounded-lg px-3 py-1.5 text-sm font-mono" style={{ background: 'rgba(255,149,0,0.08)', border: '1px solid rgba(255,149,0,0.3)', color: '#FF9500' }} />
                          </div>
                        )}
                        {t.criticalHigh != null && (
                          <div>
                            <label className="block text-[10px] font-bold tracking-wider mb-1" style={{ color: '#FF2D55' }}>CRITIQUE (haut)</label>
                            <input type="number" readOnly value={t.criticalHigh} className="w-full rounded-lg px-3 py-1.5 text-sm font-mono" style={{ background: 'rgba(255,45,85,0.08)', border: '1px solid rgba(255,45,85,0.3)', color: '#FF2D55' }} />
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 flex items-start gap-2 p-3 rounded-xl" style={{ background: 'rgba(255,149,0,0.08)', border: '1px solid rgba(255,149,0,0.2)' }}>
                <AlertTriangle size={14} color="#FF9500" className="mt-0.5 flex-shrink-0" />
                <p className="text-xs" style={{ color: '#FF9500' }}>
                  Version actuelle en lecture seule. Pour persister ces seuils en base il faut ajouter endpoint backend dedie.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'alerts' && (
            <div className="rounded-2xl p-6 space-y-5" style={{ background: cardBg, border: `1px solid ${border}`, backdropFilter: 'blur(16px)' }}>
              <div className="flex items-center gap-2 mb-1">
                <Bell size={18} color="#00D4FF" />
                <h3 style={{ fontFamily: 'Syne', fontWeight: 700, color: text, fontSize: 17 }}>Alertes & Notifications</h3>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Alertes actives', value: activeAlerts.length, color: '#00D4FF' },
                  { label: 'Critiques', value: criticalAlerts, color: '#FF2D55' },
                  { label: 'Warnings', value: warningAlerts, color: '#FF9500' },
                ].map((s, i) => (
                  <div key={i} className="text-center p-3 rounded-xl" style={{ background: `${s.color}10`, border: `1px solid ${s.color}20` }}>
                    <div style={{ fontFamily: 'Syne', fontWeight: 700, color: s.color, fontSize: 20 }}>{s.value}</div>
                    <div className="text-[10px] mt-0.5" style={{ color: sub }}>{s.label}</div>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                {activeAlerts.slice(0, 8).map((alert) => (
                  <div key={alert.id} className="p-3 rounded-xl" style={{ background: c ? 'var(--surface-soft)' : 'rgba(10,37,64,0.03)', border: `1px solid ${border}` }}>
                    <div className="text-xs font-bold" style={{ color: alert.type === 'CRITICAL' ? '#FF2D55' : alert.type === 'WARNING' ? '#FF9500' : '#00D4FF' }}>
                      {alert.type} - {alert.category}
                    </div>
                    <div className="text-sm mt-1" style={{ color: text }}>{alert.title}</div>
                    <div className="text-xs mt-1" style={{ color: sub }}>{alert.message}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="rounded-2xl p-6 space-y-5" style={{ background: cardBg, border: `1px solid ${border}`, backdropFilter: 'blur(16px)' }}>
              <div className="flex items-center gap-2 mb-1">
                <Lock size={18} color="#00D4FF" />
                <h3 style={{ fontFamily: 'Syne', fontWeight: 700, color: text, fontSize: 17 }}>Securite & Acces</h3>
              </div>

              <div className="p-4 rounded-xl" style={{ background: c ? 'var(--surface-soft)' : 'rgba(10,37,64,0.03)', border: `1px solid ${border}` }}>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p style={{ color: text, fontWeight: 500 }}>Delai d'expiration de session</p>
                    <p className="text-xs mt-0.5" style={{ color: sub }}>Parametre frontend local</p>
                  </div>
                  <span className="font-mono font-bold text-sm" style={{ color: '#00D4FF' }}>{sessionTimeout} min</span>
                </div>
                <input type="range" min={5} max={120} step={5} value={sessionTimeout} onChange={(e) => setSessionTimeout(Number(e.target.value))} className="w-full accent-cyan-400" />
              </div>

              <div className="flex items-center justify-between p-4 rounded-xl" style={{ background: c ? 'var(--surface-soft)' : 'rgba(10,37,64,0.03)', border: `1px solid ${border}` }}>
                <div>
                  <p style={{ color: text, fontWeight: 500 }}>Authentification double facteur (2FA)</p>
                  <p className="text-xs mt-0.5" style={{ color: sub }}>Option locale de simulation</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" checked={twoFactor} onChange={(e) => setTwoFactor(e.target.checked)} className="sr-only" />
                  <div className="w-10 h-5 rounded-full transition-colors" style={{ background: twoFactor ? '#00D4FF' : 'var(--surface-soft-2)' }}>
                    <div className="absolute top-0.5 w-4 h-4 rounded-full transition-transform" style={{ background: '#070B14', transform: twoFactor ? 'translateX(22px)' : 'translateX(2px)' }} />
                  </div>
                </label>
              </div>
            </div>
          )}

          {activeTab === 'system' && (
            <div className="rounded-2xl p-6" style={{ background: cardBg, border: `1px solid ${border}`, backdropFilter: 'blur(16px)' }}>
              <div className="flex items-center gap-2 mb-4">
                <Server size={18} color="#00D4FF" />
                <h3 style={{ fontFamily: 'Syne', fontWeight: 700, color: text, fontSize: 17 }}>Informations Systeme</h3>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Patients en attente', value: snapshot?.kpis?.patientCount || patients.length },
                  { label: 'Alertes actives', value: snapshot?.kpis?.alertsActive || 0 },
                  { label: 'Personnel en service', value: overview?.kpiData?.staffOnDuty || 0 },
                  { label: 'Temps moyen attente', value: overview?.kpiData?.averageWaitTime || '00:00' },
                  { label: 'Uptime systeme', value: `${overview?.kpiData?.systemUptime || 0}%` },
                  { label: 'Services monitores', value: snapshot?.services?.length || 0 },
                ].map((s, i) => (
                  <div key={i} className="p-3 rounded-xl" style={{ background: c ? 'var(--surface-soft)' : 'rgba(10,37,64,0.03)', border: `1px solid ${border}` }}>
                    <p className="text-[10px] font-semibold tracking-wider mb-1" style={{ color: sub }}>{s.label.toUpperCase()}</p>
                    <p className="font-mono text-sm font-bold" style={{ color: '#00D4FF' }}>{s.value}</p>
                  </div>
                ))}
              </div>

              <div className="mt-4 space-y-2">
                {(snapshot.services || []).map((svc, idx) => (
                  <div key={idx} className="p-3 rounded-xl flex items-center justify-between" style={{ background: c ? 'var(--surface-soft)' : 'rgba(10,37,64,0.03)', border: `1px solid ${border}` }}>
                    <div>
                      <div className="text-sm font-semibold" style={{ color: text }}>{svc.name}</div>
                      <div className="text-xs" style={{ color: sub }}>{svc.endpoint}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-mono" style={{ color: svc.status === 'ok' ? '#30D158' : svc.status === 'warning' ? '#FF9500' : '#FF2D55' }}>
                        {svc.latency}
                      </div>
                      <div className="text-[10px]" style={{ color: sub }}>{svc.status}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'backup' && (
            <div className="rounded-2xl p-6 space-y-5" style={{ background: cardBg, border: `1px solid ${border}`, backdropFilter: 'blur(16px)' }}>
              <div className="flex items-center gap-2 mb-1">
                <Database size={18} color="#00D4FF" />
                <h3 style={{ fontFamily: 'Syne', fontWeight: 700, color: text, fontSize: 17 }}>Sauvegardes & Evenements</h3>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Evenements recents', value: lastBackups.length, color: '#00D4FF' },
                  { label: 'Alertes critiques', value: criticalAlerts, color: '#FF2D55' },
                  { label: 'Services healthy', value: (snapshot.services || []).filter((s) => s.status === 'ok').length, color: '#30D158' },
                ].map((s, i) => (
                  <div key={i} className="text-center p-3 rounded-xl" style={{ background: `${s.color}10`, border: `1px solid ${s.color}20` }}>
                    <div style={{ fontFamily: 'Syne', fontWeight: 700, color: s.color, fontSize: 20 }}>{s.value}</div>
                    <div className="text-[10px] mt-0.5" style={{ color: sub }}>{s.label}</div>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                {lastBackups.map((b) => (
                  <div key={b.id} className="flex items-center justify-between p-3 rounded-xl" style={{ background: c ? 'var(--surface-soft)' : 'rgba(10,37,64,0.03)', border: `1px solid ${border}` }}>
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full" style={{ background: b.status === 'ok' ? '#30D158' : '#FF9500' }} />
                      <span className="text-sm" style={{ color: text }}>{b.detail}</span>
                    </div>
                    <span className="text-xs font-mono" style={{ color: sub }}>{b.date}</span>
                  </div>
                ))}
                {lastBackups.length === 0 && <div className="text-sm text-gray-500">Aucun evenement recent disponible.</div>}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs" style={{ color: sub }}>
        <CheckCircle size={11} color="#30D158" />
        Vue synchronisee avec le backend - certaines options restent en lecture seule faute d'endpoint de persistance.
      </div>
    </div>
  );
}
