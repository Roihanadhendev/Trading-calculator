import { Fragment, useMemo, useState } from 'react';
import GlassCard from '../../components/ui/GlassCard';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import { Input, Select } from '../../components/ui/fields';
import { useTrades, useUpdateTrade } from '../../hooks/useTrades';
import { useSetups } from '../../hooks/useSetups';
import type { TradeJournal, TradeStatus } from '../../types/database';
import { formatDateLong, formatNumber, todayKey, toDateKey } from '../../lib/date';

const STATUS_TONE: Record<TradeStatus, 'indigo' | 'emerald' | 'rose' | 'amber'> = {
  OPEN: 'indigo',
  HIT_TP: 'emerald',
  HIT_SL: 'rose',
  BREAKEVEN: 'amber',
};

const STATUS_LABEL: Record<TradeStatus, string> = {
  OPEN: 'Open',
  HIT_TP: 'Hit TP',
  HIT_SL: 'Hit SL',
  BREAKEVEN: 'Breakeven',
};

type FilterMode = 'all' | 'today' | 'date';

function CloseRow({ trade }: { trade: { id: string; status: TradeStatus } }) {
  const update = useUpdateTrade();
  const [status, setStatus] = useState<TradeStatus>(trade.status);
  const [plR, setPlR] = useState('');
  const [plNom, setPlNom] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await update.mutateAsync({
        id: trade.id,
        patch: {
          status,
          pl_r: plR !== '' ? Number(plR) : null,
          pl_nominal: plNom !== '' ? Number(plNom) : null,
        },
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3 bg-white/[0.02] rounded-xl border border-white/10 p-3">
      <div className="flex items-center gap-2">
        <span className="text-xs text-slate-500">Status:</span>
        <Select value={status} onChange={(e) => setStatus(e.target.value as TradeStatus)} className="w-auto py-1.5">
          {(Object.keys(STATUS_LABEL) as TradeStatus[]).map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </Select>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs text-slate-500">P/L (R):</span>
        <Input value={plR} onChange={(e) => setPlR(e.target.value)} className="w-24 py-1.5" placeholder="+1.5" />
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs text-slate-500">P/L ($):</span>
        <Input value={plNom} onChange={(e) => setPlNom(e.target.value)} className="w-28 py-1.5" placeholder="+150" />
      </div>
      <Button size="sm" onClick={handleSave} loading={saving}>
        Simpan
      </Button>
    </div>
  );
}

export default function TradeHistory() {
  const { data: trades = [], isLoading } = useTrades();
  const { data: setups } = useSetups();
  const [openId, setOpenId] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterMode>('today');
  const [pickedDate, setPickedDate] = useState(todayKey());

  const setupMap = new Map((setups ?? []).map((s) => [s.id, s]));

  const groups = useMemo(() => {
    const filtered =
      filter === 'today'
        ? trades.filter((t) => toDateKey(new Date(t.execution_time)) === todayKey())
        : filter === 'date'
          ? trades.filter((t) => toDateKey(new Date(t.execution_time)) === pickedDate)
          : trades;

    const map = new Map<string, TradeJournal[]>();
    for (const t of filtered) {
      const key = toDateKey(new Date(t.execution_time));
      const arr = map.get(key) ?? [];
      arr.push(t);
      map.set(key, arr);
    }
    return [...map.entries()]
      .sort((a, b) => (a[0] < b[0] ? 1 : -1))
      .map(([date, list]) => ({
        date,
        trades: list.sort((x, y) => x.execution_time.localeCompare(y.execution_time)),
      }));
  }, [trades, filter, pickedDate]);

  if (isLoading) return null;

  const isEmpty = trades.length === 0;

  if (isEmpty) {
    return (
      <GlassCard>
        <h3 className="text-sm font-bold uppercase tracking-widest text-slate-300 mb-4">Riwayat Trade</h3>
        <EmptyState title="Belum ada trade tercatat" description="Entri trade pertama akan muncul di sini." />
      </GlassCard>
    );
  }

  const filters: { value: FilterMode; label: string }[] = [
    { value: 'today', label: 'Hari Ini' },
    { value: 'all', label: 'Semua' },
    { value: 'date', label: 'Pilih Tanggal' },
  ];

  return (
    <GlassCard>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <h3 className="text-sm font-bold uppercase tracking-widest text-slate-300">Riwayat Trade</h3>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex bg-black/20 rounded-xl p-1 border border-white/10">
            {filters.map((f) => (
              <button
                key={f.value}
                onClick={() => setFilter(f.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  filter === f.value ? 'bg-indigo-500/20 text-indigo-300' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          {filter === 'date' && (
            <Input
              type="date"
              value={pickedDate}
              onChange={(e) => setPickedDate(e.target.value || todayKey())}
              className="w-44 py-1.5"
            />
          )}
          <Badge tone="slate">{groups.length} hari · {groups.reduce((acc, g) => acc + g.trades.length, 0)} trade</Badge>
        </div>
      </div>

      {groups.length === 0 ? (
        <EmptyState title="Tidak ada trade" description="Tidak ada trade pada rentang yang dipilih." />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[10px] uppercase tracking-widest text-slate-500 border-b border-white/10">
                <th className="py-2.5 pr-3">Waktu</th>
                <th className="py-2.5 pr-3">Pair</th>
                <th className="py-2.5 pr-3">Arah</th>
                <th className="py-2.5 pr-3">Setup</th>
                <th className="py-2.5 pr-3">Entry</th>
                <th className="py-2.5 pr-3">SL / TP</th>
                <th className="py-2.5 pr-3">Status</th>
                <th className="py-2.5 pr-3 text-right">P/L (R)</th>
                <th className="py-2.5 text-right">P/L ($)</th>
              </tr>
            </thead>
            <tbody>
              {groups.map((group) => (
                <Fragment key={group.date}>
                  <tr>
                    <td colSpan={9} className="pt-5 pb-2">
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
                        {group.date === todayKey() ? 'Hari Ini · ' : ''}
                        {formatDateLong(new Date(`${group.date}T00:00:00`))}
                      </span>
                    </td>
                  </tr>
                  {group.trades.map((t) => {
                    const setup = t.setup_id ? setupMap.get(t.setup_id) : undefined;
                    return (
                      <FragmentRow
                        key={t.id}
                        trade={t}
                        setupLabel={setup ? `${setup.code} · ${setup.name}` : '—'}
                        open={openId === t.id}
                        onToggle={() => setOpenId(openId === t.id ? null : t.id)}
                      />
                    );
                  })}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </GlassCard>
  );
}

function FragmentRow({
  trade,
  setupLabel,
  open,
  onToggle,
}: {
  trade: TradeJournal;
  setupLabel: string;
  open: boolean;
  onToggle: () => void;
}) {
  const isOpen = trade.status === 'OPEN';
  return (
    <Fragment>
      <tr className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors">
        <td className="py-3 pr-3 text-slate-400 whitespace-nowrap">
          {new Date(trade.execution_time).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
        </td>
        <td className="py-3 pr-3 font-semibold text-white">{trade.pair}</td>
        <td className="py-3 pr-3">
          <Badge tone={trade.direction === 'BUY' ? 'emerald' : 'rose'}>{trade.direction}</Badge>
        </td>
        <td className="py-3 pr-3 text-slate-400">{setupLabel}</td>
        <td className="py-3 pr-3 text-slate-300">{trade.entry_price != null ? formatNumber(trade.entry_price) : '—'}</td>
        <td className="py-3 pr-3 text-slate-400">
          {trade.stop_loss != null ? formatNumber(trade.stop_loss) : '—'} /{' '}
          {trade.take_profit != null ? formatNumber(trade.take_profit) : '—'}
        </td>
        <td className="py-3 pr-3">
          <Badge tone={STATUS_TONE[trade.status]}>{STATUS_LABEL[trade.status]}</Badge>
        </td>
        <td className={`py-3 pr-3 text-right font-bold ${trade.pl_r !== null && trade.pl_r > 0 ? 'text-emerald-400' : trade.pl_r !== null ? 'text-rose-400' : 'text-slate-500'}`}>
          {trade.pl_r !== null ? `${trade.pl_r > 0 ? '+' : ''}${formatNumber(trade.pl_r)}R` : '—'}
        </td>
        <td className="py-3 text-right">
          <div className="flex items-center justify-end gap-2">
            <span className={`font-bold ${trade.pl_nominal !== null && trade.pl_nominal > 0 ? 'text-emerald-400' : trade.pl_nominal !== null ? 'text-rose-400' : 'text-slate-500'}`}>
              {trade.pl_nominal !== null ? `${trade.pl_nominal > 0 ? '+' : ''}$${formatNumber(trade.pl_nominal)}` : '—'}
            </span>
            {isOpen && (
              <button
                onClick={onToggle}
                className="rounded-lg bg-white/5 border border-white/10 px-2.5 py-1 text-xs text-slate-300 hover:bg-white/10"
              >
                Tutup
              </button>
            )}
          </div>
        </td>
      </tr>
      {open && (
        <tr>
          <td colSpan={9} className="py-3">
            <CloseRow trade={trade} />
          </td>
        </tr>
      )}
    </Fragment>
  );
}