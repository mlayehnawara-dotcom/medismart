import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  HeartPulse,
  Eye,
  EyeOff,
  Stethoscope,
  Heart,
  BarChart3,
  Shield,
  ArrowLeft,
  Loader2,
  Sun,
  Moon,
} from 'lucide-react';
import useAppStore from '../../store/appStore';
import { formatRemaining, getRateLimitStatus, recordRateLimitAttempt, resetRateLimit } from '../../utils/rateLimit.js';
import { sanitizeEmailInput, sanitizePasswordInput, validateLoginInputs } from '../../utils/validation.js';

const roles = [
  {
    key: 'MEDECIN',
    label: 'Medecin Urgentiste',
    desc: 'Acces clinique complet',
    icon: Stethoscope,
    color: '#00D4FF',
    email: 'm.karoui@medismart.tn',
  },
  {
    key: 'INFIRMIER',
    label: 'Infirmier(e)',
    desc: 'Soins et suivi patients',
    icon: Heart,
    color: '#30D158',
    email: 'a.trabelsi@medismart.tn',
  },
  {
    key: 'ADMIN_HOSPITAL',
    label: 'Administrateur',
    desc: 'Supervision hospitaliere',
    icon: BarChart3,
    color: '#BF5AF2',
    email: 's.baccouche@medismart.tn',
  },
  {
    key: 'SUPER_ADMIN',
    label: 'Super Admin',
    desc: 'Configuration systeme',
    icon: Shield,
    color: '#FF9500',
    email: 'w.chaouachi@medismart.tn',
  },
];

const LOGIN_RATE_LIMIT = {
  windowMs: 10 * 60 * 1000,
  maxAttempts: 5,
  lockMs: 5 * 60 * 1000,
};

const LOGIN_GUARD_PREFIX = 'medismart_login_guard_v1';

const buildGuardKey = (roleKey, email) => {
  const rolePart = roleKey || 'UNKNOWN_ROLE';
  const emailPart = sanitizeEmailInput(email) || 'UNKNOWN_EMAIL';
  return `${LOGIN_GUARD_PREFIX}:${rolePart}:${emailPart}`;
};

export default function Login() {
  const navigate = useNavigate();
  const { login, isDark, toggleDark } = useAppStore();
  const demoMode = String(import.meta.env.VITE_DEMO_MODE).toLowerCase() === 'true';

  const [step, setStep] = useState('role');
  const [selectedRole, setSelectedRole] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lockRemainingMs, setLockRemainingMs] = useState(0);
  const [attemptsRemaining, setAttemptsRemaining] = useState(LOGIN_RATE_LIMIT.maxAttempts);

  const guardKey = useMemo(
    () => buildGuardKey(selectedRole?.key, email),
    [selectedRole?.key, email]
  );

  useEffect(() => {
    const refreshRateStatus = () => {
      const status = getRateLimitStatus(guardKey, LOGIN_RATE_LIMIT);
      setLockRemainingMs(status.isLocked ? status.remainingMs : 0);
      setAttemptsRemaining(status.attemptsRemaining);
    };

    refreshRateStatus();
    const interval = window.setInterval(refreshRateStatus, 1000);
    return () => window.clearInterval(interval);
  }, [guardKey]);

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setEmail(sanitizeEmailInput(role.email));
    setPassword('');
    setError('');
    setStep('credentials');
  };

  const handleLogin = async (event) => {
    event.preventDefault();

    if (!selectedRole) {
      setError('Veuillez selectionner un role.');
      return;
    }

    const { errors, normalized } = validateLoginInputs({ email, password });
    setEmail(normalized.email);
    setPassword(normalized.password);

    if (lockRemainingMs > 0) {
      setError(`Trop de tentatives. Reessayez dans ${formatRemaining(lockRemainingMs)}.`);
      return;
    }

    if (Object.keys(errors).length > 0) {
      setError(Object.values(errors)[0]);
      return;
    }

    setLoading(true);
    setError('');

    try {
      await login({
        email: normalized.email,
        password: normalized.password,
        role: selectedRole.key,
      });
      resetRateLimit(guardKey);
      navigate('/app');
    } catch (err) {
      const status = recordRateLimitAttempt(guardKey, LOGIN_RATE_LIMIT);
      setLockRemainingMs(status.isLocked ? status.remainingMs : 0);
      setAttemptsRemaining(status.attemptsRemaining);

      if (status.isLocked) {
        setError(`Compte temporairement bloque. Reessayez dans ${formatRemaining(status.remainingMs)}.`);
      } else {
        setError(
          `${err?.message || 'Connexion impossible'}. Tentatives restantes: ${status.attemptsRemaining}.`
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const rColor = selectedRole?.color || '#00D4FF';
  const isLocked = lockRemainingMs > 0;

  return (
    <div className="min-h-screen flex overflow-hidden transition-colors" style={{ fontFamily: 'DM Sans', background: 'var(--bg-app)', color: 'var(--text-primary)' }}>
      <div
        className="hidden lg:flex flex-col justify-between w-1/2 p-12 relative overflow-hidden"
        style={{
          background: isDark
            ? 'linear-gradient(135deg, rgba(0,212,255,0.06) 0%, rgba(191,90,242,0.04) 50%, transparent 100%)'
            : 'linear-gradient(135deg, rgba(0,212,255,0.08) 0%, rgba(191,90,242,0.06) 50%, rgba(10,37,64,0.03) 100%)',
        }}
      >
        <svg className="absolute inset-0 w-full h-full opacity-[0.04]" preserveAspectRatio="none">
          <defs>
            <pattern id="ecg2" width="200" height="80" patternUnits="userSpaceOnUse">
              <polyline
                points="0,40 20,40 30,40 35,5 40,75 45,40 60,40 65,30 70,50 75,40 200,40"
                fill="none"
                stroke="#00D4FF"
                strokeWidth="1.5"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#ecg2)" />
        </svg>

        <div className="absolute top-1/3 -left-20 w-80 h-80 rounded-full opacity-20 blur-3xl" style={{ background: 'radial-gradient(circle, #00D4FF, transparent)' }} />
        <div className="absolute bottom-1/3 right-0 w-60 h-60 rounded-full opacity-15 blur-3xl" style={{ background: 'radial-gradient(circle, #BF5AF2, transparent)' }} />

        <div className="relative z-10 flex items-center justify-between">
          <button onClick={() => navigate('/')} className="flex items-center gap-2 text-gray-500 hover:text-[#00D4FF] transition-colors text-sm">
            <ArrowLeft size={14} /> Retour a l accueil
          </button>
          <button
            onClick={toggleDark}
            className={`p-2 rounded-lg transition-all ${isDark ? 'hover:bg-white/10' : 'hover:bg-slate-200'}`}
            style={{ color: isDark ? '#E8ECF4' : '#0A1628' }}
            aria-label="Changer de theme"
          >
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(0,212,255,0.12)', border: '1px solid rgba(0,212,255,0.3)' }}>
              <HeartPulse size={22} color="#00D4FF" />
            </div>
            <span style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 24, color: 'var(--text-primary)' }}>
              Medi<span style={{ color: '#00D4FF' }}>Smart</span>
            </span>
          </div>

          <h2 style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 42, lineHeight: 1.1, color: 'var(--text-primary)' }}>
            Plateforme
            <br />
            <span
              style={{
                background: 'linear-gradient(135deg, #00D4FF, #BF5AF2)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Hospitaliere
            </span>
            <br />
            Intelligente
          </h2>

          <p className="mt-4 text-gray-400 leading-relaxed max-w-sm">
            Systeme de gestion des urgences avec priorisation automatique, suivi therapeutique et aide a la decision clinique.
          </p>
        </div>

        <div className="relative z-10 text-xs text-gray-600">MediSmart</div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8 relative">
        <button
          onClick={toggleDark}
          className={`absolute top-6 right-6 p-2 rounded-lg transition-all lg:hidden ${isDark ? 'hover:bg-white/10' : 'hover:bg-slate-200'}`}
          style={{ color: isDark ? '#E8ECF4' : '#0A1628' }}
          aria-label="Changer de theme"
        >
          {isDark ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        <div className="w-full max-w-md">
          {step === 'role' ? (
            <>
              <div className="mb-8">
                <div className="flex items-center gap-2 mb-4 lg:hidden">
                  <HeartPulse size={20} color="#00D4FF" />
                  <span style={{ fontFamily: 'Syne', fontWeight: 700, color: 'var(--text-primary)' }}>MediSmart</span>
                </div>
                <h2 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 28, color: 'var(--text-primary)' }}>Choisir votre role</h2>
                <p className="text-gray-500 text-sm mt-1">Selectionnez votre profil pour acceder a l espace correspondant.</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {roles.map((role) => {
                  const Icon = role.icon;
                  return (
                    <button
                      key={role.key}
                      onClick={() => handleRoleSelect(role)}
                      className="p-5 rounded-2xl text-left transition-all group hover:scale-[1.02] active:scale-[0.98]"
                      style={{ background: 'var(--surface)', border: `1px solid ${role.color}25`, backdropFilter: 'blur(12px)' }}
                    >
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: `${role.color}15`, border: `1px solid ${role.color}30` }}>
                        <Icon size={18} color={role.color} />
                      </div>
                      <div style={{ fontFamily: 'Syne', fontWeight: 700, color: 'var(--text-primary)', fontSize: 13, lineHeight: 1.3 }}>{role.label}</div>
                      <div className="text-xs text-gray-500 mt-1">{role.desc}</div>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <button onClick={() => setStep('role')} className="flex items-center gap-2 text-gray-500 hover:text-[#00D4FF] transition-colors text-sm mb-8">
                <ArrowLeft size={14} /> Changer de role
              </button>

              {selectedRole && (
                <div className="flex items-center gap-3 p-4 rounded-2xl mb-8" style={{ background: `${rColor}10`, border: `1px solid ${rColor}25` }}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${rColor}20`, border: `1px solid ${rColor}40` }}>
                    <selectedRole.icon size={18} color={rColor} />
                  </div>
                  <div>
                    <div style={{ fontFamily: 'Syne', fontWeight: 700, color: rColor, fontSize: 14 }}>{selectedRole.label}</div>
                    <div className="text-xs text-gray-500">{selectedRole.desc}</div>
                  </div>
                </div>
              )}

              <div className="mb-8">
                <h2 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 28, color: 'var(--text-primary)' }}>Connexion</h2>
                <p className="text-gray-500 text-sm mt-1">Entrez vos identifiants pour acceder a votre espace.</p>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-2 tracking-wide">EMAIL PROFESSIONNEL</label>
                  <input
                    className="input-field"
                    type="email"
                    maxLength={120}
                    value={email}
                    onChange={(e) => {
                      setEmail(sanitizeEmailInput(e.target.value));
                      setError('');
                    }}
                    placeholder="vous@medismart.tn"
                    autoComplete="username"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-2 tracking-wide">MOT DE PASSE</label>
                  <div className="relative">
                    <input
                      className="input-field pr-12"
                      type={showPass ? 'text' : 'password'}
                      value={password}
                      maxLength={128}
                      onChange={(e) => {
                        setPassword(sanitizePasswordInput(e.target.value));
                        setError('');
                      }}
                      placeholder="**********"
                      autoComplete="current-password"
                    />
                    <button type="button" onClick={() => setShowPass((prev) => !prev)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#00D4FF] transition-colors">
                      {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="p-3 rounded-xl text-sm" style={{ background: 'rgba(255,45,85,0.12)', border: '1px solid rgba(255,45,85,0.3)', color: '#FF2D55' }}>
                    {error}
                  </div>
                )}

                {!isLocked && (
                  <div className="text-xs text-gray-500">
                    Tentatives restantes avant blocage temporaire: <strong>{attemptsRemaining}</strong>
                  </div>
                )}

                {isLocked && (
                  <div className="text-xs text-orange-400">
                    Blocage actif. Temps restant: <strong>{formatRemaining(lockRemainingMs)}</strong>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || isLocked}
                  className="w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all"
                  style={{
                    background: `linear-gradient(135deg, ${rColor}, ${rColor}BB)`,
                    color: '#070B14',
                    boxShadow: loading || isLocked ? 'none' : `0 0 20px ${rColor}40`,
                    opacity: loading || isLocked ? 0.7 : 1,
                    fontFamily: 'Syne',
                  }}
                >
                  {loading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" /> Connexion en cours...
                    </>
                  ) : isLocked ? (
                    `Reessayer dans ${formatRemaining(lockRemainingMs)}`
                  ) : (
                    'Se connecter'
                  )}
                </button>

                <p className="text-center text-xs text-gray-600 mt-4">
                  {demoMode
                    ? 'Mode demo: utilisez les credentials de votre role.'
                    : 'Mode backend: utilisez les identifiants seedes dans la base du backend.'}
                </p>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

