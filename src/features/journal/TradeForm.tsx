import { useState, type FormEvent, type ReactNode } from 'react';
import { CheckSquare, Square } from 'lucide-react';
import GlassCard from '../../components/ui/GlassCard';
import Button from '../../components/ui/Button';
import { Input, Select, Textarea } from '../../components/ui/fields';
import { useInsertTrade } from '../../hooks/useTrades';
import { useSetupOptions } from '../../hooks/useSetups';
import { useUserSettings } from '../../hooks/useUserSettings';
import type { TradeInsertInput } from '../../services/trades';
import type { JournalDirection, SessionName } from '../../types/database';
import { formatNumber } from '../../lib/date';

const CONFLUENCES = [
  'OB / FVG',
  'S/R Mayor',
  'Liquidity Sweep',
  'ICT Killzone',
  'Volume Profile',
  'Divergence',
  'Candle Rejection',
  'Premium/Discount',
];

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <label className="text-xs text-slate-400 block mb-1.5 ml-1">{label}</label>
      {children}
    </div>
  );
}

export default function TradeForm({ preSessionId }: { preSessionId: string | null }) {
  const insert = useInsertTrade();
  const setupOptions = useSetupOptions();
  const { data: settings } = useUserSettings();
  const pipValue = Number(settings?.pip_value ?? 10);

  const [pair, setPair] = useState('XAUUSD');
  const [direction, setDirection] = useState<JournalDirection>('BUY');
  const [session, setSession] = useState<SessionName>('LONDON');
  const [time, setTime] = useState(() => new Date().toISOString().slice(0, 16));
  const [setupId, setSetupId] = useState('');
  const [lot, setLot] = useState('');
  const [entry, setEntry] = useState('');
  const [sl, setSl] = useState('');
  const [tp, setTp] = useState('');
  const [riskAmount, setRiskAmount] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [sopOk, setSopOk] = useState(false);
  const [violation, setViolation] = useState('');
  const [news, setNews] = useState('');
  const [emotion, setEmotion] = useState('');
  const [lesson, setLesson] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const entryNum = Number(entry) || 0;
  const slNum = Number(sl) || 0;
  const tpNum = Number(tp) || 0;
  const lotNum = Number(lot) || 0;

  const estimatedRisk =
    entryNum && slNum && lotNum ? Math.abs(entryNum - slNum) * pipValue * lotNum : null;
  const rr =
    entryNum && slNum && tpNum && entryNum !== slNum
      ? Math.abs(tpNum - entryNum) / Math.abs(entryNum - slNum)
      : null;

  const toggleConfluence = (c: string) =>
    setSelected((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    if (!entryNum || !slNum) {
      setError('Entry dan Stop Loss wajib diisi.');
      return;
    }
    setSaving(true);
    try {
      const input: TradeInsertInput = {
        execution_time: new Date(time).toISOString(),
        session_name: session,
        pair,
        direction,
        setup_id: setupId || null,
        lot_size: lotNum || null,
        risk_amount: riskAmount !== '' ? Number(riskAmount) : estimatedRisk,
        entry_price: entryNum,
        stop_loss: slNum,
        take_profit: tpNum || null,
        confluences: selected,
        sop_compliance: sopOk,
        sop_violation_notes: violation || null,
        news_context: news || null,
        emotion: emotion || null,
        status: 'OPEN',
        pl_r: null,
        pl_nominal: null,
        management_actions: null,
        lesson_learned: lesson || null,
        pre_session_id: preSessionId,
      };
      await insert.mutateAsync(input);
      setSuccess(true);
      setPair('XAUUSD');
      setDirection('BUY');
      setLot('');
      setEntry('');
      setSl('');
      setTp('');
      setRiskAmount('');
      setSelected([]);
      setSopOk(false);
      setViolation('');
      setNews('');
      setEmotion('');
      setLesson('');
      setTime(new Date().toISOString().slice(0, 16));
    } catch {
      setError('Gagal menyimpan trade.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <GlassCard>
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-sm font-bold uppercase tracking-widest text-slate-300">
          Entri Trade Baru — 5 Domain
        </h3>
        <p className="text-xs text-slate-500">Aksi · Teknikal · Fundamental · Manajemen · Psikologi</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/[0.04] p-5 space-y-4">
          <p className="text-[10px] uppercase tracking-[0.2em] text-indigo-300 font-bold">1. Aksi</p>
          <div className="grid md:grid-cols-4 gap-4">
            <Field label="Pasangan">
              <Input value={pair} onChange={(e) => setPair(e.target.value)} />
            </Field>
            <Field label="Arah">
              <Select value={direction} onChange={(e) => setDirection(e.target.value as JournalDirection)}>
                <option value="BUY">BUY (Long)</option>
                <option value="SELL">SELL (Short)</option>
              </Select>
            </Field>
            <Field label="Sesi">
              <Select value={session} onChange={(e) => setSession(e.target.value as SessionName)}>
                <option value="LONDON">London</option>
                <option value="NEW_YORK">New York</option>
                <option value="OVERLAP">London-NY Overlap</option>
              </Select>
            </Field>
            <Field label="Waktu Eksekusi">
              <Input type="datetime-local" value={time} onChange={(e) => setTime(e.target.value)} />
            </Field>
            <Field label="Lot Size">
              <Input value={lot} onChange={(e) => setLot(e.target.value)} inputMode="decimal" placeholder="0.10" />
            </Field>
            <Field label="Entry Price">
              <Input value={entry} onChange={(e) => setEntry(e.target.value)} inputMode="decimal" placeholder="2400.00" />
            </Field>
            <Field label="Stop Loss">
              <Input value={sl} onChange={(e) => setSl(e.target.value)} inputMode="decimal" placeholder="2395.00" />
            </Field>
            <Field label="Take Profit">
              <Input value={tp} onChange={(e) => setTp(e.target.value)} inputMode="decimal" placeholder="2410.00" />
            </Field>
          </div>
          {(estimatedRisk !== null || rr !== null) && (
            <div className="flex flex-wrap gap-3 text-xs">
              {estimatedRisk !== null && (
                <span className="rounded-lg bg-white/5 border border-white/10 px-3 py-1.5 text-slate-300">
                  Estimasi risiko: <b className="text-rose-400">${formatNumber(estimatedRisk)}</b>
                </span>
              )}
              {rr !== null && (
                <span className="rounded-lg bg-white/5 border border-white/10 px-3 py-1.5 text-slate-300">
                  R:R = <b className="text-emerald-400">{formatNumber(rr)}R</b>
                </span>
              )}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/[0.04] p-5 space-y-4">
          <p className="text-[10px] uppercase tracking-[0.2em] text-cyan-300 font-bold">2. Teknikal</p>
          <div className="grid md:grid-cols-2 gap-4">
            <Field label="Setup (Konfigurasi)">
              <Select value={setupId} onChange={(e) => setSetupId(e.target.value)}>
                <option value="">— Tanpa setup —</option>
                {setupOptions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code} · {s.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Confluences (pilih semua yang relevan)">
              <div className="flex flex-wrap gap-2">
                {CONFLUENCES.map((c) => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => toggleConfluence(c)}
                    className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs border transition-all ${
                      selected.includes(c)
                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                        : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    {selected.includes(c) ? <CheckSquare size={12} /> : <Square size={12} />}
                    {c}
                  </button>
                ))}
              </div>
            </Field>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setSopOk((v) => !v)} className="flex items-center gap-2 text-sm text-slate-300">
              {sopOk ? <CheckSquare size={16} className="text-emerald-400" /> : <Square size={16} className="text-slate-500" />}
              Sesuai SOP
            </button>
            {!sopOk && (
              <div className="flex-1">
                <Input value={violation} onChange={(e) => setViolation(e.target.value)} placeholder="Catatan pelanggaran SOP…" />
              </div>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.04] p-5 space-y-4">
          <p className="text-[10px] uppercase tracking-[0.2em] text-amber-300 font-bold">3. Fundamental</p>
          <Field label="Konteks Berita / Fundamental">
            <Textarea
              rows={2}
              value={news}
              onChange={(e) => setNews(e.target.value)}
              placeholder="Berita terkait arah entry, dampak expected, dll…"
            />
          </Field>
        </div>

        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.04] p-5 space-y-4">
          <p className="text-[10px] uppercase tracking-[0.2em] text-emerald-300 font-bold">4. Manajemen</p>
          <div className="grid md:grid-cols-2 gap-4">
            <Field label="Risk Amount ($)">
              <Input
                value={riskAmount}
                onChange={(e) => setRiskAmount(e.target.value)}
                inputMode="decimal"
                placeholder={estimatedRisk !== null ? `Auto: ${formatNumber(estimatedRisk)}` : '0.00'}
              />
            </Field>
            <Field label="Catatan Manajemen">
              <Input
                value={''}
                onChange={() => undefined}
                placeholder="Pengelolaan posisi menyusul saat close"
                disabled
              />
            </Field>
          </div>
        </div>

        <div className="rounded-xl border border-rose-500/20 bg-rose-500/[0.04] p-5 space-y-4">
          <p className="text-[10px] uppercase tracking-[0.2em] text-rose-300 font-bold">5. Psikologi</p>
          <div className="grid md:grid-cols-2 gap-4">
            <Field label="Emosi Saat Entry">
              <Input value={emotion} onChange={(e) => setEmotion(e.target.value)} placeholder="Tenang / FOMO / Yakin…" />
            </Field>
            <Field label="Pelajaran / Catatan">
              <Input value={lesson} onChange={(e) => setLesson(e.target.value)} placeholder="Catatan untuk evaluasi…" />
            </Field>
          </div>
        </div>

        {error && (
          <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">{error}</p>
        )}
        {success && (
          <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">
            Trade tercatat. Jangan lupa tutup trade di riwayat setelah exit.
          </p>
        )}

        <Button type="submit" loading={saving} className="w-full">
          Simpan Entri Trade
        </Button>
      </form>
    </GlassCard>
  );
}