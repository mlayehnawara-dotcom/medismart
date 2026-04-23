/**
 * MediSmart - Monitoring Systeme
 * Live backend monitoring view.
 */
import { useEffect, useMemo, useState } from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  Server,
  Database,
  Activity,
  CheckCircle,
  AlertTriangle,
  XCircle,
  RefreshCw,
  TrendingUp,
  Shield,
  Zap,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Button } from '../../components/common/Button.jsx';
import useAppStore from '../../store/appStore.js';
import { analyticsService } from '../../services/analyticsService.js';
import { monitoringService } from '../../services/monitoringService.js';

const STATUS = {
  ok: { color: '#30D158', icon: CheckCircle, label: 'Operationnel' },
  warning: { color: '#FF9500', icon: AlertTriangle, label: 'Attention' },
  error: { color: '#FF2D55', icon: XCircle, label: 'Hors service' },
};

const TT = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass rounded-xl px-3 py-2 text-xs">
      <p className="text-gray-400 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color || '#00D4FF' }}>
          {p.name}: <strong>{typeof p.value === 'number' ? p.value.toFixed(1) : p.value}</strong>
        </p>
      ))}
    </div>
  );
};

export default function SystemMonitoring() {
  const { isDark } = useAppStore();

  const [snapshot, setSnapshot] = useState({ services: [], latencyData: [], recentEvents: [], kpis: {} });
  const [hourlyData, setHourlyData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkedAt, setCheckedAt] = useState(new Date());

  const loadData = async () => {
    setLoading(true);
    try {
      const [monitor, serviceActivity] = await Promise.all([
        monitoringService.getSnapshot(),
        analyticsService.getServiceActivity(),
      ]);
      setSnapshot(monitor || { services: [], latencyData: [], recentEvents: [], kpis: {} });
      setHourlyData(serviceActivity?.hourlyBreakdown || []);
      setCheckedAt(new Date());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;

    const run = async () => {
      if (!mounted) return;
      await loadData();
    };

    run();
    const interval = setInterval(run, 20000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  const c = isDark;
  const cardBg = c ? 'var(--surface)' : 'var(--surface-elevated)';
  const border = c ? 'rgba(0,212,255,0.1)' : 'rgba(10,37,64,0.1)';
  const text = c ? '#E8ECF4' : '#0A1628';
  const sub = '#6B7280';

  const serviceStats = useMemo(() => {
    const services = snapshot.services || [];
    return {
      ok: services.filter((s) => s.status === 'ok').length,
      warning: services.filter((s) => s.status === 'warning').length,
      error: services.filter((s) => s.status === 'error').length,
      total: services.length,
    };
  }, [snapshot.services]);

  return (
    <div className="space-y-5 pb-6">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <PageHeader title="Monitoring Systeme" subtitle="Surveillance temps reel de l'infrastructure backend" badge={{ text: 'LIVE', color: '#30D158' }} />
        <Button icon={RefreshCw} variant="secondary" size="sm" onClick={loadData} loading={loading}>Actualiser</Button>
      </div>

      <div className="rounded-2xl p-4 flex items-center gap-4" style={{ background: serviceStats.error === 0 ? 'rgba(48,209,88,0.08)' : 'rgba(255,149,0,0.08)', border: `1px solid ${serviceStats.error === 0 ? 'rgba(48,209,88,0.25)' : 'rgba(255,149,0,0.25)'}`, backdropFilter: 'blur(16px)' }}>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: serviceStats.error === 0 ? 'rgba(48,209,88,0.15)' : 'rgba(255,149,0,0.15)' }}>
          {serviceStats.error === 0 ? <CheckCircle size={20} color="#30D158" /> : <AlertTriangle size={20} color="#FF9500" />}
        </div>
        <div>
          <p className="font-bold" style={{ fontFamily: 'Syne', color: serviceStats.error === 0 ? '#30D158' : '#FF9500' }}>
            {serviceStats.error === 0 ? 'Infrastructure operationnelle' : 'Anomalies detectees dans les services'}
          </p>
          <p className="text-xs" style={{ color: sub }}>{serviceStats.ok}/{serviceStats.total} services OK - verification a {checkedAt.toLocaleTimeString('fr-TN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</p>
        </div>
        <div className="ml-auto text-right">
          <div className="font-mono font-bold text-lg" style={{ color: '#00D4FF' }}>{snapshot?.kpis?.systemUptime || 0}%</div>
          <div className="text-xs" style={{ color: sub }}>Uptime (analytics)</div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Patients', value: snapshot?.kpis?.patientCount || 0, color: '#00D4FF', icon: Activity },
          { label: 'Alertes actives', value: snapshot?.kpis?.alertsActive || 0, color: '#FF2D55', icon: AlertTriangle },
          { label: 'Staff en service', value: snapshot?.kpis?.staffOnDuty || 0, color: '#30D158', icon: Shield },
          { label: 'Temps attente', value: snapshot?.kpis?.averageWaitTime || '00:00', color: '#BF5AF2', icon: TrendingUp },
        ].map((k, i) => (
          <div key={i} className="rounded-2xl p-4" style={{ background: cardBg, border: `1px solid ${k.color}20`, backdropFilter: 'blur(16px)' }}>
            <div className="flex items-center justify-between mb-2">
              <k.icon size={16} color={k.color} />
              <div className="w-1.5 h-1.5 rounded-full" style={{ background: k.color }} />
            </div>
            <div className="text-2xl font-bold" style={{ fontFamily: 'Syne', color: k.color }}>{loading ? '...' : k.value}</div>
            <div className="text-xs font-semibold mt-0.5" style={{ color: text }}>{k.label}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <div className="rounded-2xl p-5" style={{ background: cardBg, border: `1px solid ${border}`, backdropFilter: 'blur(16px)' }}>
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700, color: text, fontSize: 15 }} className="mb-4">Activite horaire du service</h3>
          <ResponsiveContainer width="100%" height={190}>
            <AreaChart data={hourlyData}>
              <defs>
                <linearGradient id="adm" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#00D4FF" stopOpacity={0.3} /><stop offset="100%" stopColor="#00D4FF" stopOpacity={0} /></linearGradient>
                <linearGradient id="alt" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FF2D55" stopOpacity={0.3} /><stop offset="100%" stopColor="#FF2D55" stopOpacity={0} /></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--surface-soft)" />
              <XAxis dataKey="heure" tick={{ fill: '#8888AA', fontSize: 9 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#8888AA', fontSize: 9 }} axisLine={false} tickLine={false} />
              <Tooltip content={<TT />} />
              <Area type="monotone" dataKey="admissions" name="Admissions" stroke="#00D4FF" strokeWidth={2} fill="url(#adm)" />
              <Area type="monotone" dataKey="alertes" name="Alertes" stroke="#FF2D55" strokeWidth={2} fill="url(#alt)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-2xl p-5" style={{ background: cardBg, border: `1px solid ${border}`, backdropFilter: 'blur(16px)' }}>
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700, color: text, fontSize: 15 }} className="mb-4">Latence API par endpoint</h3>
          <ResponsiveContainer width="100%" height={190}>
            <BarChart data={snapshot.latencyData || []} layout="vertical" barSize={9}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--surface-soft)" horizontal={false} />
              <XAxis type="number" tick={{ fill: '#8888AA', fontSize: 9 }} axisLine={false} tickLine={false} unit="ms" />
              <YAxis type="category" dataKey="endpoint" tick={{ fill: '#8888AA', fontSize: 9 }} axisLine={false} tickLine={false} width={120} />
              <Tooltip content={<TT />} />
              <Bar dataKey="avg" name="Avg (ms)" fill="#00D4FF" radius={[0, 4, 4, 0]} opacity={0.85} />
              <Bar dataKey="p99" name="P99 (ms)" fill="#FF9500" radius={[0, 4, 4, 0]} opacity={0.6} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <div className="rounded-2xl p-5" style={{ background: cardBg, border: `1px solid ${border}`, backdropFilter: 'blur(16px)' }}>
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700, color: text, fontSize: 15 }} className="mb-4">Etat des services</h3>
          <div className="space-y-2.5">
            {(snapshot.services || []).map((svc, i) => {
              const st = STATUS[svc.status] || STATUS.ok;
              const Icon = st.icon;
              return (
                <div key={i} className="flex items-center gap-3 p-3 rounded-xl transition-all" style={{ background: c ? 'rgba(255,255,255,0.025)' : 'rgba(10,37,64,0.03)', border: `1px solid ${st.color}15` }}>
                  <Icon size={16} color={st.color} className="flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold" style={{ color: text }}>{svc.name}</span>
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full font-bold" style={{ background: `${st.color}15`, color: st.color }}>{st.label}</span>
                    </div>
                    <div className="flex gap-3 mt-0.5 text-[10px]" style={{ color: sub }}>
                      <span>{svc.endpoint}</span>
                      <span style={{ fontFamily: 'JetBrains Mono', color: st.color }}>{svc.latency}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl p-5" style={{ background: cardBg, border: `1px solid ${border}`, backdropFilter: 'blur(16px)' }}>
          <div className="flex items-center gap-2 mb-4">
            <Database size={16} color="#00D4FF" />
            <h3 style={{ fontFamily: 'Syne', fontWeight: 700, color: text, fontSize: 15 }}>Evenements backend recents</h3>
          </div>
          <div className="space-y-2">
            {(snapshot.recentEvents || []).map((ev, i) => {
              const evColor = ev.type === 'warning' ? '#FF9500' : ev.type === 'alert' ? '#FF2D55' : '#00D4FF';
              return (
                <div key={i} className="flex items-start gap-3 p-3 rounded-xl" style={{ background: c ? 'rgba(255,255,255,0.025)' : 'rgba(10,37,64,0.03)' }}>
                  <div className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: evColor }} />
                  <span className="text-xs font-mono flex-shrink-0" style={{ color: sub }}>{ev.time || '--:--'}</span>
                  <p className="text-xs flex-1" style={{ color: text }}>{ev.msg || ev.detail || 'Evenement systeme'}</p>
                </div>
              );
            })}

            {!loading && (snapshot.recentEvents || []).length === 0 && <div className="text-sm text-gray-500">Aucun evenement recent.</div>}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Version monitor', value: 'v2.0-live', icon: Zap, color: '#00D4FF' },
          { label: 'Environnement', value: 'Production', icon: Shield, color: '#30D158' },
          { label: 'Services OK', value: serviceStats.ok, icon: Activity, color: '#BF5AF2' },
          { label: 'Services warning', value: serviceStats.warning + serviceStats.error, icon: AlertTriangle, color: '#FF9500' },
        ].map((s, i) => (
          <div key={i} className="rounded-xl p-3 flex items-center gap-3" style={{ background: cardBg, border: `1px solid ${s.color}20`, backdropFilter: 'blur(16px)' }}>
            <s.icon size={14} color={s.color} />
            <div>
              <div className="text-[10px]" style={{ color: sub }}>{s.label}</div>
              <div className="text-sm font-bold font-mono" style={{ color: s.color }}>{loading ? '...' : s.value}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
