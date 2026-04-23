import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HeartPulse, Brain, ChevronRight, Activity, Zap, Sun, Moon } from 'lucide-react';
import useAppStore from '../store/appStore';

const ECGBackground = () => (
  <svg className="absolute inset-0 w-full h-full opacity-[0.06]" preserveAspectRatio="none">
    <defs>
      <pattern id="ecg" width="200" height="80" patternUnits="userSpaceOnUse">
        <polyline
          points="0,40 20,40 30,40 35,10 40,70 45,40 60,40 65,30 70,50 75,40 200,40"
          fill="none"
          stroke="#00D4FF"
          strokeWidth="1.5"
        />
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#ecg)" />
  </svg>
);

const modules = [
  {
    icon: Activity,
    title: 'Priorisation Intelligente',
    desc: "Score algorithmique en temps reel. File d'attente ordonnee automatiquement par niveau de criticite : CRITIQUE, URGENT, SEMI-URGENT, NON-URGENT.",
    color: '#FF2D55',
    tag: 'Module 1',
  },
  {
    icon: HeartPulse,
    title: 'Suivi Therapeutique',
    desc: "Monitoring de l'adherence medicamenteuse avec graphiques d'evolution, alertes de non-compliance et historique therapeutique complet.",
    color: '#00D4FF',
    tag: 'Module 2',
  },
  {
    icon: Brain,
    title: 'Aide a la Decision',
    desc: 'Systeme expert d alertes hierarchisees avec recommandations structurees basees sur les regles cliniques et le profil patient.',
    color: '#BF5AF2',
    tag: 'Module 3',
  },
];

const actors = [
  {
    role: 'Medecin Urgentiste',
    desc: 'Visualise la file, recoit les alertes critiques, cree les prescriptions, surclasse les priorites.',
    color: '#00D4FF',
  },
  {
    role: 'Infirmier(e)',
    desc: 'Enregistre les patients, saisit les constantes vitales, documente les prises medicamenteuses.',
    color: '#30D158',
  },
  {
    role: 'Admin. Hospitalier',
    desc: "Supervise l activite globale, gere les utilisateurs, consulte les rapports et KPIs.",
    color: '#BF5AF2',
  },
  {
    role: 'Super Admin',
    desc: 'Gere la configuration technique, les seuils cliniques, les sauvegardes et la securite systeme.',
    color: '#FF9500',
  },
];

export default function Landing() {
  const navigate = useNavigate();
  const { isDark, toggleDark } = useAppStore();
  const [scrollY, setScrollY] = useState(0);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const nowLabel = now.toLocaleString('fr-TN', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <div
      className="min-h-screen overflow-x-hidden transition-colors"
      style={{ fontFamily: 'DM Sans', background: 'var(--bg-app)', color: 'var(--text-primary)' }}
    >
      <nav
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-4"
        style={{
          background: scrollY > 50 ? 'var(--surface-solid)' : 'transparent',
          backdropFilter: scrollY > 50 ? 'blur(16px)' : 'none',
          borderBottom: scrollY > 50 ? '1px solid var(--border-soft)' : 'none',
          transition: 'all 0.4s ease',
        }}
      >
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{ background: 'rgba(0,212,255,0.15)', border: '1px solid rgba(0,212,255,0.3)' }}
          >
            <HeartPulse size={16} color="#00D4FF" />
          </div>
          <span style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 18 }}>
            Medi<span style={{ color: '#00D4FF' }}>Smart</span>
          </span>
        </div>

        <div className="hidden md:flex items-center gap-8 text-sm text-gray-400">
          <a href="#modules" className="hover:text-white transition-colors">
            Modules
          </a>
          <a href="#actors" className="hover:text-white transition-colors">
            Acteurs
          </a>
          <a href="#about" className="hover:text-white transition-colors">
            A propos
          </a>
        </div>

        <div className="flex items-center gap-2">
          <div
            className={`hidden lg:flex items-center px-3 py-1.5 rounded-lg text-[11px] font-semibold capitalize ${
              isDark ? 'bg-white/8 border border-white/12 text-gray-400' : 'bg-slate-100 border border-slate-200 text-slate-600'
            }`}
            style={{ fontFamily: 'JetBrains Mono' }}
          >
            {nowLabel}
          </div>
          <button
            onClick={toggleDark}
            className={`p-2 rounded-lg transition-all ${isDark ? 'hover:bg-white/10' : 'hover:bg-slate-100'}`}
            style={{ color: isDark ? '#E8ECF4' : '#0A1628' }}
            aria-label="Changer de theme"
          >
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button onClick={() => navigate('/login')} className="btn-primary text-sm">
            Acceder a la plateforme
          </button>
        </div>
      </nav>

      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <ECGBackground />

        <div
          className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-10 blur-3xl"
          style={{ background: 'radial-gradient(circle, #00D4FF, transparent)' }}
        />
        <div
          className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full opacity-8 blur-3xl"
          style={{ background: 'radial-gradient(circle, #BF5AF2, transparent)' }}
        />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-5 blur-3xl"
          style={{ background: 'radial-gradient(circle, #FF2D55, transparent)' }}
        />

        <div className="relative z-10 text-center px-4 max-w-5xl mx-auto">
          <h1 style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', lineHeight: 1.1 }}>
            La gestion hospitaliere
            <br />
            <span
              style={{
                background: 'linear-gradient(135deg, #00D4FF, #BF5AF2)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              reinventee par l IA
            </span>
          </h1>

          <p className="mt-6 text-lg text-gray-400 max-w-2xl mx-auto leading-relaxed">
            MediSmart est une plateforme web intelligente de priorisation des patients, de suivi therapeutique
            et d aide a la decision clinique pour les services d urgence hospitaliere.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button onClick={() => navigate('/login')} className="btn-primary flex items-center gap-2 text-base px-8 py-3">
              <Zap size={16} />
              Lancer la demonstration
              <ChevronRight size={16} />
            </button>
            <a
              href="#modules"
              className="px-8 py-3 rounded-xl text-base font-semibold transition-all"
              style={{ background: 'var(--surface-soft)', border: '1px solid var(--border-soft)', color: 'var(--text-primary)' }}
            >
              Decouvrir les modules
            </a>
          </div>

          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {[
              { label: 'Patients/jour', value: '47+', color: '#00D4FF' },
              { label: 'Alertes actives', value: '4', color: '#FF2D55' },
              { label: 'Taux adherence', value: '82%', color: '#30D158' },
              { label: 'Uptime systeme', value: '99.98%', color: '#BF5AF2' },
            ].map((s, i) => (
              <div key={i} className="rounded-2xl p-4 text-center" style={{ background: `${s.color}10`, border: `1px solid ${s.color}25` }}>
                <div className="text-2xl font-bold" style={{ fontFamily: 'Syne', color: s.color }}>
                  {s.value}
                </div>
                <div className="text-xs text-gray-500 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="modules" className="py-24 px-8 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <div className="text-xs font-bold tracking-widest text-[#00D4FF] mb-3">ARCHITECTURE FONCTIONNELLE</div>
          <h2 style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 'clamp(1.8rem, 4vw, 3rem)' }}>
            3 Modules Cliniques
            <br />
            <span
              style={{
                background: 'linear-gradient(135deg, #00D4FF, #30D158)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Integres et Intelligents
            </span>
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {modules.map((m, i) => (
            <div
              key={i}
              className="card-glow-hover rounded-2xl p-6 group cursor-pointer"
              style={{ background: 'var(--surface-strong)', border: `1px solid ${m.color}20`, backdropFilter: 'blur(16px)' }}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: `${m.color}15`, border: `1px solid ${m.color}35` }}>
                  <m.icon size={22} color={m.color} />
                </div>
                <span
                  className="text-[10px] font-bold px-2 py-1 rounded-full"
                  style={{ background: `${m.color}15`, color: m.color, border: `1px solid ${m.color}30` }}
                >
                  {m.tag}
                </span>
              </div>
              <h3 style={{ fontFamily: 'Syne', fontWeight: 700, color: m.color, fontSize: 18 }}>{m.title}</h3>
              <p className="mt-2 text-sm text-gray-400 leading-relaxed">{m.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="actors" className="py-24 px-8" style={{ background: 'radial-gradient(ellipse at center, rgba(0,212,255,0.04) 0%, transparent 70%)' }}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="text-xs font-bold tracking-widest text-[#00D4FF] mb-3">ROLES ET ACCES</div>
            <h2 style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 'clamp(1.8rem, 4vw, 3rem)' }}>
              4 Acteurs, une seule plateforme
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {actors.map((a, i) => (
              <div
                key={i}
                className="rounded-2xl p-5 text-center card-glow-hover cursor-pointer"
                style={{ background: 'var(--surface-strong)', border: `1px solid ${a.color}20`, backdropFilter: 'blur(16px)' }}
              >
                <div className="w-12 h-12 rounded-full mx-auto flex items-center justify-center mb-3" style={{ background: `${a.color}15`, border: `1px solid ${a.color}35` }}>
                  <span style={{ fontFamily: 'Syne', fontWeight: 700, color: a.color, fontSize: 12 }}>
                    {a.role
                      .split(' ')
                      .map((w) => w[0])
                      .join('')
                      .slice(0, 2)}
                  </span>
                </div>
                <h3 style={{ fontFamily: 'Syne', fontWeight: 700, color: 'var(--text-primary)', fontSize: 14 }}>{a.role}</h3>
                <p className="text-xs text-gray-500 mt-2 leading-relaxed">{a.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="py-20 px-8 border-t border-[rgba(0,212,255,0.08)]">
        <div className="max-w-4xl mx-auto text-center">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-6" style={{ background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.3)' }}>
            <HeartPulse size={24} color="#00D4FF" />
          </div>
          <h2 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 24 }}>Projet de Fin d Annee</h2>
          <p className="text-gray-400 mt-3">
            <strong style={{ color: 'var(--text-primary)' }}>MediSmart</strong> - Plateforme Web Intelligente de Gestion Hospitaliere et de Suivi des Patients
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-6 text-sm">
            <div>
              <span className="text-gray-500">Encadrant : </span>
              <span className="text-[#00D4FF] font-semibold">Prof. Hedi Nsibi</span>
            </div>
            <div className="hidden sm:block w-1 h-4 bg-gray-700" />
            <div>
              <span className="text-gray-500">Realise par : </span>
              <span className="text-[#BF5AF2] font-semibold">Nour Mlayeh &amp; Farah Boudagga</span>
            </div>
            <div className="hidden sm:block w-1 h-4 bg-gray-700" />
            <div>
              <span className="text-gray-500">A.U. : </span>
              <span className="font-semibold">2025/2026</span>
            </div>
          </div>
          <button onClick={() => navigate('/login')} className="btn-primary mt-8 flex items-center gap-2 mx-auto">
            Acceder a la plateforme <ChevronRight size={16} />
          </button>
        </div>
      </section>
    </div>
  );
}
