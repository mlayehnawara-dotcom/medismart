import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, RefreshCw, AlertTriangle, ChevronUp, Clock } from 'lucide-react';
import { PatientCard } from '../../components/medical/PatientCard.jsx';
import { PriorityBadge } from '../../components/medical/PriorityBadge.jsx';
import { ScoreRing } from '../../components/medical/ScoreRing.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { Button } from '../../components/common/Button.jsx';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { PatientCardSkeleton } from '../../components/common/LoadingSkeleton.jsx';
import usePatients from '../../hooks/usePatients.js';
import useAppStore from '../../store/appStore.js';
import { getPriorityConfig, formatTime } from '../../utils/helpers.js';

const LEVELS = ['Tous', 'CRITIQUE', 'URGENT', 'SEMI-URGENT', 'NON-URGENT'];
const TREND_ICONS = { up: '↑', down: '↓', stable: '→' };
const TREND_COLORS = { up: '#FF2D55', down: '#30D158', stable: '#8888AA' };

export default function PriorityQueue() {
  const navigate = useNavigate();
  const { patients, loading, stats, load, overridePriority } = usePatients();
  const { currentUser, isDark } = useAppStore();
  const [filter, setFilter]   = useState('Tous');
  const [search, setSearch]   = useState('');
  const [overrideModal, setOverrideModal] = useState(null); // patient
  const [overrideLevel, setOverrideLevel] = useState('URGENT');
  const [overrideReason, setOverrideReason] = useState('');
  const [overriding, setOverriding] = useState(false);

  const filtered = patients.filter(p => {
    const matchFilter = filter === 'Tous' || p.priorityLevel === filter;
    const matchSearch = !search || `${p.firstName} ${p.lastName} ${p.chiefComplaint}`.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const handleOverride = async () => {
    if (!overrideModal || !overrideReason) return;
    setOverriding(true);
    try {
      await overridePriority(overrideModal.id, overrideLevel, overrideReason, currentUser?.id);
      setOverrideModal(null);
      setOverrideReason('');
    } finally {
      setOverriding(false);
    }
  };

  const cardBg = isDark ? 'var(--surface)' : 'var(--surface-elevated)';

  return (
    <div className="space-y-5 pb-6">
      <PageHeader
        title="File d'Attente Priorisée"
        subtitle={`${patients.length} patients · Mise à jour temps réel`}
        badge={{ text: `${stats.critical} CRITIQUE(S)`, color: '#FF2D55' }}
        actions={
          <Button variant="secondary" icon={RefreshCw} onClick={load} size="sm">
            Actualiser
          </Button>
        }
      />

      {/* Stats rapides */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'CRITIQUE', count: stats.critical, color: '#FF2D55' },
          { label: 'URGENT', count: stats.urgent, color: '#FF9500' },
          { label: 'SEMI-URGENT', count: stats.semi, color: '#00D4FF' },
          { label: 'NON-URGENT', count: stats.nonUrgent, color: '#30D158' },
        ].map((s, i) => (
          <button key={i} onClick={() => setFilter(s.label === filter ? 'Tous' : s.label)}
            className="rounded-xl p-3 text-center transition-all"
            style={{
              background: filter === s.label ? `${s.color}20` : 'var(--surface-strong)',
              border: `1px solid ${filter === s.label ? s.color : 'var(--border-soft)'}`,
            }}>
            <div className="text-xl font-bold" style={{ fontFamily: 'Syne', color: s.color }}>{s.count}</div>
            <div className="text-[9px] font-bold text-gray-500 mt-0.5">{s.label}</div>
          </button>
        ))}
      </div>

      {/* Filtres + Recherche */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input className="input-field pl-9 py-2.5 text-sm" placeholder="Rechercher un patient..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-1">
          {LEVELS.map(l => (
            <button key={l} onClick={() => setFilter(l)}
              className={`text-xs font-semibold px-3 py-2 rounded-xl transition-all ${filter === l ? 'bg-[#00D4FF] text-[#070B14]' : 'bg-white/8 text-gray-400 hover:bg-white/12'}`}>
              {l === 'Tous' ? l : l.split('-')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Table vue (desktop) */}
      <div className="rounded-2xl overflow-hidden" style={{ background: cardBg, border: '1px solid rgba(0,212,255,0.1)' }}>
        {/* Sticky Header */}
        <div className="grid text-[10px] font-bold uppercase tracking-widest text-gray-500 px-4 py-3 border-b border-white/10 sticky top-0 z-10"
          style={{ background: 'var(--surface-solid)', backdropFilter: 'blur(8px)', gridTemplateColumns: '64px 1fr 120px 100px 90px 110px 120px' }}>
          <span>Score</span>
          <span>Patient</span>
          <span>Motif</span>
          <span>Constantes</span>
          <span>Priorité</span>
          <span>Attente</span>
          <span>Actions</span>
        </div>

        <div className="divide-y divide-white/5">
          {loading
            ? [...Array(4)].map((_, i) => (
              <div key={i} className="px-4 py-3 animate-pulse flex gap-4">
                <div className="w-12 h-12 rounded-full bg-white/8" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-white/8 rounded w-48" />
                  <div className="h-3 bg-white/8 rounded w-64" />
                </div>
              </div>
            ))
            : filtered.map((p, i) => {
              const cfg = getPriorityConfig(p.priorityLevel);
              return (
                <div key={p.id}
                  className={`table-row-hover grid items-center px-4 py-3 cursor-pointer`}
                  style={{
                    gridTemplateColumns: '64px 1fr 120px 100px 90px 110px 120px',
                    borderLeft: `2px solid ${cfg.color}`,
                    background: p.priorityLevel === 'CRITIQUE' ? `rgba(255,45,85,0.04)` : undefined,
                  }}
                  onClick={() => navigate(`/app/patients/${p.id}`)}>

                  {/* Score */}
                  <div className="flex items-center gap-1.5">
                    <ScoreRing score={p.priorityScore} size={42} showLabel={false} />
                    <span style={{ color: TREND_COLORS[p.scoreTrend], fontSize: 16 }}>{TREND_ICONS[p.scoreTrend]}</span>
                  </div>

                  {/* Patient */}
                  <div>
                    <div className="font-semibold text-sm">{p.firstName} {p.lastName}</div>
                    <div className="text-xs text-gray-500">{p.age} ans · {p.room}</div>
                  </div>

                  {/* Motif */}
                  <div className="text-xs text-gray-400 line-clamp-2 pr-2">{p.chiefComplaint}</div>

                  {/* Constantes critiques */}
                  <div className="text-xs space-y-0.5">
                    <span className="flex gap-1 text-[10px]">
                      <span className="text-gray-500">SpO₂</span>
                      <span style={{ fontFamily: 'JetBrains Mono', color: p.vitals?.spo2 < 90 ? '#FF2D55' : '#30D158' }}>
                        {p.vitals?.spo2}%
                      </span>
                    </span>
                    <span className="flex gap-1 text-[10px]">
                      <span className="text-gray-500">FC</span>
                      <span style={{ fontFamily: 'JetBrains Mono', color: p.vitals?.hr > 110 ? '#FF9500' : isDark ? '#E8ECF4' : '#0A1628' }}>
                        {p.vitals?.hr}
                      </span>
                    </span>
                  </div>

                  {/* Badge priorité */}
                  <PriorityBadge level={p.priorityLevel} size="sm" animated={p.priorityLevel === 'CRITIQUE'} />

                  {/* Attente */}
                  <div className="flex items-center gap-1 text-xs text-gray-400">
                    <Clock size={11} /> {p.waitTime}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                    {(currentUser?.role === 'MEDECIN' || currentUser?.role === 'SUPER_ADMIN') && (
                      <button onClick={() => { setOverrideModal(p); setOverrideLevel(p.priorityLevel); }}
                        className="text-[9px] font-bold px-2 py-1 rounded-lg transition-all"
                        style={{ background: `${cfg.color}15`, color: cfg.color, border: `1px solid ${cfg.color}30` }}>
                        <ChevronUp size={10} className="inline mr-0.5" /> Surclasser
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
        </div>

        {filtered.length === 0 && !loading && (
          <div className="text-center py-12 text-gray-500">
            <AlertTriangle size={32} className="mx-auto mb-3 opacity-30" />
            <p>Aucun patient ne correspond à vos critères</p>
          </div>
        )}
      </div>

      {/* Override Modal */}
      <Modal isOpen={!!overrideModal} onClose={() => setOverrideModal(null)}
        title="Surclassement de priorité"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOverrideModal(null)}>Annuler</Button>
            <Button loading={overriding} onClick={handleOverride} disabled={!overrideReason}>
              Confirmer le surclassement
            </Button>
          </>
        }>
        {overrideModal && (
          <div className="space-y-4">
            <div className="p-3 rounded-xl bg-white/5">
              <div className="font-semibold">{overrideModal.firstName} {overrideModal.lastName}</div>
              <div className="text-sm text-gray-500 mt-0.5">{overrideModal.chiefComplaint}</div>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2">
                Nouveau niveau de priorité
              </label>
              <div className="grid grid-cols-2 gap-2">
                {['CRITIQUE', 'URGENT', 'SEMI-URGENT', 'NON-URGENT'].map(l => {
                  const c = getPriorityConfig(l);
                  return (
                    <button key={l} onClick={() => setOverrideLevel(l)}
                      className="py-2 px-3 rounded-xl text-xs font-bold transition-all"
                      style={{
                        background: overrideLevel === l ? `${c.color}25` : 'var(--surface-soft)',
                        border: `1px solid ${overrideLevel === l ? c.color : 'var(--border-soft)'}`,
                        color: overrideLevel === l ? c.color : '#8888AA',
                      }}>
                      {l}
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2">
                Raison clinique (obligatoire)
              </label>
              <textarea className="input-field resize-none" rows={3}
                placeholder="Justification médicale du surclassement..."
                value={overrideReason} onChange={e => setOverrideReason(e.target.value)} />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
