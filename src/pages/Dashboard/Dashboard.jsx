/**
 * MediSmart - Main Dashboard
 * Role-aware widgets and actions.
 */
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  Users,
  AlertTriangle,
  HeartPulse,
  Clock,
  Bell,
  Activity,
  PlusCircle,
  BarChart3,
  ChevronRight,
} from 'lucide-react';
import { StatCard } from '../../components/common/StatCard.jsx';
import { PatientCard } from '../../components/medical/PatientCard.jsx';
import { AlertBanner } from '../../components/common/AlertBanner.jsx';
import { Button } from '../../components/common/Button.jsx';
import { CardSkeleton, PatientCardSkeleton } from '../../components/common/LoadingSkeleton.jsx';
import usePatients from '../../hooks/usePatients.js';
import useAppStore from '../../store/appStore.js';
import { analyticsService } from '../../services/analyticsService.js';
import { ROUTE_ACCESS, hasRoleAccess } from '../../config/roleAccess.js';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass rounded-xl px-3 py-2 text-xs">
      <p className="text-gray-400 mb-1">{label}</p>
      {payload.map((entry, index) => (
        <p key={index} style={{ color: entry.color || '#00D4FF' }}>
          {entry.name}: <strong>{entry.value}</strong>
        </p>
      ))}
    </div>
  );
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { patients, loading, stats } = usePatients();
  const { currentUser, isDark } = useAppStore();

  const role = currentUser?.role;
  const [now, setNow] = useState(new Date());
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [overview, setOverview] = useState({
    kpiData: {
      totalPatientsToday: 0,
      averageAdherence: 0,
      averageWaitTime: '00:00',
      staffOnDuty: 0,
      bedOccupancy: 0,
    },
    activityData: [],
    adherenceTrendData: [],
    priorityDistribution: [],
    alerts: [],
  });

  useEffect(() => {
    let mounted = true;
    const timer = setInterval(() => setNow(new Date()), 1000);

    const load = async () => {
      setAnalyticsLoading(true);
      try {
        const data = await analyticsService.getOverview();
        if (!mounted) return;
        setOverview({
          kpiData: data?.kpiData || {},
          activityData: data?.activityData || [],
          adherenceTrendData: data?.adherenceTrendData || [],
          priorityDistribution: data?.priorityDistribution || [],
          alerts: data?.alerts || [],
        });
      } catch {
        if (!mounted) return;
      } finally {
        if (mounted) setAnalyticsLoading(false);
      }
    };

    load();

    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, []);

  const { kpiData, activityData, adherenceTrendData, priorityDistribution, alerts } = overview;
  const criticalAlerts = alerts.filter((a) => a.type === 'CRITICAL' && a.status === 'ACTIVE');
  const activeAlerts = alerts.filter((a) => a.status === 'ACTIVE');
  const topPatients = patients.slice(0, 3);

  const canAccess = (allowedRoles) => hasRoleAccess(role, allowedRoles);

  const preferredPath = (candidates, fallback = '/app') => {
    const found = candidates.find((candidate) => canAccess(candidate.allowedRoles));
    return found?.path || fallback;
  };

  const queuePath = preferredPath([
    { path: '/app/queue', allowedRoles: ROUTE_ACCESS.queue },
    { path: '/app/activity', allowedRoles: ROUTE_ACCESS.activity },
    { path: '/app/analytics', allowedRoles: ROUTE_ACCESS.analytics },
  ]);

  const adherencePath = preferredPath([
    { path: '/app/therapeutic', allowedRoles: ROUTE_ACCESS.therapeutic },
    { path: '/app/analytics', allowedRoles: ROUTE_ACCESS.analytics },
  ]);

  const quickActions = useMemo(
    () =>
      [
        {
          label: 'Enregistrer un patient',
          icon: PlusCircle,
          path: '/app/patients/new',
          color: '#00D4FF',
          allowedRoles: ROUTE_ACCESS.newPatient,
        },
        {
          label: 'Saisir des constantes',
          icon: Activity,
          path: '/app/vitals',
          color: '#30D158',
          allowedRoles: ROUTE_ACCESS.vitals,
        },
        {
          label: 'Voir les alertes',
          icon: Bell,
          path: '/app/alerts',
          color: '#FF2D55',
          allowedRoles: ROUTE_ACCESS.alerts,
        },
        {
          label: 'Consulter les rapports',
          icon: BarChart3,
          path: '/app/analytics',
          color: '#BF5AF2',
          allowedRoles: ROUTE_ACCESS.analytics,
        },
      ].filter((action) => canAccess(action.allowedRoles)),
    [role]
  );

  const textColor = isDark ? '#E8ECF4' : '#0A1628';
  const cardBg = isDark ? 'var(--surface)' : 'var(--surface-elevated)';

  return (
    <div className="space-y-6 pb-6">
      {criticalAlerts.length > 0 && (
        <AlertBanner
          type="CRITICAL"
          title={`${criticalAlerts.length} alerte(s) critique(s) active(s)`}
          message={criticalAlerts.map((a) => a.title).join(' | ')}
          onAcknowledge={() => navigate('/app/alerts')}
        />
      )}

      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h2 style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 28, color: textColor }}>
            Bonjour, {currentUser?.firstName}
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            {now.toLocaleDateString('fr-TN', {
              weekday: 'long',
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            })}{' '}
            |{' '}
            <span style={{ fontFamily: 'JetBrains Mono', color: '#00D4FF' }}>
              {now.toLocaleTimeString('fr-TN', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              })}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          {canAccess(ROUTE_ACCESS.newPatient) && (
            <Button icon={PlusCircle} onClick={() => navigate('/app/patients/new')}>
              Nouveau patient
            </Button>
          )}
          {canAccess(ROUTE_ACCESS.alerts) && (
            <Button variant="secondary" icon={Bell} onClick={() => navigate('/app/alerts')}>
              Alertes ({activeAlerts.length})
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {loading || analyticsLoading ? (
          [...Array(4)].map((_, index) => <CardSkeleton key={index} />)
        ) : (
          <>
            <StatCard
              title="Patients en attente"
              value={kpiData.totalPatientsToday}
              subtitle="Admissions aujourd'hui"
              icon={Users}
              color="#00D4FF"
              trend={12}
              onClick={() => navigate(queuePath)}
            />
            <StatCard
              title="Cas critiques"
              value={stats.critical}
              subtitle={`${stats.urgent} urgents`}
              icon={AlertTriangle}
              color="#FF2D55"
              trend={-8}
              onClick={() => navigate(queuePath)}
            />
            <StatCard
              title="Taux d'adherence"
              value={`${kpiData.averageAdherence}%`}
              subtitle="Moyenne globale"
              icon={HeartPulse}
              color="#30D158"
              trend={3}
              onClick={() => navigate(adherencePath)}
            />
            <StatCard
              title="Temps moyen"
              value={kpiData.averageWaitTime}
              subtitle="Attente en urgence"
              icon={Clock}
              color="#FF9500"
              onClick={() => navigate(queuePath)}
            />
          </>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl p-5" style={{ background: cardBg, backdropFilter: 'blur(16px)', border: '1px solid rgba(0,212,255,0.1)' }}>
          <div className="flex items-center justify-between mb-4">
            <h3 style={{ fontFamily: 'Syne', fontWeight: 700, color: textColor }}>Activite du service - 24h</h3>
            <span className="text-xs text-gray-500 flex items-center gap-1">
              <Activity size={12} color="#00D4FF" /> Temps reel
            </span>
          </div>

          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={activityData}>
              <defs>
                <linearGradient id="gradCyan" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00D4FF" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#00D4FF" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--surface-soft)" />
              <XAxis dataKey="time" tick={{ fill: '#8888AA', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#8888AA', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="patients" stroke="#00D4FF" strokeWidth={2} fill="url(#gradCyan)" name="Patients" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-2xl p-5" style={{ background: cardBg, backdropFilter: 'blur(16px)', border: '1px solid rgba(0,212,255,0.1)' }}>
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700, color: textColor }} className="mb-4">
            Distribution des priorites
          </h3>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={priorityDistribution} dataKey="value" cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3}>
                {priorityDistribution.map((entry, index) => (
                  <Cell key={index} fill={entry.color} opacity={0.9} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {priorityDistribution.map((item, index) => (
              <div key={index} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: item.color }} />
                  <span className="text-gray-400">{item.name}</span>
                </div>
                <span className="font-bold" style={{ fontFamily: 'JetBrains Mono', color: item.color }}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 style={{ fontFamily: 'Syne', fontWeight: 700, color: textColor }}>Patients prioritaires</h3>
            {canAccess(ROUTE_ACCESS.queue) && (
              <Button variant="ghost" size="sm" onClick={() => navigate('/app/queue')}>
                Voir tout <ChevronRight size={12} />
              </Button>
            )}
          </div>
          <div className="space-y-3">
            {loading
              ? [...Array(3)].map((_, index) => <PatientCardSkeleton key={index} />)
              : topPatients.map((patient) => <PatientCard key={patient.id} patient={patient} showVitals={false} />)}
          </div>
        </div>

        <div className="rounded-2xl p-5" style={{ background: cardBg, backdropFilter: 'blur(16px)', border: '1px solid rgba(0,212,255,0.1)' }}>
          <div className="flex items-center justify-between mb-4">
            <h3 style={{ fontFamily: 'Syne', fontWeight: 700, color: textColor }}>Adherence therapeutique - 7j</h3>
            {canAccess(ROUTE_ACCESS.therapeutic) && (
              <Button variant="ghost" size="sm" onClick={() => navigate('/app/therapeutic')}>
                Detail <ChevronRight size={12} />
              </Button>
            )}
          </div>

          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={adherenceTrendData} barSize={20}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--surface-soft)" />
              <XAxis dataKey="date" tick={{ fill: '#8888AA', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis domain={[60, 100]} tick={{ fill: '#8888AA', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="global" name="Adherence %" fill="#00D4FF" radius={[4, 4, 0, 0]} opacity={0.85} />
              <Bar dataKey="target" name="Objectif %" fill="var(--border-strong)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>

          <div className="grid grid-cols-3 gap-3 mt-4">
            {[
              { label: 'Alertes actives', value: activeAlerts.length, color: '#FF2D55' },
              { label: 'Personnel', value: kpiData.staffOnDuty, color: '#00D4FF' },
              { label: 'Occupation lits', value: `${kpiData.bedOccupancy}%`, color: '#BF5AF2' },
            ].map((item, index) => (
              <div key={index} className="text-center p-2 rounded-xl" style={{ background: `${item.color}10`, border: `1px solid ${item.color}20` }}>
                <div className="text-lg font-bold" style={{ fontFamily: 'Syne', color: item.color }}>{item.value}</div>
                <div className="text-[9px] text-gray-500">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {quickActions.length > 0 && (
        <div className="rounded-2xl p-5" style={{ background: cardBg, backdropFilter: 'blur(16px)', border: '1px solid rgba(0,212,255,0.1)' }}>
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700, color: textColor }} className="mb-4">Actions rapides</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {quickActions.map((action, index) => (
              <button
                key={index}
                onClick={() => navigate(action.path)}
                className="flex flex-col items-center gap-2 p-4 rounded-xl transition-all hover:scale-[1.03] text-center"
                style={{ background: `${action.color}10`, border: `1px solid ${action.color}20` }}
              >
                <action.icon size={22} color={action.color} />
                <span className="text-xs font-semibold" style={{ color: isDark ? '#E8ECF4' : '#0A1628' }}>{action.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
