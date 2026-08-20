import { useState, type FormEvent } from 'react';
import { Pencil, Plus, X } from 'lucide-react';
import GlassCard from '../../components/ui/GlassCard';
import SectionHeader from '../../components/ui/SectionHeader';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import { Input, Textarea } from '../../components/ui/fields';
import { useSaveSetup, useSetups, useUpdateSetup } from '../../hooks/useSetups';
import type { SetupInput } from '../../services/setups';
import { formatNumber } from '../../lib/date';

interface FormState {
  code: string;
  name: string;
  description: string;
  min_rr: string;
  sl_buffer_pips: string;
  entry_tf: string;
}

const EMPTY: FormState = { code: '', name: '', description: '', min_rr: '2.0', sl_buffer_pips: '10', entry_tf: 'M15' };

export default function SetupPage() {
  const { data: setups, isLoading } = useSetups();
  const save = useSaveSetup();
  const update = useUpdateSetup();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const startAdd = () => {
    setEditingId(null);
    setForm(EMPTY);
  };

  const startEdit = (id: string) => {
    const s = setups?.find((x) => x.id === id);
    if (!s) return;
    setEditingId(id);
    setForm({
      code: s.code,
      name: s.name,
      description: s.description ?? '',
      min_rr: String(s.min_rr),
      sl_buffer_pips: String(s.sl_buffer_pips),
      entry_tf: s.entry_tf,
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.code || !form.name) {
      setError('Kode dan nama setup wajib diisi.');
      return;
    }
    setBusy(true);
    const payload: SetupInput = {
      code: form.code.toUpperCase().slice(0, 4),
      name: form.name,
      description: form.description || null,
      min_rr: Number(form.min_rr) || 2.0,
      sl_buffer_pips: Number(form.sl_buffer_pips) || 10,
      entry_tf: form.entry_tf || 'M15',
      is_active: true,
    };
    try {
      if (editingId) {
        await update.mutateAsync({ id: editingId, patch: payload });
      } else {
        await save.mutateAsync(payload);
      }
      setForm(EMPTY);
      setEditingId(null);
    } catch {
      setError('Gagal menyimpan setup (kode mungkin sudah dipakai).');
    } finally {
      setBusy(false);
    }
  };

  const toggleActive = (id: string, current: boolean) => {
    update.mutate({ id, patch: { is_active: !current } });
  };

  if (isLoading) return <Spinner />;

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Setup Configuration"
        icon={<Plus size={14} />}
        title="Kelola Konfigurasi Setup"
        description="Definisikan setup trading yang kamu gunakan sebagai referensi confluences di Journal Trade."
        action={
          <Button size="sm" variant="secondary" onClick={startAdd}>
            <Plus size={14} />
            Setup Baru
          </Button>
        }
      />

      <GlassCard>
        <h3 className="text-sm font-bold uppercase tracking-widest text-slate-300 mb-5">
          {editingId ? 'Edit Setup' : 'Tambah Setup Baru'}
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="text-xs text-slate-400 block mb-1.5 ml-1">Kode</label>
              <Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="A" maxLength={4} />
            </div>
            <div className="md:col-span-2">
              <label className="text-xs text-slate-400 block mb-1.5 ml-1">Nama Setup</label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Breakout + Retest S/R" />
            </div>
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1.5 ml-1">Deskripsi</label>
            <Textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Jelaskan aturan entry/exit…" />
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="text-xs text-slate-400 block mb-1.5 ml-1">Min R:R</label>
              <Input value={form.min_rr} onChange={(e) => setForm({ ...form, min_rr: e.target.value })} inputMode="decimal" />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1.5 ml-1">SL Buffer (pips)</label>
              <Input value={form.sl_buffer_pips} onChange={(e) => setForm({ ...form, sl_buffer_pips: e.target.value })} inputMode="decimal" />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1.5 ml-1">Entry Timeframe</label>
              <Input value={form.entry_tf} onChange={(e) => setForm({ ...form, entry_tf: e.target.value })} placeholder="M15" />
            </div>
          </div>
          {error && (
            <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">{error}</p>
          )}
          <div className="flex gap-3">
            <Button type="submit" loading={busy}>
              {editingId ? 'Simpan Perubahan' : 'Simpan Setup'}
            </Button>
            {editingId && (
              <Button type="button" variant="ghost" onClick={startAdd}>
                <X size={14} />
                Batal
              </Button>
            )}
          </div>
        </form>
      </GlassCard>

      {!setups || setups.length === 0 ? (
        <GlassCard>
          <EmptyState title="Belum ada setup" description="Tambahkan setup pertamamu atau gunakan setup default dari akun." />
        </GlassCard>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {setups.map((s) => (
            <div key={s.id} className="rounded-2xl border border-white/[0.06] bg-white/[0.02] backdrop-blur-xl p-5 shadow-xl">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <span className="h-9 w-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center font-black text-cyan-300">
                    {s.code}
                  </span>
                  <div>
                    <h4 className="font-bold text-white">{s.name}</h4>
                    <p className="text-xs text-slate-500">{s.entry_tf} · Min {formatNumber(s.min_rr)}R</p>
                  </div>
                </div>
                <button
                  onClick={() => toggleActive(s.id, s.is_active)}
                  className={`relative h-6 w-11 rounded-full transition-colors ${s.is_active ? 'bg-emerald-500/80' : 'bg-white/10'}`}
                  title={s.is_active ? 'Aktif' : 'Nonaktif'}
                >
                  <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${s.is_active ? 'left-[22px]' : 'left-0.5'}`} />
                </button>
              </div>
              {s.description && <p className="text-sm text-slate-400 mb-4">{s.description}</p>}
              <div className="flex items-center justify-between">
                <Badge tone={s.is_active ? 'emerald' : 'slate'}>{s.is_active ? 'Aktif' : 'Nonaktif'}</Badge>
                <button onClick={() => startEdit(s.id)} className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white">
                  <Pencil size={12} />
                  Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}