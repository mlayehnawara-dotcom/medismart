/**
 * MediSmart - Analytics Page
 * Charts and KPIs loaded dynamically from backend analytics endpoints.
 */
import { useEffect, useState } from 'react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, ReferenceLine,
} from 'recharts';
import { Download } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { StatCard } from '../../components/common/StatCard.jsx';
import { Button } from '../../components/common/Button.jsx';
import useAppStore from '../../store/appStore.js';
import usePatients from '../../hooks/usePatients.js';
import { analyticsService } from '../../services/analyticsService.js';
import { downloadPdfReport } from '../../utils/exportUtils.js';

const TOOLTIP = ({ active, payload, label }) => {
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

export default function Analytics() {
  const { isDark } = useAppStore();
  const { patients, loading: patientsLoading } = usePatients();

  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [overview, setOverview] = useState({
    kpiData: {
      totalPatientsToday: 0,
      averageAdherence: 0,
      bedOccupancy: 0,
      systemUptime: 99.98,
    },
    activityData: [],
    adherenceTrendData: [],
    priorityDistribution: [],
    weeklyAdmissions: [],
  });

  useEffect(() => {
    let mounted = true;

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
          weeklyAdmissions: data?.weeklyAdmissions || [],
        });
      } finally {
        if (mounted) setAnalyticsLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, []);

  const { kpiData, activityData, adherenceTrendData, priorityDistribution, weeklyAdmissions } = overview;

  const cardBg = isDark ? 'var(--surface)' : 'var(--surface-elevated)';
  const isBusy = analyticsLoading || patientsLoading;

  const handleExportPdf = () => {
    const lines = [
      '=== KPIs ===',
      `Admissions (24h): ${kpiData.totalPatientsToday || 0}`,
      `Adherence globale: ${kpiData.averageAdherence || 0}%`,
      `Occupation lits: ${kpiData.bedOccupancy || 0}%`,
      `Uptime systeme: ${kpiData.systemUptime || 99.98}%`,
      '',
      '=== Distribution priorite ===',
      ...(priorityDistribution.length > 0
        ? priorityDistribution.map((item) => `${item.name}: ${item.value}`)
        : ['Aucune donnee']),
      '',
      '=== Admissions vs Sorties (7 jours) ===',
      ...(weeklyAdmissions.length > 0
        ? weeklyAdmissions.map((d) => `${d.day}: admis=${d.admis}, sortis=${d.sortis}`)
        : ['Aucune donnee']),
      '',
      '=== Adherence therapeutique (7 jours) ===',
      ...(adherenceTrendData.length > 0
        ? adherenceTrendData.map((d) => `${d.date}: ${d.global}%`)
        : ['Aucune donnee']),
      '',
      '=== Rapport patients (aujourd hui) ===',
      ...(patients.length > 0
        ? patients.map(
            (p) =>
              `${p.id} | ${p.firstName} ${p.lastName} | ${p.age} ans | ${p.priorityLevel} | Score=${p.priorityScore} | Adh=${p.adherenceRate}% | Attente=${p.waitTime} | ${String(p.status || '').replace('_', ' ')}`
          )
        : ['Aucun patient']),
    ];

    downloadPdfReport({
      filename: `medismart-rapport-kpi-${new Date().toISOString().slice(0, 10)}`,
      title: 'MediSmart - Rapport KPIs',
      lines,
    });
  };

  return (
    <div className="space-y-5 pb-6">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <PageHeader
          title="Rapports & KPIs"
          subtitle={
            isBusy
              ? 'Chargement des statistiques depuis MySQL...'
              : "Tableau de bord analytique de l'activite hospitaliere"
          }
        />
        <Button icon={Download} variant="secondary" onClick={handleExportPdf}>
          Exporter PDF
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Admissions (24h)" value={kpiData.totalPatientsToday || 0} color="#00D4FF" trend={12} />
        <StatCard title="Adherence globale" value={`${kpiData.averageAdherence || 0}%`} color="#30D158" trend={3} />
        <StatCard title="Occupation lits" value={`${kpiData.bedOccupancy || 0}%`} color="#BF5AF2" />
        <StatCard title="Uptime systeme" value={`${kpiData.systemUptime || 99.98}%`} color="#FF9500" trend={0.01} />
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-2xl p-5" style={{ background: cardBg, border: '1px solid rgba(0,212,255,0.1)', backdropFilter: 'blur(16px)' }}>
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700 }} className="mb-4">Activite du service - 24h</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={activityData}>
              <defs>
                <linearGradient id="ga" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00D4FF" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#00D4FF" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--surface-soft)" />
              <XAxis dataKey="time" tick={{ fill: '#8888AA', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#8888AA', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<TOOLTIP />} />
              <Area type="monotone" dataKey="patients" stroke="#00D4FF" strokeWidth={2} fill="url(#ga)" name="Patients" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-2xl p-5" style={{ background: cardBg, border: '1px solid rgba(0,212,255,0.1)', backdropFilter: 'blur(16px)' }}>
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700 }} className="mb-4">Distribution par priorite</h3>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={priorityDistribution} dataKey="value" cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3}>
                {priorityDistribution.map((entry, index) => (
                  <Cell key={index} fill={entry.color} opacity={0.9} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#0E1630', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 8 }} />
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

      <div className="grid lg:grid-cols-2 gap-5">
        <div className="rounded-2xl p-5" style={{ background: cardBg, border: '1px solid rgba(0,212,255,0.1)', backdropFilter: 'blur(16px)' }}>
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700 }} className="mb-4">Admissions vs Sorties - 7 jours</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={weeklyAdmissions} barSize={14}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--surface-soft)" />
              <XAxis dataKey="day" tick={{ fill: '#8888AA', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#8888AA', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<TOOLTIP />} />
              <Legend wrapperStyle={{ fontSize: 11, color: '#8888AA' }} />
              <Bar dataKey="admis" name="Admis" fill="#00D4FF" radius={[4, 4, 0, 0]} opacity={0.85} />
              <Bar dataKey="sortis" name="Sortis" fill="#30D158" radius={[4, 4, 0, 0]} opacity={0.7} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-2xl p-5" style={{ background: cardBg, border: '1px solid rgba(0,212,255,0.1)', backdropFilter: 'blur(16px)' }}>
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700 }} className="mb-4">Adherence therapeutique - 7j</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={adherenceTrendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--surface-soft)" />
              <XAxis dataKey="date" tick={{ fill: '#8888AA', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis domain={[60, 100]} tick={{ fill: '#8888AA', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<TOOLTIP />} />
              <ReferenceLine y={85} stroke="#30D158" strokeDasharray="4 4" label={{ value: 'Objectif 85%', fill: '#30D158', fontSize: 10 }} />
              <Line type="monotone" dataKey="global" stroke="#00D4FF" strokeWidth={2.5} dot={{ fill: '#00D4FF', r: 3 }} name="Adherence %" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl p-5" style={{ background: cardBg, border: '1px solid rgba(0,212,255,0.1)', backdropFilter: 'blur(16px)' }}>
        <h3 style={{ fontFamily: 'Syne', fontWeight: 700 }} className="mb-4">Rapport patients - Aujourd'hui</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10">
                {['ID', 'Patient', 'Age', 'Priorite', 'Score', 'Adherence', 'Attente', 'Statut'].map((header) => (
                  <th key={header} className="text-left text-xs text-gray-500 font-semibold py-2 pr-4 uppercase tracking-wide">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {patients.map((p) => (
                <tr key={p.id} className="table-row-hover border-b border-white/5">
                  <td className="py-2.5 pr-4 text-xs" style={{ fontFamily: 'JetBrains Mono', color: '#00D4FF' }}>{p.id}</td>
                  <td className="py-2.5 pr-4 font-semibold">{p.firstName} {p.lastName}</td>
                  <td className="py-2.5 pr-4 text-gray-400">{p.age} ans</td>
                  <td className="py-2.5 pr-4">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        p.priorityLevel === 'CRITIQUE'
                          ? 'badge-critical'
                          : p.priorityLevel === 'URGENT'
                            ? 'badge-urgent'
                            : p.priorityLevel === 'SEMI-URGENT'
                              ? 'badge-semi'
                              : 'badge-non-urgent'
                      }`}
                    >
                      {p.priorityLevel}
                    </span>
                  </td>
                  <td className="py-2.5 pr-4 font-bold" style={{ fontFamily: 'JetBrains Mono', color: p.priorityScore >= 80 ? '#FF2D55' : p.priorityScore >= 60 ? '#FF9500' : '#00D4FF' }}>
                    {p.priorityScore}
                  </td>
                  <td className="py-2.5 pr-4" style={{ color: p.adherenceRate >= 90 ? '#30D158' : p.adherenceRate >= 75 ? '#FF9500' : '#FF2D55', fontFamily: 'JetBrains Mono', fontWeight: 700 }}>
                    {p.adherenceRate}%
                  </td>
                  <td className="py-2.5 pr-4 text-gray-400" style={{ fontFamily: 'JetBrains Mono' }}>{p.waitTime}</td>
                  <td className="py-2.5">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${p.status === 'EN_TRAITEMENT' ? 'bg-[#30D15820] text-[#30D158]' : 'bg-white/8 text-gray-400'}`}>
                      {String(p.status || '').replace('_', ' ')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
