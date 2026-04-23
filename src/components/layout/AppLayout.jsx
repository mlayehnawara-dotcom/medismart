import { Outlet } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import Sidebar from './Sidebar';
import Header from './Header';

export default function AppLayout() {
  const { sidebarOpen, toggleSidebar } = useStore();

  return (
    <div style={{ minHeight: '100vh' }}>
      <Sidebar open={sidebarOpen} />
      <Header onToggleSidebar={toggleSidebar} />
      <main
        className="main-content"
        style={{ marginLeft: sidebarOpen ? 'var(--sidebar-w)' : 0 }}
      >
        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
