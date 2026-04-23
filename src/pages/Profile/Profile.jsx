/**
 * MediSmart - Profil Utilisateur
 * Backend-driven profile stats and activity.
 */
import { useEffect, useMemo, useState } from 'react';
import {
  Mail,
  Phone,
  Shield,
  Clock,
  LogOut,
  Edit3,
  Save,
  CheckCircle,
  Key,
  Activity,
  Calendar,
  RefreshCw,
} from 'lucide-react';
import useAppStore from '../../store/appStore.js';
import { useNavigate } from 'react-router-dom';
import { formatDateTime } from '../../utils/helpers.js';
import { analyticsService } from '../../services/analyticsService.js';

const ROLE_CONFIGS = {
  MEDECIN: { label: 'Medecin Urgentiste', color: '#00D4FF', badge: 'MD' },
  INFIRMIER: { label: 'Infirmier(e)', color: '#30D158', badge: 'INF' },
  ADMIN_HOSPITAL: { label: 'Administrateur Hosp.', color: '#BF5AF2', badge: 'ADM' },
  SUPER_ADMIN: { label: 'Super Administrateur', color: '#FF9500', badge: 'SA' },
};

const buildMatricule = (user) => {
  const role = user?.role || 'INFIRMIER';
  const prefix = role === 'MEDECIN' ? 'MED' : role === 'INFIRMIER' ? 'INF' : role === 'SUPER_ADMIN' ? 'SUP' : 'ADM';
  return `${prefix}-${String(user?.id || '').padStart(4, '0')}`;
};

export default function Profile() {
  const navigate = useNavigate();
  const { currentUser, isDark, logout } = useAppStore();

  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  const [firstName, setFirstName] = useState(currentUser?.firstName || '');
  const [lastName, setLastName] = useState(currentUser?.lastName || '');
  const [phone, setPhone] = useState('+216 00 000 000');
  const [email] = useState(currentUser?.email || '');

  const [overview, setOverview] = useState({ kpiData: {} });
  const [activityEvents, setActivityEvents] = useState([]);

  const roleConfig = ROLE_CONFIGS[currentUser?.role] || ROLE_CONFIGS.MEDECIN;
  const c = isDark;
  const cardBg = c ? 'var(--surface)' : 'var(--surface-elevated)';
  const border = c ? 'rgba(0,212,255,0.1)' : 'rgba(10,37,64,0.1)';
  const text = c ? '#E8ECF4' : '#0A1628';
  const sub = '#6B7280';

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      setLoading(true);
      try {
        const [overviewData, activityData] = await Promise.all([
          analyticsService.getOverview(),
          analyticsService.getServiceActivity(),
        ]);

        if (!mounted) return;
        setOverview(overviewData || { kpiData: {} });
        setActivityEvents(activityData?.events || []);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();

    return () => {
      mounted = false;
    };
  }, []);

  const handleSave = () => {
    setSaved(true);
    setEditing(false);
    setTimeout(() => setSaved(false), 2500);
  };

  const userLogs = activityEvents.slice(0, 5);
  const kpi = overview?.kpiData || {};

  const lastConnection = useMemo(() => {
    if (userLogs.length === 0) return new Date().toISOString();
    return new Date().toISOString();
  }, [userLogs]);

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-6">
      <div className="relative rounded-2xl overflow-hidden" style={{ background: cardBg, border: `1px solid ${border}`, backdropFilter: 'blur(16px)' }}>
        <div className="h-24 relative" style={{ background: `linear-gradient(135deg, ${roleConfig.color}20 0%, rgba(191,90,242,0.1) 100%)` }}>
          <svg className="absolute inset-0 w-full h-full opacity-10" preserveAspectRatio="none">
            <polyline points="0,50 60,50 80,20 100,80 120,50 200,50 220,30 240,70 260,50 1200,50" fill="none" stroke={roleConfig.color} strokeWidth="1.5" />
          </svg>
        </div>

        <div className="px-6 pb-6">
          <div className="flex items-end justify-between -mt-10 mb-4">
            <div className="relative">
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-2xl font-bold border-4" style={{ background: `${roleConfig.color}20`, color: roleConfig.color, fontFamily: 'Syne', borderColor: c ? '#080D1E' : '#fff', boxShadow: `0 0 30px ${roleConfig.color}30` }}>
                {currentUser?.firstName?.[0]}{currentUser?.lastName?.[0]}
              </div>
              <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center border-2" style={{ background: '#30D158', borderColor: c ? '#080D1E' : '#fff' }}>
                <CheckCircle size={10} color="#070B14" />
              </div>
            </div>
            <div className="flex gap-2">
              <Button icon={RefreshCw} variant="secondary" size="sm" onClick={() => window.location.reload()}>
                Rafraichir
              </Button>
              {editing ? (
                <>
                  <button onClick={() => setEditing(false)} className="px-4 py-2 rounded-xl text-sm font-semibold transition-all" style={{ background: 'rgba(255,255,255,0.06)', border: `1px solid ${border}`, color: sub }}>
                    Annuler
                  </button>
                  <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold" style={{ background: `linear-gradient(135deg, ${roleConfig.color}, ${roleConfig.color}BB)`, color: '#070B14', fontFamily: 'Syne' }}>
                    <Save size={14} /> Enregistrer
                  </button>
                </>
              ) : (
                <>
                  <button onClick={() => setEditing(true)} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all" style={{ background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.25)', color: '#00D4FF' }}>
                    <Edit3 size={14} /> Modifier
                  </button>
                  <button
                    onClick={async () => {
                      await logout();
                      navigate('/');
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all"
                    style={{ background: 'rgba(255,45,85,0.1)', border: '1px solid rgba(255,45,85,0.25)', color: '#FF2D55' }}
                  >
                    <LogOut size={14} /> Deconnexion
                  </button>
                </>
              )}
            </div>
          </div>

          <div>
            {editing ? (
              <div className="grid sm:grid-cols-2 gap-3 mb-3">
                <div>
                  <label className="block text-[10px] font-bold tracking-wider mb-1" style={{ color: sub }}>PRENOM</label>
                  <input value={firstName} onChange={(e) => setFirstName(e.target.value)} className="input-field text-sm" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold tracking-wider mb-1" style={{ color: sub }}>NOM</label>
                  <input value={lastName} onChange={(e) => setLastName(e.target.value)} className="input-field text-sm" />
                </div>
              </div>
            ) : (
              <h2 style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 24, color: text }}>{firstName} {lastName}</h2>
            )}
            <div className="flex items-center gap-3 mt-1 flex-wrap">
              <span className="text-xs font-bold px-3 py-1 rounded-full" style={{ background: `${roleConfig.color}15`, color: roleConfig.color, border: `1px solid ${roleConfig.color}35` }}>
                {roleConfig.label}
              </span>
              <span className="text-xs text-gray-500 flex items-center gap-1"><CheckCircle size={11} color="#30D158" /> Compte verifie</span>
              {saved && <span className="text-xs flex items-center gap-1" style={{ color: '#30D158' }}><CheckCircle size={11} /> Profil mis a jour</span>}
            </div>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="rounded-2xl p-5" style={{ background: cardBg, border: `1px solid ${border}`, backdropFilter: 'blur(16px)' }}>
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700, color: text, fontSize: 15 }} className="mb-4">Informations de contact</h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: c ? 'var(--surface-soft)' : 'rgba(10,37,64,0.03)', border: `1px solid ${border}` }}>
              <Mail size={15} color="#00D4FF" />
              <div>
                <p className="text-[10px] font-semibold tracking-wider" style={{ color: sub }}>EMAIL</p>
                <p className="text-sm font-mono" style={{ color: text }}>{email}</p>
              </div>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl" style={{ background: c ? 'var(--surface-soft)' : 'rgba(10,37,64,0.03)', border: `1px solid ${border}` }}>
              <div className="flex items-center gap-3">
                <Phone size={15} color="#30D158" />
                <div>
                  <p className="text-[10px] font-semibold tracking-wider" style={{ color: sub }}>TELEPHONE</p>
                  {editing ? <input value={phone} onChange={(e) => setPhone(e.target.value)} className="input-field text-sm mt-1 py-1" style={{ width: 180 }} /> : <p className="text-sm font-mono" style={{ color: text }}>{phone}</p>}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl p-5" style={{ background: cardBg, border: `1px solid ${border}`, backdropFilter: 'blur(16px)' }}>
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700, color: text, fontSize: 15 }} className="mb-4">Informations du compte</h3>
          <div className="space-y-3">
            {[
              { icon: Shield, label: 'ROLE', value: roleConfig.label, color: roleConfig.color },
              { icon: Key, label: 'MATRICULE', value: buildMatricule(currentUser), color: '#BF5AF2' },
              { icon: Calendar, label: 'MEMBRE DEPUIS', value: 'Session active', color: '#FF9500' },
              { icon: Clock, label: 'DERNIERE CONNEXION', value: formatDateTime(lastConnection), color: '#00D4FF' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: c ? 'var(--surface-soft)' : 'rgba(10,37,64,0.03)', border: `1px solid ${border}` }}>
                <item.icon size={15} color={item.color} />
                <div>
                  <p className="text-[10px] font-semibold tracking-wider" style={{ color: sub }}>{item.label}</p>
                  <p className="text-sm font-mono" style={{ color: item.color }}>{item.value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Admissions', value: kpi.totalPatientsToday || 0, color: '#00D4FF', sub: 'Dernieres 24h' },
          { label: 'Prescriptions', value: kpi.activePrescriptions || 0, color: '#30D158', sub: 'Actives' },
          { label: 'Alertes actives', value: kpi.alertsActive || 0, color: '#FF9500', sub: 'A traiter' },
          { label: 'Personnel', value: kpi.staffOnDuty || 0, color: '#BF5AF2', sub: "En service" },
        ].map((s, i) => (
          <div key={i} className="rounded-2xl p-4 text-center" style={{ background: cardBg, border: `1px solid ${s.color}20`, backdropFilter: 'blur(16px)' }}>
            <div style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 24, color: s.color }}>{loading ? '...' : s.value}</div>
            <div className="text-xs font-semibold mt-1" style={{ color: text }}>{s.label}</div>
            <div className="text-[10px] mt-0.5" style={{ color: sub }}>{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="rounded-2xl p-5" style={{ background: cardBg, border: `1px solid ${border}`, backdropFilter: 'blur(16px)' }}>
        <div className="flex items-center gap-2 mb-4">
          <Activity size={16} color="#00D4FF" />
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700, color: text, fontSize: 15 }}>Activite recente</h3>
        </div>
        <div className="space-y-2">
          {userLogs.map((log, i) => (
            <div key={i} className="flex items-center gap-4 p-3 rounded-xl transition-all" style={{ background: c ? 'rgba(255,255,255,0.025)' : 'rgba(10,37,64,0.025)' }}>
              <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: '#00D4FF' }} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate" style={{ color: text }}>{log.msg || log.detail || 'Evenement systeme'}</p>
                <p className="text-[10px] font-mono" style={{ color: sub }}>{log.eventType || log.type || 'INFO'}</p>
              </div>
              <span className="text-[10px] font-mono flex-shrink-0" style={{ color: sub }}>{log.time || '--:--'}</span>
            </div>
          ))}

          {!loading && userLogs.length === 0 && <div className="text-sm text-gray-500">Aucune activite recente disponible.</div>}
        </div>
      </div>
    </div>
  );
}
