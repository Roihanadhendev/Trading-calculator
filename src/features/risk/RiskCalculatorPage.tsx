import { useMemo, useState } from 'react';
import { Calculator, ShieldAlert, ShieldCheck } from 'lucide-react';
import GlassCard from '../../components/ui/GlassCard';
import SectionHeader from '../../components/ui/SectionHeader';
import StatCard from '../../components/ui/StatCard';
import { Input, Select } from '../../components/ui/fields';
import { useUserSettings } from '../../hooks/useUserSettings';
import { formatCurrency, formatNumber } from '../../lib/date';

const PIPS = 10;
const CONTRACT = 100;

export default function RiskCalculatorPage() {
  const { data: settings } = useUserSettings();

  const [balance, setBalance] = useState(() => String(settings?.active_balance ?? 3000));
  const [riskPct, setRiskPct] = useState(() => String(settings?.risk_per_trade_percent ?? 2));
  const [slPips, setSlPips] = useState('50');
  const [rr, setRr] = useState('2');
  const [pipUnit, setPipUnit] = useState('1.0');
  const [entryPrice, setEntryPrice] = useState('2400');

  const bal = Number(balance) || 0;
  const risk = Number(riskPct) || 0;
  const sl = Number(slPips) || 0;
  const ratio = Number(rr) || 0;
  const pipSize = Number(pipUnit) || 0;

  const pipValue = pipSize * PIPS;
  const riskAmount = (bal * risk) / 100;
  const lot = sl > 0 && pipValue > 0 ? riskAmount / (sl * pipValue) : 0;
  const rewardAmount = riskAmount * ratio;
  const units = lot * CONTRACT;
  const maxDailyLossPct = Number(settings?.max_daily_loss_percent ?? 5);
  const maxDailyLoss = (bal * maxDailyLossPct) / 100;
  const maxLots = sl > 0 && pipValue > 0 ? maxDailyLoss / (sl * pipValue) : 0;

  const overMax = lot > maxLots && maxLots > 0;

  const slPrice = entryPrice && sl && pipSize ? Number(entryPrice) + sl * pipSize : null;

  const summary = useMemo(
    () => [
      { label: 'Risiko per Trade', value: formatCurrency(riskAmount), tone: riskAmount > maxDailyLoss / 2 ? 'rose' : 'emerald' },
      { label: 'Reward Potensial (R:R)', value: formatCurrency(rewardAmount), tone: 'emerald' },
      { label: 'Max Daily Loss', value: formatCurrency(maxDailyLoss), tone: 'amber' },
    ],
    [riskAmount, rewardAmount, maxDailyLoss]
  );

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Risk Calculator"
        icon={<Calculator size={14} />}
        title="Hitung Ukuran Posisi dengan Terukur"
        description="Hitung lot size berbasis persentase risiko per trade, SL distance, dan nilai pip. Jangan pernah melebihi batas."
      />

      <div className="grid lg:grid-cols-5 gap-6">
        <GlassCard className="lg:col-span-2 space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-widest text-slate-300">Parameter</h3>
          <div>
            <label className="text-xs text-slate-400 block mb-1.5 ml-1">Balance Aktif</label>
            <Input value={balance} onChange={(e) => setBalance(e.target.value)} inputMode="decimal" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-400 block mb-1.5 ml-1">Risiko (%)</label>
              <Input value={riskPct} onChange={(e) => setRiskPct(e.target.value)} inputMode="decimal" />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1.5 ml-1">SL Distance</label>
              <Input value={slPips} onChange={(e) => setSlPips(e.target.value)} inputMode="decimal" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-400 block mb-1.5 ml-1">R:R Target</label>
              <Input value={rr} onChange={(e) => setRr(e.target.value)} inputMode="decimal" />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1.5 ml-1">Nilai Pip / 1 Lot</label>
              <Select value={pipUnit} onChange={(e) => setPipUnit(e.target.value)}>
                <option value="1.0">$10 / pip (Standard)</option>
                <option value="0.1">$1 / pip (Mini)</option>
                <option value="0.01">$0.1 / pip (Micro)</option>
              </Select>
            </div>
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1.5 ml-1">Harga Entry (opsional)</label>
            <Input value={entryPrice} onChange={(e) => setEntryPrice(e.target.value)} inputMode="decimal" />
          </div>

          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 text-xs text-slate-400 space-y-1">
            <p>
              SL <b className="text-white">≈ {slPrice !== null ? formatNumber(slPrice, 2) : '—'}</b> (dari entry)
            </p>
            <p>
              TP <b className="text-white">≈ {slPrice !== null ? formatNumber(slPrice + (Number(entryPrice) - slPrice) * ratio, 2) : '—'}</b>
            </p>
          </div>
        </GlassCard>

        <div className="lg:col-span-3 space-y-6">
          <div className="grid sm:grid-cols-3 gap-4">
            {summary.map((s) => (
              <StatCard key={s.label} label={s.label} value={<span className={s.tone === 'rose' ? 'text-rose-400' : s.tone === 'amber' ? 'text-amber-400' : 'text-emerald-400'}>{s.value}</span>} accent={s.tone === 'rose' ? 'rose' : s.tone === 'amber' ? 'amber' : 'emerald'} />
            ))}
          </div>

          <GlassCard>
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-sm font-bold uppercase tracking-widest text-slate-300">Hasil Perhitungan</h3>
            </div>
            <div className="grid grid-cols-2 gap-4 text-center mt-4">
              <div className="rounded-2xl border border-indigo-500/20 bg-indigo-500/[0.05] p-6">
                <p className="text-[10px] uppercase tracking-widest text-slate-500 mb-2">Ukuran Posisi</p>
                <p className="text-4xl font-black text-white">{formatNumber(lot, 2)}</p>
                <p className="text-xs text-slate-400 mt-2">lot ≈ {formatNumber(units)} unit</p>
              </div>
              <div className="rounded-2xl border border-rose-500/20 bg-rose-500/[0.05] p-6">
                <p className="text-[10px] uppercase tracking-widest text-slate-500 mb-2">Batas Maksimum / Hari</p>
                <p className="text-4xl font-black text-rose-400">{formatNumber(maxLots, 2)}</p>
                <p className="text-xs text-slate-400 mt-2">lot (dari {maxDailyLossPct}% daily loss)</p>
              </div>
            </div>
            {overMax ? (
              <div className="mt-5 flex items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
                <ShieldAlert size={18} />
                Peringatan: ukuran posisi melebihi batas daily loss. Kurangi lot size.
              </div>
            ) : (
              <div className="mt-5 flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300">
                <ShieldCheck size={18} />
                Ukuran posisi masih dalam batas aman ({maxDailyLossPct}% max daily loss).
              </div>
            )}
          </GlassCard>
        </div>
      </div>
    </div>
  );
}