/**
 * MediSmart — PatientCard Component
 * Carte patient complète pour la file d'attente et les listes.
 * Affiche : priorité, score, constantes critiques, tendance, actions rapides.
 */
import { useNavigate } from 'react-router-dom';
import { TrendingUp, TrendingDown, Minus, Clock, Stethoscope, ChevronRight, AlertTriangle } from 'lucide-react';
import { PriorityBadge } from './PriorityBadge.jsx';
import { ScoreRing } from './ScoreRing.jsx';
import { VitalSign } from './VitalSign.jsx';
import { getPriorityConfig, getAdherenceColor } from '../../utils/helpers.js';

export function PatientCard({ patient, compact = false, onOverride, showVitals = true }) {
  const navigate = useNavigate();
  const config = getPriorityConfig(patient.priorityLevel);
  const trendIcons = { up: TrendingUp, down: TrendingDown, stable: Minus };
  const TrendIcon = trendIcons[patient.scoreTrend] || Minus;
  const trendColors = { up: '#FF2D55', down: '#30D158', stable: '#8888AA' };

  // Déterminer le statut des vitaux pour colorisation
  const spo2Status = !patient.vitals?.spo2 ? 'unknown'
    : patient.vitals.spo2 < 88 ? 'critical'
    : patient.vitals.spo2 < 94 ? 'warning' : 'normal';

  const hrStatus = !patient.vitals?.hr ? 'unknown'
    : patient.vitals.hr > 110 || patient.vitals.hr < 50 ? 'critical'
    : patient.vitals.hr > 100 ? 'warning' : 'normal';

  if (compact) {
    return (
      <div className={`${config.bg} rounded-xl p-3 flex items-center gap-3 cursor-pointer transition-all hover:brightness-110`}
        onClick={() => navigate(`/app/patients/${patient.id}`)}>
        <ScoreRing score={patient.priorityScore} size={48} showLabel={false} />
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-sm truncate">{patient.firstName} {patient.lastName}</div>
          <div className="text-xs text-gray-500 truncate">{patient.chiefComplaint}</div>
        </div>
        <PriorityBadge level={patient.priorityLevel} size="sm" animated={patient.priorityLevel === 'CRITIQUE'} />
      </div>
    );
  }

  return (
    <div className={`${config.bg} rounded-2xl overflow-hidden transition-all hover:brightness-110 hover:shadow-lg group`}
      style={{ boxShadow: patient.priorityLevel === 'CRITIQUE' ? `0 0 20px ${config.color}22` : undefined }}>
      {/* Header */}
      <div className="p-4 flex items-start gap-4">
        {/* Score ring */}
        <div className="flex-shrink-0 relative">
          <ScoreRing score={patient.priorityScore} size={64} />
          <div className="absolute -bottom-1 -right-1 flex items-center gap-0.5"
            style={{ color: trendColors[patient.scoreTrend] }}>
            <TrendIcon size={12} />
          </div>
        </div>

        {/* Info principale */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div>
              <h3 className="font-bold text-base leading-tight">
                {patient.firstName} {patient.lastName}
              </h3>
              <p className="text-xs text-gray-500">{patient.age} ans · {patient.gender === 'M' ? 'Homme' : 'Femme'} · {patient.room}</p>
            </div>
            <PriorityBadge level={patient.priorityLevel} animated={patient.priorityLevel === 'CRITIQUE'} />
          </div>

          <p className="text-sm text-gray-400 mt-1.5 line-clamp-2">{patient.chiefComplaint}</p>

          {/* Méta */}
          <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
            <span className="flex items-center gap-1"><Clock size={11} /> {patient.waitTime}</span>
            <span className="flex items-center gap-1"><Stethoscope size={11} /> {patient.physician?.replace('Dr. ', '')}</span>
            <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold
              ${patient.status === 'EN_TRAITEMENT'
                ? 'bg-[#30D15820] text-[#30D158] border border-[#30D15840]'
                : 'bg-white/10 text-gray-400'}`}>
              {patient.status?.replace('_', ' ')}
            </span>
          </div>
        </div>
      </div>

      {/* Constantes vitales */}
      {showVitals && patient.vitals && (
        <div className="px-4 pb-3">
          <div className="grid grid-cols-4 gap-2">
            <VitalSign label="FC" value={patient.vitals.hr} unit="bpm" status={hrStatus} size="sm" />
            <VitalSign label="SpO₂" value={patient.vitals.spo2} unit="%" status={spo2Status} size="sm" />
            <VitalSign label="T°" value={patient.vitals.temp} unit="°C"
              status={patient.vitals.temp >= 38.5 ? 'warning' : patient.vitals.temp >= 40 ? 'critical' : 'normal'} size="sm" />
            <VitalSign label="FR" value={patient.vitals.rr} unit="/min"
              status={patient.vitals.rr > 25 ? 'warning' : 'normal'} size="sm" />
          </div>
        </div>
      )}

      {/* Adhérence + actions */}
      <div className="px-4 pb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs">
          <span className="text-gray-500">Adhérence :</span>
          <span style={{ color: getAdherenceColor(patient.adherenceRate), fontFamily: 'JetBrains Mono' }} className="font-bold">
            {patient.adherenceRate}%
          </span>
        </div>

        <div className="flex items-center gap-2">
          {onOverride && (
            <button onClick={(e) => { e.stopPropagation(); onOverride(patient); }}
              className="flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-lg transition-all hover:opacity-80"
              style={{ background: `${config.color}20`, color: config.color, border: `1px solid ${config.color}35` }}>
              <AlertTriangle size={10} /> Surclasser
            </button>
          )}
          <button onClick={() => navigate(`/app/patients/${patient.id}`)}
            className="flex items-center gap-1 text-[11px] font-semibold px-3 py-1.5 rounded-lg btn-primary text-[#070B14]">
            Voir <ChevronRight size={12} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default PatientCard;
