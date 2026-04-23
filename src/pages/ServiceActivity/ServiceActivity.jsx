/**
 * MediSmart - Service Activity
 * Dynamic activity feed and charts from backend analytics endpoints.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import {
  Activity, UserPlus, Bell, Heart,
  Stethoscope, RefreshCw, Users,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Button } from '../../components/common/Button.jsx';
import useAppStore from '../../store/appStore.js';
import usePatients from '../../hooks/usePatients.js';
import { analyticsService } from '../../services/analyticsService.js';
import { getPriorityConfig } from '../../utils/helpers.js';

const HOURLY_FALLBACK = [
  { heure: '08h', admissions: 0, constantes: 0, prescriptions: 0, alertes: 0 },
  { heure: '09h', admissions: 0, constantes: 0, prescriptions: 0, alertes: 0 },
  { heure: '10h', admissions: 0, constantes: 0, prescriptions: 0, alertes: 0 },
  { heure: '11h', admissions: 0, constantes: 0, prescriptions: 0, alertes: 0 },
  { heure: '12h', admissions: 0, constantes: 0, prescriptions: 0, alertes: 0 },
  { heure: '13h', admissions: 0, constantes: 0, prescriptions: 0, alertes: 0 },
];

const INITIAL_EVENTS = [
  {
    id: 'init-1',
    time: '--:--',
    type: 'info',
    eventType: 'INIT',
    msg: 'Connexion aux donnees analytiques...',
    detail: 'Chargement en cours',
  },
];

const EVENT_STYLE = {
  admission: { icon: UserPlus, color: '#00D4FF' },
  vitals: { icon: Activity, color: '#30D158' },
  alert: { icon: Bell, color: '#FF2D55' },
  warning: { icon: Bell, color: '#FF9500' },
  auth: { icon: Heart, color: '#BF5AF2' },
  info: { icon: Activity, color: '#8888AA' },
};

const TT = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass rounded-xl px-3 py-2 text-xs">
      <p className="text-gray-400 mb-1">{label}</p>
      {payload.map((entry, index) => (
        <p key={index} style={{ color: entry.color }}>
          {entry.name}: <strong>{entry.value}</strong>
        </p>
      ))}
    </div>
  );
};

export default function ServiceActivity() {
  const { isDark } = useAppStore();
  const { patients } = usePatients();

  const [events, setEvents] = useState(INITIAL_EVENTS);
  const [hourlyBreakdown, setHourlyBreakdown] = useState(HOURLY_FALLBACK);
  const [alertsActive, setAlertsActive] = useState(0);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [refreshCount, setRefreshCount] = useState(0);

  const loadData = useCallback(async () => {
    const data = await analyticsService.getServiceActivity();
    setEvents(data?.events?.length ? data.events : INITIAL_EVENTS);
    setHourlyBreakdown(data?.hourlyBreakdown?.length ? data.hourlyBreakdown : HOURLY_FALLBACK);
    setAlertsActive(Number(data?.alertsActive || 0));
    setLastUpdate(new Date());
    setRefreshCount((count) => count + 1);
  }, []);

  useEffect(() => {
    let mounted = true;

    const run = async () => {
      try {
        if (!mounted) return;
        await loadData();
      } catch {
        if (!mounted) return;
        setLastUpdate(new Date());
      }
    };

    run();
    const interval = setInterval(run, 20000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, [loadData]);

  const c = isDark;
  const cardBg = c ? 'var(--surface)' : 'var(--surface-elevated)';
  const border = c ? 'rgba(0,212,255,0.1)' : 'rgba(10,37,64,0.1)';
  const text = c ? '#E8ECF4' : '#0A1628';
  const sub = '#6B7280';

  const priorityCounts = useMemo(
    () => ({
      CRITIQUE: patients.filter((p) => p.priorityLevel === 'CRITIQUE').length,
      URGENT: patients.filter((p) => p.priorityLevel === 'URGENT').length,
      'SEMI-URGENT': patients.filter((p) => p.priorityLevel === 'SEMI-URGENT').length,
      'NON-URGENT': patients.filter((p) => p.priorityLevel === 'NON-URGENT').length,
    }),
    [patients]
  );

  const currentHour = hourlyBreakdown[hourlyBreakdown.length - 1] || {
    admissions: 0,
    constantes: 0,
    prescriptions: 0,
    alertes: 0,
  };

  const actionsThisHour =
    Number(currentHour.admissions || 0) +
    Number(currentHour.constantes || 0) +
    Number(currentHour.prescriptions || 0) +
    Number(currentHour.alertes || 0);

  return (
    <div className="space-y-5 pb-6">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <PageHeader
          title="Activite du Service"
          subtitle="Flux d'activite en temps reel depuis la base de donnees"
          badge={{ text: 'LIVE', color: '#30D158' }}
        />

        <div className="flex items-center gap-3">
          <span className="text-xs" style={{ color: sub }}>
            Maj : {lastUpdate.toLocaleTimeString('fr-TN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
          <Button
            icon={RefreshCw}
            variant="secondary"
            size="sm"
            onClick={async () => {
              try {
                await loadData();
              } catch {
                setLastUpdate(new Date());
              }
            }}
          >
            Rafraichir
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Patients en salle', value: patients.length, icon: Users, color: '#00D4FF', trend: 'Donnees MySQL' },
          { label: 'Cas critiques', value: priorityCounts.CRITIQUE, icon: Bell, color: '#FF2D55', trend: 'Priorite haute' },
          { label: 'Actions cette heure', value: actionsThisHour, icon: Activity, color: '#30D158', trend: `${refreshCount} maj` },
          { label: 'Alertes actives', value: alertsActive, icon: Bell, color: '#FF9500', trend: 'Regles cliniques' },
        ].map((kpi, index) => (
          <div
            key={index}
            className="rounded-2xl p-4"
            style={{ background: cardBg, border: `1px solid ${kpi.color}20`, backdropFilter: 'blur(16px)' }}
          >
            <div className="flex items-center justify-between mb-2">
              <kpi.icon size={16} color={kpi.color} />
              <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: kpi.color }} />
            </div>
            <div className="text-2xl font-bold" style={{ fontFamily: 'Syne', color: kpi.color }}>{kpi.value}</div>
            <div className="text-xs font-semibold mt-0.5" style={{ color: text }}>{kpi.label}</div>
            <div className="text-[10px] mt-0.5" style={{ color: sub }}>{kpi.trend}</div>
          </div>
        ))}
      </div>

      <div
        className="rounded-2xl p-4 flex items-center gap-4 flex-wrap"
        style={{ background: cardBg, border: `1px solid ${border}`, backdropFilter: 'blur(16px)' }}
      >
        <span className="text-xs font-bold uppercase tracking-wider flex-shrink-0" style={{ color: sub }}>
          Distribution en temps reel :
        </span>
        {Object.entries(priorityCounts).map(([level, count]) => {
          const cfg = getPriorityConfig(level);
          return (
            <div key={level} className="flex items-center gap-2">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${cfg.class}`}>{level}</span>
              <span className="font-bold text-sm" style={{ fontFamily: 'Syne', color: cfg.color }}>{count}</span>
            </div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <div
          className="lg:col-span-2 rounded-2xl p-5"
          style={{ background: cardBg, border: `1px solid ${border}`, backdropFilter: 'blur(16px)' }}
        >
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700, color: text, fontSize: 15 }} className="mb-4">
            Repartition des actions par heure
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={hourlyBreakdown}>
              <defs>
                {[{ id: 'gAdm', color: '#00D4FF' }, { id: 'gCst', color: '#30D158' }, { id: 'gPrx', color: '#BF5AF2' }, { id: 'gAlt', color: '#FF2D55' }].map((g) => (
                  <linearGradient key={g.id} id={g.id} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={g.color} stopOpacity={0.25} />
                    <stop offset="100%" stopColor={g.color} stopOpacity={0} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--surface-soft)" />
              <XAxis dataKey="heure" tick={{ fill: '#8888AA', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#8888AA', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<TT />} />
              <Area type="monotone" dataKey="admissions" name="Admissions" stroke="#00D4FF" strokeWidth={2} fill="url(#gAdm)" />
              <Area type="monotone" dataKey="constantes" name="Constantes" stroke="#30D158" strokeWidth={2} fill="url(#gCst)" />
              <Area type="monotone" dataKey="prescriptions" name="Prescriptions" stroke="#BF5AF2" strokeWidth={2} fill="url(#gPrx)" />
              <Area type="monotone" dataKey="alertes" name="Alertes" stroke="#FF2D55" strokeWidth={2} fill="url(#gAlt)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div
          className="rounded-2xl overflow-hidden"
          style={{ background: cardBg, border: `1px solid ${border}`, backdropFilter: 'blur(16px)' }}
        >
          <div className="p-4 border-b flex items-center justify-between" style={{ borderColor: border }}>
            <h3 style={{ fontFamily: 'Syne', fontWeight: 700, color: text, fontSize: 14 }}>
              Flux d'activite en direct
            </h3>
            <div className="flex items-center gap-1.5 text-[10px] font-semibold" style={{ color: '#30D158' }}>
              <div className="w-1.5 h-1.5 rounded-full bg-[#30D158] animate-pulse" />
              LIVE
            </div>
          </div>
          <div className="overflow-y-auto" style={{ maxHeight: 360 }}>
            {events.map((ev, index) => {
              const style = EVENT_STYLE[ev.type] || EVENT_STYLE.info;
              const Icon = style.icon;
              return (
                <div
                  key={ev.id || index}
                  className="flex items-start gap-3 p-3 transition-all"
                  style={{
                    borderBottom: `1px solid ${border}`,
                    background: index === 0 ? `${style.color}08` : 'transparent',
                  }}
                >
                  <div
                    className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                    style={{ background: `${style.color}15`, border: `1px solid ${style.color}30` }}
                  >
                    <Icon size={13} color={style.color} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold leading-snug" style={{ color: text }}>{ev.msg}</p>
                    <p className="text-[10px] mt-0.5" style={{ color: sub }}>{ev.detail}</p>
                  </div>
                  <span className="text-[9px] font-mono flex-shrink-0 mt-0.5" style={{ color: sub }}>{ev.time}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div
        className="rounded-2xl p-5"
        style={{ background: cardBg, border: `1px solid ${border}`, backdropFilter: 'blur(16px)' }}
      >
        <div className="flex items-center gap-2 mb-4">
          <Stethoscope size={16} color="#00D4FF" />
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700, color: text, fontSize: 15 }}>
            Patients par salle - statut actuel
          </h3>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {patients.map((patient) => {
            const cfg = getPriorityConfig(patient.priorityLevel);
            return (
              <div
                key={patient.id}
                className="flex items-center gap-3 p-3 rounded-xl"
                style={{ background: `${cfg.color}08`, border: `1px solid ${cfg.color}20` }}
              >
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0"
                  style={{ background: `${cfg.color}15`, color: cfg.color }}
                >
                  {patient.firstName?.[0]}{patient.lastName?.[0]}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold truncate" style={{ color: text }}>
                    {patient.firstName} {patient.lastName}
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${cfg.class}`}>{patient.priorityLevel}</span>
                    <span className="text-[9px]" style={{ color: sub }}>{patient.room}</span>
                  </div>
                </div>

                <div className="text-right flex-shrink-0">
                  <div className="text-[10px] font-mono" style={{ color: sub }}>attente</div>
                  <div className="text-xs font-bold font-mono" style={{ color: cfg.color }}>{patient.waitTime}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
