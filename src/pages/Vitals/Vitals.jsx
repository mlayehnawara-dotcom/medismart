/**
 * MediSmart - Vitals Page
 * Saisie des constantes vitales avec validation et recalcul de score.
 */
import { useState } from 'react';
import { Activity, Search, CheckCircle2, AlertTriangle } from 'lucide-react';
import { VitalSign } from '../../components/medical/VitalSign.jsx';
import { ScoreRing } from '../../components/medical/ScoreRing.jsx';
import { PriorityBadge } from '../../components/medical/PriorityBadge.jsx';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Button } from '../../components/common/Button.jsx';
import usePatients from '../../hooks/usePatients.js';
import useAppStore from '../../store/appStore.js';
import { calculatePriorityScore, checkCriticalVitals } from '../../utils/scoring.js';
import {
  sanitizeBloodPressureInput,
  sanitizeDecimal,
  sanitizeDigits,
  validatePatientStep,
} from '../../utils/validation.js';

export default function Vitals() {
  const { patients, updateVitals } = usePatients();
  const { isDark } = useAppStore();

  const [selectedId, setSelectedId] = useState(patients[0]?.id || null);
  const [vitals, setVitals] = useState({ hr: '', bp: '', spo2: '', temp: '', rr: '', gcs: '' });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [search, setSearch] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  const patient = patients.find((p) => p.id === selectedId);

  const clearFieldError = (path) => {
    setErrors((prev) => {
      if (!prev[path]) return prev;
      const next = { ...prev };
      delete next[path];
      return next;
    });
  };

  const sanitizeVitalInput = (key, value) => {
    if (key === 'bp') return sanitizeBloodPressureInput(value);
    if (key === 'temp') return sanitizeDecimal(value, 4);
    if (key === 'rr') return sanitizeDigits(value, 2);
    if (key === 'gcs') return sanitizeDigits(value, 2);
    if (key === 'hr') return sanitizeDigits(value, 3);
    if (key === 'spo2') return sanitizeDigits(value, 3);
    return value;
  };

  const setV = (key, value) => {
    clearFieldError(`vitals.${key}`);
    setFormError('');
    setVitals((prev) => ({ ...prev, [key]: sanitizeVitalInput(key, value) }));
    setSaved(false);
  };

  const parsedVitals = {
    hr: vitals.hr ? +vitals.hr : null,
    spo2: vitals.spo2 ? +vitals.spo2 : null,
    temp: vitals.temp ? +vitals.temp : null,
    rr: vitals.rr ? +vitals.rr : null,
    bp: vitals.bp || null,
    gcs: vitals.gcs ? +vitals.gcs : null,
  };

  const liveScore = patient
    ? calculatePriorityScore({
      vitals: parsedVitals,
      chiefComplaint: patient.chiefComplaint,
      conditions: patient.conditions,
      allergies: patient.allergies,
      age: patient.age,
      gcs: parsedVitals.gcs,
    })
    : null;

  const critCheck = checkCriticalVitals(parsedVitals);

  const handleSave = async () => {
    if (!patient || !Object.values(parsedVitals).some((v) => v !== null)) return;

    const probe = {
      firstName: 'probe',
      lastName: 'probe',
      age: 30,
      cin: '',
      phone: '',
      emergencyContact: { phone: '' },
      chiefComplaint: 'probe',
      vitals,
    };
    const vitalErrors = validatePatientStep(probe, 2);
    if (Object.keys(vitalErrors).length > 0) {
      setErrors(vitalErrors);
      setFormError('Veuillez corriger les constantes invalides avant la sauvegarde.');
      return;
    }

    setSaving(true);
    try {
      await updateVitals(patient.id, parsedVitals);
      setSaved(true);
      setFormError('');
    } catch (error) {
      setFormError(error?.message || 'Erreur pendant la sauvegarde des constantes.');
    } finally {
      setSaving(false);
    }
  };

  const selectPatient = (p) => {
    setSelectedId(p.id);
    setVitals({
      hr: p.vitals?.hr || '',
      bp: p.vitals?.bp || '',
      spo2: p.vitals?.spo2 || '',
      temp: p.vitals?.temp || '',
      rr: p.vitals?.rr || '',
      gcs: p.vitals?.gcs || '',
    });
    setErrors({});
    setFormError('');
    setSaved(false);
  };

  const filtered = patients.filter((p) => `${p.firstName} ${p.lastName}`.toLowerCase().includes(search.toLowerCase()));
  const cardBg = isDark ? 'var(--surface)' : 'var(--surface-elevated)';

  const vitalFields = [
    { key: 'hr', label: 'Frequence cardiaque', unit: 'bpm', placeholder: '60-100' },
    { key: 'spo2', label: 'SpO2', unit: '%', placeholder: '95-100' },
    { key: 'bp', label: 'Pression arterielle', unit: 'mmHg', placeholder: '120/80', type: 'text' },
    { key: 'temp', label: 'Temperature', unit: 'C', placeholder: '36.5-37.5', type: 'text' },
    { key: 'rr', label: 'Frequence respiratoire', unit: '/min', placeholder: '12-20', type: 'text' },
    { key: 'gcs', label: 'Glasgow (GCS)', unit: 'pts', placeholder: '3-15', type: 'text' },
  ];

  return (
    <div className="space-y-5 pb-6">
      <PageHeader title="Constantes Vitales" subtitle="Saisie et mise a jour des parametres cliniques" badge={{ text: 'Recalcul auto', color: '#30D158' }} />

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="rounded-2xl p-4" style={{ background: cardBg, border: '1px solid rgba(0,212,255,0.1)', backdropFilter: 'blur(16px)' }}>
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700 }} className="text-sm mb-3">Selectionner un patient</h3>
          <div className="relative mb-3">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input className="input-field pl-8 text-sm py-2" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher..." />
          </div>
          <div className="space-y-1.5 max-h-96 overflow-y-auto">
            {filtered.map((p) => (
              <button
                key={p.id}
                onClick={() => selectPatient(p)}
                className={`w-full text-left p-3 rounded-xl transition-all text-sm ${selectedId === p.id ? 'bg-[rgba(0,212,255,0.15)] border border-[rgba(0,212,255,0.3)]' : 'hover:bg-white/5'}`}
              >
                <div className="font-semibold">{p.firstName} {p.lastName}</div>
                <div className="text-xs text-gray-500 mt-0.5">{p.id} · {p.priorityLevel}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 space-y-4">
          {patient ? (
            <>
              {critCheck.needsAlert && Object.values(parsedVitals).some((v) => v !== null) && (
                <div className="p-4 rounded-2xl flex items-center gap-3 animate-pulse" style={{ background: 'rgba(255,45,85,0.12)', border: '1px solid rgba(255,45,85,0.4)' }}>
                  <AlertTriangle size={20} color="#FF2D55" />
                  <div>
                    <div className="font-bold text-sm" style={{ color: '#FF2D55' }}>Valeur critique detectee !</div>
                    <div className="text-xs text-gray-400">{critCheck.reason}</div>
                  </div>
                </div>
              )}

              <div className="rounded-2xl p-5" style={{ background: cardBg, border: '1px solid rgba(0,212,255,0.1)', backdropFilter: 'blur(16px)' }}>
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h3 style={{ fontFamily: 'Syne', fontWeight: 700 }}>{patient.firstName} {patient.lastName}</h3>
                    <p className="text-xs text-gray-500">{patient.age} ans · {patient.room} · {patient.physician}</p>
                  </div>
                  <PriorityBadge level={patient.priorityLevel} />
                </div>

                {formError && (
                  <div className="mb-4 p-3 rounded-xl text-sm" style={{ background: 'rgba(255,45,85,0.12)', border: '1px solid rgba(255,45,85,0.3)', color: '#FF2D55' }}>
                    {formError}
                  </div>
                )}

                <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {vitalFields.map((field) => (
                    <div key={field.key}>
                      <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wide">
                        {field.label} <span className="text-gray-600 normal-case font-normal">({field.unit})</span>
                      </label>
                      <input
                        className={`input-field ${errors[`vitals.${field.key}`] ? 'border-red-500 focus:border-red-500 focus:ring-red-500/40' : ''}`}
                        type={field.type || 'text'}
                        value={vitals[field.key]}
                        onChange={(e) => setV(field.key, e.target.value)}
                        placeholder={field.placeholder}
                      />
                      {errors[`vitals.${field.key}`] && (
                        <p className="text-xs text-red-400 mt-1">{errors[`vitals.${field.key}`]}</p>
                      )}
                    </div>
                  ))}
                </div>

                {Object.values(parsedVitals).some((v) => v !== null) && (
                  <div className="grid grid-cols-3 md:grid-cols-6 gap-2 mt-4 p-3 rounded-xl bg-white/4">
                    <VitalSign label="FC" value={parsedVitals.hr} unit="bpm" status={parsedVitals.hr > 110 || parsedVitals.hr < 50 ? 'critical' : parsedVitals.hr > 100 ? 'warning' : 'normal'} />
                    <VitalSign label="SpO2" value={parsedVitals.spo2} unit="%" status={parsedVitals.spo2 < 88 ? 'critical' : parsedVitals.spo2 < 94 ? 'warning' : 'normal'} />
                    <VitalSign label="TA" value={parsedVitals.bp} unit="" status="normal" />
                    <VitalSign label="T°" value={parsedVitals.temp} unit="C" status={parsedVitals.temp >= 40 ? 'critical' : parsedVitals.temp >= 38.5 ? 'warning' : 'normal'} />
                    <VitalSign label="FR" value={parsedVitals.rr} unit="/min" status={parsedVitals.rr > 30 ? 'critical' : parsedVitals.rr > 24 ? 'warning' : 'normal'} />
                    <VitalSign label="GCS" value={parsedVitals.gcs} unit="pts" status={parsedVitals.gcs <= 8 ? 'critical' : parsedVitals.gcs <= 12 ? 'warning' : 'normal'} />
                  </div>
                )}

                <div className="flex items-center justify-between mt-5 pt-4 border-t border-white/8">
                  <div className="flex items-center gap-3">
                    {liveScore && <ScoreRing score={liveScore.score} size={52} showLabel />}
                    {liveScore && (
                      <div>
                        <PriorityBadge level={liveScore.priorityLevel} />
                        <div className="text-[10px] text-gray-500 mt-1">Score recalcule</div>
                      </div>
                    )}
                  </div>
                  <Button onClick={handleSave} loading={saving} icon={saved ? CheckCircle2 : Activity} variant={saved ? 'success' : 'primary'}>
                    {saved ? 'Enregistre !' : 'Sauvegarder'}
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 gap-3 text-gray-500 rounded-2xl" style={{ background: cardBg, border: '1px solid var(--border-soft)' }}>
              <Activity size={36} className="opacity-40" />
              <p>Selectionnez un patient pour saisir ses constantes</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

