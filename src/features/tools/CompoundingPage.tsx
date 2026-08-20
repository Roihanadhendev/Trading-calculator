import { useMemo, useState } from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Target } from 'lucide-react';
import GlassCard from '../../components/ui/GlassCard';
import SectionHeader from '../../components/ui/SectionHeader';
import { Input } from '../../components/ui/fields';
import { useUserSettings } from '../../hooks/useUserSettings';
import { formatCurrency, formatNumber } from '../../lib/date';

interface PlanRow {
  trade: number;
  start: number;
  lot: number;
  profit: number;
  loss: number;
  end: number;
}

export default function CompoundingPage() {
  const { data: settings } = useUserSettings();
  const balance = Number(settings?.active_balance ?? 3000);
  const pipValue = Number(settings?.pip_value ?? 10);
  const riskPercent = Number(settings?.risk_per_trade_percent ?? 2);

  const [targetBalance, setTargetBalance] = useState('50000');
  const [rrRatio, setRrRatio] = useState('2');
  const [slPips, setSlPips] = useState('50');

  const target = Number(targetBalance) || 0;
  const rr = Number(rrRatio) || 0;
  const sl = Number(slPips) || 0;

  const plan = useMemo<PlanRow[]>(() => {
    const data: PlanRow[] = [];
    let current = balance;
    let trade = 0;
    const denom = sl * pipValue;
    while (current < target && trade < 100) {
      trade++;
      const currentRisk = current * (riskPercent / 100);
      const currentReward = currentRisk * rr;
      const currentLot = denom > 0 ? currentRisk / denom : 0;
      data.push({
        trade,
        start: current,
        lot: Number(currentLot.toFixed(2)),
        profit: currentReward,
        loss: currentRisk,
        end: current + currentReward,
      });
      current += currentReward;
    }
    return data;
  }, [balance, target, riskPercent, rr, sl, pipValue]);

  const growthPerTrade = riskPercent * rr;
  const totalMultiplier = balance > 0 ? target / balance : 0;
  const firstLot = plan[0]?.lot;
  const lastLot = plan[plan.length - 1]?.lot;

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Goal Oriented"
        icon={<Target size={14} />}
        title="Compounding Roadmap"
        description="Proyeksi jalur tercepat menuju balance target berdasarkan skenario ideal."
        action={
          <div className="bg-white/[0.03] backdrop-blur-xl border border-white/10 px-6 py-4 rounded-2xl flex items-center gap-4 shadow-xl">
            <div className="p-2.5 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
              <Target size={20} className="text-emerald-400" />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold mb-1">Target Balance</p>
              <Input value={targetBalance} onChange={(e) => setTargetBalance(e.target.value)} inputMode="decimal" className="w-28 px-3 py-1 text-lg font-black" />
            </div>
          </div>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <div>
          <p className="text-xs text-slate-400 block mb-1.5 ml-1">R:R Target</p>
          <Input value={rrRatio} onChange={(e) => setRrRatio(e.target.value)} inputMode="decimal" />
        </div>
        <div>
          <p className="text-xs text-slate-400 block mb-1.5 ml-1">SL Distance (Pips)</p>
          <Input value={slPips} onChange={(e) => setSlPips(e.target.value)} inputMode="decimal" />
        </div>
        <div className="col-span-2 lg:col-span-1">
          <p className="text-xs text-slate-400 block mb-1.5 ml-1">Balance Awal</p>
          <Input value={String(balance)} readOnly />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <GlassCard className="lg:col-span-2">
          <h3 className="text-sm font-bold uppercase tracking-widest text-slate-300 mb-4">Exponential Growth Curve</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={plan} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorEquity" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#34d399" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis dataKey="trade" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} minTickGap={20} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v: number) => `${formatNumber(v / 1000, 1)}k`} domain={['auto', 'auto']} />
                <Tooltip
                  contentStyle={{ background: '#0b1220', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, fontSize: 12 }}
                  formatter={(value) => formatCurrency(Number(value))}
                  labelFormatter={(label) => `Trade #${label}`}
                />
                <Area type="monotone" dataKey="end" stroke="#34d399" strokeWidth={3} fillOpacity={1} fill="url(#colorEquity)" activeDot={{ r: 5 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <div className="space-y-6">
          <GlassCard>
            <p className="text-xs text-emerald-400/80 font-bold uppercase tracking-widest mb-2">Dibutuhkan</p>
            <div className="flex items-baseline gap-3 mb-4">
              <span className="text-5xl font-black text-white">{plan.length}</span>
              <span className="text-lg text-emerald-400 font-bold">Trades</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Kemenangan beruntun yang dibutuhkan untuk tumbuh dari <span className="text-white font-semibold">{formatCurrency(balance)}</span> ke{' '}
              <span className="text-emerald-400 font-semibold">{formatCurrency(target)}</span>.
            </p>
          </GlassCard>

          <GlassCard>
            <h4 className="text-sm font-bold uppercase tracking-widest text-slate-300 mb-6">Route Statistics</h4>
            <ul className="space-y-4 text-sm">
              <li className="flex justify-between items-center">
                <span className="text-slate-400">Growth per Trade</span>
                <span className="font-black text-white text-base">+{formatNumber(growthPerTrade, 1)}%</span>
              </li>
              <li className="flex justify-between items-center">
                <span className="text-slate-400">Total Multiplier</span>
                <span className="font-black text-indigo-400 text-base">{formatNumber(totalMultiplier, 1)}x</span>
              </li>
              <li className="pt-4 border-t border-white/5" />
              <li className="flex justify-between items-center">
                <span className="text-slate-400">Initial Lot</span>
                <span className="font-black text-amber-400 text-base">{firstLot ?? '—'}</span>
              </li>
              <li className="flex justify-between items-center">
                <span className="text-slate-400">Final Lot</span>
                <span className="font-black text-rose-400 text-base">{lastLot ?? '—'}</span>
              </li>
            </ul>
          </GlassCard>
        </div>
      </div>

      <GlassCard>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300 whitespace-nowrap">
            <thead className="bg-white/[0.02] text-slate-400 border-b border-white/5">
              <tr>
                <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px]">Step</th>
                <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px]">Starting Balance</th>
                <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px] text-amber-400/80">Lot Size</th>
                <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px] text-emerald-400/80">Profit (+{formatNumber(growthPerTrade, 1)}%)</th>
                <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px] text-rose-400/80">Loss (-{formatNumber(riskPercent, 1)}%)</th>
                <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px] text-white/80">Ending Balance</th>
              </tr>
            </thead>
            <tbody>
              {plan.map((row) => (
                <tr key={row.trade} className="border-b border-white/[0.02] hover:bg-white/[0.02] transition-colors">
                  <td className="px-6 py-3.5 font-medium text-slate-500">#{row.trade}</td>
                  <td className="px-6 py-3.5 font-mono">{formatCurrency(row.start)}</td>
                  <td className="px-6 py-3.5 font-bold text-amber-400 bg-amber-500/5">{row.lot}</td>
                  <td className="px-6 py-3.5 text-emerald-400 font-mono font-medium">+{formatCurrency(row.profit)}</td>
                  <td className="px-6 py-3.5 text-rose-400 font-mono font-medium">-{formatCurrency(row.loss)}</td>
                  <td className="px-6 py-3.5 font-black text-white font-mono">{formatCurrency(row.end)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}