import { useMemo, useState } from 'react';
import { Layers, Settings } from 'lucide-react';
import GlassCard from '../../components/ui/GlassCard';
import SectionHeader from '../../components/ui/SectionHeader';
import { Input } from '../../components/ui/fields';
import { useUserSettings } from '../../hooks/useUserSettings';
import { formatCurrency, formatNumber } from '../../lib/date';

interface LayerRow {
  layer: number;
  entryDistance: number;
  lot: number;
  slDistance: number;
  risk: number;
}

type Strategy = 'flat' | 'multiplier' | 'custom';

export default function AveragingPage() {
  const { data: settings } = useUserSettings();
  const globalBalance = Number(settings?.active_balance ?? 3000);
  const pipValue = Number(settings?.pip_value ?? 10);

  const [avgTotalLot, setAvgTotalLot] = useState('0.1');
  const [avgLayers, setAvgLayers] = useState('5');
  const [avgSlPips, setAvgSlPips] = useState('70');
  const [avgLotStrategy, setAvgLotStrategy] = useState<Strategy>('multiplier');
  const [avgMultiplier, setAvgMultiplier] = useState('1.5');
  const [avgCustomLotsStr, setAvgCustomLotsStr] = useState('0.01, 0.02, 0.04, 0.08, 0.16');

  const totalLot = Number(avgTotalLot) || 0;
  const layers = Math.max(0, Number(avgLayers) || 0);
  const slPips = Number(avgSlPips) || 0;
  const multiplier = Number(avgMultiplier) || 0;

  const averagingPlan = useMemo(() => {
    const layersData: LayerRow[] = [];
    const pipStep = layers > 0 ? slPips / layers : 0;
    let totalRisk = 0;

    let lots: number[] = [];
    if (avgLotStrategy === 'flat') {
      const lotPerLayer = layers > 0 ? totalLot / layers : 0;
      lots = Array(layers).fill(lotPerLayer);
    } else if (avgLotStrategy === 'multiplier') {
      if (multiplier === 1) {
        const a = layers > 0 ? totalLot / layers : 0;
        lots = Array(layers).fill(a);
      } else if (multiplier > 0) {
        const a = totalLot / ((1 - Math.pow(multiplier, layers)) / (1 - multiplier));
        for (let i = 0; i < layers; i++) {
          lots.push(a * Math.pow(multiplier, i));
        }
      }
    } else if (avgLotStrategy === 'custom') {
      const parsedLots = avgCustomLotsStr.split(',').map((s) => Number(s.trim())).filter((n) => !Number.isNaN(n));
      for (let i = 0; i < layers; i++) {
        lots.push(i < parsedLots.length ? parsedLots[i] : parsedLots.length > 0 ? parsedLots[parsedLots.length - 1] : 0.01);
      }
    }

    lots = lots.map((l) => Math.max(0.01, Math.round(l * 100) / 100));

    const trueTotalLot = lots.reduce((acc, val) => acc + val, 0);

    for (let i = 0; i < layers; i++) {
      const entryDistance = i * pipStep;
      const slDistance = slPips - entryDistance;
      const lot = lots[i];
      const risk = lot * slDistance * pipValue;
      totalRisk += risk;

      layersData.push({
        layer: i + 1,
        entryDistance: Number(entryDistance.toFixed(1)),
        lot: Number(lot.toFixed(2)),
        slDistance: Number(slDistance.toFixed(1)),
        risk,
      });
    }

    const averageEntryPrice =
      trueTotalLot > 0
        ? layersData.reduce((acc, curr) => acc + curr.entryDistance * curr.lot, 0) / trueTotalLot
        : 0;

    return { layers: layersData, totalRisk, trueTotalLot, averageEntryPrice };
  }, [totalLot, layers, slPips, avgLotStrategy, multiplier, avgCustomLotsStr, pipValue]);

  const riskPercentOfCapital = globalBalance > 0 ? (averagingPlan.totalRisk / globalBalance) * 100 : 0;

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Lot Averaging"
        icon={<Layers size={14} />}
        title="Lot Averaging Calculator"
        description="Rencanakan entry berlapis. Hitung total risk, harga entry rata-rata, dan ukuran lot presisi untuk tiap layer agar tidak over-leverage saat averaging."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <GlassCard className="lg:col-span-4 p-6 flex flex-col gap-6">
          <h3 className="text-sm font-bold uppercase tracking-widest text-slate-300 flex items-center gap-2">
            <Settings size={16} className="text-cyan-400" /> Parameters
          </h3>

          <div className="space-y-4">
            <div>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-2 block">Total Max Lot</p>
              <Input value={avgTotalLot} onChange={(e) => setAvgTotalLot(e.target.value)} inputMode="decimal" className="font-bold text-white text-lg" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-2 block">Layers</p>
                <Input value={avgLayers} onChange={(e) => setAvgLayers(e.target.value)} inputMode="numeric" className="font-bold text-white" />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-2 block">Total SL (Pips)</p>
                <Input value={avgSlPips} onChange={(e) => setAvgSlPips(e.target.value)} inputMode="decimal" className="font-bold text-rose-400" />
              </div>
            </div>

            <div className="pt-4 border-t border-white/5">
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-3 block">Lot Distribution Strategy</p>
              <div className="flex bg-black/20 rounded-xl p-1 border border-white/10">
                <button
                  onClick={() => setAvgLotStrategy('flat')}
                  className={`flex-1 text-xs py-2 rounded-lg font-bold transition-all ${
                    avgLotStrategy === 'flat' ? 'bg-white/10 text-white shadow-md' : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  Flat
                </button>
                <button
                  onClick={() => setAvgLotStrategy('multiplier')}
                  className={`flex-1 text-xs py-2 rounded-lg font-bold transition-all ${
                    avgLotStrategy === 'multiplier' ? 'bg-cyan-500/20 text-cyan-400 shadow-md border border-cyan-500/20' : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  Multiplier
                </button>
                <button
                  onClick={() => setAvgLotStrategy('custom')}
                  className={`flex-1 text-xs py-2 rounded-lg font-bold transition-all ${
                    avgLotStrategy === 'custom' ? 'bg-purple-500/20 text-purple-400 shadow-md border border-purple-500/20' : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  Custom
                </button>
              </div>
            </div>

            {avgLotStrategy === 'multiplier' && (
              <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-2 block flex items-center gap-2">
                  Multiplier (x) <span className="text-[9px] font-normal text-slate-500 lowercase">(martingale ratio)</span>
                </p>
                <Input value={avgMultiplier} onChange={(e) => setAvgMultiplier(e.target.value)} inputMode="decimal" className="font-bold text-cyan-400" />
              </div>
            )}

            {avgLotStrategy === 'custom' && (
              <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-2 block">Custom Lots (comma separated)</p>
                <Input value={avgCustomLotsStr} onChange={(e) => setAvgCustomLotsStr(e.target.value)} placeholder="0.01, 0.02, 0.04" className="font-mono text-xs" />
                <p className="text-[9px] text-slate-500 mt-1">Jika nilai kurang dari jumlah layers, nilai terakhir diulang.</p>
              </div>
            )}
          </div>
        </GlassCard>

        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-cyan-900/30 to-slate-900/40 backdrop-blur-xl border border-cyan-500/20 p-5 rounded-2xl shadow-xl">
              <p className="text-[10px] text-cyan-400/80 font-bold uppercase tracking-widest mb-1">True Total Lot</p>
              <p className="text-3xl font-black text-white">{formatNumber(averagingPlan.trueTotalLot, 2)}</p>
              <p className="text-xs text-slate-500 mt-1">Akibat pembulatan step 0.01 lot</p>
            </div>
            <div className="bg-gradient-to-br from-rose-900/30 to-slate-900/40 backdrop-blur-xl border border-rose-500/20 p-5 rounded-2xl shadow-xl">
              <p className="text-[10px] text-rose-400/80 font-bold uppercase tracking-widest mb-1">Max Risk (All Hit SL)</p>
              <p className="text-3xl font-black text-rose-400">-{formatCurrency(averagingPlan.totalRisk)}</p>
              <p className="text-xs text-rose-500/70 mt-1">({formatNumber(riskPercentOfCapital, 1)}% of Capital)</p>
            </div>
            <div className="bg-gradient-to-br from-indigo-900/30 to-slate-900/40 backdrop-blur-xl border border-indigo-500/20 p-5 rounded-2xl shadow-xl">
              <p className="text-[10px] text-indigo-400/80 font-bold uppercase tracking-widest mb-1">Avg Entry Distance</p>
              <p className="text-3xl font-black text-indigo-400">
                {formatNumber(averagingPlan.averageEntryPrice, 1)}
                <span className="text-lg text-indigo-500/50">p</span>
              </p>
              <p className="text-xs text-slate-500 mt-1">Breakeven ada di sini</p>
            </div>
          </div>

          <GlassCard className="flex-1">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300 whitespace-nowrap">
                <thead className="bg-white/[0.02] text-slate-400 border-b border-white/5">
                  <tr>
                    <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px]">Layer</th>
                    <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px] text-indigo-400/80">Distance (Pips)</th>
                    <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px] text-amber-400/80">Lot Size</th>
                    <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px]">SL (Pips)</th>
                    <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px] text-rose-400/80">Risk ($)</th>
                  </tr>
                </thead>
                <tbody>
                  {averagingPlan.layers.map((row, i) => (
                    <tr key={i} className="border-b border-white/[0.02] hover:bg-white/[0.02] transition-colors">
                      <td className="px-6 py-3.5 font-bold text-slate-500">#{row.layer}</td>
                      <td className="px-6 py-3.5 font-mono text-indigo-300">+{row.entryDistance}</td>
                      <td className="px-6 py-3.5 font-bold text-amber-400 bg-amber-500/5">{row.lot}</td>
                      <td className="px-6 py-3.5 font-mono text-slate-400">{row.slDistance}</td>
                      <td className="px-6 py-3.5 font-mono text-rose-400 font-medium">-{formatCurrency(row.risk)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}