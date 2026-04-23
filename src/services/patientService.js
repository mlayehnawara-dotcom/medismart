import { http } from './api.js';
import { sortPatientsByPriority } from '../utils/scoring.js';
import { normalizePatientForm, validatePatientStep } from '../utils/validation.js';

let _patients = [];

const firstErrorMessage = (errors = {}) => {
  const entries = Object.entries(errors);
  if (!entries.length) return null;
  return entries[0][1];
};

const toNumber = (value, fallback = 0) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

const splitCsv = (value) => {
  if (!value || typeof value !== 'string') return [];
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
};

const parsePressure = (value) => {
  if (value == null || value === '') return 0;

  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return 0;
    return value > 30 ? Number((value / 10).toFixed(1)) : Number(value);
  }

  const raw = String(value).trim();
  if (!raw) return 0;

  if (raw.includes('/')) {
    const systolic = Number(raw.split('/')[0]);
    if (!Number.isFinite(systolic)) return 0;
    return Number((systolic / 10).toFixed(1));
  }

  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return 0;
  return parsed > 30 ? Number((parsed / 10).toFixed(1)) : parsed;
};

const formatPressure = (value) => {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return '';
  if (n <= 25) return `${Math.round(n * 10)}/80`;
  return `${Math.round(n)}/80`;
};

const mapPriorityLevel = (score) => {
  const s = toNumber(score, 0);
  if (s >= 80) return 'CRITIQUE';
  if (s >= 50) return 'URGENT';
  if (s >= 20) return 'SEMI-URGENT';
  return 'NON-URGENT';
};

const mapFrontendStatus = (status) => {
  if (status === 'EN_COURS') return 'EN_TRAITEMENT';
  if (status === 'SORTI') return 'SORTI';
  return 'EN_ATTENTE';
};

const mapBackendStatus = (status) => {
  if (!status) return 'EN_ATTENTE';
  if (status === 'EN_TRAITEMENT' || status === 'EN_COURS') return 'EN_COURS';
  if (status === 'SORTI') return 'SORTI';
  return 'EN_ATTENTE';
};

const toWaitTime = (dateArrivee) => {
  if (!dateArrivee) return '00:00';
  const arrivedMs = new Date(dateArrivee).getTime();
  if (Number.isNaN(arrivedMs)) return '00:00';
  const elapsed = Math.max(0, Math.floor((Date.now() - arrivedMs) / 60000));
  const h = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const m = String(elapsed % 60).padStart(2, '0');
  return `${h}:${m}`;
};

const parseRate = (value) => {
  if (typeof value === 'number') return Math.max(0, Math.min(100, Math.round(value)));
  const asNum = Number(String(value || '').replace('%', '').trim());
  if (!Number.isFinite(asNum)) return 100;
  return Math.max(0, Math.min(100, Math.round(asNum)));
};

const toFrontendPatient = (patient, extras = {}) => {
  const priorityScore = toNumber(patient?.scorePriorite, 0);
  const dateArrivee = patient?.dateArrivee || new Date().toISOString();

  return {
    id: String(patient?.id ?? extras.id ?? ''),
    firstName: patient?.prenom ?? extras.firstName ?? '',
    lastName: patient?.nom ?? extras.lastName ?? '',
    age: toNumber(patient?.age, extras.age ?? 0),
    gender: extras.gender ?? 'M',
    bloodType: extras.bloodType ?? '--',
    cin: extras.cin ?? '--',
    phone: extras.phone ?? '--',
    address: extras.address ?? '--',
    emergencyContact: extras.emergencyContact ?? { name: '--', relation: '--', phone: '--' },
    admissionTime: dateArrivee,
    room: extras.room ?? 'N/A',
    priorityLevel: mapPriorityLevel(priorityScore),
    priorityScore,
    scoreTrend: extras.scoreTrend ?? 'stable',
    chiefComplaint: patient?.motifConsultation ?? extras.chiefComplaint ?? patient?.symptomes ?? '',
    vitals: {
      hr: toNumber(patient?.pouls, null),
      bp: formatPressure(patient?.tension),
      spo2: toNumber(patient?.spo2, null),
      temp: toNumber(patient?.temperature, null),
      rr: extras?.vitals?.rr ?? null,
      gcs: toNumber(patient?.glasgow, null),
    },
    conditions: extras.conditions ?? splitCsv(patient?.antecedents),
    allergies: extras.allergies ?? [],
    adherenceRate: toNumber(extras.adherenceRate, 100),
    waitTime: toWaitTime(dateArrivee),
    status: mapFrontendStatus(patient?.statut),
    physician: extras.physician ?? 'N/A',
    nurse: extras.nurse ?? 'N/A',
    scoreBreakdown: extras.scoreBreakdown ?? { vitals: 0, symptoms: 0, history: 0, consciousness: 0 },
    overrideReason: patient?.motifSurclassement ?? extras.overrideReason ?? null,
    overriddenAt: extras.overriddenAt ?? null,
  };
};

const toBackendPatient = (payload = {}, existing = {}) => {
  const vitals = payload.vitals || {};
  const conditions =
    Array.isArray(payload.conditions) ? payload.conditions : splitCsv(payload.antecedents);

  const age = payload.age ?? existing.age ?? 0;
  const temperature = vitals.temp ?? payload.temperature ?? existing.temperature ?? 0;
  const pouls = vitals.hr ?? payload.pouls ?? existing.pouls ?? 0;
  const spo2 = vitals.spo2 ?? payload.spo2 ?? existing.spo2 ?? 0;
  const glasgow = vitals.gcs ?? payload.glasgow ?? existing.glasgow ?? 0;
  const tensionSource = vitals.bp ?? payload.tension ?? existing.tension ?? 0;

  return {
    nom: payload.lastName ?? payload.nom ?? existing.nom ?? '',
    prenom: payload.firstName ?? payload.prenom ?? existing.prenom ?? '',
    age: toNumber(age, 0),
    temperature: toNumber(temperature, 0),
    pouls: toNumber(pouls, 0),
    tension: parsePressure(tensionSource),
    spo2: toNumber(spo2, 0),
    glasgow: toNumber(glasgow, 0),
    motifConsultation: payload.chiefComplaint ?? payload.motifConsultation ?? existing.motifConsultation ?? '',
    antecedents: conditions.join(', '),
    symptomes: payload.chiefComplaint ?? payload.symptomes ?? existing.symptomes ?? '',
    statut: mapBackendStatus(payload.status ?? existing.statut),
  };
};

const mergePatientCache = (patient) => {
  const idx = _patients.findIndex((p) => String(p.id) === String(patient.id));
  if (idx === -1) _patients.push(patient);
  else _patients[idx] = patient;
};

const toFrontendForCreate = (createdBackendPatient, formData) =>
  toFrontendPatient(createdBackendPatient, {
    firstName: formData.firstName,
    lastName: formData.lastName,
    age: formData.age,
    gender: formData.gender,
    bloodType: formData.bloodType,
    cin: formData.cin,
    phone: formData.phone,
    address: formData.address,
    emergencyContact: formData.emergencyContact,
    chiefComplaint: formData.chiefComplaint,
    conditions: Array.isArray(formData.conditions) ? formData.conditions : splitCsv(formData.conditions),
    allergies: Array.isArray(formData.allergies) ? formData.allergies : splitCsv(formData.allergies),
    nurse: formData.nurse,
    adherenceRate: formData.adherenceRate ?? 100,
    scoreTrend: formData.scoreTrend ?? 'stable',
  });

const fetchAdherenceRate = async (patientId) => {
  try {
    const adherence = await http.get(`/prises/adherence/${patientId}`);
    return parseRate(adherence?.taux7jours);
  } catch {
    return 100;
  }
};

export const patientService = {
  async getAll() {
    const data = await http.get('/patients');

    const mapped = await Promise.all(
      (data || []).map(async (patient) => {
        const adherenceRate = await fetchAdherenceRate(patient?.id);
        return toFrontendPatient(patient, { adherenceRate });
      })
    );

    _patients = mapped;
    return sortPatientsByPriority(mapped);
  },

  async getById(id) {
    const data = await http.get(`/patients/${id}`);
    const adherenceRate = await fetchAdherenceRate(id);
    const mapped = toFrontendPatient(data, { adherenceRate });
    mergePatientCache(mapped);
    return mapped;
  },

  async create(formData) {
    const normalized = normalizePatientForm(formData);
    const errors = validatePatientStep(normalized, 3);
    const firstError = firstErrorMessage(errors);
    if (firstError) {
      throw new Error(firstError);
    }

    const payload = toBackendPatient(normalized);
    const created = await http.post('/patients', payload);
    const mapped = toFrontendForCreate(created, normalized);
    mergePatientCache(mapped);
    return mapped;
  },

  async updateVitals(patientId, vitals) {
    const validationProbe = {
      firstName: 'probe',
      lastName: 'probe',
      age: 30,
      cin: '',
      phone: '',
      emergencyContact: { phone: '' },
      chiefComplaint: 'probe',
      vitals: {
        hr: vitals?.hr ?? '',
        bp: vitals?.bp ?? '',
        spo2: vitals?.spo2 ?? '',
        temp: vitals?.temp ?? '',
        rr: vitals?.rr ?? '',
        gcs: vitals?.gcs ?? '',
      },
    };
    const vitalErrors = validatePatientStep(validationProbe, 2);
    const firstVitalError = firstErrorMessage(vitalErrors);
    if (firstVitalError) {
      throw new Error(firstVitalError);
    }

    const currentBackend = await http.get(`/patients/${patientId}`);
    const payload = toBackendPatient(
      {
        firstName: currentBackend.prenom,
        lastName: currentBackend.nom,
        age: currentBackend.age,
        chiefComplaint: currentBackend.motifConsultation,
        conditions: splitCsv(currentBackend.antecedents),
        status: mapFrontendStatus(currentBackend.statut),
        vitals,
      },
      currentBackend
    );

    const updatedBackend = await http.put(`/patients/${patientId}`, payload);
    const adherenceRate = await fetchAdherenceRate(patientId);
    const updated = toFrontendPatient(updatedBackend, { adherenceRate });
    mergePatientCache(updated);
    return updated;
  },

  async overridePriority(patientId, newLevel, reason) {
    const updatedBackend = await http.put(`/patients/${patientId}/override-priority`, {
      niveau: newLevel,
      motif: reason,
    });

    const existing = _patients.find((p) => String(p.id) === String(patientId));
    const updated = toFrontendPatient(updatedBackend, {
      ...(existing || {}),
      scoreTrend: 'up',
      overrideReason: reason,
      overriddenAt: new Date().toISOString(),
      adherenceRate: existing?.adherenceRate ?? 100,
    });

    mergePatientCache(updated);
    return updated;
  },
};

export default patientService;
