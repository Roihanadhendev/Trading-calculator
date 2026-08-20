import { useMemo, useState } from 'react';
import { BarChart3, RefreshCw, TriangleAlert } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import GlassCard from '../../components/ui/GlassCard';
import SectionHeader from '../../components/ui/SectionHeader';
import StatCard from '../../components/ui/StatCard';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import { useTrades } from '../../hooks/useTrades';
import { useUserSettings } from '../../hooks/useUserSettings';
import { useMonteCarlo } from '../../hooks/useMonteCarlo';
import { buildPnlPool } from './engine';
import { formatCurrency, formatNumber } from '../../lib/date';

const ITERATION_OPTIONS = [1000, 5000, 10000, 20000];

export default function MonteCarloPage() {
  const { data: trades = [] } = useTrades();
  const { data: settings } = useUserSettings();
  const [iterations, setIterations] = useState(10000);

  const pool = useMemo(() => buildPnlPool(trades), [trades]);
  const balance = Number(settings?.active_balance ?? 0);
  const { result, rerun } = useMonteCarlo(pool, iterations, balance);

  const chartData = useMemo(() => {
    if (!result) return [];
    return result.paths[0].equity.map((_, i) => ({
      trade: i,
      Terbaik: result.paths[0].equity[i],
      Median: result.paths[1].equity[i],
      Terburuk: result.paths[2].equity[i],
    }));
  }, [result]);

  const insufficient = pool.length < 5;

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Monte Carlo Simulation"
        icon={<BarChart3 size={14} />}
        title="Simulasi Risiko dari Data Historis"
        description="Bootstrap resampling dari riwayat P/L trade nyatamu untuk memperkirakan kemungkinan drawdown dan risiko kebangkrutan."
        action={
          <Button size="sm" variant="secondary" onClick={rerun} disabled={insufficient}>
            <RefreshCw size={14} />
            Jalankan Ulang
          </Button>
        }
      />

      <GlassCard>
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <p className="text-xs text-slate-500 mb-1.5 ml-1">Jumlah Simulasi</p>
            <div className="flex gap-2">
              {ITERATION_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  onClick={() => setIterations(opt)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                    iterations === opt
                      ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                      : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10'
                  }`}
                >
                  {opt.toLocaleString()}
                </button>
              ))}
            </div>
          </div>
          <div className="ml-auto">
            <Badge tone={insufficient ? 'amber' : 'emerald'}>
              {insufficient
                ? `Butuh minimal 5 trade tertutup (punya ${pool.length})`
                : `${pool.length} sampel P/L historis`}
            </Badge>
          </div>
        </div>
      </GlassCard>

      {insufficient || !result ? (
        <GlassCard>
          <EmptyState
            title="Data historis belum cukup"
            description="Monte Carlo membutuhkan minimal 5 trade tertutup dengan nilai P/L. Catat dan tutup trade di Journal Trade terlebih dahulu."
          />
        </GlassCard>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Prob. Drawdown > 10%"
              value={`${formatNumber(result.pDrawdown10, 1)}%`}
              icon={<TriangleAlert size={18} />}
              accent="amber"
            />
            <StatCard
              label="Prob. Drawdown > 20%"
              value={`${formatNumber(result.pDrawdown20, 1)}%`}
              icon={<TriangleAlert size={18} />}
              accent="amber"
            />
            <StatCard
              label="Prob. Drawdown > 50%"
              value={`${formatNumber(result.pDrawdown50, 1)}%`}
              icon={<TriangleAlert size={18} />}
              accent="rose"
            />
            <StatCard
              label="Risiko Kebangkrutan"
              value={`${formatNumber(result.riskOfRuin, 1)}%`}
              sub={`${result.iterations.toLocaleString()} iterasi`}
              icon={<BarChart3 size={18} />}
              accent="rose"
            />
          </div>

          <GlassCard>
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <h3 className="text-sm font-bold uppercase tracking-widest text-slate-300">
                Simulasi Ekuitas ({balance === 0 ? '0' : formatCurrency(balance)} awal)
              </h3>
              <div className="flex gap-4">
                {result.paths.map((p) => (
                  <span key={p.label} className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="h-2 w-2 rounded-full" style={{ background: p.color }} />
                    {p.label}
                  </span>
                ))}
              </div>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                  <XAxis dataKey="trade" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis
                    stroke="#64748b"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v: number) => formatCurrency(v)}
                    domain={['auto', 'auto']}
                  />
                  <Tooltip
                    contentStyle={{
                      background: '#0b1220',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                    formatter={(value) => formatCurrency(Number(value))}
                  />
                  {result.paths.map((p) => (
                    <Line
                      key={p.label}
                      type="monotone"
                      dataKey={p.label}
                      stroke={p.color}
                      strokeWidth={2}
                      dot={false}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </>
      )}
    </div>
  );
}