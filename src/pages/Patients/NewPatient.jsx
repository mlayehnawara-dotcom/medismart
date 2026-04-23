/**
 * MediSmart - NewPatient Page
 * Formulaire d'enregistrement avec validation stricte et anti-spam.
 */
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Activity, ClipboardList, CheckCircle2, AlertTriangle } from 'lucide-react';
import { Button } from '../../components/common/Button.jsx';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { ScoreRing } from '../../components/medical/ScoreRing.jsx';
import { PriorityBadge } from '../../components/medical/PriorityBadge.jsx';
import usePatients from '../../hooks/usePatients.js';
import useAppStore from '../../store/appStore.js';
import { calculatePriorityScore } from '../../utils/scoring.js';
import { formatRemaining, getRateLimitStatus, recordRateLimitAttempt } from '../../utils/rateLimit.js';
import {
  normalizePatientForm,
  sanitizeBloodPressureInput,
  sanitizeDecimal,
  sanitizeDigits,
  sanitizePhoneInput,
  validatePatientStep,
} from '../../utils/validation.js';

const CREATE_RATE_LIMIT = {
  windowMs: 5 * 60 * 1000,
  maxAttempts: 8,
  lockMs: 2 * 60 * 1000,
};

const CREATE_GUARD_KEY = 'medismart_create_patient_guard_v1';
const SUBMIT_COOLDOWN_MS = 2500;

const inputClass = (hasError) =>
  `input-field ${hasError ? 'border-red-500 focus:border-red-500 focus:ring-red-500/40' : ''}`;

const Field = ({ label, name, type = 'text', value, onChange, placeholder, required, error, children }) => (
  <div>
    <label className="block text-xs font-semibold text-gray-400 mb-1.5 tracking-wide uppercase">{label}{required && ' *'}</label>
    {children || (
      <input
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className={inputClass(!!error)}
      />
    )}
    {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
  </div>
);

const FIRST_STEP_FIELDS = ['firstName', 'lastName', 'age', 'cin', 'phone', 'emergencyContact.phone'];
const SECOND_STEP_FIELDS = ['vitals.hr', 'vitals.spo2', 'vitals.bp', 'vitals.temp', 'vitals.rr', 'vitals.gcs'];
const THIRD_STEP_FIELDS = ['chiefComplaint'];

const getFirstInvalidStep = (errors) => {
  const keys = Object.keys(errors);
  if (keys.some((k) => FIRST_STEP_FIELDS.includes(k))) return 1;
  if (keys.some((k) => SECOND_STEP_FIELDS.includes(k))) return 2;
  if (keys.some((k) => THIRD_STEP_FIELDS.includes(k))) return 3;
  return 1;
};

export default function NewPatient() {
  const navigate = useNavigate();
  const { addPatient } = usePatients();
  const { isDark, currentUser } = useAppStore();

  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [cooldownMs, setCooldownMs] = useState(0);
  const [lockRemainingMs, setLockRemainingMs] = useState(0);
  const [attemptsRemaining, setAttemptsRemaining] = useState(CREATE_RATE_LIMIT.maxAttempts);

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    age: '',
    gender: 'M',
    bloodType: 'A+',
    cin: '',
    phone: '',
    address: '',
    emergencyContact: { name: '', relation: '', phone: '' },
    chiefComplaint: '',
    painScale: 0,
    conditions: '',
    allergies: '',
    vitals: { hr: '', bp: '', spo2: '', temp: '', rr: '', gcs: '' },
  });

  useEffect(() => {
    const refresh = () => {
      const status = getRateLimitStatus(CREATE_GUARD_KEY, CREATE_RATE_LIMIT);
      setLockRemainingMs(status.isLocked ? status.remainingMs : 0);
      setAttemptsRemaining(status.attemptsRemaining);
    };
    refresh();
    const interval = window.setInterval(refresh, 1000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (cooldownMs <= 0) return undefined;
    const interval = window.setInterval(() => {
      setCooldownMs((prev) => Math.max(0, prev - 1000));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [cooldownMs]);

  const clearFieldError = (path) => {
    setErrors((prev) => {
      if (!prev[path]) return prev;
      const next = { ...prev };
      delete next[path];
      return next;
    });
  };

  const setTopError = (msg = '') => {
    setFormError(msg);
    if (!msg) return;
    window.setTimeout(() => setFormError(''), 5000);
  };

  const set = (key, val) => {
    clearFieldError(key);
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const setVital = (key, val) => {
    clearFieldError(`vitals.${key}`);
    setForm((prev) => ({ ...prev, vitals: { ...prev.vitals, [key]: val } }));
  };

  const setEC = (key, val) => {
    clearFieldError(`emergencyContact.${key}`);
    setForm((prev) => ({ ...prev, emergencyContact: { ...prev.emergencyContact, [key]: val } }));
  };

  const validateUpToStep = (targetStep) => {
    const normalized = normalizePatientForm(form);
    const validationErrors = validatePatientStep(normalized, targetStep);
    setForm(normalized);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      setTopError('Veuillez corriger les champs invalides.');
      return { valid: false, normalized, validationErrors };
    }
    setTopError('');
    return { valid: true, normalized, validationErrors: {} };
  };

  const liveScore = calculatePriorityScore({
    vitals: {
      hr: form.vitals.hr ? +form.vitals.hr : null,
      spo2: form.vitals.spo2 ? +form.vitals.spo2 : null,
      temp: form.vitals.temp ? +form.vitals.temp : null,
      rr: form.vitals.rr ? +form.vitals.rr : null,
      bp: form.vitals.bp || null,
      gcs: form.vitals.gcs ? +form.vitals.gcs : null,
    },
    chiefComplaint: form.chiefComplaint,
    painScale: +form.painScale || 0,
    conditions: form.conditions ? form.conditions.split(',').map((s) => s.trim()) : [],
    allergies: form.allergies ? form.allergies.split(',').map((s) => s.trim()) : [],
    age: +form.age || 0,
    gcs: form.vitals.gcs ? +form.vitals.gcs : null,
  });

  const handleStep1Next = () => {
    const result = validateUpToStep(1);
    if (result.valid) setStep(2);
  };

  const handleStep2Next = () => {
    const result = validateUpToStep(2);
    if (result.valid) setStep(3);
  };

  const handleSubmit = async () => {
    const status = getRateLimitStatus(CREATE_GUARD_KEY, CREATE_RATE_LIMIT);
    if (status.isLocked) {
      setLockRemainingMs(status.remainingMs);
      setAttemptsRemaining(status.attemptsRemaining);
      setTopError(`Trop de tentatives. Reessayez dans ${formatRemaining(status.remainingMs)}.`);
      return;
    }

    if (cooldownMs > 0) {
      setTopError(`Veuillez patienter ${formatRemaining(cooldownMs)} avant une nouvelle soumission.`);
      return;
    }

    const { valid, normalized, validationErrors } = validateUpToStep(3);
    if (!valid) {
      setStep(getFirstInvalidStep(validationErrors));
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...normalized,
        age: +normalized.age,
        conditions: normalized.conditions ? normalized.conditions.split(',').map((s) => s.trim()).filter(Boolean) : [],
        allergies: normalized.allergies ? normalized.allergies.split(',').map((s) => s.trim()).filter(Boolean) : [],
        painScale: +normalized.painScale,
        vitals: {
          hr: normalized.vitals.hr ? +normalized.vitals.hr : null,
          spo2: normalized.vitals.spo2 ? +normalized.vitals.spo2 : null,
          temp: normalized.vitals.temp ? +normalized.vitals.temp : null,
          rr: normalized.vitals.rr ? +normalized.vitals.rr : null,
          bp: normalized.vitals.bp || null,
          gcs: normalized.vitals.gcs ? +normalized.vitals.gcs : null,
        },
        nurse: `Inf. ${currentUser?.firstName || ''} ${currentUser?.lastName || ''}`.trim(),
        adherenceRate: 100,
        scoreTrend: 'stable',
        waitTime: '00:00',
      };

      const patient = await addPatient(payload);
      setSaved(true);
      setTimeout(() => navigate(`/app/patients/${patient.id}`), 1200);
    } catch (e) {
      setTopError(e?.message || "Erreur lors de l'enregistrement du patient.");
      console.error(e);
    } finally {
      const updatedStatus = recordRateLimitAttempt(CREATE_GUARD_KEY, CREATE_RATE_LIMIT);
      setLockRemainingMs(updatedStatus.isLocked ? updatedStatus.remainingMs : 0);
      setAttemptsRemaining(updatedStatus.attemptsRemaining);
      setCooldownMs(SUBMIT_COOLDOWN_MS);
      setSaving(false);
    }
  };

  const cardBg = isDark ? 'var(--surface)' : 'var(--surface-elevated)';

  const steps = [
    { n: 1, label: 'Identite', icon: User },
    { n: 2, label: 'Constantes', icon: Activity },
    { n: 3, label: 'Clinique', icon: ClipboardList },
  ];

  if (saved) return (
    <div className="flex flex-col items-center justify-center h-64 gap-4">
      <CheckCircle2 size={48} color="#30D158" />
      <h2 style={{ fontFamily: 'Syne', fontWeight: 700 }}>Patient enregistre avec succes</h2>
      <p className="text-gray-500 text-sm">Redirection vers la fiche patient...</p>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl hover:bg-white/8 transition-colors text-gray-400">
          <ArrowLeft size={18} />
        </button>
        <PageHeader title="Nouveau Patient" subtitle="Enregistrement et calcul automatique de priorite" />
      </div>

      {(formError || lockRemainingMs > 0) && (
        <div className="p-3 rounded-xl text-sm" style={{ background: 'rgba(255,149,0,0.12)', border: '1px solid rgba(255,149,0,0.35)', color: '#FF9500' }}>
          {formError || `Blocage anti-spam actif. Reessayez dans ${formatRemaining(lockRemainingMs)}.`}
        </div>
      )}

      <div className="text-xs text-gray-500">
        Tentatives restantes (fenetre anti-spam): <strong>{attemptsRemaining}</strong>
      </div>

      <div className="flex items-center gap-0">
        {steps.map((s, i) => (
          <div key={s.n} className="flex items-center flex-1">
            <button
              onClick={() => step > s.n && setStep(s.n)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                step === s.n ? 'bg-[#00D4FF] text-[#070B14]' :
                step > s.n ? 'text-[#00D4FF] bg-[rgba(0,212,255,0.1)]' :
                'text-gray-500'
              }`}
              style={{ fontFamily: 'Syne' }}
            >
              <s.icon size={14} />
              <span>{s.n}. {s.label}</span>
            </button>
            {i < steps.length - 1 && (
              <div className="flex-1 h-0.5 mx-2" style={{ background: step > s.n ? '#00D4FF40' : 'var(--border-soft)' }} />
            )}
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-2xl p-6" style={{ background: cardBg, border: '1px solid rgba(0,212,255,0.1)', backdropFilter: 'blur(16px)' }}>
          {step === 1 && (
            <div className="space-y-4">
              <h3 style={{ fontFamily: 'Syne', fontWeight: 700 }} className="text-base mb-4">Identite du patient</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Prenom" required error={errors.firstName}>
                  <input className={inputClass(!!errors.firstName)} value={form.firstName} onChange={(e) => set('firstName', e.target.value)} placeholder="Sarra" />
                </Field>
                <Field label="Nom" required error={errors.lastName}>
                  <input className={inputClass(!!errors.lastName)} value={form.lastName} onChange={(e) => set('lastName', e.target.value)} placeholder="Mansouri" />
                </Field>
                <Field label="Age" required error={errors.age}>
                  <input
                    className={inputClass(!!errors.age)}
                    type="text"
                    inputMode="numeric"
                    value={form.age}
                    onChange={(e) => set('age', sanitizeDigits(e.target.value, 3))}
                    placeholder="45"
                  />
                </Field>
                <Field label="Genre">
                  <select className="input-field" value={form.gender} onChange={(e) => set('gender', e.target.value)}>
                    <option value="M">Homme</option>
                    <option value="F">Femme</option>
                  </select>
                </Field>
                <Field label="Groupe sanguin">
                  <select className="input-field" value={form.bloodType} onChange={(e) => set('bloodType', e.target.value)}>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((g) => <option key={g}>{g}</option>)}
                  </select>
                </Field>
                <Field label="CIN" error={errors.cin}>
                  <input
                    className={inputClass(!!errors.cin)}
                    value={form.cin}
                    onChange={(e) => set('cin', sanitizeDigits(e.target.value, 8))}
                    placeholder="12345678"
                    inputMode="numeric"
                  />
                </Field>
                <Field label="Telephone" error={errors.phone}>
                  <input
                    className={inputClass(!!errors.phone)}
                    value={form.phone}
                    onChange={(e) => set('phone', sanitizePhoneInput(e.target.value))}
                    placeholder="+216XXXXXXXX"
                    inputMode="tel"
                  />
                </Field>
                <Field label="Adresse">
                  <input className="input-field" value={form.address} onChange={(e) => set('address', e.target.value)} placeholder="Rue, Ville" />
                </Field>
              </div>
              <div className="mt-4 p-4 rounded-xl" style={{ background: 'rgba(0,212,255,0.05)', border: '1px solid rgba(0,212,255,0.15)' }}>
                <h4 className="text-xs font-bold text-gray-400 mb-3 uppercase tracking-wider">Contact d'urgence</h4>
                <div className="grid sm:grid-cols-3 gap-3">
                  <Field label="Nom">
                    <input className="input-field" value={form.emergencyContact.name} onChange={(e) => setEC('name', e.target.value)} placeholder="Nom complet" />
                  </Field>
                  <Field label="Relation">
                    <input className="input-field" value={form.emergencyContact.relation} onChange={(e) => setEC('relation', e.target.value)} placeholder="Fils, Epouse..." />
                  </Field>
                  <Field label="Telephone" error={errors['emergencyContact.phone']}>
                    <input
                      className={inputClass(!!errors['emergencyContact.phone'])}
                      value={form.emergencyContact.phone}
                      onChange={(e) => setEC('phone', sanitizePhoneInput(e.target.value))}
                      placeholder="+216XXXXXXXX"
                      inputMode="tel"
                    />
                  </Field>
                </div>
              </div>
              <Button onClick={handleStep1Next} className="w-full mt-2">{'Suivant : Constantes ->'}</Button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h3 style={{ fontFamily: 'Syne', fontWeight: 700 }} className="text-base mb-4">Constantes vitales initiales</h3>
              <p className="text-xs text-gray-500 -mt-2">
                Plages appliquees: FC 60-100, SpO2 95-100, Temperature 36.5-37.5, FR 12-20, GCS 3-15, TA format 120/80.
              </p>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Frequence cardiaque (bpm)" error={errors['vitals.hr']}>
                  <input
                    className={inputClass(!!errors['vitals.hr'])}
                    type="text"
                    inputMode="numeric"
                    value={form.vitals.hr}
                    onChange={(e) => setVital('hr', sanitizeDigits(e.target.value, 3))}
                    placeholder="60-100"
                  />
                </Field>
                <Field label="SpO2 (%)" error={errors['vitals.spo2']}>
                  <input
                    className={inputClass(!!errors['vitals.spo2'])}
                    type="text"
                    inputMode="numeric"
                    value={form.vitals.spo2}
                    onChange={(e) => setVital('spo2', sanitizeDigits(e.target.value, 3))}
                    placeholder="95-120"
                  />
                </Field>
                <Field label="Pression arterielle" error={errors['vitals.bp']}>
                  <input
                    className={inputClass(!!errors['vitals.bp'])}
                    value={form.vitals.bp}
                    onChange={(e) => setVital('bp', sanitizeBloodPressureInput(e.target.value))}
                    placeholder="120/80"
                  />
                </Field>
                <Field label="Temperature (C)" error={errors['vitals.temp']}>
                  <input
                    className={inputClass(!!errors['vitals.temp'])}
                    type="text"
                    inputMode="decimal"
                    value={form.vitals.temp}
                    onChange={(e) => setVital('temp', sanitizeDecimal(e.target.value, 4))}
                    placeholder="36.5-42"
                  />
                </Field>
                <Field label="Frequence respiratoire (/min)" error={errors['vitals.rr']}>
                  <input
                    className={inputClass(!!errors['vitals.rr'])}
                    type="text"
                    inputMode="numeric"
                    value={form.vitals.rr}
                    onChange={(e) => setVital('rr', sanitizeDigits(e.target.value, 2))}
                    placeholder="12-20"
                  />
                </Field>
                <Field label="Glasgow Coma Scale (3-15)" error={errors['vitals.gcs']}>
                  <input
                    className={inputClass(!!errors['vitals.gcs'])}
                    type="text"
                    inputMode="numeric"
                    value={form.vitals.gcs}
                    onChange={(e) => setVital('gcs', sanitizeDigits(e.target.value, 2))}
                    placeholder="15"
                  />
                </Field>
              </div>
              <div className="flex gap-3 mt-2">
                <Button variant="secondary" onClick={() => setStep(1)}>{'<- Retour'}</Button>
                <Button onClick={handleStep2Next} className="flex-1">{'Suivant : Clinique ->'}</Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h3 style={{ fontFamily: 'Syne', fontWeight: 700 }} className="text-base mb-4">Informations cliniques</h3>
              <Field label="Motif principal de consultation *" error={errors.chiefComplaint}>
                <textarea
                  className={`${inputClass(!!errors.chiefComplaint)} resize-none`}
                  rows={3}
                  value={form.chiefComplaint}
                  onChange={(e) => set('chiefComplaint', e.target.value)}
                  placeholder="Douleur thoracique irradiante, dyspnee severe..."
                />
              </Field>
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5 tracking-wide uppercase">Echelle de douleur EVA ({form.painScale}/10)</label>
                <input type="range" min="0" max="10" value={form.painScale} onChange={(e) => set('painScale', e.target.value)} className="w-full accent-[#00D4FF]" />
                <div className="flex justify-between text-[10px] text-gray-500 mt-1">
                  <span>0 - Aucune</span><span>10 - Insupportable</span>
                </div>
              </div>
              <Field label="Antecedents / Comorbidites (separes par virgule)">
                <input className="input-field" value={form.conditions} onChange={(e) => set('conditions', e.target.value)} placeholder="HTA, Diabete type 2, BPCO..." />
              </Field>
              <Field label="Allergies connues (separees par virgule)">
                <input className="input-field" value={form.allergies} onChange={(e) => set('allergies', e.target.value)} placeholder="Penicilline, Sulfamides..." />
              </Field>
              <div className="flex gap-3 mt-2">
                <Button variant="secondary" onClick={() => setStep(2)}>{'<- Retour'}</Button>
                <Button
                  onClick={handleSubmit}
                  loading={saving}
                  className="flex-1"
                  disabled={saving || cooldownMs > 0 || lockRemainingMs > 0}
                >
                  {lockRemainingMs > 0
                    ? `Bloque (${formatRemaining(lockRemainingMs)})`
                    : cooldownMs > 0
                      ? `Patientez ${formatRemaining(cooldownMs)}`
                      : 'Enregistrer le patient'}
                </Button>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl p-5 text-center" style={{ background: cardBg, border: '1px solid rgba(0,212,255,0.1)', backdropFilter: 'blur(16px)' }}>
            <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">Score calcule en direct</div>
            <ScoreRing score={liveScore.score} size={100} />
            <div className="mt-3">
              <PriorityBadge level={liveScore.priorityLevel} size="lg" animated={liveScore.priorityLevel === 'CRITIQUE'} />
            </div>
            <div className="mt-4 text-xs text-gray-500">
              Completude des donnees : <strong style={{ color: '#00D4FF' }}>{liveScore.dataCompleteness}%</strong>
            </div>
            {liveScore.isPartialScore && (
              <div className="mt-2 flex items-center gap-1 text-[10px] text-orange-400 justify-center">
                <AlertTriangle size={10} /> Score partiel (donnees incompletes)
              </div>
            )}
          </div>

          <div className="rounded-2xl p-4" style={{ background: cardBg, border: '1px solid rgba(0,212,255,0.1)', backdropFilter: 'blur(16px)' }}>
            <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Decomposition</div>
            {[
              { label: 'Vitaux', value: liveScore.breakdown.vitals, max: 40, color: '#00D4FF' },
              { label: 'Symptomes', value: liveScore.breakdown.symptoms, max: 30, color: '#FF9500' },
              { label: 'Antecedents', value: liveScore.breakdown.history, max: 20, color: '#BF5AF2' },
              { label: 'Conscience', value: liveScore.breakdown.consciousness, max: 10, color: '#30D158' },
            ].map((b, i) => (
              <div key={i} className="mb-2.5">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-400">{b.label}</span>
                  <span style={{ color: b.color, fontFamily: 'JetBrains Mono' }}>{b.value}/{b.max}</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/10">
                  <div className="h-full rounded-full transition-all duration-500" style={{ width: `${(b.value / b.max) * 100}%`, background: b.color }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
