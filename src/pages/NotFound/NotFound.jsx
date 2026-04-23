import { useNavigate } from 'react-router-dom';
import { HeartPulse, Home, ArrowLeft, Sun, Moon } from 'lucide-react';
import useAppStore from '../../store/appStore.js';

export default function NotFound() {
  const navigate = useNavigate();
  const { isDark, toggleDark } = useAppStore();

  return (
    <div className="min-h-screen flex items-center justify-center px-6 text-center relative overflow-hidden transition-colors" style={{ background: 'var(--bg-app)', color: 'var(--text-primary)' }}>
      <svg className="absolute inset-0 w-full h-full opacity-[0.04]" preserveAspectRatio="none">
        <defs>
          <pattern id="ecg404" width="300" height="100" patternUnits="userSpaceOnUse">
            <polyline
              points="0,50 60,50 80,15 100,85 120,50 200,50 220,35 240,65 260,50 300,50"
              fill="none"
              stroke="#00D4FF"
              strokeWidth="1.5"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#ecg404)" />
      </svg>

      <button
        onClick={toggleDark}
        className={`absolute top-6 right-6 p-2 rounded-lg transition-all ${isDark ? 'hover:bg-white/10' : 'hover:bg-slate-100'}`}
        style={{ color: isDark ? '#E8ECF4' : '#0A1628' }}
        aria-label="Changer de theme"
      >
        {isDark ? <Sun size={16} /> : <Moon size={16} />}
      </button>

      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full opacity-10 blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, #00D4FF, transparent)' }}
      />

      <div className="relative z-10 max-w-md">
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(0,212,255,0.12)', border: '1px solid rgba(0,212,255,0.3)' }}>
            <HeartPulse size={20} color="#00D4FF" />
          </div>
          <span style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 20, color: 'var(--text-primary)' }}>
            Medi<span style={{ color: '#00D4FF' }}>Smart</span>
          </span>
        </div>

        <div
          style={{
            fontFamily: 'Syne',
            fontWeight: 900,
            fontSize: 'clamp(5rem, 20vw, 9rem)',
            lineHeight: 1,
            background: 'linear-gradient(135deg, rgba(0,212,255,0.3), rgba(191,90,242,0.2))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          404
        </div>

        <h1 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 24, color: 'var(--text-primary)', marginTop: 8 }}>
          Page introuvable
        </h1>
        <p className="mt-3 text-sm text-gray-500 leading-relaxed">
          La page que vous recherchez n existe pas ou a ete deplacee. Verifiez l URL ou revenez au tableau de bord.
        </p>

        <div
          className="inline-flex items-center gap-2 mt-5 px-4 py-2 rounded-full text-xs font-mono"
          style={{ background: 'rgba(255,45,85,0.1)', border: '1px solid rgba(255,45,85,0.25)', color: '#FF2D55' }}
        >
          ERR_NOT_FOUND - /404
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all"
            style={{ background: 'var(--surface-soft)', border: '1px solid var(--border-soft)', color: 'var(--text-primary)' }}
          >
            <ArrowLeft size={14} /> Retour
          </button>
          <button onClick={() => navigate('/app')} className="btn-primary flex items-center gap-2">
            <Home size={14} /> Tableau de bord
          </button>
        </div>
      </div>
    </div>
  );
}
