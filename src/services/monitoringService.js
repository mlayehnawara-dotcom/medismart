import { http } from './api.js';

const nowIso = () => new Date().toISOString();

const safeMessage = (error) => {
  if (!error) return 'Erreur inconnue';
  if (typeof error?.message === 'string' && error.message.trim()) return error.message;
  return 'Erreur de connexion';
};

const timed = async (label, endpoint, run) => {
  const started = performance.now();
  try {
    const data = await run();
    const elapsed = Math.round(performance.now() - started);
    return {
      label,
      endpoint,
      ok: true,
      latencyMs: elapsed,
      data,
      checkedAt: nowIso(),
    };
  } catch (error) {
    const elapsed = Math.round(performance.now() - started);
    return {
      label,
      endpoint,
      ok: false,
      latencyMs: elapsed,
      error: safeMessage(error),
      checkedAt: nowIso(),
    };
  }
};

const toStatus = (result) => {
  if (!result?.ok) return 'error';
  if ((result?.latencyMs || 0) > 250) return 'warning';
  return 'ok';
};

const toService = (result, version = 'live') => ({
  name: result.label,
  status: toStatus(result),
  uptime: result.ok ? '100%' : 'N/A',
  latency: result.ok ? `${result.latencyMs}ms` : 'N/A',
  version,
  error: result.ok ? null : result.error,
  endpoint: result.endpoint,
});

const normalizeEvents = (events = []) =>
  events
    .slice(0, 12)
    .map((event, index) => ({
      id: event?.id || `ev-${index + 1}`,
      time: event?.time || '--:--',
      type: event?.type || 'info',
      msg: event?.msg || event?.detail || 'Evenement systeme',
      detail: event?.detail || '',
    }));

const buildLatencyRows = (results) =>
  results.map((row) => ({
    endpoint: row.endpoint,
    avg: row.ok ? row.latencyMs : 0,
    p99: row.ok ? Math.round(row.latencyMs * 1.8) : 0,
    status: row.ok ? 'ok' : 'error',
  }));

export const monitoringService = {
  async getSnapshot() {
    const checks = await Promise.all([
      timed('API Patients', '/api/patients', () => http.get('/patients')),
      timed('Service Alertes', '/api/alertes', () => http.get('/alertes?includeAcknowledged=false')),
      timed('Analytics Overview', '/api/analytics/overview', () => http.get('/analytics/overview')),
      timed('Service Activity', '/api/analytics/service-activity', () => http.get('/analytics/service-activity')),
      timed('Gestion Utilisateurs', '/api/admin/users', () => http.get('/admin/users')),
    ]);

    const overviewResult = checks.find((row) => row.endpoint === '/api/analytics/overview');
    const activityResult = checks.find((row) => row.endpoint === '/api/analytics/service-activity');
    const patientsResult = checks.find((row) => row.endpoint === '/api/patients');

    const overview = overviewResult?.ok ? overviewResult.data : null;
    const activity = activityResult?.ok ? activityResult.data : null;
    const patients = patientsResult?.ok ? patientsResult.data : [];

    const services = checks.map((row) => toService(row));

    return {
      checkedAt: nowIso(),
      services,
      latencyData: buildLatencyRows(checks),
      recentEvents: normalizeEvents(activity?.events || []),
      kpis: {
        alertsActive: Number(activity?.alertsActive || overview?.kpiData?.alertsActive || 0),
        staffOnDuty: Number(overview?.kpiData?.staffOnDuty || 0),
        patientCount: Array.isArray(patients) ? patients.length : 0,
        averageWaitTime: overview?.kpiData?.averageWaitTime || '00:00',
        systemUptime: Number(overview?.kpiData?.systemUptime || 0),
      },
    };
  },
};

export default monitoringService;
