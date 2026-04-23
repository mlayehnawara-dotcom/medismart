import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import useAppStore from '../../store/appStore';

export default function Layout() {
  const sidebarOpen = useAppStore(s => s.sidebarOpen);

  return (
    <div className="flex h-screen overflow-hidden transition-colors" style={{ background: 'var(--bg-app)', color: 'var(--text-primary)' }}>
      <Sidebar />
      <div className={`flex-1 flex flex-col overflow-hidden transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-16'}`}>
        <TopBar />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
