import { useState } from 'react';
import { AlertTriangle, Info, Settings, TrendingDown, TrendingUp } from 'lucide-react';
import GlassCard from '../../components/ui/GlassCard';
import SectionHeader from '../../components/ui/SectionHeader';
import { useUserSettings } from '../../hooks/useUserSettings';
import { formatCurrency, formatNumber } from '../../lib/date';

const REFERENCE_LOSSES = [5, 10, 20, 25, 30, 40, 50, 60, 75, 90];

export default function DrawdownPage() {
  const { data: settings } = useUserSettings();
  const globalBalance = Number(settings?.active_balance ?? 3000);
  const [drawdownPercent, setDrawdownPercent] = useState(20);

  const remaining = globalBalance * (1 - drawdownPercent / 100);
  const recovery = (drawdownPercent / (100 - drawdownPercent)) * 100;

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Drawdown Consequence"
        icon={<TrendingDown size={14} />}
        title="Matematika Penurunan Modal"
        description="Realita drawdown: semakin besar persentase loss, semakin eksponensial profit yang dibutuhkan HANYA untuk kembali ke modal awal."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <GlassCard className="lg:col-span-5 p-8 flex flex-col">
          <h3 className="text-sm font-bold uppercase tracking-widest text-slate-300 mb-6 flex items-center gap-3">
            <Settings size={16} className="text-purple-400" /> Simulasi Drawdown
          </h3>

          <div className="space-y-8 flex-1">
            <div>
              <p className="text-xs text-slate-400 block mb-1.5 uppercase tracking-wider font-semibold">Persentase Drawdown (Loss %)</p>
              <div className="flex justify-between items-end mb-2">
                <span className="text-4xl font-black text-rose-400 tracking-tighter">
                  -{drawdownPercent}
                  <span className="text-2xl text-rose-500/50">%</span>
                </span>
              </div>
              <div className="relative w-full h-2 bg-black/40 rounded-full mt-4 mb-6">
                <input
                  type="range"
                  min="1"
                  max="99"
                  step="1"
                  value={drawdownPercent}
                  onChange={(e) => setDrawdownPercent(Number(e.target.value))}
                  className="absolute top-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                <div
                  className="absolute top-0 left-0 h-full bg-gradient-to-r from-rose-400 to-rose-600 rounded-full"
                  style={{ width: `${drawdownPercent}%` }}
                />
                <div
                  className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.5)] pointer-events-none transition-all"
                  style={{ left: `calc(${drawdownPercent}% - 8px)` }}
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-black/20 rounded-xl p-4 border border-white/5">
                <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold mb-1">Modal Awal</p>
                <p className="text-xl font-bold text-white">{formatCurrency(globalBalance)}</p>
              </div>
              <div className="bg-rose-950/20 rounded-xl p-4 border border-rose-500/10">
                <p className="text-xs text-rose-500/70 uppercase tracking-wider font-semibold mb-1">Sisa Saldo (-{drawdownPercent}%)</p>
                <p className="text-xl font-bold text-rose-400">{formatCurrency(remaining)}</p>
              </div>
            </div>
          </div>
        </GlassCard>

        <div className="lg:col-span-7">
          <div className="bg-gradient-to-br from-purple-950/40 to-slate-900/90 backdrop-blur-xl border border-purple-500/30 p-8 rounded-2xl shadow-2xl relative overflow-hidden h-full flex flex-col items-center justify-center text-center">
            <div className="absolute top-[-50%] right-[-50%] w-full h-full bg-purple-500/10 blur-[80px] rounded-full pointer-events-none" />
            <div className="p-3 bg-purple-500/10 rounded-full border border-purple-500/20 mb-4 inline-block">
              <TrendingUp size={24} className="text-purple-400" />
            </div>
            <h3 className="text-sm font-bold text-purple-300 uppercase tracking-widest mb-6 opacity-80">Upaya Recovery Dibutuhkan</h3>

            <div className="flex items-baseline gap-2 mb-4 justify-center">
              <span className="text-emerald-400 text-3xl font-bold">+</span>
              <span className="text-7xl md:text-8xl font-black text-white tracking-tighter">{formatNumber(recovery, 1)}</span>
              <span className="text-3xl text-purple-400 font-bold">%</span>
            </div>

            <p className="text-slate-300/80 text-sm md:text-base max-w-md mx-auto mt-4">
              Untuk memulihkan modal dari sisa <span className="text-rose-400 font-bold">{formatCurrency(remaining)}</span> kembali ke{' '}
              <span className="text-emerald-400 font-bold">{formatCurrency(globalBalance)}</span>, Anda harus mencetak profit sebesar{' '}
              <strong className="text-white">{formatNumber(recovery, 1)}%</strong>.
            </p>

            {drawdownPercent >= 50 && (
              <div className="mt-6 text-rose-400 text-xs flex items-start text-left gap-3 bg-rose-950/30 border border-rose-500/20 p-4 rounded-xl">
                <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                <span>
                  Drawdown {drawdownPercent}% sangat mematikan. Anda harus mengembalikan uang berlipat ganda hanya untuk mencapai titik impas. Ini alasan institusi menghindari drawdown besar.
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      <GlassCard>
        <div className="p-6 border-b border-white/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-widest text-slate-300 mb-1 flex items-center gap-2">
              <Info size={16} className="text-slate-400" /> Tabel Referensi Drawdown
            </h3>
            <p className="text-xs text-slate-500">Realita pahit di balik kerugian matematis yang eksponensial.</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300 whitespace-nowrap">
            <thead className="bg-white/[0.02] text-slate-400 border-b border-white/5">
              <tr>
                <th className="px-8 py-5 font-bold uppercase tracking-wider text-xs">Kerugian (Drawdown)</th>
                <th className="px-8 py-5 font-bold uppercase tracking-wider text-xs text-right">Sisa Modal</th>
                <th className="px-8 py-5 font-bold uppercase tracking-wider text-xs text-right">Target Profit (Recovery)</th>
                <th className="px-8 py-5 font-bold uppercase tracking-wider text-xs">Keterangan</th>
              </tr>
            </thead>
            <tbody>
              {REFERENCE_LOSSES.map((loss) => {
                const rec = (loss / (100 - loss)) * 100;
                const isDanger = loss >= 50;
                const isWarning = loss >= 20 && loss < 50;
                return (
                  <tr key={loss} className="border-b border-white/[0.02] hover:bg-white/[0.02] transition-colors">
                    <td className="px-8 py-4 font-black text-rose-400">-{loss}%</td>
                    <td className="px-8 py-4 font-mono text-right text-slate-400">{100 - loss}%</td>
                    <td className="px-8 py-4 text-right">
                      <span className={`font-black ${isDanger ? 'text-rose-400' : isWarning ? 'text-amber-400' : 'text-emerald-400'}`}>
                        +{formatNumber(rec, 2)}%
                      </span>
                    </td>
                    <td className="px-8 py-4 text-xs text-slate-500">
                      {loss <= 10 && 'Masih mudah dipulihkan dengan Money Management normal.'}
                      {loss > 10 && loss <= 25 && 'Mulai sulit. Butuh konsistensi ekstra untuk kembali.'}
                      {loss > 25 && loss < 50 && 'Bahaya! Recovery butuh profit jauh lebih besar dari kerugian.'}
                      {loss >= 50 && loss < 75 && 'Tragis. Anda butuh profit 100%+ (Lipat Ganda) hanya untuk BEP.'}
                      {loss >= 75 && 'Game Over. Recovery hampir mustahil secara psikologis.'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}