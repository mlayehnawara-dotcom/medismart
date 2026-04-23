/**
 * MediSmart - Sidebar Navigation
 * Role-based main navigation with live backend badges.
 */
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import useAppStore from '../../store/appStore.js';
import usePatients from '../../hooks/usePatients.js';
import { alertService } from '../../services/alertService.js';
import {
  LayoutDashboard,
  ClipboardList,
  Activity,
  Pill,
  HeartPulse,
  Bell,
  Brain,
  BarChart3,
  Users,
  FileText,
  Settings,
  PlusCircle,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Calendar,
  Monitor,
} from 'lucide-react';
import { ROUTE_ACCESS, hasRoleAccess } from '../../config/roleAccess.js';

const ROLE_COLORS = {
  MEDECIN: '#00D4FF',
  INFIRMIER: '#30D158',
  ADMIN_HOSPITAL: '#BF5AF2',
  SUPER_ADMIN: '#FF9500',
};

const ROLE_LABELS = {
  MEDECIN: 'Medecin',
  INFIRMIER: 'Infirmier(e)',
  ADMIN_HOSPITAL: 'Administrateur',
  SUPER_ADMIN: 'Super Admin',
};

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { sidebarOpen, toggleSidebar, currentUser, isDark, logout } = useAppStore();
  const { patients } = usePatients();

  const [activeAlertsCount, setActiveAlertsCount] = useState(0);

  useEffect(() => {
    let mounted = true;

    const loadAlerts = async () => {
      try {
        const rows = await alertService.getAll({ includeAcknowledged: false });
        if (!mounted) return;
        setActiveAlertsCount((rows || []).filter((a) => a.status === 'ACTIVE').length);
      } catch {
        if (!mounted) return;
        setActiveAlertsCount(0);
      }
    };

    loadAlerts();
    const interval = setInterval(loadAlerts, 20000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  const role = currentUser?.role;
  const isActive = (path, exact) =>
    exact ? location.pathname === path : location.pathname.startsWith(path) && path !== '/app';

  const rColor = ROLE_COLORS[role] || '#00D4FF';
  const rLabel = ROLE_LABELS[role] || 'Utilisateur';
  const c = isDark;

  const navSections = useMemo(
    () => [
      {
        section: 'PRINCIPAL',
        items: [
          { path: '/app', label: 'Dashboard', icon: LayoutDashboard, exact: true, allowedRoles: ROUTE_ACCESS.dashboard },
          { path: '/app/queue', label: 'File Priorisee', icon: ClipboardList, badge: String(patients.length), badgeColor: '#00D4FF', allowedRoles: ROUTE_ACCESS.queue },
          { path: '/app/activity', label: 'Activite du Service', icon: Activity, allowedRoles: ROUTE_ACCESS.activity },
        ],
      },
      {
        section: 'CLINIQUE',
        items: [
          { path: '/app/patients/new', label: 'Nouveau Patient', icon: PlusCircle, allowedRoles: ROUTE_ACCESS.newPatient },
          { path: '/app/vitals', label: 'Constantes Vitales', icon: Activity, allowedRoles: ROUTE_ACCESS.vitals },
          { path: '/app/prescriptions', label: 'Prescriptions', icon: Pill, allowedRoles: ROUTE_ACCESS.prescriptions },
          { path: '/app/therapeutic', label: 'Suivi Therapeutique', icon: HeartPulse, allowedRoles: ROUTE_ACCESS.therapeutic },
          { path: '/app/therapeutic/calendar', label: 'Calendrier Therap.', icon: Calendar, allowedRoles: ROUTE_ACCESS.therapeuticCalendar },
        ],
      },
      {
        section: 'ALERTES & IA',
        items: [
          { path: '/app/alerts', label: 'Alertes', icon: Bell, badge: String(activeAlertsCount), badgeColor: '#FF2D55', allowedRoles: ROUTE_ACCESS.alerts },
          { path: '/app/decision', label: 'Aide a la Decision', icon: Brain, allowedRoles: ROUTE_ACCESS.decision },
        ],
      },
      {
        section: 'ADMINISTRATION',
        items: [
          { path: '/app/analytics', label: 'Rapports & KPIs', icon: BarChart3, allowedRoles: ROUTE_ACCESS.analytics },
          { path: '/app/users', label: 'Utilisateurs', icon: Users, allowedRoles: ROUTE_ACCESS.users },
          { path: '/app/audit', label: "Journal d'Audit", icon: FileText, allowedRoles: ROUTE_ACCESS.audit },
          { path: '/app/settings', label: 'Parametres', icon: Settings, allowedRoles: ROUTE_ACCESS.settings },
          { path: '/app/monitoring', label: 'Monitoring Sys.', icon: Monitor, allowedRoles: ROUTE_ACCESS.monitoring },
        ],
      },
    ],
    [patients.length, activeAlertsCount]
  );

  return (
    <aside className={`fixed top-0 left-0 h-full z-50 flex flex-col transition-all duration-300 ${sidebarOpen ? 'w-64' : 'w-16'} ${c ? 'bg-[#070D20] border-r border-[rgba(0,212,255,0.08)]' : 'bg-white border-r border-gray-100 shadow-xl'}`}>
      <div className={`flex items-center gap-3 p-4 border-b flex-shrink-0 ${c ? 'border-[rgba(0,212,255,0.08)]' : 'border-gray-100'}`}>
        <div className="relative flex-shrink-0">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'rgba(0,212,255,0.12)', border: '1px solid rgba(0,212,255,0.35)' }}>
            <HeartPulse size={18} color="#00D4FF" />
          </div>
          <div className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#30D158] border-2" style={{ borderColor: c ? '#070D20' : '#fff' }} />
        </div>

        {sidebarOpen && (
          <div className="flex-1 min-w-0">
            <div className="font-display font-bold text-[15px] leading-tight" style={{ fontFamily: 'Syne', color: c ? '#E8ECF4' : '#0A1628' }}>
              Medi<span style={{ color: '#00D4FF' }}>Smart</span>
            </div>
            <div className="text-[9px] tracking-widest font-semibold" style={{ color: c ? 'rgba(232,236,244,0.35)' : '#9CA3AF' }}>
              SYSTEME HOSPITALIER
            </div>
          </div>
        )}

        <button onClick={toggleSidebar} className={`p-1.5 rounded-lg transition-all hover:bg-[rgba(0,212,255,0.1)] flex-shrink-0 ${!sidebarOpen ? 'mx-auto' : ''}`} style={{ color: '#00D4FF' }}>
          {sidebarOpen ? <ChevronLeft size={15} /> : <ChevronRight size={15} />}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
        {navSections.map((group) => {
          const visibleItems = group.items.filter((item) => hasRoleAccess(role, item.allowedRoles));
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.section}>
              {sidebarOpen ? (
                <div className="px-3 pt-4 pb-1 text-[9px] font-bold tracking-widest" style={{ color: c ? 'rgba(232,236,244,0.25)' : '#9CA3AF' }}>
                  {group.section}
                </div>
              ) : (
                <div className="my-2 mx-2 border-t" style={{ borderColor: c ? 'var(--surface-soft)' : '#F3F4F6' }} />
              )}

              {visibleItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path, item.exact);

                return (
                  <button
                    key={item.path}
                    onClick={() => navigate(item.path)}
                    title={!sidebarOpen ? item.label : ''}
                    className={`sidebar-item w-full text-left ${active ? 'active' : ''} ${!sidebarOpen ? 'justify-center px-0' : ''}`}
                  >
                    <Icon size={15} className="flex-shrink-0" />
                    {sidebarOpen && (
                      <>
                        <span className="flex-1 truncate">{item.label}</span>
                        {item.badge != null && (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full flex-shrink-0" style={{ background: `${item.badgeColor || '#00D4FF'}20`, color: item.badgeColor || '#00D4FF', border: `1px solid ${item.badgeColor || '#00D4FF'}40` }}>
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          );
        })}
      </nav>

      <div className={`p-3 border-t flex-shrink-0 ${c ? 'border-[rgba(0,212,255,0.08)]' : 'border-gray-100'}`}>
        <div className={`flex items-center gap-2.5 p-2 rounded-xl cursor-pointer transition-all hover:bg-[rgba(0,212,255,0.06)] ${!sidebarOpen ? 'justify-center' : ''}`} onClick={() => navigate('/app/profile')}>
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold flex-shrink-0" style={{ background: `${rColor}18`, color: rColor, border: `1.5px solid ${rColor}40` }}>
            {currentUser?.firstName?.[0]}{currentUser?.lastName?.[0]}
          </div>

          {sidebarOpen && (
            <>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold truncate" style={{ color: c ? '#E8ECF4' : '#0A1628' }}>
                  {currentUser?.firstName} {currentUser?.lastName}
                </div>
                <div className="text-[10px] font-medium" style={{ color: rColor }}>{rLabel}</div>
              </div>
              <button
                onClick={async (e) => {
                  e.stopPropagation();
                  await logout();
                  navigate('/');
                }}
                className="p-1.5 rounded-lg transition-colors flex-shrink-0"
                style={{ color: '#6B7280' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#FF2D55';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = '#6B7280';
                }}
              >
                <LogOut size={13} />
              </button>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}
