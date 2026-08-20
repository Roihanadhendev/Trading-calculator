import { useState } from 'react';
import { CheckCircle2, PencilLine } from 'lucide-react';
import GlassCard from '../../components/ui/GlassCard';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import { Input, Select, Textarea } from '../../components/ui/fields';
import { usePreSession, useSavePreSession } from '../../hooks/usePreSession';
import { todayKey } from '../../lib/date';
import type { BiasH1, DailyPreSession, VolumeProfile, Scenarios } from '../../types/database';

const BIASES: { value: BiasH1; label: string; tone: 'emerald' | 'rose' | 'slate' }[] = [
  { value: 'BULLISH', label: 'Bullish', tone: 'emerald' },
  { value: 'BEARISH', label: 'Bearish', tone: 'rose' },
  { value: 'RANGING', label: 'Ranging', tone: 'slate' },
];

function PreSessionForm({
  initial,
  onSave,
}: {
  initial: DailyPreSession | null | undefined;
  onSave: (input: {
    date: string;
    physical_mental_state: number;
    high_impact_news?: string;
    bias_h1: BiasH1;
    key_levels_sr_ob_fvg?: string;
    volume_profile?: VolumeProfile;
    scenarios?: Scenarios;
    is_completed?: boolean;
  }) => Promise<void>;
}) {
  const [mental, setMental] = useState(String(initial?.physical_mental_state ?? 3));
  const [news, setNews] = useState(initial?.high_impact_news ?? '');
  const [bias, setBias] = useState<BiasH1>(initial?.bias_h1 ?? 'RANGING');
  const [levels, setLevels] = useState(initial?.key_levels_sr_ob_fvg ?? '');
  const [poc, setPoc] = useState(initial?.volume_profile?.poc != null ? String(initial.volume_profile.poc) : '');
  const [vah, setVah] = useState(initial?.volume_profile?.vah != null ? String(initial.volume_profile.vah) : '');
  const [val, setVal] = useState(initial?.volume_profile?.val != null ? String(initial.volume_profile.val) : '');
  const [scBull, setScBull] = useState(initial?.scenarios?.if_bullish ?? '');
  const [scBear, setScBear] = useState(initial?.scenarios?.if_bearish ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const hasVolume = poc !== '' || vah !== '' || val !== '';
    setSaving(true);
    try {
      await onSave({
        date: todayKey(),
        physical_mental_state: Math.min(5, Math.max(1, Number(mental))),
        high_impact_news: news || undefined,
        bias_h1: bias,
        key_levels_sr_ob_fvg: levels || undefined,
        volume_profile: hasVolume
          ? {
              poc: poc !== '' ? Number(poc) : null,
              vah: vah !== '' ? Number(vah) : null,
              val: val !== '' ? Number(val) : null,
            }
          : undefined,
        scenarios:
          scBull !== '' || scBear !== ''
            ? { if_bullish: scBull || undefined, if_bearish: scBear || undefined }
            : undefined,
        is_completed: true,
      });
    } catch {
      setError('Gagal menyimpan pre-session plan.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-slate-400 block mb-1.5 ml-1">Kondisi Fisik & Mental (1–5)</label>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                type="button"
                key={n}
                onClick={() => setMental(String(n))}
                className={`h-10 w-10 rounded-xl text-sm font-bold border transition-all ${
                  mental === String(n)
                    ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                    : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="text-xs text-slate-400 block mb-1.5 ml-1">Bias H1 Hari Ini</label>
          <Select value={bias} onChange={(e) => setBias(e.target.value as BiasH1)}>
            {BIASES.map((b) => (
              <option key={b.value} value={b.value}>
                {b.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div>
        <label className="text-xs text-slate-400 block mb-1.5 ml-1">
          Berita Berdampak Tinggi
        </label>
        <Input
          value={news}
          onChange={(e) => setNews(e.target.value)}
          placeholder="mis. NFP, CPI, FOMC, NFP Gold (jam berapa?)"
        />
      </div>

      <div>
        <label className="text-xs text-slate-400 block mb-1.5 ml-1">
          Key Levels S/R, OB & FVG
        </label>
        <Textarea
          rows={2}
          value={levels}
          onChange={(e) => setLevels(e.target.value)}
          placeholder="Tulis level penting yang relevan hari ini…"
        />
      </div>

      <div>
        <p className="text-xs text-slate-400 mb-1.5 ml-1">Volume Profile (opsional)</p>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="text-[10px] text-slate-500 block mb-1 ml-1">POC</label>
            <Input value={poc} onChange={(e) => setPoc(e.target.value)} placeholder="0.0" inputMode="decimal" />
          </div>
          <div>
            <label className="text-[10px] text-slate-500 block mb-1 ml-1">VAH</label>
            <Input value={vah} onChange={(e) => setVah(e.target.value)} placeholder="0.0" inputMode="decimal" />
          </div>
          <div>
            <label className="text-[10px] text-slate-500 block mb-1 ml-1">VAL</label>
            <Input value={val} onChange={(e) => setVal(e.target.value)} placeholder="0.0" inputMode="decimal" />
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-slate-400 block mb-1.5 ml-1">Jika Bullish — rencana</label>
          <Textarea
            rows={2}
            value={scBull}
            onChange={(e) => setScBull(e.target.value)}
            placeholder="Buy di…, TP…, jika gagal…"
          />
        </div>
        <div>
          <label className="text-xs text-slate-400 block mb-1.5 ml-1">Jika Bearish — rencana</label>
          <Textarea
            rows={2}
            value={scBear}
            onChange={(e) => setScBear(e.target.value)}
            placeholder="Sell di…, TP…, jika gagal…"
          />
        </div>
      </div>

      {error && (
        <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">{error}</p>
      )}

      <Button type="submit" loading={saving} className="w-full">
        Selesaikan Pre-Session Plan
      </Button>
    </form>
  );
}

export default function PreSessionPanel() {
  const date = todayKey();
  const { data: session, isLoading } = usePreSession(date);
  const save = useSavePreSession();
  const [editing, setEditing] = useState(false);

  if (isLoading) return null;

  const completed = session?.is_completed === true;

  return (
    <GlassCard>
      <div className="flex items-center justify-between mb-5 gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
            <CheckCircle2 size={18} className="text-indigo-400" />
          </div>
          <div>
            <h3 className="font-bold text-white">Pre-Session Plan</h3>
            <p className="text-xs text-slate-500">Wajib diselesaikan sebelum membuka entri trade hari ini.</p>
          </div>
        </div>
        {completed && !editing && (
          <Button size="sm" variant="secondary" onClick={() => setEditing(true)}>
            <PencilLine size={14} />
            Ubah
          </Button>
        )}
      </div>

      {completed && !editing ? (
        <div className="grid md:grid-cols-3 gap-4 text-sm">
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
            <p className="text-[10px] uppercase tracking-widest text-slate-500 mb-2">Bias H1</p>
            <Badge tone={BIASES.find((b) => b.value === session.bias_h1)?.tone ?? 'slate'}>
              {session.bias_h1}
            </Badge>
            <p className="mt-2 text-slate-400">Kondisi fisik/mental: {session.physical_mental_state}/5</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
            <p className="text-[10px] uppercase tracking-widest text-slate-500 mb-2">Berita</p>
            <p className="text-slate-300">{session.high_impact_news || 'Tidak ada / tidak dicatat'}</p>
            <p className="mt-2 text-xs text-slate-500">Key levels: {session.key_levels_sr_ob_fvg || '—'}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
            <p className="text-[10px] uppercase tracking-widest text-slate-500 mb-2">Skenario</p>
            <p className="text-slate-300">Bullish: {session.scenarios?.if_bullish || '—'}</p>
            <p className="text-slate-300 mt-1">Bearish: {session.scenarios?.if_bearish || '—'}</p>
          </div>
        </div>
      ) : (
        <PreSessionForm
          key={session?.id ?? 'new'}
          initial={session}
          onSave={(input) =>
            save.mutateAsync({ id: session?.id, data: input }).then(() => setEditing(false))
          }
        />
      )}
    </GlassCard>
  );
}