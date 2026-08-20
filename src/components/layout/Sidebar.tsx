import { NavLink, useNavigate } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import {
  Activity,
  AlertTriangle,
  BookOpen,
  Calculator,
  Layers,
  LayoutDashboard,
  LogOut,
  NotebookPen,
  PieChart,
  Settings2,
  SlidersHorizontal,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { signOut } from '../../services/auth';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  active: string;
  iconActive: string;
}

const MAIN_NAV: NavItem[] = [
  {
    to: '/',
    label: 'Dashboard',
    icon: LayoutDashboard,
    active: 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shadow-[0_0_15px_rgba(99,102,241,0.1)] translate-x-1',
    iconActive: 'text-indigo-400',
  },
  {
    to: '/journal',
    label: 'Journal Trade',
    icon: NotebookPen,
    active: 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shadow-[0_0_15px_rgba(99,102,241,0.1)] translate-x-1',
    iconActive: 'text-indigo-400',
  },
  {
    to: '/setups',
    label: 'Setup Configuration',
    icon: SlidersHorizontal,
    active: 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.1)] translate-x-1',
    iconActive: 'text-cyan-400',
  },
  {
    to: '/risk',
    label: 'Risk Calculator',
    icon: Calculator,
    active: 'bg-amber-500/10 text-amber-400 border border-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.1)] translate-x-1',
    iconActive: 'text-amber-400',
  },
  {
    to: '/metode',
    label: 'Metode',
    icon: BookOpen,
    active: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.1)] translate-x-1',
    iconActive: 'text-emerald-400',
  },
  {
    to: '/montecarlo',
    label: 'Monte Carlo Simulation',
    icon: PieChart,
    active: 'bg-purple-500/10 text-purple-400 border border-purple-500/20 shadow-[0_0_15px_rgba(168,85,247,0.1)] translate-x-1',
    iconActive: 'text-purple-400',
  },
  {
    to: '/settings',
    label: 'System Settings',
    icon: Settings2,
    active: 'bg-slate-500/10 text-slate-300 border border-slate-500/20 shadow-[0_0_15px_rgba(148,163,184,0.1)] translate-x-1',
    iconActive: 'text-slate-300',
  },
];

const TOOLS_NAV: NavItem[] = [
  {
    to: '/tools/compounding',
    label: 'Compounding Plan',
    icon: TrendingUp,
    active: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.1)] translate-x-1',
    iconActive: 'text-emerald-400',
  },
  {
    to: '/tools/sequence',
    label: 'Trade Sequence',
    icon: AlertTriangle,
    active: 'bg-rose-500/10 text-rose-400 border border-rose-500/20 shadow-[0_0_15px_rgba(244,63,94,0.1)] translate-x-1',
    iconActive: 'text-rose-400',
  },
  {
    to: '/tools/drawdown',
    label: 'Drawdown Math',
    icon: TrendingDown,
    active: 'bg-purple-500/10 text-purple-400 border border-purple-500/20 shadow-[0_0_15px_rgba(168,85,247,0.1)] translate-x-1',
    iconActive: 'text-purple-400',
  },
  {
    to: '/tools/averaging',
    label: 'Averaging Plan',
    icon: Layers,
    active: 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.1)] translate-x-1',
    iconActive: 'text-cyan-400',
  },
];

function NavButton({ item, onNavigate }: { item: NavItem; onNavigate: () => void }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      end={item.to === '/'}
      onClick={onNavigate}
      className={({ isActive }) =>
        `flex items-center gap-3 w-full text-left px-5 py-3 rounded-xl transition-all duration-300 whitespace-nowrap md:whitespace-normal group ${
          isActive
            ? item.active
            : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200 border border-transparent hover:translate-x-1'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            size={18}
            className={isActive ? item.iconActive : 'text-slate-500 group-hover:text-slate-300 transition-colors'}
          />
          <span className="font-medium">{item.label}</span>
        </>
      )}
    </NavLink>
  );
}

export default function Sidebar() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div className="w-full md:w-72 bg-white/[0.02] backdrop-blur-2xl border-b md:border-b-0 md:border-r border-white/[0.05] flex flex-col z-10 shadow-2xl shrink-0">
      <div className="p-8">
        <div className="flex items-center gap-3 mb-2 group cursor-pointer">
          <div className="p-2 bg-indigo-500/10 rounded-xl border border-indigo-500/20 group-hover:bg-indigo-500/20 group-hover:scale-105 transition-all shadow-[0_0_15px_rgba(99,102,241,0.2)]">
            <Activity size={24} className="text-indigo-400" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white group-hover:text-indigo-50 transition-colors">
            Onyx
          </h1>
        </div>
        <p className="text-[10px] text-slate-500 uppercase tracking-[0.2em] font-semibold mt-2 ml-1">
          Trade Journal & Risk
        </p>
      </div>

      <nav className="flex-1 px-4 space-y-1 overflow-x-auto md:overflow-x-visible flex md:flex-col pb-4 md:pb-0 scrollbar-hide">
        {MAIN_NAV.map((item) => (
          <NavButton key={item.to} item={item} onNavigate={() => undefined} />
        ))}
      </nav>

      <div className="px-4 mb-2">
        <p className="px-5 text-[9px] uppercase tracking-[0.25em] text-slate-600 font-bold mb-1">
          Alat
        </p>
        <div className="space-y-1">
          {TOOLS_NAV.map((item) => (
            <NavButton key={item.to} item={item} onNavigate={() => undefined} />
          ))}
        </div>
      </div>

      <div className="p-6 hidden md:block mt-auto relative">
        <div className="absolute top-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        {user && (
          <div className="mb-4">
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold mb-1">Akun</p>
            <p className="text-sm text-slate-300 font-medium truncate">{user.email}</p>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 w-full px-4 py-2.5 rounded-xl text-sm font-semibold text-rose-400 hover:bg-rose-500/10 border border-rose-500/20 transition-all"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </div>
  );
}