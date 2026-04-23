import { http } from './api.js';

let _alerts = [];

const normalizeType = (niveau) => {
  const upper = String(niveau || '').toUpperCase();
  if (upper === 'CRITICAL' || upper === 'WARNING' || upper === 'INFO') return upper;
  return 'INFO';
};

const formatTypeLabel = (typeAlerte) =>
  String(typeAlerte || 'ALERT')
    .replace(/_/g, ' ')
    .trim();

const toCategory = (typeAlerte) => {
  const key = String(typeAlerte || '').toUpperCase();
  if (key.includes('SPO2') || key.includes('BRADYCARDIE') || key.includes('HTA')) return 'VITALS';
  if (key.includes('SEPSIS') || key.includes('RESP')) return 'RESPIRATORY';
  if (key.includes('ADHERENCE')) return 'ADHERENCE';
  if (key.includes('CONSCIENCE')) return 'NEURO';
  if (key.includes('HYPERTHERMIE')) return 'FEVER';
  if (key.includes('ATTENTE')) return 'FLOW';
  return key ? key.split('_')[0] : 'GENERAL';
};

const parseRecommendations = (value) => {
  if (!value) return [];
  const raw = String(value).trim();
  if (!raw) return [];

  if (raw.includes(';')) {
    return raw
      .split(';')
      .map((v) => v.trim())
      .filter(Boolean);
  }

  if (raw.includes(' - ')) {
    return raw
      .split(' - ')
      .map((v) => v.trim())
      .filter(Boolean);
  }

  return [raw];
};

const mapBackendAlert = (alert) => {
  const message = alert?.message ? String(alert.message) : '';
  const title = message.includes(' - ') ? message.split(' - ')[0].trim() : formatTypeLabel(alert?.typeAlerte);
  const typeLabel = formatTypeLabel(alert?.typeAlerte);
  const patientName = alert?.patientNom || 'Patient inconnu';

  return {
    id: String(alert?.id ?? ''),
    patientId: alert?.patientId != null ? String(alert.patientId) : null,
    patientName,
    type: normalizeType(alert?.niveau),
    category: toCategory(alert?.typeAlerte),
    title: title || typeLabel || 'Alerte',
    message: message || typeLabel || 'Alerte detectee',
    triggeredAt: alert?.dateGeneration || new Date().toISOString(),
    acknowledgedAt: alert?.dateAcquittement || null,
    acknowledgedBy: alert?.acquitteParNom || null,
    status: alert?.estAcquittee ? 'ACKNOWLEDGED' : 'ACTIVE',
    ruleTriggered: alert?.reglesDeclenchees || typeLabel || '',
    recommendations: parseRecommendations(alert?.recommandations),
    severity: normalizeType(alert?.niveau) === 'CRITICAL' ? 10 : normalizeType(alert?.niveau) === 'WARNING' ? 6 : 2,
  };
};

const sortByDateDesc = (rows = []) =>
  [...rows].sort((a, b) => new Date(b.triggeredAt).getTime() - new Date(a.triggeredAt).getTime());

export const alertService = {
  async getAll({ includeAcknowledged = true } = {}) {
    const endpoint = includeAcknowledged ? '/alertes?includeAcknowledged=true' : '/alertes';
    const data = await http.get(endpoint);
    const mapped = sortByDateDesc((data || []).map(mapBackendAlert));
    _alerts = mapped;
    return mapped;
  },

  async getByPatient(patientId, { includeAcknowledged = true } = {}) {
    const data = await http.get(`/alertes/patient/${patientId}`);
    const mapped = sortByDateDesc((data || []).map(mapBackendAlert));
    return includeAcknowledged ? mapped : mapped.filter((a) => a.status === 'ACTIVE');
  },

  async acknowledge(alertId) {
    const data = await http.put(`/alertes/${alertId}/acquitter`, {});
    const mapped = mapBackendAlert(data);
    _alerts = _alerts.map((a) => (String(a.id) === String(mapped.id) ? mapped : a));
    return mapped;
  },
};

export default alertService;
