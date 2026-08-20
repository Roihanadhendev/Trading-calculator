import { Outlet } from 'react-router-dom';
import BackgroundOrbs from './BackgroundOrbs';
import Sidebar from './Sidebar';
import DangerZoneModal from '../danger/DangerZoneModal';
import { useDangerZoneCommit } from '../../hooks/useDangerZoneCommit';

export default function AppShell() {
  const { committed, commit } = useDangerZoneCommit();

  return (
    <div className="min-h-screen bg-[#030712] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-[#030712] to-[#030712] text-slate-200 font-sans flex flex-col md:flex-row selection:bg-indigo-500/30 overflow-hidden">
      <BackgroundOrbs />

      <Sidebar />

      <div
        className={`flex-1 p-4 md:p-10 overflow-y-auto h-screen scroll-smooth z-10 relative transition-all duration-300 ${
          committed ? '' : 'pointer-events-none blur-sm'
        }`}
      >
        <Outlet />
      </div>

      <DangerZoneModal open={!committed} onCommit={commit} />
    </div>
  );
}