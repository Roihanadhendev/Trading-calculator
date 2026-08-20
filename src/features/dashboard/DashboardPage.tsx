import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Flame,
  Gauge,
  NotebookPen,
  Target,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import GlassCard from '../../components/ui/GlassCard';
import SectionHeader from '../../components/ui/SectionHeader';
import StatCard from '../../components/ui/StatCard';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import { useTrades } from '../../hooks/useTrades';
import { useUserSettings } from '../../hooks/useUserSettings';
import { useDashboardMetrics } from '../../hooks/useDashboardMetrics';
import { formatCurrency, formatNumber } from '../../lib/date';

export default function DashboardPage() {
  const { data: trades = [], isLoading } = useTrades();
  const { data: settings } = useUserSettings();
  const metrics = useDashboardMetrics(trades, settings);

  if (isLoading) return <Spinner />;

  const pnlPositive = metrics.cumulativePnl >= 0;

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Dashboard"
        icon={<Activity size={14} />}
        title="Ringkasan Trading"
        description="Pantau performa, win rate, dan disiplin risikomu dalam satu pandangan."
        action={
          <Link to="/journal">
            <Button size="sm">Catat Trade</Button>
          </Link>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          label="Balance Aktif"
          value={formatCurrency(metrics.activeBalance)}
          icon={<Target size={18} />}
          accent="indigo"
        />
        <StatCard
          label="Cumulative P/L"
          value={
            <span className={pnlPositive ? 'text-emerald-400' : 'text-rose-400'}>
              {pnlPositive ? '+' : ''}
              {formatCurrency(metrics.cumulativePnl)}
            </span>
          }
          icon={pnlPositive ? <ArrowUpRight size={18} /> : <ArrowDownRight size={18} />}
          accent={pnlPositive ? 'emerald' : 'rose'}
        />
        <StatCard
          label="Win Rate"
          value={metrics.winRate === null ? '—' : `${formatNumber(metrics.winRate, 1)}%`}
          sub={`${metrics.wins}W / ${metrics.losses}L dari ${metrics.closedTrades} trade`}
          icon={<Gauge size={18} />}
          accent="cyan"
        />
        <StatCard
          label="Avg R Multiplier"
          value={metrics.avgRRR === null ? '—' : `${metrics.avgRRR >= 0 ? '+' : ''}${formatNumber(metrics.avgRRR)}R`}
          sub="Rata-rata reward per risiko"
          icon={<Activity size={18} />}
          accent="emerald"
        />
        <StatCard
          label="Avg Streak"
          value={`${formatNumber(metrics.avgConsecutiveWins)}W`}
          sub={`${formatNumber(metrics.avgConsecutiveLosses)}L berturut-turut`}
          icon={<Flame size={18} />}
          accent="amber"
        />
        <StatCard
          label="Max Drawdown"
          value={`${formatNumber(metrics.maxDrawdown * 100, 1)}%`}
          sub={`${metrics.totalTrades} total entri tercatat`}
          icon={<ArrowDownRight size={18} />}
          accent="rose"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <GlassCard className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold uppercase tracking-widest text-slate-300">
              Kurva Ekuitas
            </h3>
            <Badge tone="indigo">Net P/L kumulatif</Badge>
          </div>
          {metrics.equityCurve.length === 0 ? (
            <EmptyState
              title="Belum ada trade tertutup"
              description="Kurva ekuitas muncul setelah kamu menutup trade pertama dari Journal Trade."
              action={
                <Link to="/journal">
                  <Button size="sm">Buka Journal</Button>
                </Link>
              }
            />
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={metrics.equityCurve} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="equityFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#818cf8" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#818cf8" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                  <XAxis
                    dataKey="trade"
                    stroke="#64748b"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#64748b"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v: number) => formatCurrency(v)}
                  />
                  <Tooltip
                    contentStyle={{
                      background: '#0b1220',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                    formatter={(value) => [formatCurrency(Number(value)), 'Equity']}
                  />
                  <Area
                    type="monotone"
                    dataKey="equity"
                    stroke="#818cf8"
                    strokeWidth={2.5}
                    fill="url(#equityFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </GlassCard>

        <GlassCard>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold uppercase tracking-widest text-slate-300">
              Win / Loss
            </h3>
            <NotebookPen size={16} className="text-slate-500" />
          </div>
          {metrics.closedTrades === 0 ? (
            <EmptyState title="Belum ada hasil" description="Distribusi muncul setelah trade pertama ditutup." />
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={metrics.winLoss}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                    stroke="none"
                  >
                    {metrics.winLoss.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: '#0b1220',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex justify-center gap-6 mt-2">
                <span className="flex items-center gap-2 text-sm text-slate-400">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Win {metrics.wins}
                </span>
                <span className="flex items-center gap-2 text-sm text-slate-400">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> Loss {metrics.losses}
                </span>
              </div>
            </div>
          )}
        </GlassCard>
      </div>
    </div>
  );
}