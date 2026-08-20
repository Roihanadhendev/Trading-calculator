import { useState, type FormEvent } from 'react';
import { Check, Save, Settings2, Wallet } from 'lucide-react';
import GlassCard from '../../components/ui/GlassCard';
import SectionHeader from '../../components/ui/SectionHeader';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import { Input } from '../../components/ui/fields';
import { useUpdateUserSettings, useUserSettings } from '../../hooks/useUserSettings';
import { formatCurrency } from '../../lib/date';

interface FormState {
  active_balance: string;
  pip_value: string;
  risk_per_trade_percent: string;
  max_daily_loss_percent: string;
}

export default function SettingsPage() {
  const { data: settings, isLoading } = useUserSettings();
  const update = useUpdateUserSettings();

  const [form, setForm] = useState<FormState | null>(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const current = form ?? {
    active_balance: String(settings?.active_balance ?? 3000),
    pip_value: String(settings?.pip_value ?? 10),
    risk_per_trade_percent: String(settings?.risk_per_trade_percent ?? 2),
    max_daily_loss_percent: String(settings?.max_daily_loss_percent ?? 5),
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const balance = Number(current.active_balance) || 0;
    if (balance <= 0) {
      setError('Balance harus lebih dari 0.');
      return;
    }
    const payload = {
      active_balance: balance,
      pip_value: Number(current.pip_value) || 0,
      risk_per_trade_percent: Number(current.risk_per_trade_percent) || 0,
      max_daily_loss_percent: Number(current.max_daily_loss_percent) || 0,
    };
    try {
      await update.mutateAsync(payload);
      setForm(null);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {
      setError('Gagal menyimpan pengaturan. Coba lagi.');
    }
  };

  if (isLoading) return <Spinner />;

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="System Settings"
        icon={<Settings2 size={14} />}
        title="Pengaturan Akun & Risk"
        description="Atur balance aktif, nilai pip, risiko per trade, dan batas daily loss. Nilai ini dipakai bersama oleh Risk Calculator, tools, dan Monte Carlo."
        action={saved && <Badge tone="emerald"><Check size={12} /> Tersimpan</Badge>}
      />

      <div className="grid lg:grid-cols-5 gap-6">
        <GlassCard className="lg:col-span-3">
          <h3 className="text-sm font-bold uppercase tracking-widest text-slate-300 mb-5 flex items-center gap-2">
            <Wallet size={16} className="text-indigo-400" /> Parameter Utama
          </h3>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-xs text-slate-400 block mb-1.5 ml-1">Balance Aktif ($)</label>
              <Input
                value={current.active_balance}
                onChange={(e) => setForm({ ...current, active_balance: e.target.value })}
                inputMode="decimal"
              />
              <p className="text-[11px] text-slate-500 mt-1 ml-1">Digunakan dashboard, risk calculator, dan semua tools.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="text-xs text-slate-400 block mb-1.5 ml-1">Nilai Pip / 1 Lot ($)</label>
                <Input
                  value={current.pip_value}
                  onChange={(e) => setForm({ ...current, pip_value: e.target.value })}
                  inputMode="decimal"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1.5 ml-1">Risk / Trade (%)</label>
                <Input
                  value={current.risk_per_trade_percent}
                  onChange={(e) => setForm({ ...current, risk_per_trade_percent: e.target.value })}
                  inputMode="decimal"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1.5 ml-1">Max Daily Loss (%)</label>
                <Input
                  value={current.max_daily_loss_percent}
                  onChange={(e) => setForm({ ...current, max_daily_loss_percent: e.target.value })}
                  inputMode="decimal"
                />
              </div>
            </div>

            {error && (
              <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">{error}</p>
            )}

            <div className="flex items-center gap-3">
              <Button type="submit" loading={update.isPending}>
                <Save size={14} />
                Simpan Pengaturan
              </Button>
              {form && (
                <Button type="button" variant="ghost" onClick={() => setForm(null)}>
                  Batal
                </Button>
              )}
            </div>
          </form>
        </GlassCard>

        <div className="lg:col-span-2 space-y-6">
          <GlassCard>
            <h4 className="text-sm font-bold uppercase tracking-widest text-slate-300 mb-4">Ringkasan</h4>
            <ul className="space-y-4 text-sm">
              <li className="flex justify-between items-center">
                <span className="text-slate-400">Risiko per Trade</span>
                <span className="font-black text-rose-400">
                  {formatCurrency((Number(current.active_balance) * Number(current.risk_per_trade_percent)) / 100)}
                </span>
              </li>
              <li className="flex justify-between items-center">
                <span className="text-slate-400">Batas Daily Loss</span>
                <span className="font-black text-amber-400">
                  {formatCurrency((Number(current.active_balance) * Number(current.max_daily_loss_percent)) / 100)}
                </span>
              </li>
              <li className="flex justify-between items-center">
                <span className="text-slate-400">Reward Target (2R)</span>
                <span className="font-black text-emerald-400">
                  {formatCurrency(((Number(current.active_balance) * Number(current.risk_per_trade_percent)) / 100) * 2)}
                </span>
              </li>
            </ul>
          </GlassCard>

          <GlassCard>
            <h4 className="text-sm font-bold uppercase tracking-widest text-slate-300 mb-2">Profil Akun</h4>
            <p className="text-xs text-slate-500 mb-1">Terakhir diperbarui</p>
            <p className="text-sm text-slate-300 font-medium">
              {settings?.updated_at ? new Date(settings.updated_at).toLocaleString('id-ID') : '—'}
            </p>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}