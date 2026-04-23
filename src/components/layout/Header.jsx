import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Menu, Sun, Moon, Bell, Search, ChevronRight } from 'lucide-react';
import { useStore } from '../../store/useStore';

const PAGE_TITLES = {
  '/app/dashboard': 'Dashboard',
  '/app/file-priorisee': 'File Priorisée',
  '/app/nouveau-patient': 'Nouveau Patient',
  '/app/constantes-vitales': 'Constantes Vitales',
  '/app/prescriptions': 'Prescriptions',
  '/app/suivi-therapeutique': 'Suivi Thérapeutique',
  '/app/alertes': 'Alertes & Recommandations',
  '/app/aide-decision': 'Aide à la Décision',
  '/app/journal': 'Journal des Actions',
  '/app/utilisateurs': 'Gestion Utilisateurs',
  '/app/rapports': 'Rapports Analytiques',
  '/app/parametres': 'Paramètres Système',
  '/app/profil': 'Mon Profil',
  '/app/seuils-cliniques': 'Seuils Cliniques',
};

export default function Header({ onToggleSidebar }) {
  const { theme, toggleTheme, notifications, markNotificationsRead } = useStore();
  const location = useLocation();
  const [showNotifs, setShowNotifs] = useState(false);
  const unread = notifications.filter(n => !n.read).length;

  const title = PAGE_TITLES[location.pathname] || 'MediSmart';

  return (
    <header className="header">
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <button className="btn btn-ghost btn-icon" onClick={onToggleSidebar} style={{ border: 'none' }}>
          <Menu size={18} />
        </button>

        <div>
          <h2 style={{ fontSize: '16px', fontWeight: 700, fontFamily: 'var(--font-display)', lineHeight: 1 }}>
            {title}
          </h2>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
            <span>MediSmart</span>
            <ChevronRight size={10} />
            <span>{title}</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {/* Search */}
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <Search size={14} style={{ position: 'absolute', left: 10, color: 'var(--text-muted)', pointerEvents: 'none' }} />
          <input
            type="text"
            placeholder="Rechercher patient..."
            className="input"
            style={{ paddingLeft: 32, width: 200, fontSize: 13, height: 36 }}
          />
        </div>

        {/* Theme toggle */}
        <button
          className="btn btn-ghost btn-icon"
          onClick={toggleTheme}
          data-tooltip={theme === 'dark' ? 'Mode clair' : 'Mode sombre'}
          style={{ fontSize: 16 }}
        >
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        {/* Notifications */}
        <div style={{ position: 'relative' }}>
          <button
            className="btn btn-ghost btn-icon"
            onClick={() => { setShowNotifs(!showNotifs); if (!showNotifs) markNotificationsRead(); }}
            style={{ position: 'relative' }}
          >
            <Bell size={17} />
            {unread > 0 && (
              <span style={{
                position: 'absolute', top: 4, right: 4,
                width: 16, height: 16, borderRadius: '50%',
                background: 'var(--red)', color: 'white',
                fontSize: '9px', fontWeight: 700,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--font-mono)',
              }}>{unread}</span>
            )}
          </button>

          {showNotifs && (
            <div style={{
              position: 'absolute', top: 'calc(100% + 8px)', right: 0,
              width: 320, background: 'var(--bg-card)',
              border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-lg)', zIndex: 200,
              animation: 'fadeInUp 0.2s ease',
            }}>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', fontWeight: 600, fontSize: 14 }}>
                Notifications
              </div>
              {notifications.map(n => (
                <div key={n.id} style={{
                  padding: '10px 16px', borderBottom: '1px solid var(--border)',
                  display: 'flex', gap: 10, alignItems: 'flex-start',
                  background: n.read ? 'transparent' : 'var(--hover-bg)',
                }}>
                  <div style={{
                    width: 8, height: 8, borderRadius: '50%', marginTop: 5, flexShrink: 0,
                    background: n.type === 'critical' ? 'var(--red)' : n.type === 'warning' ? 'var(--orange)' : 'var(--blue-brand)',
                  }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, color: 'var(--text-primary)' }}>{n.message}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{n.time}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* User avatar */}
        <div style={{
          width: 34, height: 34, borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--blue-brand), var(--cyan))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '12px', fontWeight: 700, color: 'white', cursor: 'pointer',
          boxShadow: 'var(--glow-blue)',
        }}>
          MT
        </div>
      </div>
    </header>
  );
}
