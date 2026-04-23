/**
 * MediSmart - Calendrier Therapeutique
 * 7-day adherence calendar from backend prescription/intake data.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Calendar, CheckCircle2, XCircle, Clock, Pill, RefreshCw } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { AdherenceBar } from '../../components/medical/AdherenceBar.jsx';
import { Button } from '../../components/common/Button.jsx';
import useAppStore from '../../store/appStore.js';
import usePatients from '../../hooks/usePatients.js';
import { prescriptionService } from '../../services/prescriptionService.js';
import { getAdherenceColor } from '../../utils/helpers.js';

const buildWeekDays = () => {
  const rows = [];
  for (let i = 6; i >= 0; i -= 1) {
    const day = new Date();
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() - i);

    rows.push({
      dayLabel: day.toLocaleDateString('fr-TN', { weekday: 'short' }),
      dateLabel: day.toLocaleDateString('fr-TN', { day: '2-digit', month: 'short' }),
    });
  }
  return rows;
};

const WEEK_DAYS = buildWeekDays();

export default function TherapeuticCalendar() {
  const { isDark } = useAppStore();
  const { patients } = usePatients();

  const [prescriptions, setPrescriptions] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState('');
  const [hoveredCell, setHoveredCell] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    if (patients.length === 0) {
      setPrescriptions([]);
      setSelectedPatient('');
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const rows = await prescriptionService.getAllForPatients(patients);
      setPrescriptions(rows);
      setSelectedPatient((prev) => {
        const options = [...new Set(rows.map((rx) => rx.patientName).filter(Boolean))];
        if (options.length === 0) return '';
        if (!prev || !options.includes(prev)) return options[0];
        return prev;
      });
    } finally {
      setLoading(false);
    }
  }, [patients]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const c = isDark;
  const cardBg = c ? 'var(--surface)' : 'var(--surface-elevated)';
  const border = c ? 'rgba(0,212,255,0.1)' : 'rgba(10,37,64,0.1)';
  const text = c ? '#E8ECF4' : '#0A1628';
  const sub = '#6B7280';

  const patientOptions = useMemo(
    () => [...new Set(prescriptions.map((rx) => rx.patientName).filter(Boolean))],
    [prescriptions]
  );

  const patientRxList = useMemo(
    () => prescriptions.filter((rx) => rx.patientName === selectedPatient),
    [prescriptions, selectedPatient]
  );

  const patientInfo = useMemo(() => {
    if (!selectedPatient) return null;
    const found = patients.find((p) => `${p.firstName} ${p.lastName}`.trim() === selectedPatient);
    if (found) return found;
    return null;
  }, [patients, selectedPatient]);

  const avgAdherence = useMemo(() => {
    if (patientRxList.length === 0) return 0;
    const total = patientRxList.reduce((sum, rx) => sum + Number(rx.adherenceRate7d || 0), 0);
    return Math.round(total / patientRxList.length);
  }, [patientRxList]);

  const getCellStyle = (rate) => {
    if (rate === 100) return { bg: 'rgba(48,209,88,0.25)', border: 'rgba(48,209,88,0.5)', color: '#30D158' };
    if (rate > 0) return { bg: 'rgba(255,149,0,0.2)', border: 'rgba(255,149,0,0.45)', color: '#FF9500' };
    return { bg: 'rgba(255,45,85,0.15)', border: 'rgba(255,45,85,0.35)', color: '#FF2D55' };
  };

  const getCellIcon = (rate) => {
    if (rate === 100) return <CheckCircle2 size={12} color="#30D158" />;
    if (rate > 0) return <Clock size={12} color="#FF9500" />;
    return <XCircle size={12} color="#FF2D55" />;
  };

  const patientSummaryRows = useMemo(() => {
    const grouped = new Map();

    prescriptions.forEach((rx) => {
      if (!grouped.has(rx.patientName)) {
        grouped.set(rx.patientName, { total: 0, count: 0, sample: rx });
      }
      const bucket = grouped.get(rx.patientName);
      bucket.total += Number(rx.adherenceRate7d || 0);
      bucket.count += 1;
      bucket.sample = rx;
    });

    return Array.from(grouped.entries()).map(([name, bucket]) => {
      const patient = patients.find((p) => `${p.firstName} ${p.lastName}`.trim() === name);
      const adherenceRate = bucket.count > 0 ? Math.round(bucket.total / bucket.count) : 0;
      return {
        id: patient?.id || name,
        firstName: patient?.firstName || name.split(' ')[0] || 'Patient',
        lastName: patient?.lastName || name.split(' ').slice(1).join(' '),
        priorityLevel: patient?.priorityLevel || 'NON-URGENT',
        adherenceRate,
      };
    });
  }, [prescriptions, patients]);

  return (
    <div className="space-y-5 pb-6">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <PageHeader title="Calendrier Therapeutique" subtitle="Vue hebdomadaire des prises medicamenteuses par patient" badge={{ text: '7 jours', color: '#00D4FF' }} />
        <Button icon={RefreshCw} variant="secondary" size="sm" onClick={loadData} loading={loading}>Actualiser</Button>
      </div>

      <div className="flex flex-wrap gap-3">
        {patientOptions.map((name) => (
          <button
            key={name}
            onClick={() => setSelectedPatient(name)}
            className="px-4 py-2 rounded-xl text-sm font-semibold transition-all"
            style={{
              background: selectedPatient === name ? 'rgba(0,212,255,0.15)' : cardBg,
              border: `1px solid ${selectedPatient === name ? '#00D4FF' : border}`,
              color: selectedPatient === name ? '#00D4FF' : sub,
              backdropFilter: 'blur(16px)',
            }}
          >
            {name}
          </button>
        ))}
      </div>

      {patientInfo && (
        <div className="rounded-2xl p-4 flex items-center gap-5 flex-wrap" style={{ background: cardBg, border: `1px solid ${border}`, backdropFilter: 'blur(16px)' }}>
          <div className="w-12 h-12 rounded-full flex items-center justify-center text-base font-bold flex-shrink-0" style={{ background: 'rgba(0,212,255,0.12)', color: '#00D4FF', fontFamily: 'Syne' }}>
            {patientInfo.firstName?.[0]}{patientInfo.lastName?.[0]}
          </div>
          <div className="flex-1 min-w-0">
            <h3 style={{ fontFamily: 'Syne', fontWeight: 700, color: text, fontSize: 16 }}>{patientInfo.firstName} {patientInfo.lastName}</h3>
            <p className="text-xs mt-0.5" style={{ color: sub }}>
              {patientInfo.age} ans - {patientInfo.conditions?.join(', ') || 'Aucun antecedent'} - {patientRxList.length} prescription(s)
            </p>
          </div>
          <div className="flex items-center gap-4 flex-wrap">
            <div className="text-center">
              <div className="text-xl font-bold" style={{ fontFamily: 'Syne', color: getAdherenceColor(avgAdherence) }}>{avgAdherence}%</div>
              <div className="text-[10px]" style={{ color: sub }}>Adherence 7j</div>
            </div>
            <div className="w-32"><AdherenceBar rate={avgAdherence} showLabel={false} height={6} /></div>
          </div>
        </div>
      )}

      {loading && patientRxList.length === 0 && (
        <div className="rounded-xl p-4 text-sm text-gray-500" style={{ background: cardBg, border: `1px solid ${border}` }}>
          Chargement du calendrier therapeutique depuis la base de donnees...
        </div>
      )}

      {patientRxList.length === 0 && !loading ? (
        <div className="flex flex-col items-center justify-center py-16 rounded-2xl" style={{ background: cardBg, border: `1px solid ${border}` }}>
          <Pill size={36} className="mb-3 opacity-30" style={{ color: sub }} />
          <p style={{ color: sub }}>Aucune prescription active pour ce patient</p>
        </div>
      ) : (
        <div className="rounded-2xl overflow-hidden" style={{ background: cardBg, border: `1px solid ${border}`, backdropFilter: 'blur(16px)' }}>
          <div className="grid border-b" style={{ gridTemplateColumns: '220px repeat(7, 1fr)', borderColor: border }}>
            <div className="p-3 flex items-center gap-2" style={{ borderRight: `1px solid ${border}` }}>
              <Calendar size={13} color="#00D4FF" />
              <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: sub }}>Medicament</span>
            </div>
            {WEEK_DAYS.map((entry, i) => (
              <div key={i} className="p-3 text-center" style={{ borderRight: `1px solid ${border}` }}>
                <div className="text-xs font-bold" style={{ color: text }}>{entry.dayLabel}</div>
                <div className="text-[10px]" style={{ color: sub }}>{entry.dateLabel}</div>
              </div>
            ))}
          </div>

          {patientRxList.map((rx, rxIdx) => {
            const cells = rx.adherenceData || [];
            const weekAdherence = cells.length ? Math.round(cells.reduce((s, c) => s + Number(c.rate || 0), 0) / cells.length) : 0;

            return (
              <div key={rx.id} className="grid" style={{ gridTemplateColumns: '220px repeat(7, 1fr)', borderBottom: rxIdx < patientRxList.length - 1 ? `1px solid ${border}` : 'none' }}>
                <div className="p-3 flex flex-col gap-1" style={{ borderRight: `1px solid ${border}` }}>
                  <div className="flex items-center gap-1.5">
                    <Pill size={11} color="#00D4FF" />
                    <span className="text-sm font-semibold" style={{ color: text }}>{rx.medication}</span>
                  </div>
                  <span className="text-[10px]" style={{ color: sub }}>{rx.dosage}</span>
                  <span className="text-[10px]" style={{ color: sub }}>{rx.frequency}</span>
                  <div className="mt-1 flex items-center gap-1.5">
                    <AdherenceBar rate={weekAdherence} showLabel={false} height={3} />
                    <span className="text-[10px] font-mono font-bold" style={{ color: getAdherenceColor(weekAdherence) }}>{weekAdherence}%</span>
                  </div>
                </div>

                {WEEK_DAYS.map((_, dayIdx) => {
                  const dayCell = cells[dayIdx];
                  const rate = Number(dayCell?.rate || 0);
                  const style = getCellStyle(rate);
                  const isToday = dayIdx === WEEK_DAYS.length - 1;
                  const cellKey = `${rx.id}-${dayIdx}`;

                  return (
                    <div
                      key={dayIdx}
                      className="p-2 flex flex-col items-center justify-center gap-1 cursor-pointer transition-all"
                      style={{
                        borderRight: dayIdx < WEEK_DAYS.length - 1 ? `1px solid ${border}` : 'none',
                        background: hoveredCell === cellKey ? `${style.color}20` : isToday ? `${style.bg}` : 'transparent',
                        border: isToday ? `1px solid ${style.border}` : undefined,
                        borderRadius: isToday ? 8 : 0,
                        margin: isToday ? 4 : 0,
                      }}
                      onMouseEnter={() => setHoveredCell(cellKey)}
                      onMouseLeave={() => setHoveredCell(null)}
                    >
                      {getCellIcon(rate)}
                      <span className="text-[9px] font-bold font-mono" style={{ color: style.color }}>
                        {rate === 100 ? 'OK' : rate > 0 ? `${rate}%` : 'X'}
                      </span>
                    </div>
                  );
                })}
              </div>
            );
          })}

          <div className="p-3 flex items-center gap-6 border-t" style={{ borderColor: border }}>
            <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: sub }}>Legende :</span>
            {[
              { icon: <CheckCircle2 size={11} color="#30D158" />, label: 'Prise complete (100%)', color: '#30D158' },
              { icon: <Clock size={11} color="#FF9500" />, label: 'Prise partielle', color: '#FF9500' },
              { icon: <XCircle size={11} color="#FF2D55" />, label: 'Non prise', color: '#FF2D55' },
            ].map((l, i) => (
              <span key={i} className="flex items-center gap-1.5 text-[10px]" style={{ color: l.color }}>{l.icon} {l.label}</span>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-2xl p-5" style={{ background: cardBg, border: `1px solid ${border}`, backdropFilter: 'blur(16px)' }}>
        <h3 style={{ fontFamily: 'Syne', fontWeight: 700, color: text, fontSize: 15 }} className="mb-4">Vue globale - Adherence tous patients</h3>
        <div className="space-y-3">
          {patientSummaryRows.map((p) => (
            <div key={p.id} className="flex items-center gap-4">
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0" style={{ background: 'rgba(0,212,255,0.12)', color: '#00D4FF' }}>
                {p.firstName?.[0]}{p.lastName?.[0]}
              </div>
              <div className="w-36 flex-shrink-0">
                <div className="text-xs font-semibold" style={{ color: text }}>{p.firstName} {p.lastName}</div>
                <div className="text-[10px]" style={{ color: sub }}>{p.priorityLevel}</div>
              </div>
              <div className="flex-1"><AdherenceBar rate={p.adherenceRate} height={6} /></div>
              {p.adherenceRate < 80 && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0" style={{ background: 'rgba(255,149,0,0.15)', color: '#FF9500', border: '1px solid rgba(255,149,0,0.3)' }}>
                  Attention
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
