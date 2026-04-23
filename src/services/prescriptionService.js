import { http } from './api.js';

const toNumber = (value, fallback = 0) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

const parsePercent = (value, fallback = 0) => {
  if (typeof value === 'number') return Math.max(0, Math.min(100, Math.round(value)));
  const n = Number(String(value || '').replace('%', '').trim());
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(100, Math.round(n)));
};

const pad = (value) => String(value).padStart(2, '0');

const formatTime = (isoLike) => {
  if (!isoLike) return '--:--';
  const d = new Date(isoLike);
  if (Number.isNaN(d.getTime())) return '--:--';
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const formatDayLabel = (date) =>
  date.toLocaleDateString('fr-TN', {
    day: '2-digit',
    month: 'short',
  });

const isSameDay = (left, right) =>
  left.getFullYear() === right.getFullYear() &&
  left.getMonth() === right.getMonth() &&
  left.getDate() === right.getDate();

const parseFrequencySlots = (frequency) => {
  const f = String(frequency || '').toLowerCase();
  if (f.includes('4h')) return 6;
  if (f.includes('6h')) return 4;
  if (f.includes('8h')) return 3;
  if (f.includes('12h')) return 2;
  if (f.includes('3x')) return 3;
  if (f.includes('2x')) return 2;
  if (f.includes('1x') || f.includes('jour')) return 1;
  return 2;
};

const buildPlannedIntakesForToday = (frequency) => {
  const slots = parseFrequencySlots(frequency);
  const startHour = 8;
  const gap = Math.max(1, Math.floor(12 / Math.max(1, slots - 1)));
  const now = new Date();
  now.setSeconds(0, 0);

  return Array.from({ length: slots }, (_, index) => {
    const planned = new Date(now);
    planned.setHours(startHour + index * gap, 0, 0, 0);

    return {
      id: `planned-${index + 1}`,
      time: formatTime(planned.toISOString()),
      taken: false,
      takenAt: null,
      plannedAt: planned.toISOString(),
      reason: null,
    };
  });
};

const mapIntake = (intake, index = 0) => {
  const plannedAt = intake?.dateHeurePrevue || intake?.dateHeureReelle || null;
  const takenAt = intake?.dateHeureReelle || null;

  return {
    id: String(intake?.id ?? `intake-${index + 1}`),
    time: formatTime(plannedAt),
    taken: !!intake?.estPrise,
    takenAt: takenAt ? formatTime(takenAt) : null,
    plannedAt,
    reason: intake?.motifNonPrise || null,
  };
};

const buildTodayIntakes = (rawIntakes, frequency) => {
  const now = new Date();
  const todays = (rawIntakes || [])
    .map((intake, index) => mapIntake(intake, index))
    .filter((intake) => {
      if (!intake.plannedAt) return false;
      const d = new Date(intake.plannedAt);
      if (Number.isNaN(d.getTime())) return false;
      return isSameDay(d, now);
    })
    .sort((a, b) => new Date(a.plannedAt).getTime() - new Date(b.plannedAt).getTime());

  if (todays.length > 0) return todays;
  return buildPlannedIntakesForToday(frequency);
};

const buildAdherenceData = (rawIntakes, fallbackRate = 100) => {
  const byDate = new Map();

  (rawIntakes || []).forEach((entry) => {
    const plannedAt = entry?.dateHeurePrevue || entry?.dateHeureReelle;
    if (!plannedAt) return;

    const d = new Date(plannedAt);
    if (Number.isNaN(d.getTime())) return;

    const key = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    if (!byDate.has(key)) byDate.set(key, { total: 0, taken: 0, date: new Date(d) });

    const bucket = byDate.get(key);
    bucket.total += 1;
    if (entry?.estPrise) bucket.taken += 1;
  });

  const days = [];
  for (let i = 6; i >= 0; i -= 1) {
    const day = new Date();
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() - i);

    const key = `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`;
    const bucket = byDate.get(key);

    const rate = bucket
      ? Math.round((bucket.taken * 100) / Math.max(1, bucket.total))
      : toNumber(fallbackRate, 100);

    days.push({
      date: formatDayLabel(day),
      rate: Math.max(0, Math.min(100, rate)),
    });
  }

  return days;
};

const mapPrescription = ({ raw, patient, intakes, adherence }) => ({
  id: String(raw?.id ?? ''),
  patientId: String(patient?.id ?? ''),
  patientName: `${patient?.firstName || ''} ${patient?.lastName || ''}`.trim(),
  medication: raw?.medicament || '---',
  dosage: raw?.posologie || '---',
  route: 'PO',
  frequency: raw?.frequence || 'Non precisee',
  prescribedBy: raw?.medecin
    ? `Dr. ${raw.medecin?.prenom || ''} ${raw.medecin?.nom || ''}`.trim()
    : 'Medecin',
  prescribedAt: raw?.dateDebut ? `${raw.dateDebut}T08:00:00` : new Date().toISOString(),
  startDate: raw?.dateDebut || '',
  endDate: raw?.dateFin || '',
  adherenceData: buildAdherenceData(intakes, adherence.rate7d),
  dailyIntakes: buildTodayIntakes(intakes, raw?.frequence),
  adherenceRate7d: adherence.rate7d,
  adherenceRate30d: adherence.rate30d,
  status: raw?.actif ? 'ACTIVE' : 'INACTIVE',
  indication: raw?.instructions || 'Non precisee',
  notes: '',
});

const toPrescriptionPayload = (payload = {}) => {
  const now = new Date();
  const startDate = payload?.startDate || now.toISOString().slice(0, 10);

  const end = payload?.endDate
    ? new Date(`${payload.endDate}T00:00:00`)
    : new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const endDate = Number.isNaN(end.getTime())
    ? new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
    : end.toISOString().slice(0, 10);

  return {
    medicament: payload.medication || payload.medicament || '',
    posologie: payload.dosage || payload.posologie || '',
    frequence: payload.frequency || payload.frequence || '1x/jour',
    dateDebut: startDate,
    dateFin: endDate,
    instructions: payload.indication || payload.instructions || payload.notes || '',
    actif: true,
  };
};

const toIntakePayload = ({ plannedAt, taken, reason }) => {
  let planned = plannedAt ? new Date(plannedAt) : new Date();
  if (Number.isNaN(planned.getTime())) planned = new Date();

  return {
    dateHeurePrevue: planned.toISOString(),
    estPrise: !!taken,
    motifNonPrise: taken ? null : reason || 'Non precise',
  };
};

const getAdherenceForPatient = async (patientId) => {
  try {
    const data = await http.get(`/prises/adherence/${patientId}`);
    return {
      rate7d: parsePercent(data?.taux7jours, 100),
      rate30d: parsePercent(data?.taux30jours, 100),
      niveau7j: data?.niveau7j || 'BON',
      niveau30j: data?.niveau30j || 'BON',
    };
  } catch {
    return {
      rate7d: 100,
      rate30d: 100,
      niveau7j: 'BON',
      niveau30j: 'BON',
    };
  }
};

const getIntakesByPrescription = async (prescriptionId) => {
  try {
    return await http.get(`/prises/prescription/${prescriptionId}`);
  } catch {
    return [];
  }
};

export const prescriptionService = {
  async getByPatient(patient) {
    if (!patient?.id) return [];

    const [rawPrescriptions, adherence] = await Promise.all([
      http.get(`/prescriptions/patient/${patient.id}`),
      getAdherenceForPatient(patient.id),
    ]);

    const rows = await Promise.all(
      (rawPrescriptions || []).map(async (raw) => {
        const intakes = await getIntakesByPrescription(raw?.id);
        return mapPrescription({ raw, patient, intakes, adherence });
      })
    );

    return rows.sort((a, b) => new Date(b.prescribedAt).getTime() - new Date(a.prescribedAt).getTime());
  },

  async getAllForPatients(patients = []) {
    const rows = await Promise.all((patients || []).map((patient) => this.getByPatient(patient)));
    return rows.flat();
  },

  async create(patientId, payload) {
    const body = toPrescriptionPayload(payload);
    const created = await http.post(`/prescriptions?patientId=${patientId}`, body);
    return created;
  },

  async deactivate(prescriptionId) {
    return http.put(`/prescriptions/${prescriptionId}/desactiver`, {});
  },

  async recordIntake(prescriptionId, { plannedAt, taken, reason }) {
    const body = toIntakePayload({ plannedAt, taken, reason });
    return http.post(`/prises?prescriptionId=${prescriptionId}`, body);
  },

  async getAdherence(patientId) {
    return getAdherenceForPatient(patientId);
  },
};

export default prescriptionService;
