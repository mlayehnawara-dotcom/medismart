/**
 * MediSmart - Journal d'Audit
 * Backend-driven activity log built from analytics and alerts streams.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { FileText, Search, Download, Filter, RefreshCw, Shield, Activity, AlertTriangle, ChevronDown, Clock, Eye } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Button } from '../../components/common/Button.jsx';
import useAppStore from '../../store/appStore.js';
import { formatDateTime } from '../../utils/helpers.js';
import { downloadCsv } from '../../utils/exportUtils.js';
import { analyticsService } from '../../services/analyticsService.js';
import { alertService } from '../../services/alertService.js';

const ACTION_CONFIG = {
  ALERT_EVENT: { color: '#FF2D55', label: 'Alerte clinique', icon: AlertTriangle },
  WARNING_EVENT: { color: '#FF9500', label: 'Evenement warning', icon: AlertTriangle },
  ADMISSION_EVENT: { color: '#00D4FF', label: 'Admission patient', icon: Activity },
  INFO_EVENT: { color: '#8888AA', label: 'Evenement info', icon: Activity },
  ACKNOWLEDGE_ALERT: { color: '#30D158', label: 'Acquittement alerte', icon: Shield },
};

const FILTER_KEYS = ['TOUTES', 'ALERT_EVENT', 'WARNING_EVENT', 'ADMISSION_EVENT', 'ACKNOWLEDGE_ALERT', 'INFO_EVENT'];

const toIsoFromTodayTime = (timeString) => {
  if (!timeString) return new Date().toISOString();
  const match = String(timeString).match(/(\d{2}):(\d{2})/);
  if (!match) return new Date().toISOString();

  const d = new Date();
  d.setHours(Number(match[1]), Number(match[2]), 0, 0);
  return d.toISOString();
};

const mapServiceEventToLog = (event, index) => {
  const eventType = String(event?.type || '').toLowerCase();
  let action = 'INFO_EVENT';

  if (eventType === 'alert') action = 'ALERT_EVENT';
  else if (eventType === 'warning') action = 'WARNING_EVENT';
  else if (eventType === 'admission') action = 'ADMISSION_EVENT';

  return {
    id: `EV-${event?.id || index + 1}`,
    timestamp: toIsoFromTodayTime(event?.time),
    user: 'Systeme MediSmart',
    action,
    details: event?.msg || event?.detail || 'Evenement systeme',
    ipAddress: 'N/A',
  };
};

const mapAcknowledgedAlertToLog = (alert, index) => ({
  id: `AL-${alert?.id || index + 1}`,
  timestamp: alert?.acknowledgedAt || alert?.triggeredAt || new Date().toISOString(),
  user: alert?.acknowledgedBy || 'Utilisateur',
  action: 'ACKNOWLEDGE_ALERT',
  details: `${alert?.title || 'Alerte'} - ${alert?.patientName || 'Patient inconnu'}`,
  ipAddress: 'N/A',
});

export default function AuditLogs() {
  const { isDark } = useAppStore();
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('TOUTES');
  const [showFilters, setShowFilters] = useState(false);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const cardBg = isDark ? 'var(--surface)' : 'var(--surface-elevated)';
  const border = isDark ? 'rgba(0,212,255,0.1)' : 'rgba(10,37,64,0.1)';
  const text = isDark ? '#E8ECF4' : '#0A1628';
  const sub = '#6B7280';

  const loadLogs = useCallback(async () => {
    setLoading(true);
    try {
      const [activity, alerts] = await Promise.all([
        analyticsService.getServiceActivity(),
        alertService.getAll({ includeAcknowledged: true }),
      ]);

      const eventLogs = (activity?.events || []).map(mapServiceEventToLog);
      const ackLogs = (alerts || [])
        .filter((a) => a.status === 'ACKNOWLEDGED')
        .map(mapAcknowledgedAlertToLog);

      const merged = [...ackLogs, ...eventLogs].sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );

      setLogs(merged);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const filteredLogs = useMemo(
    () =>
      logs
        .filter((l) => actionFilter === 'TOUTES' || l.action === actionFilter)
        .filter((l) => {
          if (!search) return true;
          const q = search.toLowerCase();
          return l.user.toLowerCase().includes(q) || l.details.toLowerCase().includes(q) || l.ipAddress.toLowerCase().includes(q);
        }),
    [logs, search, actionFilter]
  );

  const handleExportCsv = () => {
    downloadCsv({
      filename: `medismart-audit-logs-${new Date().toISOString().slice(0, 10)}`,
      headers: [
        { key: 'id', label: 'ID' },
        { key: 'timestamp', label: 'Horodatage' },
        { key: 'user', label: 'Utilisateur' },
        { key: 'action', label: 'Action' },
        { key: 'actionLabel', label: 'Action Label' },
        { key: 'details', label: 'Details' },
        { key: 'ipAddress', label: 'IP Address' },
      ],
      rows: filteredLogs.map((log) => ({
        id: log.id,
        timestamp: formatDateTime(log.timestamp),
        user: log.user,
        action: log.action,
        actionLabel: ACTION_CONFIG[log.action]?.label || log.action,
        details: log.details,
        ipAddress: log.ipAddress,
      })),
    });
  };

  return (
    <div className="space-y-5 pb-6">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <PageHeader title="Journal d'Audit" subtitle="Traite en temps reel depuis les flux backend" badge={{ text: `${logs.length} entrees`, color: '#8888AA' }} />
        <div className="flex gap-2">
          <Button icon={RefreshCw} variant="secondary" size="sm" onClick={loadLogs} loading={loading}>Actualiser</Button>
          <Button icon={Download} variant="secondary" size="sm" onClick={handleExportCsv}>Exporter CSV</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Actions aujourd'hui", value: logs.length, color: '#00D4FF' },
          { label: 'Utilisateurs actifs', value: new Set(logs.map((l) => l.user)).size, color: '#30D158' },
          { label: 'Alertes', value: logs.filter((l) => l.action === 'ALERT_EVENT' || l.action === 'WARNING_EVENT').length, color: '#FF9500' },
          { label: 'Acquittements', value: logs.filter((l) => l.action === 'ACKNOWLEDGE_ALERT').length, color: '#FF2D55' },
        ].map((k, i) => (
          <div key={i} className="rounded-2xl p-4 text-center" style={{ background: cardBg, border: `1px solid ${k.color}20`, backdropFilter: 'blur(16px)' }}>
            <div className="text-2xl font-bold" style={{ fontFamily: 'Syne', color: k.color }}>{k.value}</div>
            <div className="text-xs mt-1" style={{ color: sub }}>{k.label}</div>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input className="input-field pl-10" placeholder="Rechercher par utilisateur, action..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <button onClick={() => setShowFilters(!showFilters)} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold" style={{ background: cardBg, border: `1px solid ${border}`, color: sub }}>
          <Filter size={14} /> Filtres
          <ChevronDown size={12} className={`transition-transform ${showFilters ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {showFilters && (
        <div className="flex flex-wrap gap-2">
          {FILTER_KEYS.map((f) => {
            const ac = ACTION_CONFIG[f];
            const isActive = actionFilter === f;
            return (
              <button
                key={f}
                onClick={() => setActionFilter(f)}
                className="px-3 py-1.5 rounded-full text-xs font-semibold transition-all"
                style={{
                  background: isActive ? `${ac?.color || '#00D4FF'}20` : 'var(--surface-soft)',
                  border: `1px solid ${isActive ? ac?.color || '#00D4FF' : 'var(--border-soft)'}`,
                  color: isActive ? ac?.color || '#00D4FF' : sub,
                }}
              >
                {f === 'TOUTES' ? 'Toutes les actions' : ac?.label || f}
              </button>
            );
          })}
        </div>
      )}

      <div className="text-xs" style={{ color: sub }}>
        {filteredLogs.length} entree(s)
        {(search || actionFilter !== 'TOUTES') && (
          <button onClick={() => { setSearch(''); setActionFilter('TOUTES'); }} className="underline ml-1" style={{ color: '#00D4FF' }}>
            Reinitialiser
          </button>
        )}
      </div>

      <div className="rounded-2xl overflow-hidden" style={{ background: cardBg, border: `1px solid ${border}`, backdropFilter: 'blur(16px)' }}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: `1px solid ${border}` }}>
                {['Horodatage', 'Utilisateur', 'Action', 'Details', 'IP'].map((h) => (
                  <th key={h} className="text-left py-3 px-4 text-[10px] font-bold uppercase tracking-widest" style={{ color: sub }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map((log) => {
                const ac = ACTION_CONFIG[log.action] || { color: '#8888AA', label: log.action, icon: FileText };
                const Icon = ac.icon;
                return (
                  <tr key={log.id} className="table-row-hover" style={{ borderBottom: `1px solid ${isDark ? 'var(--surface-soft)' : 'rgba(10,37,64,0.05)'}` }}>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        <Clock size={10} color={sub} />
                        <span style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: sub }}>{formatDateTime(log.timestamp)}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold" style={{ background: 'rgba(0,212,255,0.12)', color: '#00D4FF' }}>
                          {log.user.split(' ').map((w) => w[0]).slice(0, 2).join('')}
                        </div>
                        <span className="text-sm" style={{ color: text }}>{log.user}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        <Icon size={11} color={ac.color} />
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: `${ac.color}15`, color: ac.color }}>
                          {ac.label}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 max-w-xs">
                      <span className="text-xs text-gray-400">{log.details}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: '#555' }}>{log.ipAddress}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredLogs.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16" style={{ color: sub }}>
            <Eye size={36} className="mb-3 opacity-40" />
            <p className="text-sm">Aucune entree ne correspond aux filtres</p>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 text-xs" style={{ color: sub }}>
        <Shield size={11} />
        Les donnees de cette vue sont alimentees par les flux backend en temps reel.
      </div>
    </div>
  );
}
