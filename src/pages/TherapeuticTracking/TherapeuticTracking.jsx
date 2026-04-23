import { useCallback, useEffect, useMemo, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { HeartPulse, CheckCircle2, XCircle, AlertTriangle, RefreshCw } from 'lucide-react';
import { AdherenceBar } from '../../components/medical/AdherenceBar.jsx';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Button } from '../../components/common/Button.jsx';
import useAppStore from '../../store/appStore.js';
import usePatients from '../../hooks/usePatients.js';
import { prescriptionService } from '../../services/prescriptionService.js';
import { getAdherenceColor } from '../../utils/helpers.js';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass rounded-xl px-3 py-2 text-xs">
      <p className="text-gray-400 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>
          {p.name}: <strong>{p.value}%</strong>
        </p>
      ))}
    </div>
  );
};

export default function TherapeuticTracking() {
  const { isDark } = useAppStore();
  const { patients } = usePatients();

  const [prescriptions, setPrescriptions] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [view, setView] = useState('7d');
  const [loading, setLoading] = useState(true);

  const cardBg = isDark ? 'var(--surface)' : 'var(--surface-elevated)';

  const loadData = useCallback(async () => {
    if (patients.length === 0) {
      setPrescriptions([]);
      setSelectedId(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const rows = await prescriptionService.getAllForPatients(patients);
      setPrescriptions(rows);
      setSelectedId((prev) => {
        if (!prev && rows.length > 0) return rows[0].id;
        return rows.some((r) => String(r.id) === String(prev)) ? prev : rows[0]?.id || null;
      });
    } finally {
      setLoading(false);
    }
  }, [patients]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const selectedRx = useMemo(
    () => prescriptions.find((rx) => String(rx.id) === String(selectedId)) || null,
    [prescriptions, selectedId]
  );

  const adherenceRate = view === '7d' ? selectedRx?.adherenceRate7d : selectedRx?.adherenceRate30d;
  const color = getAdherenceColor(adherenceRate || 0);

  const globalAdherence = useMemo(() => {
    if (prescriptions.length === 0) return 0;
    const total = prescriptions.reduce((sum, rx) => sum + Number(rx.adherenceRate7d || 0), 0);
    return Math.round(total / prescriptions.length);
  }, [prescriptions]);

  const nonAdherentCount = prescriptions.filter((rx) => Number(rx.adherenceRate7d || 0) < 80).length;
  const activeCount = prescriptions.filter((rx) => rx.status === 'ACTIVE').length;

  return (
    <div className="space-y-5 pb-6">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <PageHeader
          title="Suivi Therapeutique"
          subtitle="Monitoring de l'adherence medicamenteuse en temps reel"
          badge={{ text: 'Module Actif', color: '#30D158' }}
        />
        <Button icon={RefreshCw} variant="secondary" size="sm" onClick={loadData} loading={loading}>
          Actualiser
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Adherence globale', value: `${globalAdherence}%`, color: '#30D158', sub: 'Moyenne DB 7j' },
          { label: 'Non-adherents (<80%)', value: nonAdherentCount, color: '#FF2D55', sub: 'Necessitent attention' },
          { label: 'Prescriptions actives', value: activeCount, color: '#00D4FF', sub: `${prescriptions.length} au total` },
        ].map((k, i) => (
          <div key={i} className="rounded-2xl p-4 text-center" style={{ background: cardBg, border: `1px solid ${k.color}20`, backdropFilter: 'blur(16px)' }}>
            <div className="text-2xl font-bold" style={{ fontFamily: 'Syne', color: k.color }}>{k.value}</div>
            <div className="text-sm font-semibold mt-0.5">{k.label}</div>
            <div className="text-xs text-gray-500 mt-0.5">{k.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="space-y-2">
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700 }} className="text-sm mb-3">Prescriptions actives</h3>
          {prescriptions.map((rx) => {
            const rColor = getAdherenceColor(rx.adherenceRate7d);
            const isSelected = selectedRx?.id === rx.id;
            return (
              <button
                key={rx.id}
                onClick={() => setSelectedId(rx.id)}
                className="w-full text-left p-3 rounded-xl transition-all"
                style={{
                  background: isSelected ? 'rgba(0,212,255,0.12)' : 'var(--surface-strong)',
                  border: `1px solid ${isSelected ? '#00D4FF' : 'var(--border-soft)'}`,
                }}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-semibold text-sm">{rx.medication}</div>
                    <div className="text-xs text-gray-500">{rx.patientName}</div>
                    <div className="text-xs text-gray-500 mt-0.5">{rx.dosage}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-sm" style={{ fontFamily: 'JetBrains Mono', color: rColor }}>{rx.adherenceRate7d}%</div>
                    {rx.adherenceRate7d < 80 && <AlertTriangle size={10} color="#FF9500" className="ml-auto mt-0.5" />}
                  </div>
                </div>
                <div className="mt-2">
                  <AdherenceBar rate={rx.adherenceRate7d} showLabel={false} height={4} />
                </div>
              </button>
            );
          })}

          {!loading && prescriptions.length === 0 && (
            <div className="rounded-xl p-4 text-sm text-gray-500" style={{ background: cardBg, border: '1px solid var(--border-soft)' }}>
              Aucune prescription disponible.
            </div>
          )}
        </div>

        <div className="lg:col-span-2 space-y-4">
          {selectedRx && (
            <>
              <div className="rounded-2xl p-4" style={{ background: cardBg, backdropFilter: 'blur(16px)', border: '1px solid rgba(0,212,255,0.1)' }}>
                <div className="flex items-start justify-between flex-wrap gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <HeartPulse size={16} color={color} />
                      <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 18 }}>{selectedRx.medication}</h3>
                    </div>
                    <div className="flex flex-wrap gap-3 text-xs text-gray-500">
                      <span>{selectedRx.dosage}</span>
                      <span>{selectedRx.frequency}</span>
                      <span>Prescrit par {selectedRx.prescribedBy}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-gray-500 mb-1">Patient</div>
                    <div className="font-semibold text-sm">{selectedRx.patientName}</div>
                  </div>
                </div>

                <div className="flex gap-1 mt-4">
                  {['7d', '30d'].map((v) => (
                    <button
                      key={v}
                      onClick={() => setView(v)}
                      className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-all ${view === v ? 'bg-[#00D4FF] text-[#070B14]' : 'bg-white/8 text-gray-400'}`}
                    >
                      {v === '7d' ? '7 jours' : '30 jours'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl p-4" style={{ background: cardBg, backdropFilter: 'blur(16px)', border: '1px solid rgba(0,212,255,0.1)' }}>
                <div className="flex items-center justify-between mb-4">
                  <h4 style={{ fontFamily: 'Syne', fontWeight: 600 }}>Evolution de l'adherence</h4>
                  <div className="text-2xl font-bold" style={{ fontFamily: 'Syne', color }}>
                    {adherenceRate || 0}%
                  </div>
                </div>
                <AdherenceBar rate={adherenceRate || 0} height={8} />
                <div className="mt-4">
                  <ResponsiveContainer width="100%" height={180}>
                    <LineChart data={selectedRx.adherenceData || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--surface-soft)" />
                      <XAxis dataKey="date" tick={{ fill: '#8888AA', fontSize: 10 }} axisLine={false} tickLine={false} />
                      <YAxis domain={[0, 100]} tick={{ fill: '#8888AA', fontSize: 10 }} axisLine={false} tickLine={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <ReferenceLine y={80} stroke="rgba(255,149,0,0.5)" strokeDasharray="4 4" label={{ value: 'Objectif 80%', fill: '#FF9500', fontSize: 9 }} />
                      <Line type="monotone" dataKey="rate" stroke={color} strokeWidth={2.5} dot={{ fill: color, r: 4 }} name="Adherence" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-2xl p-4" style={{ background: cardBg, backdropFilter: 'blur(16px)', border: '1px solid rgba(0,212,255,0.1)' }}>
                <h4 style={{ fontFamily: 'Syne', fontWeight: 600 }} className="mb-3">Prises du jour</h4>
                <div className="space-y-2">
                  {(selectedRx.dailyIntakes || []).map((intake, i) => (
                    <div
                      key={`${selectedRx.id}-${intake.id}-${i}`}
                      className="flex items-center justify-between p-3 rounded-xl"
                      style={{
                        background: intake.taken ? 'rgba(48,209,88,0.08)' : 'rgba(255,45,85,0.08)',
                        border: `1px solid ${intake.taken ? 'rgba(48,209,88,0.2)' : 'rgba(255,45,85,0.2)'}`,
                      }}
                    >
                      <div className="flex items-center gap-3">
                        {intake.taken ? <CheckCircle2 size={18} color="#30D158" /> : <XCircle size={18} color="#FF2D55" />}
                        <div>
                          <div className="font-semibold text-sm">{intake.taken ? 'Prise enregistree' : 'En attente de prise'}</div>
                          <div className="text-xs text-gray-500">Heure prevue : {intake.time}</div>
                        </div>
                      </div>
                      {intake.takenAt && <div className="text-xs text-[#30D158] font-mono">{intake.takenAt}</div>}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {!selectedRx && !loading && (
            <div className="rounded-xl p-6 text-sm text-center text-gray-500" style={{ background: cardBg, border: '1px solid var(--border-soft)' }}>
              Selectionnez une prescription pour afficher le suivi therapeutique.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
