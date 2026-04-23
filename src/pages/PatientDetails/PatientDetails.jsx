import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertTriangle, Phone, MapPin } from 'lucide-react';
import { PriorityBadge } from '../../components/medical/PriorityBadge.jsx';
import { ScoreRing } from '../../components/medical/ScoreRing.jsx';
import { VitalSign } from '../../components/medical/VitalSign.jsx';
import { AdherenceBar } from '../../components/medical/AdherenceBar.jsx';
import { Button } from '../../components/common/Button.jsx';
import { AlertBanner } from '../../components/common/AlertBanner.jsx';
import usePatients from '../../hooks/usePatients.js';
import useAppStore from '../../store/appStore.js';
import { getPriorityConfig, formatDateTime } from '../../utils/helpers.js';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts';
import { alertService } from '../../services/alertService.js';
import { patientService } from '../../services/patientService.js';
import { prescriptionService } from '../../services/prescriptionService.js';

const Tab = ({ id, label, active, onClick }) => (
  <button
    onClick={() => onClick(id)}
    className={`px-4 py-2.5 text-sm font-semibold rounded-xl transition-all ${
      active ? 'bg-[#00D4FF] text-[#070B14]' : 'text-gray-400 hover:text-white hover:bg-white/8'
    }`}
    style={{ fontFamily: 'Syne' }}
  >
    {label}
  </button>
);

export default function PatientDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getById: getFromCache } = usePatients();
  const { isDark } = useAppStore();

  const [activeTab, setActiveTab] = useState('overview');
  const [patient, setPatient] = useState(null);
  const [patientAlerts, setPatientAlerts] = useState([]);
  const [patientRx, setPatientRx] = useState([]);
  const [adherence, setAdherence] = useState({ rate7d: 100, rate30d: 100 });
  const [loading, setLoading] = useState(true);

  const cardBg = isDark ? 'var(--surface)' : 'var(--surface-elevated)';

  useEffect(() => {
    let mounted = true;

    const loadPatient = async () => {
      setLoading(true);
      try {
        const cached = getFromCache(id);
        if (cached && mounted) setPatient(cached);

        const data = await patientService.getById(id);
        if (!mounted) return;
        setPatient(data);
      } catch {
        if (!mounted) return;
        setPatient(null);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadPatient();

    return () => {
      mounted = false;
    };
  }, [id, getFromCache]);

  useEffect(() => {
    if (!patient?.id) return;

    let mounted = true;

    const loadDetails = async () => {
      try {
        const [alerts, prescriptions, adherenceData] = await Promise.all([
          alertService.getByPatient(patient.id, { includeAcknowledged: true }),
          prescriptionService.getByPatient(patient),
          prescriptionService.getAdherence(patient.id),
        ]);

        if (!mounted) return;
        setPatientAlerts(alerts || []);
        setPatientRx(prescriptions || []);
        setAdherence(adherenceData || { rate7d: 100, rate30d: 100 });
      } catch {
        if (!mounted) return;
        setPatientAlerts([]);
        setPatientRx([]);
      }
    };

    loadDetails();

    return () => {
      mounted = false;
    };
  }, [patient]);

  const cfg = useMemo(() => getPriorityConfig(patient?.priorityLevel || 'NON-URGENT'), [patient]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <AlertTriangle size={40} color="#00D4FF" />
        <p className="text-gray-400">Chargement du patient depuis la base de donnees...</p>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <AlertTriangle size={40} color="#FF9500" />
        <p className="text-gray-400">Patient introuvable</p>
        <Button onClick={() => navigate('/app/queue')} icon={ArrowLeft}>Retour a la file</Button>
      </div>
    );
  }

  const radarData = [
    { subject: 'Vitaux', A: patient.scoreBreakdown?.vitals || 0, max: 40 },
    { subject: 'Symptomes', A: patient.scoreBreakdown?.symptoms || 0, max: 30 },
    { subject: 'Antecedents', A: patient.scoreBreakdown?.history || 0, max: 20 },
    { subject: 'Conscience', A: patient.scoreBreakdown?.consciousness || 0, max: 10 },
  ];

  const adherenceRate = Number.isFinite(Number(adherence?.rate7d)) ? Number(adherence.rate7d) : patient.adherenceRate;

  return (
    <div className="space-y-5 pb-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl hover:bg-white/8 transition-colors text-gray-400">
          <ArrowLeft size={18} />
        </button>
        <div className="flex-1">
          <h1 style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 24 }}>
            {patient.firstName} {patient.lastName}
          </h1>
          <p className="text-sm text-gray-500">Patient ID : {patient.id} - Admis le {formatDateTime(patient.admissionTime)}</p>
        </div>
        <PriorityBadge level={patient.priorityLevel} size="lg" animated={patient.priorityLevel === 'CRITIQUE'} />
      </div>

      {patientAlerts.filter((a) => a.status === 'ACTIVE').map((a) => (
        <AlertBanner key={a.id} type={a.type} title={a.title} message={a.message} />
      ))}

      <div className="rounded-2xl p-5" style={{ background: cardBg, border: `1px solid ${cfg.color}25`, backdropFilter: 'blur(16px)' }}>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <div className="space-y-2">
                {[
                  ['Age', `${patient.age} ans (${patient.gender === 'M' ? 'Homme' : 'Femme'})`],
                  ['Groupe sanguin', patient.bloodType],
                  ['CIN', patient.cin],
                  ['Chambre', patient.room],
                ].map(([k, v]) => (
                  <div key={k} className="flex gap-2">
                    <span className="text-gray-500 w-28 flex-shrink-0">{k} :</span>
                    <span className="font-semibold">{v}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                {[
                  ['Medecin', patient.physician],
                  ['Infirmier(e)', patient.nurse],
                  ['Statut', patient.status?.replace('_', ' ')],
                  ['Temps att.', patient.waitTime],
                ].map(([k, v]) => (
                  <div key={k} className="flex gap-2">
                    <span className="text-gray-500 w-28 flex-shrink-0">{k} :</span>
                    <span className="font-semibold">{v}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-xl" style={{ background: `${cfg.color}10`, border: `1px solid ${cfg.color}20` }}>
              <div className="text-xs text-gray-500 mb-1">MOTIF PRINCIPAL</div>
              <div className="font-semibold text-sm">{patient.chiefComplaint}</div>
            </div>

            {patient.conditions?.length > 0 && (
              <div>
                <div className="text-xs text-gray-500 mb-1.5">ANTECEDENTS</div>
                <div className="flex flex-wrap gap-1.5">
                  {patient.conditions.map((c) => (
                    <span key={c} className="text-xs px-2.5 py-1 rounded-full" style={{ background: 'rgba(191,90,242,0.15)', color: '#BF5AF2', border: '1px solid rgba(191,90,242,0.3)' }}>{c}</span>
                  ))}
                </div>
              </div>
            )}
            {patient.allergies?.length > 0 && (
              <div>
                <div className="text-xs text-gray-500 mb-1.5">ALLERGIES</div>
                <div className="flex flex-wrap gap-1.5">
                  {patient.allergies.map((a) => (
                    <span key={a} className="text-xs px-2.5 py-1 rounded-full" style={{ background: 'rgba(255,45,85,0.15)', color: '#FF2D55', border: '1px solid rgba(255,45,85,0.3)' }}>{a}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col items-center gap-3">
            <ScoreRing score={patient.priorityScore} size={100} />
            <div className="w-full">
              <ResponsiveContainer width="100%" height={160}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="var(--border-soft)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#8888AA', fontSize: 10 }} />
                  <Radar name="Score" dataKey="A" stroke={cfg.color} fill={cfg.color} fillOpacity={0.2} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-1 w-full text-[10px]">
              {Object.entries(patient.scoreBreakdown || {}).map(([k, v]) => (
                <div key={k} className="flex justify-between px-2 py-1 rounded-lg bg-white/5">
                  <span className="text-gray-500 capitalize">{k}</span>
                  <span className="font-bold" style={{ color: cfg.color }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-1 overflow-x-auto pb-1">
        {[
          { id: 'overview', label: 'Constantes' },
          { id: 'therapeutic', label: 'Therapeutique' },
          { id: 'alerts', label: `Alertes (${patientAlerts.length})` },
          { id: 'contact', label: 'Contact' },
        ].map((t) => <Tab key={t.id} {...t} active={activeTab === t.id} onClick={setActiveTab} />)}
      </div>

      {activeTab === 'overview' && (
        <div className="rounded-2xl p-5 space-y-5" style={{ background: cardBg, backdropFilter: 'blur(16px)', border: '1px solid rgba(0,212,255,0.1)' }}>
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700 }}>Constantes vitales actuelles</h3>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            <VitalSign label="FC" value={patient.vitals?.hr} unit="bpm" status={patient.vitals?.hr > 110 ? 'warning' : 'normal'} size="md" />
            <VitalSign label="TA" value={patient.vitals?.bp} unit="mmHg" size="md" />
            <VitalSign label="SpO2" value={patient.vitals?.spo2} unit="%" status={patient.vitals?.spo2 < 90 ? 'critical' : patient.vitals?.spo2 < 94 ? 'warning' : 'normal'} size="md" />
            <VitalSign label="T°" value={patient.vitals?.temp} unit="°C" status={patient.vitals?.temp >= 38.5 ? 'warning' : 'normal'} size="md" />
            <VitalSign label="FR" value={patient.vitals?.rr} unit="/min" status={patient.vitals?.rr > 25 ? 'critical' : 'normal'} size="md" />
            <VitalSign label="GCS" value={patient.vitals?.gcs} unit="/15" status={patient.vitals?.gcs < 12 ? 'critical' : patient.vitals?.gcs < 14 ? 'warning' : 'normal'} size="md" />
          </div>
        </div>
      )}

      {activeTab === 'therapeutic' && (
        <div className="rounded-2xl p-5 space-y-4" style={{ background: cardBg, backdropFilter: 'blur(16px)', border: '1px solid rgba(0,212,255,0.1)' }}>
          <div className="flex items-center justify-between">
            <h3 style={{ fontFamily: 'Syne', fontWeight: 700 }}>Suivi therapeutique</h3>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-gray-500">Adherence globale :</span>
              <span className="font-bold" style={{ color: adherenceRate >= 80 ? '#30D158' : '#FF9500', fontFamily: 'JetBrains Mono' }}>
                {adherenceRate}%
              </span>
            </div>
          </div>
          <AdherenceBar rate={adherenceRate} />
          <div className="space-y-3">
            {patientRx.length === 0 ? (
              <p className="text-gray-500 text-sm">Aucune prescription active</p>
            ) : (
              patientRx.map((rx) => (
                <div key={rx.id} className="p-4 rounded-xl" style={{ background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.15)' }}>
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-bold text-sm">{rx.medication} <span className="text-gray-500 font-normal">{rx.dosage}</span></div>
                      <div className="text-xs text-gray-500 mt-0.5">{rx.frequency}</div>
                      <div className="text-xs text-gray-400 mt-1">Indication : {rx.indication}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-gray-500">Adherence 7j</div>
                      <div className="font-bold" style={{ color: rx.adherenceRate7d >= 80 ? '#30D158' : '#FF9500', fontFamily: 'JetBrains Mono' }}>
                        {rx.adherenceRate7d}%
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'alerts' && (
        <div className="space-y-3">
          {patientAlerts.length === 0
            ? <div className="text-center py-8 text-gray-500">Aucune alerte pour ce patient</div>
            : patientAlerts.map((a) => <AlertBanner key={a.id} type={a.type} title={a.title} message={a.message} dismissible={false} />)}
        </div>
      )}

      {activeTab === 'contact' && (
        <div className="rounded-2xl p-5 space-y-4" style={{ background: cardBg, backdropFilter: 'blur(16px)', border: '1px solid rgba(0,212,255,0.1)' }}>
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700 }}>Informations de contact</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              { icon: Phone, label: 'Telephone', value: patient.phone },
              { icon: MapPin, label: 'Adresse', value: patient.address },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex gap-3 p-3 rounded-xl" style={{ background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.12)' }}>
                <Icon size={16} color="#00D4FF" className="mt-0.5 flex-shrink-0" />
                <div>
                  <div className="text-xs text-gray-500">{label}</div>
                  <div className="font-semibold text-sm mt-0.5">{value || '--'}</div>
                </div>
              </div>
            ))}
            <div className="sm:col-span-2 p-4 rounded-xl" style={{ background: 'rgba(191,90,242,0.08)', border: '1px solid rgba(191,90,242,0.2)' }}>
              <div className="text-xs text-gray-500 mb-1">CONTACT D'URGENCE</div>
              <div className="font-bold">{patient.emergencyContact?.name || '--'}</div>
              <div className="text-sm text-gray-400">{patient.emergencyContact?.relation || '--'} - {patient.emergencyContact?.phone || '--'}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
