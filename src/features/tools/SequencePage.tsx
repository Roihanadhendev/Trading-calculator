import { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, AlertTriangle, DollarSign, RefreshCcw, Target } from 'lucide-react';
import GlassCard from '../../components/ui/GlassCard';
import SectionHeader from '../../components/ui/SectionHeader';
import Button from '../../components/ui/Button';
import { Input } from '../../components/ui/fields';
import { useUserSettings } from '../../hooks/useUserSettings';
import { mulberry32 } from '../../lib/random';
import { formatCurrency, formatNumber } from '../../lib/date';

interface SeqRow {
  trade: number;
  equity: number;
  result: string;
  pnl: number;
}

interface SeqSummary {
  finalEquity: number;
  isBusted: boolean;
  bustTrade: number | null;
  targetHit: boolean;
  targetTrade: number | null;
}

export default function SequencePage() {
  const { data: settings } = useUserSettings();
  const globalBalance = Number(settings?.active_balance ?? 3000);

  const [seqRiskPercent, setSeqRiskPercent] = useState('25');
  const [seqRrRatio, setSeqRrRatio] = useState('2');
  const [seqTradesCount, setSeqTradesCount] = useState('10');
  const [seqWinRate, setSeqWinRate] = useState('40');
  const [seqTargetBalance, setSeqTargetBalance] = useState('4500');
  const [seed, setSeed] = useState(1);

  const riskPct = Number(seqRiskPercent) || 0;
  const rr = Number(seqRrRatio) || 0;
  const tradesCount = Math.max(0, Number(seqTradesCount) || 0);
  const winRate = Number(seqWinRate) || 0;
  const targetCapital = Number(seqTargetBalance) || 0;

  const simulation = useMemo(() => {
    const random = mulberry32(seed);

    const shuffleArray = (array: string[]) => {
      const shuffled = [...array];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      return shuffled;
    };

    const sequenceRiskAmount = globalBalance * (riskPct / 100);
    const sequenceRewardAmount = sequenceRiskAmount * rr;

    const winCount = Math.round(tradesCount * (winRate / 100));
    const lossCount = tradesCount - winCount;
    const baseOutcomes: string[] = [];
    for (let i = 0; i < winCount; i++) baseOutcomes.push('WIN');
    for (let i = 0; i < lossCount; i++) baseOutcomes.push('LOSS');

    const shuffledOutcomes = shuffleArray(baseOutcomes);
    let currentCapital = globalBalance;
    const data: SeqRow[] = [{ trade: 0, equity: currentCapital, result: 'START', pnl: 0 }];
    let isBusted = false;
    let bustTrade: number | null = null;
    let targetHit = false;
    let targetTrade: number | null = null;

    for (let i = 0; i < shuffledOutcomes.length; i++) {
      if (currentCapital <= 0) {
        isBusted = true;
        break;
      }

      const outcome = shuffledOutcomes[i];
      const pnl = outcome === 'WIN' ? sequenceRewardAmount : -sequenceRiskAmount;
      currentCapital += pnl;

      if (currentCapital <= 0) {
        currentCapital = 0;
        isBusted = true;
        bustTrade = i + 1;
        data.push({ trade: i + 1, equity: currentCapital, result: outcome, pnl });
        break;
      }

      data.push({ trade: i + 1, equity: currentCapital, result: outcome, pnl });

      if (currentCapital >= targetCapital) {
        targetHit = true;
        targetTrade = i + 1;
        break;
      }
    }

    const summary: SeqSummary = { finalEquity: currentCapital, isBusted, bustTrade, targetHit, targetTrade };
    return { tradeData: data, busted: isBusted, summary };
  }, [globalBalance, riskPct, rr, tradesCount, winRate, targetCapital, seed]);

  const { tradeData, busted, summary } = simulation;

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Sequence Risk"
        icon={<DollarSign size={14} />}
        title="Extreme Scalping Simulator"
        description="Simulasi risiko sekuensial. Urutan win/loss diacak. Jika target tercapai lebih awal, trading berhenti. Jika modal habis, terjadi Margin Call."
      />

      <GlassCard>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div>
            <p className="text-xs text-slate-400 block mb-1.5 ml-1">Risk / Trade (%)</p>
            <Input value={seqRiskPercent} onChange={(e) => setSeqRiskPercent(e.target.value)} inputMode="decimal" className="font-bold text-rose-400" />
          </div>
          <div>
            <p className="text-xs text-slate-400 block mb-1.5 ml-1">RR Ratio (1:X)</p>
            <Input value={seqRrRatio} onChange={(e) => setSeqRrRatio(e.target.value)} inputMode="decimal" className="font-bold text-emerald-400" />
          </div>
          <div>
            <p className="text-xs text-slate-400 block mb-1.5 ml-1">Max Trades</p>
            <Input value={seqTradesCount} onChange={(e) => setSeqTradesCount(e.target.value)} inputMode="numeric" className="font-bold" />
          </div>
          <div>
            <p className="text-xs text-slate-400 block mb-1.5 ml-1">Win Rate (%)</p>
            <Input value={seqWinRate} onChange={(e) => setSeqWinRate(e.target.value)} inputMode="decimal" className="font-bold text-amber-400" />
          </div>
          <div className="col-span-2 md:col-span-1">
            <p className="text-xs text-slate-400 block mb-1.5 ml-1">Target Balance ($)</p>
            <Input value={seqTargetBalance} onChange={(e) => setSeqTargetBalance(e.target.value)} inputMode="decimal" className="font-bold text-indigo-400" />
          </div>
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <GlassCard className="flex flex-col items-center justify-center gap-3 py-10">
          <Button variant="secondary" onClick={() => setSeed((s) => s + 1)}>
            <RefreshCcw size={18} />
            Shuffle Sequence
          </Button>
        </GlassCard>

        <GlassCard className="md:col-span-2 p-8 flex flex-col justify-center">
          <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
            <span className="text-slate-400 text-sm font-bold uppercase tracking-widest">Final Simulated Balance:</span>
            <span
              className={`text-4xl font-black tracking-tighter ${
                busted ? 'text-rose-500' : summary?.targetHit ? 'text-indigo-400' : 'text-emerald-400'
              }`}
            >
              {formatCurrency(summary?.finalEquity ?? 0)}
            </span>
          </div>
          {busted && (
            <div className="mt-2 text-rose-400 text-sm flex items-center gap-3 bg-rose-950/30 border border-rose-500/20 p-4 rounded-xl">
              <AlertTriangle size={20} className="shrink-0" />
              <span>
                <strong className="font-bold">Margin Call!</strong> Account blown pada Trade #{summary?.bustTrade}.
              </span>
            </div>
          )}
          {!busted && summary?.targetHit && (
            <div className="mt-2 text-indigo-400 text-sm flex items-center gap-3 bg-indigo-950/30 border border-indigo-500/20 p-4 rounded-xl">
              <Target size={20} className="shrink-0" />
              <span>
                <strong className="font-bold">Target Reached!</strong> Berhenti lebih awal di Trade #{summary?.targetTrade} setelah mencapai {formatCurrency(targetCapital)}.
              </span>
            </div>
          )}
          {!busted && !summary?.targetHit && (
            <div className="mt-2 text-emerald-400 text-sm flex items-center gap-3 bg-emerald-950/30 border border-emerald-500/20 p-4 rounded-xl">
              <Activity size={20} className="shrink-0" />
              <span>
                Menyelesaikan {tradesCount} trade. Selamat melewati sekuens tapi belum mencapai target {formatCurrency(targetCapital)}.
              </span>
            </div>
          )}
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard>
          <h3 className="text-sm font-bold uppercase tracking-widest text-slate-300 mb-4">Equity Curve (Intraday)</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={tradeData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="trade" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} domain={[0, 'dataMax + 1000']} />
                <Tooltip
                  contentStyle={{ background: '#0b1220', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, fontSize: 12 }}
                  formatter={(value) => formatCurrency(Number(value))}
                  labelFormatter={(label) => `Trade #${label}`}
                />
                <ReferenceLine y={globalBalance} stroke="rgba(255,255,255,0.1)" strokeDasharray="3 3" />
                <Line
                  type="monotone"
                  dataKey="equity"
                  stroke={busted ? '#f43f5e' : '#10b981'}
                  strokeWidth={3}
                  dot={{ r: 4, fill: busted ? '#f43f5e' : '#10b981', strokeWidth: 0 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard>
          <div className="overflow-y-auto max-h-[400px]">
            <table className="w-full text-left text-sm text-slate-300 whitespace-nowrap">
              <thead className="bg-white/[0.02] text-slate-400 border-b border-white/5 sticky top-0 z-10">
                <tr>
                  <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px]">Trade #</th>
                  <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px]">Result</th>
                  <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px]">P&L</th>
                  <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px]">Balance</th>
                </tr>
              </thead>
              <tbody>
                {tradeData.map((row, idx) => {
                  if (idx === 0) return null;
                  return (
                    <tr key={idx} className="border-b border-white/[0.02] hover:bg-white/[0.02] transition-colors">
                      <td className="px-6 py-3 font-medium text-slate-500">#{row.trade}</td>
                      <td className="px-6 py-3">
                        <span
                          className={`px-2 py-1 rounded text-[10px] font-bold tracking-wider ${
                            row.result === 'WIN'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          }`}
                        >
                          {row.result}
                        </span>
                      </td>
                      <td className={`px-6 py-3 font-mono font-medium ${row.pnl > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {row.pnl > 0 ? '+' : ''}
                        {formatNumber(row.pnl)}
                      </td>
                      <td className="px-6 py-3 font-mono font-bold text-white">{formatCurrency(row.equity)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}