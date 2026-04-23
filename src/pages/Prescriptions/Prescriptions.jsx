/**
 * MediSmart - Prescriptions Page
 * Backend-connected prescription and intake management.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pill, PlusCircle, CheckCircle2, XCircle, User, RefreshCw } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Button } from '../../components/common/Button.jsx';
import { AdherenceBar } from '../../components/medical/AdherenceBar.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import useAppStore from '../../store/appStore.js';
import usePatients from '../../hooks/usePatients.js';
import { prescriptionService } from '../../services/prescriptionService.js';
import { getAdherenceColor } from '../../utils/helpers.js';

const ROUTES = ['IV', 'SC', 'IM', 'PO', 'SL', 'TD', 'Inhale'];
const FREQUENCIES = ['Toutes les 4h', 'Toutes les 6h', 'Toutes les 8h', 'Toutes les 12h', '1x/jour', '2x/jour', '3x/jour', 'A la demande'];

export default function Prescriptions() {
  const { isDark, currentUser } = useAppStore();
  const { patients } = usePatients();

  const [rxList, setRxList] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState('');

  const [showCreate, setShowCreate] = useState(false);
  const [newRx, setNewRx] = useState({
    patientId: '',
    medication: '',
    dosage: '',
    route: 'PO',
    frequency: 'Toutes les 8h',
    duration: '7 jours',
    indication: '',
    notes: '',
  });

  const cardBg = isDark ? 'var(--surface)' : 'var(--surface-elevated)';

  useEffect(() => {
    if (!newRx.patientId && patients.length > 0) {
      setNewRx((prev) => ({ ...prev, patientId: String(patients[0].id) }));
    }
  }, [patients, newRx.patientId]);

  const loadPrescriptions = useCallback(async () => {
    if (patients.length === 0) {
      setRxList([]);
      setSelectedId(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const rows = await prescriptionService.getAllForPatients(patients);
      setRxList(rows);
      setSelectedId((prev) => {
        if (!prev && rows.length > 0) return rows[0].id;
        return rows.some((r) => String(r.id) === String(prev)) ? prev : rows[0]?.id || null;
      });
    } finally {
      setLoading(false);
    }
  }, [patients]);

  useEffect(() => {
    loadPrescriptions();
  }, [loadPrescriptions]);

  const selected = useMemo(
    () => rxList.find((r) => String(r.id) === String(selectedId)) || null,
    [rxList, selectedId]
  );

  const recordIntake = async (rxId, intake, taken) => {
    const key = `${rxId}-${intake.id}-${taken ? 'yes' : 'no'}`;
    setBusyKey(key);
    try {
      await prescriptionService.recordIntake(rxId, {
        plannedAt: intake?.plannedAt,
        taken,
        reason: taken ? null : 'Dose non prise',
      });
      await loadPrescriptions();
    } finally {
      setBusyKey('');
    }
  };

  const createRx = async () => {
    if (!newRx.patientId || !newRx.medication || !newRx.dosage) return;

    setBusyKey('create-rx');
    try {
      await prescriptionService.create(newRx.patientId, {
        medication: newRx.medication,
        dosage: `${newRx.dosage} (${newRx.route})`,
        frequency: newRx.frequency,
        indication: newRx.indication || newRx.notes,
      });
      await loadPrescriptions();
      setShowCreate(false);
      setNewRx({
        patientId: patients[0]?.id ? String(patients[0].id) : '',
        medication: '',
        dosage: '',
        route: 'PO',
        frequency: 'Toutes les 8h',
        duration: '7 jours',
        indication: '',
        notes: '',
      });
    } finally {
      setBusyKey('');
    }
  };

  const deactivateSelected = async () => {
    if (!selected) return;
    setBusyKey(`deactivate-${selected.id}`);
    try {
      await prescriptionService.deactivate(selected.id);
      await loadPrescriptions();
    } finally {
      setBusyKey('');
    }
  };

  return (
    <div className="space-y-5 pb-6">
      <PageHeader
        title="Prescriptions"
        subtitle="Gestion des ordonnances et enregistrement des prises"
        badge={{ text: `${rxList.filter((r) => r.status === 'ACTIVE').length} actives`, color: '#00D4FF' }}
      />

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <Button icon={PlusCircle} onClick={() => setShowCreate(true)} className="w-full">Nouvelle prescription</Button>
            <Button icon={RefreshCw} variant="secondary" onClick={loadPrescriptions} loading={loading} className="w-full">Actualiser</Button>
          </div>

          {loading && rxList.length === 0 && (
            <div className="rounded-xl p-4 text-sm text-gray-500" style={{ background: cardBg, border: '1px solid var(--border-soft)' }}>
              Chargement des prescriptions depuis la base de donnees...
            </div>
          )}

          {rxList.map((rx) => {
            const color = getAdherenceColor(rx.adherenceRate7d);
            const isSelected = String(selectedId) === String(rx.id);
            return (
              <button
                key={rx.id}
                onClick={() => setSelectedId(rx.id)}
                className={`w-full text-left rounded-2xl p-4 transition-all ${isSelected ? 'border-[#00D4FF]' : 'border-white/8 hover:border-white/20'}`}
                style={{
                  background: cardBg,
                  border: `1px solid ${isSelected ? '#00D4FF40' : 'var(--border-soft)'}`,
                  backdropFilter: 'blur(16px)',
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: `${color}15`, border: `1px solid ${color}30` }}>
                      <Pill size={14} color={color} />
                    </div>
                    <div>
                      <div className="font-semibold text-sm">{rx.medication}</div>
                      <div className="text-xs text-gray-500">{rx.dosage}</div>
                    </div>
                  </div>
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${rx.status === 'ACTIVE' ? 'bg-[#30D15820] text-[#30D158]' : 'bg-white/10 text-gray-500'}`}>
                    {rx.status}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-2.5 text-xs text-gray-500">
                  <User size={10} /> {rx.patientName || 'Patient inconnu'}
                </div>
                <AdherenceBar rate={rx.adherenceRate7d} showLabel size="sm" className="mt-2" />
              </button>
            );
          })}
        </div>

        {selected ? (
          <div className="lg:col-span-2 space-y-4">
            <div className="rounded-2xl p-5" style={{ background: cardBg, border: '1px solid rgba(0,212,255,0.1)', backdropFilter: 'blur(16px)' }}>
              <div className="flex items-start justify-between flex-wrap gap-3 mb-4">
                <div>
                  <h2 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 20 }}>{selected.medication}</h2>
                  <p className="text-sm text-gray-400 mt-0.5">{selected.dosage} - {selected.frequency}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Patient : <strong className="text-gray-300">{selected.patientName}</strong> - Prescrit par <strong className="text-gray-300">{selected.prescribedBy || `Dr. ${currentUser?.firstName || ''} ${currentUser?.lastName || ''}`}</strong>
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: '7 jours', value: selected.adherenceRate7d },
                    { label: '30 jours', value: selected.adherenceRate30d },
                  ].map((v, i) => (
                    <div key={i} className="text-center rounded-xl p-3" style={{ background: `${getAdherenceColor(v.value)}10`, border: `1px solid ${getAdherenceColor(v.value)}25` }}>
                      <div className="text-xl font-bold" style={{ fontFamily: 'Syne', color: getAdherenceColor(v.value) }}>{v.value}%</div>
                      <div className="text-[10px] text-gray-500">{v.label}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="p-3 rounded-xl text-sm" style={{ background: 'var(--surface-soft)', border: '1px solid var(--border-soft)' }}>
                <span className="text-gray-500">Indication : </span><span>{selected.indication}</span>
              </div>
              {selected.notes && (
                <div className="mt-2 p-3 rounded-xl text-xs text-orange-300" style={{ background: 'rgba(255,149,0,0.08)', border: '1px solid rgba(255,149,0,0.2)' }}>
                  {selected.notes}
                </div>
              )}
              <div className="mt-3 flex justify-end">
                <Button
                  variant="secondary"
                  onClick={deactivateSelected}
                  loading={busyKey === `deactivate-${selected.id}`}
                  disabled={selected.status !== 'ACTIVE'}
                >
                  Desactiver cette prescription
                </Button>
              </div>
            </div>

            <div className="rounded-2xl p-5" style={{ background: cardBg, border: '1px solid rgba(0,212,255,0.1)', backdropFilter: 'blur(16px)' }}>
              <h3 style={{ fontFamily: 'Syne', fontWeight: 700 }} className="text-sm mb-4">Prises du jour</h3>
              <div className="space-y-2">
                {selected.dailyIntakes?.map((intake, i) => (
                  <div
                    key={`${selected.id}-${intake.id}-${i}`}
                    className="flex items-center justify-between p-3 rounded-xl"
                    style={{
                      background: intake.taken ? 'rgba(48,209,88,0.08)' : 'rgba(255,45,85,0.06)',
                      border: `1px solid ${intake.taken ? 'rgba(48,209,88,0.2)' : 'rgba(255,45,85,0.15)'}`,
                    }}
                  >
                    <div className="flex items-center gap-3">
                      {intake.taken ? <CheckCircle2 size={18} color="#30D158" /> : <XCircle size={18} color="#FF2D55" />}
                      <div>
                        <div className="text-sm font-semibold">{intake.time}</div>
                        {intake.taken && <div className="text-xs text-gray-500">Prise a {intake.takenAt}</div>}
                        {!intake.taken && <div className="text-xs text-red-400">En attente</div>}
                      </div>
                    </div>
                    {!intake.taken && (
                      <div className="flex gap-2">
                        <Button
                          size="xs"
                          variant="success"
                          loading={busyKey === `${selected.id}-${intake.id}-yes`}
                          onClick={() => recordIntake(selected.id, intake, true)}
                        >
                          Prise
                        </Button>
                        <Button
                          size="xs"
                          variant="ghost"
                          loading={busyKey === `${selected.id}-${intake.id}-no`}
                          onClick={() => recordIntake(selected.id, intake, false)}
                        >
                          Non prise
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-2 flex items-center justify-center h-64 text-gray-500 rounded-2xl" style={{ background: cardBg, border: '1px solid var(--border-soft)' }}>
            <div className="text-center"><Pill size={36} className="mx-auto mb-3 opacity-30" /><p>Selectionnez une prescription</p></div>
          </div>
        )}
      </div>

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Nouvelle prescription" size="lg">
        <div className="space-y-4 p-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wide">Patient *</label>
              <select className="input-field" value={newRx.patientId} onChange={(e) => setNewRx((p) => ({ ...p, patientId: e.target.value }))}>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wide">Medicament *</label>
              <input className="input-field" value={newRx.medication} onChange={(e) => setNewRx((p) => ({ ...p, medication: e.target.value }))} placeholder="Ex: Amoxicilline" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wide">Dosage</label>
              <input className="input-field" value={newRx.dosage} onChange={(e) => setNewRx((p) => ({ ...p, dosage: e.target.value }))} placeholder="Ex: 500mg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wide">Voie d'administration</label>
              <select className="input-field" value={newRx.route} onChange={(e) => setNewRx((p) => ({ ...p, route: e.target.value }))}>
                {ROUTES.map((r) => <option key={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wide">Frequence</label>
              <select className="input-field" value={newRx.frequency} onChange={(e) => setNewRx((p) => ({ ...p, frequency: e.target.value }))}>
                {FREQUENCIES.map((f) => <option key={f}>{f}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wide">Duree</label>
              <input className="input-field" value={newRx.duration} onChange={(e) => setNewRx((p) => ({ ...p, duration: e.target.value }))} placeholder="Ex: 7 jours" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wide">Indication</label>
            <input className="input-field" value={newRx.indication} onChange={(e) => setNewRx((p) => ({ ...p, indication: e.target.value }))} placeholder="Motif de prescription" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wide">Notes / Precautions</label>
            <textarea className="input-field resize-none" rows={2} value={newRx.notes} onChange={(e) => setNewRx((p) => ({ ...p, notes: e.target.value }))} placeholder="Instructions particulieres..." />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setShowCreate(false)}>Annuler</Button>
            <Button onClick={createRx} icon={PlusCircle} loading={busyKey === 'create-rx'} disabled={!newRx.medication || !newRx.patientId || !newRx.dosage}>
              Creer la prescription
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
