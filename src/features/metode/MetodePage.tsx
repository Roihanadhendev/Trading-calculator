import { useState, type ReactNode } from 'react';
import { BookOpen, ChevronRight } from 'lucide-react';
import SectionHeader from '../../components/ui/SectionHeader';
import Badge from '../../components/ui/Badge';

/* ────────────────────────────────────────────────
   Reusable building blocks (all internal)
   ──────────────────────────────────────────────── */

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-[10px] uppercase tracking-[0.2em] text-cyan-400 font-mono mb-2">{children}</p>;
}

function H2({ children }: { children: ReactNode }) {
  return <h2 className="text-2xl md:text-3xl font-bold text-white mb-2 tracking-tight">{children}</h2>;
}

function Lead({ children }: { children: ReactNode }) {
  return <p className="text-slate-400 text-[15px] leading-relaxed max-w-2xl mb-8">{children}</p>;
}

function H3({ children }: { children: ReactNode }) {
  return <h3 className="text-lg font-semibold text-slate-100 mt-10 mb-3">{children}</h3>;
}

const ACCENT_MAP: Record<string, string> = {
  cyan: 'border-l-cyan-400/60',
  bull: 'border-l-emerald-400/60',
  bear: 'border-l-rose-400/60',
  gold: 'border-l-amber-400/60',
  purple: 'border-l-purple-400/60',
  orange: 'border-l-orange-400/60',
  blue: 'border-l-sky-400/60',
  teal: 'border-l-teal-400/60',
  red: 'border-l-red-400/60',
  green: 'border-l-green-400/60',
};

function Card({ accent = 'cyan', title, children }: { accent?: string; title?: ReactNode; children: ReactNode }) {
  return (
    <div className={`rounded-xl bg-[#0d1117] border border-white/[0.07] border-l-[3px] ${ACCENT_MAP[accent]} p-6`}>
      {title && <h4 className="font-semibold text-white mb-2 text-[15px]">{title}</h4>}
      <div className="text-slate-400 text-sm leading-relaxed">{children}</div>
    </div>
  );
}

function HBox({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-cyan-500/[0.07] to-cyan-500/[0.02] p-6 my-6">
      <p className="text-slate-100 text-sm leading-relaxed">{children}</p>
    </div>
  );
}

const ALERT_TONE: Record<string, string> = {
  info: 'bg-sky-500/[0.07] border-sky-500/20 text-sky-300',
  warn: 'bg-orange-500/[0.07] border-orange-500/20 text-orange-300',
  success: 'bg-emerald-500/[0.07] border-emerald-500/20 text-emerald-300',
  danger: 'bg-rose-500/[0.07] border-rose-500/20 text-rose-300',
};

function Alert({ tone = 'info', children }: { tone?: string; children: ReactNode }) {
  return (
    <div className={`rounded-xl border p-4 my-4 text-[13px] leading-relaxed ${ALERT_TONE[tone]}`}>
      {children}
    </div>
  );
}

function BulletList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="space-y-2 my-3">
      {items.map((item, i) => (
        <li key={i} className="flex gap-2 text-sm text-slate-400 border-b border-white/[0.03] pb-2">
          <ChevronRight size={14} className="text-cyan-400 shrink-0 mt-0.5" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function StepList({ steps }: { steps: { title: string; body: string }[] }) {
  return (
    <ol className="space-y-2.5 my-5">
      {steps.map((s, i) => (
        <li key={i} className="flex gap-4 rounded-xl bg-[#0d1117] border border-white/[0.07] p-4 pl-5">
          <span className="h-7 w-7 shrink-0 rounded-full border border-cyan-500/30 text-cyan-400 flex items-center justify-center font-mono text-xs font-bold">
            {i + 1}
          </span>
          <div>
            <p className="font-semibold text-white text-sm mb-1">{s.title}</p>
            <p className="text-[13px] text-slate-400 leading-relaxed">{s.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function DataTable({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="overflow-x-auto my-5 rounded-xl border border-white/[0.07]">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-[#131921]">
            {head.map((h, i) => (
              <th key={i} className="text-left px-4 py-3 text-[10px] uppercase tracking-[0.1em] text-cyan-400 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r} className="border-t border-white/[0.05] hover:bg-cyan-500/[0.02]">
              {row.map((cell, c) => (
                <td key={c} className="px-4 py-3 text-slate-400 align-top">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SetupCard({
  title,
  badges,
  rows,
}: {
  title: string;
  badges: { label: string; tone: string }[];
  rows: { key: string; value: ReactNode; tone?: 'bull' | 'bear' | 'gold' }[];
}) {
  const valTone: Record<string, string> = { bull: 'text-emerald-400', bear: 'text-rose-400', gold: 'text-amber-400' };
  return (
    <div className="rounded-2xl bg-[#0d1117] border border-white/[0.07] overflow-hidden my-5">
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-[#131921] border-b border-white/[0.07]">
        <span className="font-bold text-white text-sm">{title}</span>
        <div className="flex gap-2">
          {badges.map((b) => (
            <Badge key={b.label} tone={b.tone as 'emerald' | 'rose' | 'amber' | 'cyan' | 'indigo'}>
              {b.label}
            </Badge>
          ))}
        </div>
      </div>
      <div className="px-6 py-2">
        {rows.map((r) => (
          <div key={r.key} className="flex justify-between gap-4 py-2.5 border-b border-white/[0.04] text-[13px] last:border-b-0">
            <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-slate-500 shrink-0 pt-0.5">{r.key}</span>
            <span className={`text-right font-medium text-slate-200 ${r.tone ? valTone[r.tone] : ''}`}>{r.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function CheckList({
  items,
  onVerdict,
  accent,
}: {
  items: { bold: string; rest: string }[];
  onVerdict?: (checked: number, total: number) => ReactNode;
  accent?: 'cyan' | 'amber';
}) {
  const [checked, setChecked] = useState<boolean[]>(() => items.map(() => false));
  const count = checked.filter(Boolean).length;
  const pct = Math.round((count / items.length) * 100);

  const toggle = (i: number) => {
    setChecked((prev) => {
      const next = [...prev];
      next[i] = !next[i];
      return next;
    });
  };

  const color = accent === 'amber' ? 'amber' : 'cyan';
  const textColor = color === 'amber' ? 'text-amber-400' : 'text-cyan-400';
  const boxChecked = color === 'amber' ? 'bg-amber-400 border-amber-400 text-slate-950' : 'bg-cyan-400 border-cyan-400 text-slate-950';
  const boxUnchecked = color === 'amber' ? 'border-amber-500/40 group-hover:bg-white/5' : 'border-cyan-500/40 group-hover:bg-white/5';
  const fillColor = color === 'amber' ? 'bg-amber-400' : 'bg-cyan-400';

  return (
    <div className="rounded-2xl bg-[#0d1117] border border-white/[0.07] p-6 my-5">
      <div className="flex items-center justify-between mb-4">
        <span className="font-semibold text-white text-[15px]">Checklist Sebelum Entry</span>
        <span className={`font-mono text-xs ${textColor}`}>
          {count} / {items.length}
        </span>
      </div>
      <div className="divide-y divide-white/[0.04]">
        {items.map((item, i) => (
          <button key={i} onClick={() => toggle(i)} className="w-full text-left py-2.5 flex gap-3 group">
            <span
              className={`mt-0.5 h-[18px] w-[18px] min-w-[18px] rounded border flex items-center justify-center text-[11px] font-bold transition-all ${
                checked[i] ? boxChecked : boxUnchecked
              }`}
            >
              {checked[i] ? '✓' : ''}
            </span>
            <span className={`text-[13px] leading-relaxed ${checked[i] ? 'opacity-40 line-through' : ''}`}>
              <strong className="text-slate-200">{item.bold}</strong>
              <span className="text-slate-400"> {item.rest}</span>
            </span>
          </button>
        ))}
      </div>
      <div className="mt-4">
        <div className="flex justify-between font-mono text-[10px] text-slate-500 uppercase tracking-widest mb-1.5">
          <span>Kesiapan Setup</span>
          <span>{pct}%</span>
        </div>
        <div className="h-1.5 rounded bg-[#1a2232]">
          <div className={`h-full rounded transition-all duration-300 ${fillColor}`} style={{ width: `${pct}%` }} />
        </div>
        {onVerdict && (
          <p className="mt-3 text-[13px] italic text-slate-400">{onVerdict(count, items.length)}</p>
        )}
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────
   Mini SVG chart illustrations
   ──────────────────────────────────────────────── */

function Candle({ x, y, h, color = '#FF4D6A' }: { x: number; y: number; h: number; color?: string }) {
  return (
    <g>
      <rect x={x} y={y} width={9} height={h} rx={1} fill={color} />
      <line x1={x + 4.5} y1={y - 9} x2={x + 4.5} y2={y + h + 9} stroke={color} strokeWidth={1.5} />
    </g>
  );
}

const BULL = '#00D68F';
const BEAR = '#FF4D6A';
const GOLD = '#FFB830';
const CYAN = '#00D4FF';
const PURPLE = '#A78BFA';

function StructureChart() {
  return (
    <svg viewBox="0 0 820 340" className="w-full block">
      <defs>
        <pattern id="g1" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="0.5" />
        </pattern>
      </defs>
      <rect width="820" height="340" fill="url(#g1)" />
      {/* downtrend */}
      <Candle x={40} y={60} h={40} color={BEAR} />
      <Candle x={60} y={55} h={50} color={BEAR} />
      <Candle x={80} y={50} h={55} color={BULL} />
      <Candle x={100} y={45} h={60} color={BEAR} />
      <Candle x={120} y={40} h={65} color={BULL} />
      <text x={44} y={128} textAnchor="middle" fontSize={8} fill={BEAR}>LL</text>
      <text x={84} y={43} textAnchor="middle" fontSize={8} fill={PURPLE}>LH</text>
      <text x={124} y={34} textAnchor="middle" fontSize={8} fill={PURPLE}>LH</text>
      <line x1={40} y1={100} x2={110} y2={100} stroke={BEAR} strokeWidth={1} strokeDasharray="4 3" />
      <text x={75} y={96} textAnchor="middle" fontSize={9} fill={BEAR} fontWeight="bold">BOS ↓</text>
      {/* choch */}
      <Candle x={140} y={55} h={50} color={BULL} />
      <Candle x={160} y={48} h={58} color={BEAR} />
      <Candle x={180} y={42} h={62} color={BULL} />
      <line x1={124} y1={35} x2={210} y2={35} stroke={GOLD} strokeWidth={1.5} strokeDasharray="5 3" />
      <text x={185} y={30} textAnchor="middle" fontSize={9} fill={GOLD} fontWeight="bold">ChoCH ↑</text>
      {/* uptrend */}
      <Candle x={205} y={100} h={90} color={BULL} />
      <Candle x={225} y={90} h={80} color={BULL} />
      <Candle x={245} y={130} h={55} color={BEAR} />
      <Candle x={265} y={118} h={70} color={BULL} />
      <Candle x={285} y={106} h={80} color={BULL} />
      <Candle x={305} y={135} h={60} color={BEAR} />
      <Candle x={325} y={110} h={85} color={BULL} />
      <text x={209} y={78} textAnchor="middle" fontSize={8} fill={CYAN}>HH</text>
      <text x={269} y={96} textAnchor="middle" fontSize={8} fill={CYAN}>HH</text>
      <text x={329} y={86} textAnchor="middle" fontSize={8} fill={CYAN}>HH</text>
      <text x={249} y={215} textAnchor="middle" fontSize={8} fill={PURPLE}>HL</text>
      <line x1={209} y1={92} x2={260} y2={92} stroke={BULL} strokeWidth={1} strokeDasharray="4 3" />
      <text x={235} y={88} textAnchor="middle" fontSize={9} fill={BULL} fontWeight="bold">BOS ↑</text>
      <line x1={269} y1={108} x2={360} y2={108} stroke={BULL} strokeWidth={1} strokeDasharray="4 3" />
      <text x={315} y={104} textAnchor="middle" fontSize={9} fill={BULL} fontWeight="bold">BOS ↑</text>
      {/* potential reversal */}
      <Candle x={370} y={95} h={90} color={BEAR} />
      <Candle x={390} y={106} h={78} color={BEAR} />
      <line x1={349} y1={76} x2={430} y2={76} stroke={GOLD} strokeWidth={1.5} strokeDasharray="5 3" />
      <text x={438} y={79} fontSize={9} fill={GOLD} fontWeight="bold">Watch ChoCH?</text>
      <rect x={30} y={280} width={80} height={16} rx={3} fill="rgba(255,77,106,.15)" stroke="rgba(255,77,106,.3)" />
      <text x={70} y={291} textAnchor="middle" fontSize={8} fill={BEAR}>DOWNTREND</text>
      <rect x={190} y={280} width={80} height={16} rx={3} fill="rgba(0,214,143,.1)" stroke="rgba(0,214,143,.3)" />
      <text x={230} y={291} textAnchor="middle" fontSize={8} fill={BULL}>UPTREND</text>
    </svg>
  );
}

function ObChart() {
  return (
    <svg viewBox="0 0 820 340" className="w-full block">
      <defs>
        <pattern id="g2" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="0.5" />
        </pattern>
      </defs>
      <rect width="820" height="340" fill="url(#g2)" />
      {/* bullish OB */}
      <Candle x={40} y={80} h={70} color={BEAR} />
      <Candle x={60} y={90} h={75} color={BEAR} />
      <Candle x={80} y={105} h={80} color={BEAR} />
      <Candle x={100} y={120} h={88} color={BEAR} />
      <rect x={97} y={112} width={14} height={108} rx={2} fill="rgba(0,214,143,.15)" stroke={BULL} strokeWidth={1.5} strokeDasharray="3 2" />
      <text x={104} y={240} textAnchor="middle" fontSize={9} fill={BULL} fontWeight="bold">Bullish OB</text>
      <Candle x={120} y={80} h={140} color={BULL} />
      <Candle x={140} y={55} h={155} color={BULL} />
      <Candle x={160} y={38} h={162} color={BULL} />
      <text x={144} y={20} textAnchor="middle" fontSize={9} fill={GOLD}>Departure ↑ Impulsif</text>
      <Candle x={200} y={48} h={58} color={BEAR} />
      <Candle x={240} y={118} h={100} color={BEAR} />
      <text x={244} y={240} textAnchor="middle" fontSize={9} fill={BULL}>↑ ENTRY</text>
      <Candle x={258} y={108} h={55} color={BULL} />
      <Candle x={278} y={90} h={70} color={BULL} />
      <Candle x={298} y={65} h={95} color={BULL} />
      <text x={290} y={52} textAnchor="middle" fontSize={9} fill={BULL}>Lanjut Naik ↑</text>
      {/* bearish OB */}
      <Candle x={430} y={240} h={70} color={BULL} />
      <Candle x={450} y={218} h={80} color={BULL} />
      <Candle x={470} y={200} h={85} color={BULL} />
      <Candle x={490} y={182} h={88} color={BULL} />
      <rect x={487} y={172} width={14} height={110} rx={2} fill="rgba(255,77,106,.15)" stroke={BEAR} strokeWidth={1.5} strokeDasharray="3 2" />
      <text x={494} y={162} textAnchor="middle" fontSize={9} fill={BEAR} fontWeight="bold">Bearish OB</text>
      <Candle x={510} y={182} h={118} color={BEAR} />
      <Candle x={530} y={200} h={130} color={BEAR} />
      <text x={534} y={352} textAnchor="middle" fontSize={9} fill={GOLD}>Departure ↓ Impulsif</text>
      <Candle x={590} y={238} h={50} color={BULL} />
      <Candle x={610} y={195} h={75} color={BEAR} />
      <text x={614} y={176} textAnchor="middle" fontSize={9} fill={BEAR}>↓ SHORT</text>
      <Candle x={630} y={218} h={98} color={BEAR} />
      <Candle x={650} y={232} h={110} color={BEAR} />
      <text x={648} y={382} textAnchor="middle" fontSize={9} fill={BEAR}>Lanjut Turun ↓</text>
      <line x1={410} y1={20} x2={410} y2={390} stroke="rgba(255,255,255,0.06)" strokeDasharray="6 4" />
    </svg>
  );
}

function FvgChart() {
  return (
    <svg viewBox="0 0 820 380" className="w-full block">
      <defs>
        <pattern id="g3" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="0.5" />
        </pattern>
      </defs>
      <rect width="820" height="380" fill="url(#g3)" />
      <text x={180} y={22} textAnchor="middle" fontSize={10} fill="#5E7080">— BULLISH FVG —</text>
      <Candle x={80} y={180} h={80} color={BEAR} />
      <text x={86} y={162} textAnchor="middle" fontSize={8} fill="#5E7080">C1</text>
      <Candle x={108} y={100} h={172} color={BULL} />
      <Candle x={138} y={88} h={70} color={BULL} />
      <text x={114} y={80} textAnchor="middle" fontSize={8} fill="#5E7080">C2 ↑ Impuls</text>
      <line x1={92} y1={180} x2={152} y2={180} stroke={BULL} strokeWidth={0.8} strokeDasharray="3 2" />
      <line x1={152} y1={120} x2={220} y2={120} stroke={BULL} strokeWidth={0.8} strokeDasharray="3 2" />
      <rect x={148} y={120} width={74} height={60} fill="rgba(0,214,143,.18)" stroke={BULL} strokeWidth={1} strokeDasharray="3 2" />
      <text x={185} y={152} textAnchor="middle" fontSize={9} fill={BULL} fontWeight="bold">FVG BULLISH</text>
      <Candle x={168} y={80} h={60} color={BULL} />
      <Candle x={188} y={95} h={55} color={BEAR} />
      <Candle x={208} y={110} h={48} color={BEAR} />
      <Candle x={228} y={125} h={55} color={BEAR} />
      <text x={248} y={112} textAnchor="middle" fontSize={9} fill={PURPLE}>Retrace ke FVG</text>
      <Candle x={244} y={118} h={62} color={BULL} />
      <text x={250} y={212} textAnchor="middle" fontSize={9} fill={BULL}>↑ ENTRY</text>
      <Candle x={264} y={85} h={90} color={BULL} />
      <Candle x={284} y={62} h={100} color={BULL} />
      <text x={290} y={44} textAnchor="middle" fontSize={9} fill={BULL}>Lanjut ↑</text>
      <line x1={420} y1={10} x2={420} y2={370} stroke="rgba(255,255,255,0.06)" strokeDasharray="5 4" />
      <text x={620} y={22} textAnchor="middle" fontSize={10} fill="#5E7080">— BEARISH FVG —</text>
      <Candle x={480} y={80} h={80} color={BULL} />
      <text x={486} y={64} textAnchor="middle" fontSize={8} fill="#5E7080">C1</text>
      <Candle x={508} y={88} h={172} color={BEAR} />
      <Candle x={538} y={192} h={80} color={BEAR} />
      <text x={514} y={70} textAnchor="middle" fontSize={8} fill="#5E7080">C2 ↓ Impuls</text>
      <line x1={492} y1={160} x2={552} y2={160} stroke={BEAR} strokeWidth={0.8} strokeDasharray="3 2" />
      <line x1={552} y1={230} x2={620} y2={230} stroke={BEAR} strokeWidth={0.8} strokeDasharray="3 2" />
      <rect x={548} y={160} width={72} height={70} fill="rgba(255,77,106,.18)" stroke={BEAR} strokeWidth={1} strokeDasharray="3 2" />
      <text x={584} y={195} textAnchor="middle" fontSize={9} fill={BEAR} fontWeight="bold">FVG BEARISH</text>
      <Candle x={568} y={204} h={88} color={BEAR} />
      <Candle x={588} y={210} h={68} color={BULL} />
      <Candle x={608} y={200} h={60} color={BULL} />
      <Candle x={628} y={175} h={58} color={BULL} />
      <text x={648} y={156} textAnchor="middle" fontSize={9} fill={PURPLE}>Retrace ke FVG</text>
      <Candle x={644} y={175} h={88} color={BEAR} />
      <text x={650} y={156} textAnchor="middle" fontSize={9} fill={BEAR}>SHORT ↓</text>
      <Candle x={664} y={210} h={108} color={BEAR} />
      <Candle x={684} y={238} h={112} color={BEAR} />
      <text x={684} y={370} textAnchor="middle" fontSize={9} fill={BEAR}>Lanjut ↓</text>
    </svg>
  );
}

function LiquidityChart() {
  return (
    <svg viewBox="0 0 820 360" className="w-full block">
      <defs>
        <pattern id="g4" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="0.5" />
        </pattern>
      </defs>
      <rect width="820" height="360" fill="url(#g4)" />
      <text x={200} y={22} textAnchor="middle" fontSize={10} fill="#5E7080">— BUY SIDE LIQUIDITY GRAB (BSL) —</text>
      <Candle x={40} y={140} h={90} color={BULL} />
      <Candle x={60} y={120} h={70} color={BULL} />
      <Candle x={100} y={105} h={55} color={BULL} />
      <line x1={70} y1={94} x2={350} y2={94} stroke={GOLD} strokeWidth={1.2} strokeDasharray="5 3" opacity={0.7} />
      <text x={52} y={91} textAnchor="end" fontSize={8} fill={GOLD}>BSL Equal Highs</text>
      <text x={115} y={82} textAnchor="middle" fontSize={7} fill="#2E3D4E">Stop Loss Seller ↑</text>
      <Candle x={120} y={120} h={62} color={BEAR} />
      <Candle x={140} y={110} h={58} color={BULL} />
      <Candle x={160} y={118} h={64} color={BEAR} />
      <Candle x={180} y={100} h={56} color={BULL} />
      <Candle x={200} y={55} h={98} color={BEAR} />
      <rect x={192} y={38} width={65} height={18} rx={3} fill="rgba(255,77,106,.2)" stroke={BEAR} />
      <text x={225} y={51} textAnchor="middle" fontSize={8} fill={BEAR} fontWeight="bold">LIQUIDITY GRAB!</text>
      <Candle x={220} y={100} h={88} color={BEAR} />
      <Candle x={240} y={118} h={100} color={BEAR} />
      <Candle x={260} y={138} h={110} color={BEAR} />
      <Candle x={280} y={158} h={118} color={BEAR} />
      <text x={265} y={280} textAnchor="middle" fontSize={9} fill={BEAR}>True Move ↓ (short)</text>
      <text x={225} y={82} textAnchor="middle" fontSize={8} fill={BULL}>SHORT setelah grab</text>
      <line x1={420} y1={15} x2={420} y2={355} stroke="rgba(255,255,255,0.06)" strokeDasharray="5 4" />
      <text x={625} y={22} textAnchor="middle" fontSize={10} fill="#5E7080">— SELL SIDE LIQUIDITY GRAB (SSL) —</text>
      <Candle x={455} y={160} h={90} color={BEAR} />
      <Candle x={475} y={178} h={82} color={BEAR} />
      <Candle x={515} y={185} h={68} color={BEAR} />
      <line x1={480} y1={268} x2={780} y2={268} stroke={GOLD} strokeWidth={1.2} strokeDasharray="5 3" opacity={0.7} />
      <text x={445} y={265} textAnchor="end" fontSize={8} fill={GOLD}>SSL Equal Lows</text>
      <text x={520} y={286} textAnchor="middle" fontSize={7} fill="#2E3D4E">Stop Loss Buyer ↓</text>
      <Candle x={535} y={175} h={74} color={BULL} />
      <Candle x={555} y={182} h={80} color={BEAR} />
      <Candle x={575} y={190} h={74} color={BEAR} />
      <Candle x={595} y={206} h={118} color={BULL} />
      <rect x={588} y={330} width={65} height={18} rx={3} fill="rgba(0,214,143,.2)" stroke={BULL} />
      <text x={620} y={343} textAnchor="middle" fontSize={8} fill={BULL} fontWeight="bold">LIQUIDITY GRAB!</text>
      <Candle x={615} y={165} h={95} color={BULL} />
      <Candle x={635} y={140} h={110} color={BULL} />
      <Candle x={655} y={115} h={116} color={BULL} />
      <Candle x={675} y={90} h={112} color={BULL} />
      <text x={660} y={72} textAnchor="middle" fontSize={9} fill={BULL}>True Move ↑ (long)</text>
      <text x={620} y={142} textAnchor="middle" fontSize={8} fill={BULL}>LONG setelah grab</text>
    </svg>
  );
}

function ComboChart() {
  return (
    <svg viewBox="0 0 860 420" className="w-full block">
      <defs>
        <pattern id="g5" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="0.5" />
        </pattern>
      </defs>
      <rect width="860" height="420" fill="url(#g5)" />
      {/* volume profile bars */}
      <rect x={10} y={86} width={24} height={12} rx={1} fill="rgba(167,139,250,.3)" />
      <rect x={10} y={122} width={38} height={12} rx={1} fill="rgba(167,139,250,.45)" />
      <rect x={10} y={140} width={58} height={12} rx={1} fill="rgba(255,184,48,.6)" />
      <text x={72} y={150} fontSize={8} fill={GOLD} fontWeight="bold">POC</text>
      <rect x={10} y={158} width={42} height={12} rx={1} fill="rgba(167,139,250,.4)" />
      <rect x={10} y={194} width={46} height={12} rx={1} fill="rgba(0,214,143,.35)" />
      <text x={60} y={204} fontSize={8} fill={BULL}>VAL</text>
      <line x1={88} y1={188} x2={790} y2={188} stroke={GOLD} strokeWidth={1.2} strokeDasharray="6 3" opacity={0.6} />
      <text x={794} y={191} fontSize={8} fill={GOLD}>VWAP</text>
      {/* candles */}
      <Candle x={90} y={90} h={88} color={BEAR} />
      <Candle x={110} y={100} h={96} color={BEAR} />
      <Candle x={130} y={115} h={88} color={BULL} />
      <Candle x={150} y={124} h={98} color={BEAR} />
      <Candle x={170} y={135} h={96} color={BEAR} />
      <rect x={167} y={122} width={72} height={122} rx={2} fill="rgba(0,214,143,.12)" stroke={BULL} strokeWidth={1.5} strokeDasharray="3 2" />
      <text x={203} y={260} textAnchor="middle" fontSize={9} fill={BULL}>Bullish OB ↗</text>
      <rect x={202} y={98} width={68} height={40} rx={1} fill="rgba(0,214,143,.1)" stroke={BULL} strokeDasharray="2 2" />
      <text x={236} y={114} textAnchor="middle" fontSize={8} fill={BULL}>FVG</text>
      <Candle x={190} y={90} h={152} color={BULL} />
      <Candle x={210} y={72} h={162} color={BULL} />
      <Candle x={230} y={58} h={140} color={BULL} />
      <text x={215} y={38} textAnchor="middle" fontSize={9} fill={GOLD}>BOS ↑</text>
      {/* delta bars */}
      <rect x={90} y={295} width={10} height={12} rx={1} fill={BEAR} opacity={0.7} />
      <rect x={110} y={290} width={10} height={17} rx={1} fill={BEAR} opacity={0.8} />
      <rect x={150} y={285} width={10} height={22} rx={1} fill={BEAR} opacity={0.9} />
      <rect x={190} y={270} width={10} height={37} rx={1} fill={BULL} opacity={0.9} />
      <rect x={210} y={258} width={10} height={49} rx={1} fill={BULL} />
      <rect x={230} y={262} width={10} height={45} rx={1} fill={BULL} />
      <line x1={88} y1={284} x2={280} y2={284} stroke="rgba(0,212,255,.3)" strokeDasharray="3 3" />
      <text x={158} y={282} textAnchor="middle" fontSize={7} fill={CYAN}>Delta shift →</text>
      <Candle x={250} y={65} h={88} color={BEAR} />
      <Candle x={270} y={78} h={78} color={BEAR} />
      <text x={278} y={180} textAnchor="middle" fontSize={8} fill={PURPLE}>Pullback ke OB+FVG</text>
      <rect x={305} y={132} width={18} height={110} rx={2} fill="rgba(0,212,255,.08)" stroke={CYAN} strokeWidth={1.5} />
      <text x={314} y={128} textAnchor="middle" fontSize={9} fill={CYAN} fontWeight="bold">ENTRY</text>
      <line x1={295} y1={248} x2={330} y2={248} stroke={BEAR} strokeWidth={1.2} />
      <text x={334} y={251} fontSize={8} fill={BEAR}>SL</text>
      <line x1={305} y1={96} x2={750} y2={96} stroke={BULL} strokeDasharray="4 4" opacity={0.6} />
      <text x={754} y={99} fontSize={8} fill={BULL}>TP1</text>
      <line x1={305} y1={60} x2={750} y2={60} stroke={BULL} strokeDasharray="4 4" opacity={0.5} />
      <text x={754} y={63} fontSize={8} fill={BULL}>TP2</text>
      <Candle x={330} y={110} h={78} color={BULL} />
      <Candle x={350} y={90} h={88} color={BULL} />
      <Candle x={370} y={72} h={95} color={BULL} />
      <Candle x={390} y={55} h={88} color={BEAR} />
      <Candle x={410} y={48} h={80} color={BULL} />
      <rect x={330} y={268} width={10} height={39} rx={1} fill={BULL} opacity={0.8} />
      <rect x={350} y={258} width={10} height={49} rx={1} fill={BULL} opacity={0.9} />
      <rect x={370} y={252} width={10} height={55} rx={1} fill={BULL} />
      {/* annotation */}
      <rect x={450} y={155} width={200} height={128} rx={8} fill="rgba(13,17,23,.9)" stroke="rgba(0,212,255,.3)" />
      <text x={550} y={173} textAnchor="middle" fontSize={10} fill={CYAN} fontWeight="bold">KONFLUENSI ENTRY</text>
      <text x={462} y={191} fontSize={9} fill={BULL}>✓ BOS bullish terkonfirmasi</text>
      <text x={462} y={206} fontSize={9} fill={BULL}>✓ Pullback ke Bullish OB</text>
      <text x={462} y={221} fontSize={9} fill={BULL}>✓ OB bertepatan FVG</text>
      <text x={462} y={236} fontSize={9} fill={GOLD}>✓ Di atas VWAP & dekat POC</text>
      <text x={462} y={251} fontSize={9} fill={CYAN}>✓ Delta shift positif (+OF)</text>
      <text x={462} y={266} fontSize={9} fill={PURPLE}>✓ VAL Volume Profile</text>
    </svg>
  );
}

/* ────────────────────────────────────────────────
   Section contents
   ──────────────────────────────────────────────── */

const CHARTS_TABS = [
  { id: 'bos', label: 'BOS & ChoCH', render: <StructureChart /> },
  { id: 'ob', label: 'Order Block', render: <ObChart /> },
  { id: 'fvg', label: 'FVG', render: <FvgChart /> },
  { id: 'liquidity', label: 'Liquidity', render: <LiquidityChart /> },
  { id: 'combo', label: 'Full Kombinasi', render: <ComboChart /> },
];

function ChartsSection() {
  const [tab, setTab] = useState('bos');
  return (
    <section id="charts" className="scroll-mt-20 border-b border-white/[0.05] pb-14">
      <Eyebrow>Bagian Referensi</Eyebrow>
      <H2>Chart Referensi Visual</H2>
      <Lead>Contoh visual interaktif konsep-konsep SMC/ICT. Pilih konsep untuk melihat ilustrasi cara membacanya di chart.</Lead>
      <div className="flex gap-0 border-b border-white/[0.07] mb-6 overflow-x-auto">
        {CHARTS_TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-5 py-3 font-mono text-[11px] uppercase tracking-wider whitespace-nowrap border-b-2 transition-colors ${
              tab === t.id ? 'text-cyan-400 border-cyan-400' : 'text-slate-500 border-transparent hover:text-slate-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="grid lg:grid-cols-5 gap-6 items-start">
        <div className="lg:col-span-4">{CHARTS_TABS.find((t) => t.id === tab)?.render}</div>
        <div className="lg:col-span-1 space-y-3">
          {tab === 'bos' && (
            <Card accent="bear" title="Cara membaca struktur">
              <p>
                Downtrend ditandai Lower Lows (LL) + Lower Highs (LH). BOS bearish = penembusan swing low. ChoCH
                pertama = sinyal dini perubahan arah, lalu konfirmasi dengan HH/HL baru.
              </p>
            </Card>
          )}
          {tab === 'ob' && (
            <Card accent="bull" title="Cara membaca OB">
              <p>
                Candle bearish terakhir sebelum departure naik = Bullish OB. Candle bullish terakhir sebelum
                departure turun = Bearish OB. Entry saat harga pullback ke zona OB.
              </p>
            </Card>
          )}
          {tab === 'fvg' && (
            <Card accent="cyan" title="Cara membaca FVG">
              <p>
                Gap antara High C1 dan Low C3 (bullish) atau Low C1 dan High C3 (bearish). Harga hampir selalu
                kembali mengisi FVG sebelum melanjutkan arah.
              </p>
            </Card>
          )}
          {tab === 'liquidity' && (
            <Card accent="gold" title="Cara membaca liquidity">
              <p>
                Institusi mendorong harga menembus Equal Highs/Lows untuk mengambil stop loss retail, lalu
                berbalik ke arah sebenarnya. Sering terjadi di Gold saat London Open.
              </p>
            </Card>
          )}
          {tab === 'combo' && (
            <Card accent="cyan" title="Setup lengkap">
              <p>
                BOS bullish → pullback ke Bullish OB yang bertepatan FVG + VAL Volume Profile + area VWAP → delta
                order flow shift positif → entry dengan SL di bawah OB, TP1 swing high, TP2 LVN berikutnya.
              </p>
            </Card>
          )}
        </div>
      </div>
    </section>
  );
}

const SMC_CHECKLIST = [
  { bold: '[Struktur]', rest: 'BOS atau ChoCH terkonfirmasi di timeframe trading (H1/M15)' },
  { bold: '[Tren]', rest: 'Arah trade sesuai dengan bias H4/Daily (tidak melawan tren besar)' },
  { bold: '[Kill Zone]', rest: 'Masuk di London KZ atau NY AM KZ — bukan di sesi Asia tengah malam' },
  { bold: '[OB Valid]', rest: 'Order Block belum pernah di-retrace, departure kuat, terbentuk di swing yang jelas' },
  { bold: '[FVG]', rest: 'Ada FVG yang mendukung arah trade (bonus: FVG bertumpuk dengan OB)' },
  { bold: '[Liquidity]', rest: 'Tidak ada SSL/BSL besar yang belum diambil tepat di depan — atau sudah di-grab sebelum entry' },
  { bold: '[POC/VAL]', rest: 'Zona entry bertepatan dengan POC atau VAL Volume Profile (konfluensi VP)' },
  { bold: '[VWAP]', rest: 'Long di atas VWAP, Short di bawah VWAP (atau di area VWAP saat reversal)' },
  { bold: '[CVD/Delta]', rest: 'Cumulative Delta menunjukkan shift ke arah trade — tidak divergen dengan harga' },
  { bold: '[Berita]', rest: 'Tidak ada high-impact news dalam 30 menit ke depan (cek ForexFactory)' },
  { bold: '[R:R]', rest: 'Risk:Reward minimum 1:2 dengan target yang jelas (liquidity pool atau LVN)' },
  { bold: '[Sizing]', rest: 'Position size sudah dihitung — maksimal 1-2% risk dari total akun' },
];

const PRE_TRADE_CHECKLIST = [
  { bold: 'Bias tren terbentuk', rest: '— H4/Daily konfirmasi arah (HH/HL untuk long, LL/LH untuk short)' },
  { bold: 'Tidak ada berita besar', rest: 'dalam 1 jam ke depan (cek ForexFactory)' },
  { bold: 'Harga di zona S&D valid', rest: '— zona belum pernah diretrace, departure kuat' },
  { bold: 'Konfluensi Volume Profile', rest: '— zona bertepatan dengan POC, VAH, VAL, atau LVN' },
  { bold: 'VWAP mendukung', rest: '— long di atas VWAP, short di bawah VWAP (sesi intraday)' },
  { bold: 'Order flow konfirmasi', rest: '— absorption atau delta shift terlihat di zona' },
  { bold: 'DOM mendukung', rest: '— ada bid/ask stacking di sisi yang diharapkan' },
  { bold: 'Stop Loss sudah ditentukan', rest: '— di luar zona S&D, di bawah/atas LVN' },
  { bold: 'R:R minimal 1:2', rest: '— target realistis berdasarkan level VP atau S&D berikutnya' },
  { bold: 'Sizing sesuai rencana', rest: '— tidak lebih dari 1–2% risk per trade dari total akun' },
];

const NAV = [
  { id: 'smc', label: 'SMC Dasar' },
  { id: 'ict', label: 'ICT Konsep' },
  { id: 'charts', label: 'Chart Referensi' },
  { id: 'kombinasi', label: 'Kombinasi VP+OF' },
  { id: 'tv', label: 'Setup TradingView' },
  { id: 'setups', label: 'Setup Trading' },
  { id: 'filosofi', label: 'Filosofi' },
  { id: 'aplikasi', label: 'Aplikasi' },
  { id: 'vp', label: 'Volume Profile' },
  { id: 'of', label: 'Order Flow' },
  { id: 'sd', label: 'Supply & Demand' },
  { id: 'gold', label: 'Gold Setup' },
  { id: 'workflow', label: 'Workflow' },
  { id: 'checklist', label: 'Checklist' },
  { id: 'risk', label: 'Risk Mgmt' },
];

const SMC_SECTIONS = [
  {
    eyebrow: 'Bagian 01',
    id: 'smc',
    title: 'Smart Money Concepts — Fondasi',
    lead: 'SMC adalah cara membaca jejak institusi (smart money) dalam chart. Asumsinya sederhana: institusi besar tidak bisa masuk dan keluar sekaligus — mereka meninggalkan jejak berupa struktur, likuiditas, dan imbalance.',
    content: (
      <>
        <HBox>
          <strong className="text-cyan-300">Prinsip inti SMC:</strong> Retail trader adalah likuiditas bagi
          institusi. Stop loss di atas swing high dan di bawah swing low adalah target mereka sebelum harga
          bergerak ke arah sebenarnya.
        </HBox>
        <H3>Struktur Pasar — Fondasi Segalanya</H3>
        <div className="grid md:grid-cols-3 gap-4">
          <Card accent="bull" title="BOS — Break of Structure">
            Harga menerobos swing high (bullish BOS) atau swing low (bearish BOS). Konfirmasi bahwa tren sedang
            berjalan — institusi sedang mendorong harga satu arah.
          </Card>
          <Card accent="bear" title="ChoCH — Change of Character">
            Pertama kali harga menerobos ke arah berlawanan setelah tren. Sinyal paling awal bahwa tren mungkin
            berubah — peringatan dini, bukan konfirmasi.
          </Card>
          <Card accent="cyan" title="Swing High / Swing Low">
            Level ekstrem sebelumnya tempat banyak stop loss retail terparkir. Institusi sering mendorong harga ke
            sini untuk mengambil likuiditas <em>sebelum</em> bergerak ke arah sebenarnya.
          </Card>
        </div>
        <H3>Order Block (OB) — Zona Akumulasi Institusi</H3>
        <p className="text-slate-400 text-sm mb-4">
          Order Block adalah candle terakhir berlawanan arah sebelum pergerakan impulsif yang kuat. Di sinilah
          institusi menempatkan order besar mereka.
        </p>
        <div className="grid md:grid-cols-2 gap-4">
          <Card accent="bull" title="Bullish Order Block">
            <BulletList
              items={[
                <>Candle bearish (merah) <strong className="text-slate-200">terakhir sebelum pergerakan naik impulsif</strong></>,
                <>Seluruh body candle = zona OB</>,
                <>Saat harga kembali → zona entry long potensial</>,
                <>Makin besar departure move → makin kuat OB-nya</>,
                <><strong className="text-slate-200">Valid</strong> selama belum di-retrace lebih dari 50%</>,
              ]}
            />
          </Card>
          <Card accent="bear" title="Bearish Order Block">
            <BulletList
              items={[
                <>Candle bullish (hijau) <strong className="text-slate-200">terakhir sebelum penurunan impulsif</strong></>,
                <>Seluruh body candle = zona OB</>,
                <>Saat harga kembali → zona entry short potensial</>,
                <>Sering bertepatan dengan Supply zone S&D</>,
                <><strong className="text-slate-200">Invalid</strong> jika harga sudah menembus 100% body</>,
              ]}
            />
          </Card>
        </div>
        <H3>FVG — Fair Value Gap (Imbalance)</H3>
        <p className="text-slate-400 text-sm mb-4">
          FVG terjadi ketika ada 3 candle berurutan dengan <strong className="text-slate-200">gap antara candle 1 dan candle 3</strong> —
          harga bergerak terlalu cepat dan ada area yang belum &ldquo;diisi&rdquo;. Harga hampir selalu kembali ke FVG sebelum
          melanjutkan tren.
        </p>
        <div className="grid md:grid-cols-2 gap-4">
          <Card accent="bull" title="Bullish FVG">
            Gap antara High candle 1 dan Low candle 3 pada pergerakan naik. Area ini = demand bagi smart money.{' '}
            <strong className="text-slate-200">Entry ideal: limit order di tepi bawah FVG.</strong>
          </Card>
          <Card accent="bear" title="Bearish FVG">
            Gap antara Low candle 1 dan High candle 3 pada pergerakan turun. Area supply yang belum terisi.{' '}
            <strong className="text-slate-200">Entry ideal: limit order di tepi atas FVG</strong> saat harga retrace ke sana.
          </Card>
        </div>
        <H3>Liquidity — Mengapa Harga &ldquo;Hunting&rdquo; Stop Loss</H3>
        <Card accent="gold" title="Konsep Liquidity Grab / Stop Hunt">
          <BulletList
            items={[
              <><strong className="text-slate-200">Equal Highs/Lows</strong> — dua atau lebih level yang hampir sama = banyak stop loss di sana = target likuiditas institusi</>,
              <><strong className="text-slate-200">BSL (Buy Side Liquidity)</strong> — kumpulan stop loss di atas swing high. Institusi push harga ke sana → ambil likuiditas → balik turun</>,
              <><strong className="text-slate-200">SSL (Sell Side Liquidity)</strong> — kumpulan stop loss di bawah swing low. Institusi push harga ke sana → ambil likuiditas → balik naik</>,
              <><strong className="text-slate-200">Pola umum</strong>: Grab liquidity → ChoCH → entry zona OB/FVG → move ke tujuan</>,
            ]}
          />
        </Card>
      </>
    ),
  },
  {
    eyebrow: 'Bagian 02',
    id: 'ict',
    title: 'ICT Concepts — Waktu & Presisi',
    lead: 'ICT (Inner Circle Trader) menambahkan dimensi waktu ke dalam analisis SMC. Bukan hanya di mana harga akan bergerak, tapi kapan tepatnya.',
    content: (
      <>
        <H3>Kill Zones — Waktu Trading Terbaik</H3>
        <DataTable
          head={['Kill Zone', 'Waktu (WIB)', 'Karakter', 'Cocok untuk']}
          rows={[
            [<strong className="text-slate-200">London Open KZ</strong>, '08:00 – 11:00', 'Manipulation/fake move pertama, diikuti reversal kuat', 'Fade liquidity grab, entry reversal'],
            [<strong className="text-slate-200">London KZ</strong>, '13:00 – 16:00', 'Tren besar sering terbentuk, volume tinggi', 'Trend continuation, breakout valid'],
            [<strong className="text-slate-200">New York AM KZ</strong>, '19:30 – 22:00', 'Volatilitas tertinggi, institusi AS masuk', 'Momentum trading, high R:R'],
            [<strong className="text-slate-200">London Close</strong>, '00:00 – 01:00', 'Reversal minor, profit taking institusi London', 'Scalp, hindari hold posisi besar'],
          ]}
        />
        <H3>Optimal Trade Entry (OTE) — Fibonacci ICT</H3>
        <p className="text-slate-400 text-sm mb-4">ICT menggunakan Fibonacci khusus untuk menemukan zona entry terbaik — hanya tiga level penting:</p>
        <div className="grid md:grid-cols-3 gap-4">
          <Card accent="cyan" title="0.62 — OTE Zone">
            Zona entry utama ICT. Retrace 62% dari swing = area ideal masuk mengikuti tren. Dikombinasikan dengan
            OB atau FVG = konfluensi sangat kuat.
          </Card>
          <Card accent="bull" title="0.705 — Premium OTE">
            Deep retrace yang masih &ldquo;aman&rdquo;. Risiko stop lebih kecil (stop di bawah swing low), imbal hasil lebih
            besar karena entry lebih dalam.
          </Card>
          <Card accent="gold" title="0.79 — Maximum OTE">
            Entry paling dalam — risiko terkecil, potensi terbesar. Tapi butuh keyakinan kuat bahwa ini bukan
            reversal. Harus ada konfirmasi order flow.
          </Card>
        </div>
        <H3>PD Array — Hierarki Zona ICT</H3>
        <Card accent="cyan">
          <div className="font-mono text-xs leading-[2.2] text-slate-400">
            <span className="text-cyan-400">1.</span> Old Highs/Lows <Badge tone="rose">Paling Kuat</Badge>
            <br />
            <span className="text-cyan-400">2.</span> Breaker Block <Badge tone="rose">Sangat Kuat</Badge>
            <br />
            <span className="text-cyan-400">3.</span> FVG / Imbalance <Badge tone="amber">Kuat</Badge>
            <br />
            <span className="text-cyan-400">4.</span> Order Block <Badge tone="amber">Kuat</Badge>
            <br />
            <span className="text-cyan-400">5.</span> Mitigation Block <Badge tone="emerald">Sedang</Badge>
            <br />
            <span className="text-cyan-400">6.</span> Rejection Block <Badge tone="emerald">Sedang</Badge>
            <br />
            <span className="text-cyan-400">7.</span> Vol. Imbalance <Badge tone="cyan">Pendukung</Badge>
          </div>
        </Card>
        <Alert tone="info">
          <strong>Tips ICT:</strong> Cari setidaknya 2–3 PD Array yang bertumpuk di level yang sama. Misalnya FVG +
          Order Block + 0.62 Fib di level yang sama = konfluensi sangat kuat, probabilitas tinggi.
        </Alert>
      </>
    ),
  },
];

const KOMBINASI_ROWS: ReactNode[][] = [
  [<strong className="text-slate-200">OB + POC + Delta+</strong>, '3 faktor', <Badge tone="emerald">Tinggi ~65-70%</Badge>, '0.5-1% risk'],
  [<strong className="text-slate-200">OB + FVG + POC + VWAP + Delta+</strong>, '5 faktor', <Badge tone="amber">Sangat Tinggi ~75%</Badge>, '1-1.5% risk'],
  [<strong className="text-slate-200">OB + FVG + Liquidity grab + POC + Kill Zone + Delta+</strong>, '6+ faktor', <Badge tone="rose">Premium ~80%+</Badge>, '1.5-2% risk'],
  ['OB saja tanpa konfirmasi', '1 faktor', <Badge tone="cyan">Rendah ~50%</Badge>, 'Skip atau 0.25%'],
];

export default function MetodePage() {
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-4">
      <SectionHeader
        eyebrow="Metode"
        icon={<BookOpen size={14} />}
        title="Handbook Trading — SMC · ICT · Volume Profile · Order Flow"
        description="Panduan lengkap kombinasi Smart Money Concepts, Inner Circle Trader, Volume Profile dan Order Flow — khusus implementasi di TradingView untuk Gold (XAUUSD)."
      />

      <div className="sticky top-0 z-20 -mx-4 px-4 py-2 bg-[#030712]/90 backdrop-blur-xl border-b border-white/[0.05] flex gap-1 overflow-x-auto scrollbar-hide">
        {NAV.map((n) => (
          <button
            key={n.id}
            onClick={() => scrollTo(n.id)}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-cyan-300 hover:bg-white/5 whitespace-nowrap transition-colors"
          >
            {n.label}
          </button>
        ))}
      </div>

      {SMC_SECTIONS.map((s) => (
        <section key={s.id} id={s.id} className="scroll-mt-20 border-b border-white/[0.05] py-10">
          <Eyebrow>{s.eyebrow}</Eyebrow>
          <H2>{s.title}</H2>
          <Lead>{s.lead}</Lead>
          {s.content}
        </section>
      ))}

      <ChartsSection />

      <section id="kombinasi" className="scroll-mt-20 border-b border-white/[0.05] py-10">
        <Eyebrow>Bagian 04</Eyebrow>
        <H2>Cara Menggabungkan SMC + Volume Profile + Order Flow</H2>
        <Lead>Masing-masing alat punya kelemahan. Kombinasi ketiganya menciptakan konfluensi yang sangat kuat dan meminimalkan false signal.</Lead>
        <HBox>
          <strong className="text-cyan-300">Formula konfluensi:</strong> SMC menentukan <em>arah dan zona</em> ·
          Volume Profile menentukan <em>level harga bernilai</em> · Order Flow mengkonfirmasi <em>niat dan timing</em>
        </HBox>
        <div className="grid md:grid-cols-3 gap-4">
          <Card accent="cyan" title="SMC / ICT memberi">
            <BulletList
              items={[
                <><strong className="text-slate-200">Struktur pasar</strong> (BOS, ChoCH)</>,
                <><strong className="text-slate-200">Zona entry</strong> (OB, FVG)</>,
                <><strong className="text-slate-200">Timing</strong> (Kill Zone)</>,
                <><strong className="text-slate-200">Target</strong> (liquidity pool)</>,
              ]}
            />
          </Card>
          <Card accent="purple" title="Volume Profile memberi">
            <BulletList
              items={[
                <><strong className="text-slate-200">Validasi zona</strong> (OB bertepatan POC = lebih kuat)</>,
                <><strong className="text-slate-200">Target presisi</strong> (LVN = gerak cepat)</>,
                <><strong className="text-slate-200">Magnet harga</strong> (POC = retrace point)</>,
                <><strong className="text-slate-200">Bias intraday</strong> (VWAP)</>,
              ]}
            />
          </Card>
          <Card accent="bull" title="Order Flow memberi">
            <BulletList
              items={[
                <><strong className="text-slate-200">Konfirmasi timing</strong> (kapan tepatnya)</>,
                <><strong className="text-slate-200">Deteksi absorption</strong> (institusi masuk)</>,
                <><strong className="text-slate-200">Delta divergence</strong> (signal reversal dini)</>,
                <><strong className="text-slate-200">Filter false signal</strong></>,
              ]}
            />
          </Card>
        </div>
        <H3>Hierarki Konfluensi — Makin Banyak = Makin Kuat</H3>
        <DataTable head={['Konfluensi', 'Jumlah Faktor', 'Probabilitas', 'Sizing']} rows={KOMBINASI_ROWS} />
      </section>

      <section id="tv" className="scroll-mt-20 border-b border-white/[0.05] py-10">
        <Eyebrow>Bagian 05</Eyebrow>
        <H2>Setup TradingView — Gratis & Berbayar</H2>
        <Lead>Semua yang dibutuhkan bisa dijalankan di TradingView, bahkan di plan gratis dengan sedikit kreativitas.</Lead>
        <H3>Indikator yang diperlukan di TradingView</H3>
        <DataTable
          head={['Indikator', 'Nama di TV', 'Plan', 'Fungsi']}
          rows={[
            ['Volume Profile', 'Volume Profile Visible Range (VRVP)', <Badge tone="amber">Essential+</Badge>, 'POC, Value Area, HVN/LVN'],
            ['VWAP', 'VWAP (built-in)', <Badge tone="emerald">FREE</Badge>, 'Bias intraday, area entry'],
            ['Anchored VWAP', 'Anchored VWAP', <Badge tone="amber">Essential+</Badge>, 'VWAP dari swing tertentu'],
            ['SMC Auto', '"SMC" di indicator search', <Badge tone="emerald">FREE</Badge>, 'Auto-draw OB, FVG, BOS, ChoCH'],
            ['Order Block', '"Order Block" / "ICT OB"', <Badge tone="emerald">FREE</Badge>, 'Highlight OB otomatis'],
            ['FVG', '"Fair Value Gap" / "FVG"', <Badge tone="emerald">FREE</Badge>, 'Auto-detect imbalance'],
            ['Delta Volume', '"Delta Volume" / "Cumulative Delta"', <Badge tone="emerald">FREE</Badge>, 'Order flow proxy'],
            ['Fibonacci', 'Fib Retracement (built-in)', <Badge tone="emerald">FREE</Badge>, 'OTE levels 0.62-0.79'],
            ['Session Highlighter', '"Session Volume" / "Session Box"', <Badge tone="emerald">FREE</Badge>, 'Tandai sesi Asia/London/NY'],
          ]}
        />
        <Alert tone="info">
          <strong>Plan gratis TradingView</strong> membatasi 3 indikator per chart. Solusi: gunakan 1 chart untuk SMC
          (OB + FVG + BOS) dan 1 chart lain untuk Volume Profile + VWAP. Atau upgrade ke Essential (~$12/bln) untuk
          unlock 5 indikator + Volume Profile.
        </Alert>
        <H3>Indikator komunitas terbaik (gratis di TV)</H3>
        <div className="grid md:grid-cols-2 gap-4">
          <Card accent="cyan" title="SMC All-in-One">
            Cari <strong className="text-slate-200">&ldquo;LuxAlgo SMC&rdquo;</strong> atau{' '}
            <strong className="text-slate-200">&ldquo;Smart Money Concepts by LuxAlgo&rdquo;</strong> — menampilkan BOS, ChoCH, OB, FVG,
            Swing High/Low sekaligus. Sangat direkomendasikan untuk pemula.
          </Card>
          <Card accent="purple" title="ICT Concepts">
            Cari <strong className="text-slate-200">&ldquo;ICT Killzones&rdquo;</strong> untuk highlight sesi otomatis +{' '}
            <strong className="text-slate-200">&ldquo;ICT PD Arrays&rdquo;</strong> untuk auto-deteksi PD Array hierarchy.
          </Card>
          <Card accent="bull" title="Order Flow Proxy">
            Cari <strong className="text-slate-200">&ldquo;Cumulative Delta Volume&rdquo;</strong> atau{' '}
            <strong className="text-slate-200">&ldquo;CVD&rdquo;</strong> — proxy terbaik order flow di TradingView karena platform tidak
            punya data tick asli untuk forex.
          </Card>
          <Card accent="gold" title="Volume Profile">
            Built-in di TradingView (Essential+). Jika free, alternatifnya cari{' '}
            <strong className="text-slate-200">&ldquo;Volume by Price&rdquo;</strong> dari komunitas — cukup untuk identifikasi POC kasar.
          </Card>
        </div>
        <H3>Template Chart Layout yang Disarankan</H3>
        <StepList
          steps={[
            { title: 'Chart 1 — Konteks (H4 / Daily)', body: 'Indikator: SMC All-in-One (BOS/ChoCH/OB/FVG) + VWAP Weekly. Tujuan: identifikasi bias besar dan zona Supply/Demand utama. Buka sekali pagi, tidak perlu dilihat terus.' },
            { title: 'Chart 2 — Zona (H1)', body: 'Indikator: Volume Profile Visible Range + Anchored VWAP (dari swing terakhir) + SMC OB/FVG. Tujuan: temukan konfluensi zona — di mana OB bertepatan dengan POC dan area VWAP.' },
            { title: 'Chart 3 — Entry (M5 / M15)', body: 'Indikator: Cumulative Delta Volume + Session Highlighter + Fibonacci. Tujuan: konfirmasi timing entry menggunakan delta shift + posisi harga di Kill Zone + level OTE.' },
          ]}
        />
        <div className="rounded-xl bg-[#131921] border border-white/[0.07] p-5 font-mono text-xs text-slate-400 leading-relaxed overflow-x-auto">
          <p className="text-slate-600">// Cara setup Anchored VWAP di TradingView:</p>
          <p>1. Pilih tool &quot;Anchored VWAP&quot; dari toolbar kiri</p>
          <p>2. Klik pada titik swing high (downtrend) / swing low (uptrend)</p>
          <p>3. VWAP terhitung dari titik tersebut ke kanan</p>
          <p className="text-slate-600 mt-2">// Cara setup Volume Profile:</p>
          <p>1. Chart → Indicators → Built-ins → &quot;Volume Profile&quot;</p>
          <p>2. Pilih &quot;Visible Range&quot; untuk auto-update</p>
          <p>3. Setting: Row Size = 100-150, Value Area Volume = 70%</p>
          <p className="text-slate-600 mt-2">// Cara setup SMC (LuxAlgo):</p>
          <p>1. Indicators → Search &quot;LuxAlgo&quot; → &quot;Smart Money Concepts&quot;</p>
          <p>2. Enable: Swing Highs/Lows, BOS, ChoCH, OB, FVG</p>
          <p>3. OB Lookback: 20, Swing Length: 10</p>
        </div>
      </section>

      <section id="setups" className="scroll-mt-20 border-b border-white/[0.05] py-10">
        <Eyebrow>Bagian 06</Eyebrow>
        <H2>Setup Trading — Template Siap Pakai</H2>
        <SetupCard
          title="📈 LONG — Bullish BOS Continuation (Paling Sering)"
          badges={[{ label: 'Win Rate ~65%', tone: 'emerald' }, { label: 'R:R 1:3', tone: 'amber' }]}
          rows={[
            { key: 'Kondisi', value: 'H4 uptrend. BOS bullish terkonfirmasi di H1.' },
            { key: 'Tunggu', value: 'Pullback ke Bullish OB terakhir di H1 yang bertepatan dengan POC atau VAL Volume Profile.' },
            { key: 'Waktu', value: 'London KZ (08-11 WIB) atau NY AM KZ (19:30-22 WIB)', tone: 'gold' },
            { key: 'Konfirmasi OF', value: 'CVD mulai naik saat harga di zona OB. Delta bar positif muncul.' },
            { key: 'Entry', value: 'Limit order di tepi atas OB ATAU market setelah M5 candle bullish close di atas midpoint OB.' },
            { key: 'Stop Loss', value: '5-10 pips di bawah low OB (untuk Gold: 8-12 poin)', tone: 'bear' },
            { key: 'TP 1 (50%)', value: 'Swing High sebelumnya / VAH Volume Profile', tone: 'bull' },
            { key: 'TP 2 (50%)', value: 'Liquidity pool berikutnya / LVN terdekat di atas', tone: 'bull' },
            { key: 'Invalidasi', value: 'Candle H1 close di bawah keseluruhan OB → batalkan setup', tone: 'bear' },
          ]}
        />
        <SetupCard
          title="⚡ REVERSAL — SSL Grab lalu Long (High R:R)"
          badges={[{ label: 'Win Rate ~55%', tone: 'amber' }, { label: 'R:R 1:5+', tone: 'cyan' }]}
          rows={[
            { key: 'Kondisi', value: 'Harga sideways / pullback panjang. Ada Equal Lows jelas di chart.' },
            { key: 'Pola', value: 'Harga spike ke bawah Equal Lows (ambil SSL) dengan wick panjang + volume spike → langsung berbalik naik.' },
            { key: 'Konfirmasi', value: 'M5 ChoCH muncul setelah grab. CVD mulai positif. Candle masuk kembali di atas level Equal Lows.' },
            { key: 'Entry', value: 'Market order saat M5 candle pertama close kembali di atas SSL level.' },
            { key: 'Stop Loss', value: 'Di bawah wick liquidity grab (tightest SL)', tone: 'bear' },
            { key: 'Target', value: 'BSL (Buy Side Liquidity) di atas — Equal Highs atau previous swing high', tone: 'bull' },
          ]}
        />
        <SetupCard
          title="🎯 PRECISION — FVG + 0.62-0.79 Fib (ICT Style)"
          badges={[{ label: 'Win Rate ~60%', tone: 'emerald' }, { label: 'R:R 1:4', tone: 'amber' }]}
          rows={[
            { key: 'Kondisi', value: 'Setelah impulsive move naik, harga retrace. FVG bullish terbentuk di atas VWAP.' },
            { key: 'Setup', value: 'Gambar Fibonacci dari swing low ke swing high. Cari FVG di antara level 0.62 dan 0.79 Fib.' },
            { key: 'Konfirmasi', value: 'Harga menyentuh FVG selama Kill Zone. CVD tidak bikin lower low baru (divergence). Volume turun saat retrace.' },
            { key: 'Entry', value: 'Limit order di midpoint FVG atau tepi bawah FVG.' },
            { key: 'Stop Loss', value: 'Di bawah FVG (3-5 pips/poin clearance)', tone: 'bear' },
            { key: 'Target', value: '-0.5 external Fib extension / Previous High / LVN di atas', tone: 'bull' },
          ]}
        />
      </section>

      <section id="filosofi" className="scroll-mt-20 border-b border-white/[0.05] py-10">
        <Eyebrow>Filosofi</Eyebrow>
        <H2>Filosofi Trading Institusional</H2>
        <Lead>Sebelum belajar alat, pahami dulu cara berpikir yang benar. Retail trader kalah bukan karena kurang indikator — tapi karena tidak memahami dari mana harga benar-benar bergerak.</Lead>
        <HBox>
          <strong className="text-amber-300">&ldquo;Harga bergerak bukan karena indikator — tapi karena keputusan order besar dari institusi, bank, dan fund manager yang meninggalkan jejak di volume.&rdquo;</strong>
        </HBox>
        <div className="grid md:grid-cols-3 gap-4">
          <Card accent="gold" title="🏛️ Siapa yang menggerakkan pasar?">
            Institusi (bank, hedge fund, market maker) menempatkan order ratusan juta dolar. Mereka tidak bisa masuk
            sekaligus — mereka butuh zona harga untuk mengakumulasi posisi secara bertahap.
          </Card>
          <Card accent="blue" title="📍 Di mana mereka masuk?">
            Di level harga yang punya <strong className="text-slate-200">value</strong> — zona Supply &amp; Demand, POC
            Volume Profile, dan area dengan order block dari pergerakan impulsif sebelumnya.
          </Card>
          <Card accent="teal" title="🔍 Bagaimana kita tahu?">
            Melalui jejak yang mereka tinggalkan: volume cluster, delta order flow, DOM absorption — inilah alat yang
            kita pakai untuk membaca &ldquo;sidik jari&rdquo; institusi.
          </Card>
        </div>
        <H3>Tiga lapisan analisis</H3>
        <StepList
          steps={[
            { title: 'Konteks Makro (Timeframe Besar)', body: 'H4, Daily, Weekly — tentukan apakah pasar sedang dalam tren besar, distribusi, atau akumulasi. Jangan pernah trade melawan tren besar kecuali ada sinyal reversal yang sangat kuat.' },
            { title: 'Identifikasi Zona (Timeframe Menengah)', body: 'H1, M30 — tandai Supply/Demand zone, level POC Volume Profile, dan struktur pasar (HH/HL atau sebaliknya). Di sinilah kamu menunggu harga.' },
            { title: 'Konfirmasi & Eksekusi (Timeframe Kecil)', body: 'M5, M1 — saat harga tiba di zona, buka Order Flow dan DOM. Cari konfirmasi absorption atau delta shift sebelum masuk. Inilah perbedaan trader profesional dengan amatir.' },
          ]}
        />
      </section>

      <section id="aplikasi" className="scroll-mt-20 border-b border-white/[0.05] py-10">
        <Eyebrow>Aplikasi</Eyebrow>
        <H2>Aplikasi &amp; Tools yang Dibutuhkan</H2>
        <Lead>Pilih platform yang menyediakan data level 2, order flow, dan volume profile secara real-time.</Lead>
        <DataTable
          head={['Platform', 'Keunggulan', 'Fitur Kunci', 'Biaya', 'Cocok untuk']}
          rows={[
            [<strong className="text-slate-200">Sierra Chart</strong>, 'Terbaik untuk order flow & footprint', 'Footprint, Bid/Ask Volume, DOM, VP', '~$30/bln', 'Futures, Forex'],
            [<strong className="text-slate-200">Bookmap</strong>, 'Visualisasi DOM terbaik (heatmap)', 'Liquidity Heatmap, DOM Replay', '$89–249/bln', 'Futures, Crypto'],
            [<strong className="text-slate-200">TradingView Pro+</strong>, 'Accessible, chart terlengkap', 'Volume Profile, VWAP, Multi-chart', '$59/bln', 'Semua pair'],
            [<strong className="text-slate-200">Ninjatrader 8</strong>, 'Order flow + automate', 'Footprint, Market Depth, Replay', 'Free (lifetime $1099)', 'Futures'],
            [<strong className="text-slate-200">Quantower</strong>, 'All-in-one, modern UI', 'Cluster chart, DOM, VP, TPO', 'Free–$50/bln', 'Futures, Crypto'],
            [<strong className="text-slate-200">MT5 + Indicator</strong>, 'Paling umum dipakai broker', 'VP (plugin), VWAP custom', 'Free (broker)', 'Forex, Gold'],
          ]}
        />
        <Alert tone="info">
          <strong>Rekomendasi untuk Gold (XAUUSD):</strong> Gunakan <strong>TradingView Pro+</strong> untuk analisis chart
          utama (VP + VWAP + S&amp;D), kombinasikan dengan <strong>Bookmap</strong> atau <strong>Sierra Chart</strong> untuk
          order flow dan DOM saat intraday. Jika pakai MT5, pasang indikator Volume Profile dan VWAP dari Market.
        </Alert>
        <H3>Setup layar yang disarankan</H3>
        <div className="grid md:grid-cols-2 gap-4">
          <Card accent="green" title="Monitor Kiri — Analisis">
            <BulletList
              items={[
                <><strong className="text-slate-200">H4/Daily</strong> — konteks &amp; bias</>,
                <><strong className="text-slate-200">H1</strong> — Supply/Demand zone</>,
                <><strong className="text-slate-200">Volume Profile (Visible Range)</strong></>,
                <><strong className="text-slate-200">VWAP + Anchored VWAP</strong></>,
              ]}
            />
          </Card>
          <Card accent="red" title="Monitor Kanan — Eksekusi">
            <BulletList
              items={[
                <><strong className="text-slate-200">M5/M1</strong> — entry timeframe</>,
                <><strong className="text-slate-200">Footprint/Order Flow</strong></>,
                <><strong className="text-slate-200">DOM / Level 2</strong></>,
                <><strong className="text-slate-200">Time &amp; Sales (Tape)</strong></>,
              ]}
            />
          </Card>
        </div>
      </section>

      <section id="vp" className="scroll-mt-20 border-b border-white/[0.05] py-10">
        <Eyebrow>Volume Profile</Eyebrow>
        <H2>Volume Profile — Peta Nilai Pasar</H2>
        <Lead>Volume Profile memperlihatkan di level harga mana volume terbesar terjadi. Ini adalah X-ray pasar — menunjukkan di mana institusi paling aktif bertransaksi.</Lead>

        <div className="rounded-xl bg-[#131921] border border-white/[0.07] overflow-hidden my-5 font-mono text-xs">
          <div className="grid grid-cols-[100px_1fr_80px] gap-0 px-4 py-2.5 bg-[#1e2330] border-b border-white/[0.07] text-[10px] uppercase tracking-wider text-slate-500">
            <span>Harga</span>
            <span className="pl-3">Volume Distribution</span>
            <span className="text-right">Tipe</span>
          </div>
          <div className="grid grid-cols-[100px_1fr_80px] gap-0 px-4 py-2 border-b border-white/[0.03] bg-rose-500/[0.06]">
            <span className="font-bold text-slate-100">2420</span>
            <div className="px-3"><div className="h-2.5 rounded bg-rose-500/50" style={{ width: '35%' }} /></div>
            <span className="text-right text-rose-400">Supply</span>
          </div>
          <div className="grid grid-cols-[100px_1fr_80px] gap-0 px-4 py-2 border-b border-white/[0.03] bg-rose-500/[0.06]">
            <span className="font-bold text-slate-100">2415</span>
            <div className="px-3"><div className="h-2.5 rounded bg-rose-500/50" style={{ width: '22%' }} /></div>
            <span className="text-right text-rose-400">HVN</span>
          </div>
          <div className="grid grid-cols-[100px_1fr_80px] gap-0 px-4 py-2 border-b border-white/[0.03]">
            <span className="font-bold text-slate-100">2408</span>
            <div className="px-3"><div className="h-2.5 rounded bg-rose-500/50" style={{ width: '8%' }} /></div>
            <span className="text-right text-slate-500">LVN</span>
          </div>
          <div className="grid grid-cols-[100px_1fr_80px] gap-0 px-4 py-2 bg-amber-400/10 border-y border-amber-500/30">
            <span className="font-bold text-amber-300">2398 ★</span>
            <div className="px-3"><div className="h-2.5 rounded bg-amber-400" style={{ width: '100%' }} /></div>
            <span className="text-right text-amber-300">POC</span>
          </div>
          <div className="grid grid-cols-[100px_1fr_80px] gap-0 px-4 py-2 border-b border-white/[0.03]">
            <span className="font-bold text-slate-100">2390</span>
            <div className="px-3"><div className="h-2.5 rounded bg-emerald-500/50" style={{ width: '9%' }} /></div>
            <span className="text-right text-slate-500">LVN</span>
          </div>
          <div className="grid grid-cols-[100px_1fr_80px] gap-0 px-4 py-2 border-b border-white/[0.03] bg-emerald-500/[0.06]">
            <span className="font-bold text-slate-100">2385</span>
            <div className="px-3"><div className="h-2.5 rounded bg-emerald-500/50" style={{ width: '55%' }} /></div>
            <span className="text-right text-emerald-400">HVN</span>
          </div>
          <div className="grid grid-cols-[100px_1fr_80px] gap-0 px-4 py-2 bg-emerald-500/[0.06]">
            <span className="font-bold text-slate-100">2378</span>
            <div className="px-3"><div className="h-2.5 rounded bg-emerald-500/50" style={{ width: '28%' }} /></div>
            <span className="text-right text-emerald-400">Demand</span>
          </div>
        </div>
        <p className="text-xs text-slate-600 -mt-3 mb-6">Ilustrasi Volume Profile XAUUSD — bukan data live</p>

        <div className="grid md:grid-cols-2 gap-4">
          <Card accent="gold" title="POC — Point of Control">
            Level harga dengan volume tertinggi. Harga selalu tertarik kembali ke POC seperti magnet. Gunakan sebagai
            target profit dan area re-entry.{' '}
            <strong className="text-slate-200">Saat harga jauh dari POC → ekspektasi pull-back.</strong>
          </Card>
          <Card accent="blue" title="Value Area (VA)">
            70% dari total volume terjadi di dalam Value Area. <strong className="text-slate-200">VAH</strong> (Value Area High) =
            resistance. <strong className="text-slate-200">VAL</strong> (Value Area Low) = support. Harga di luar VA cenderung
            balik ke dalam.
          </Card>
          <Card accent="red" title="LVN — Low Volume Node">
            Area dengan sedikit volume — harga bergerak <em>sangat cepat</em> melewatinya. Gunakan sebagai area target
            keuntungan cepat dan tempat stop loss di luar LVN.
          </Card>
          <Card accent="green" title="HVN — High Volume Node">
            Area dengan volume besar — harga cenderung konsolidasi dan lambat. Hindari menarget level HVN sebagai exit
            karena momentum akan berhenti.
          </Card>
        </div>

        <H3>Tipe Volume Profile &amp; Penggunaannya</H3>
        <StepList
          steps={[
            { title: 'Visible Range VP (VRVP)', body: 'Hitung volume untuk rentang harga yang terlihat di layar. Paling dinamis — berubah saat scroll chart. Gunakan untuk analisis kontekstual.' },
            { title: 'Session VP', body: 'Hitung volume per sesi trading (Asia, London, New York). Sangat berguna untuk Gold — tiap sesi punya karakter berbeda. POC harian sesi sebelumnya sering jadi magnet sesi berikutnya.' },
            { title: 'Fixed Range VP', body: 'Kamu tentukan sendiri rentang harganya — misalnya dari swing high ke swing low terakhir. Ideal untuk mengidentifikasi di mana akumulasi terjadi dalam satu fase pergerakan.' },
            { title: 'Composite VP (Weekly/Monthly)', body: 'Gabungan volume dari beberapa hari/minggu/bulan. Menunjukkan level jangka panjang yang sangat kuat. POC Weekly sering menjadi support/resistance selama berminggu-minggu.' },
          ]}
        />
        <Alert tone="success">
          <strong>Strategi Emas:</strong> Saat harga break di atas Value Area High dengan volume tinggi → tunggu retest
          VAH yang menjadi support baru (biasanya 1–3 candle) → entry dengan target POC baru atau VAH sesi sebelumnya.
        </Alert>
      </section>

      <section id="of" className="scroll-mt-20 border-b border-white/[0.05] py-10">
        <Eyebrow>Order Flow</Eyebrow>
        <H2>Order Flow — Membaca Niat Pasar</H2>
        <Lead>Order Flow adalah cara paling akurat untuk melihat apakah buyer atau seller yang lebih agresif saat ini — real time, candle per candle.</Lead>
        <HBox>
          <strong className="text-amber-300">Aturan dasar Order Flow:</strong> Market order adalah serangan — limit order
          adalah pertahanan. Saat banyak market buy → buyer agresif. Saat ada dinding sell limit yang menyerap semua
          serangan → seller sedang bertahan kuat di level itu.
        </HBox>
        <H3>Footprint Chart — cara membacanya</H3>
        <p className="text-slate-400 text-sm mb-4">
          Setiap candle dibagi menjadi level harga kecil. Di tiap level terlihat:{' '}
          <strong className="text-slate-200">Bid volume × Ask volume</strong>. Dari sini kita bisa membaca cerita di dalam
          sebuah candle.
        </p>
        <div className="grid md:grid-cols-2 gap-4">
          <Card accent="green" title="Pola Bullish">
            <BulletList
              items={[
                <><strong className="text-slate-200">Delta positif besar</strong> — lebih banyak market buy dari sell</>,
                <><strong className="text-slate-200">Absorption di area support</strong> — seller menjual tapi harga tidak turun</>,
                <><strong className="text-slate-200">Unfinished auction (bawah)</strong> — POC candle di bawah</>,
                <><strong className="text-slate-200">High volume di low candle</strong> — institusi akumulasi di bawah</>,
                <><strong className="text-slate-200">Delta divergence</strong> — harga turun tapi delta naik → reversal segera</>,
              ]}
            />
          </Card>
          <Card accent="red" title="Pola Bearish">
            <BulletList
              items={[
                <><strong className="text-slate-200">Delta negatif besar</strong> — lebih banyak market sell</>,
                <><strong className="text-slate-200">Absorption di area resistance</strong> — buyer terus beli tapi harga tidak naik</>,
                <><strong className="text-slate-200">Unfinished auction (atas)</strong> — POC di atas, ekspektasi turun</>,
                <><strong className="text-slate-200">High volume di high candle</strong> — distribusi oleh institusi</>,
                <><strong className="text-slate-200">Exhaustion sell</strong> — volume jual melonjak tapi harga tidak mau turun lagi</>,
              ]}
            />
          </Card>
        </div>
        <H3>Delta — indikator terpenting order flow</H3>
        <div className="grid md:grid-cols-3 gap-4">
          <Card accent="purple" title="Cumulative Delta">
            Jumlah total (buy market order − sell market order) sepanjang sesi. Jika harga naik tapi cumulative delta
            turun → <strong className="text-slate-200">divergence bearish, hati-hati.</strong>
          </Card>
          <Card accent="orange" title="Delta per Candle">
            Delta di setiap candle. Candle besar naik dengan delta negatif? Itu bearish engulfing tersembunyi — seller
            mengontrol meski candle terlihat bullish.
          </Card>
          <Card accent="teal" title="Delta Divergence">
            Pola terkuat: harga bikin Lower Low baru tapi delta bikin Higher Low → buyer menyerap agresif → reversal
            bullish segera. Dan sebaliknya.
          </Card>
        </div>
        <H3>DOM (Depth of Market) — cara membaca antrian order</H3>
        <Card accent="gold" title="Apa yang perlu diperhatikan di DOM">
          <BulletList
            items={[
              <><strong className="text-slate-200">Stacked bids/asks</strong> — banyak order di satu sisi = tembok support/resistance kuat</>,
              <><strong className="text-slate-200">Refreshing wall</strong> — dinding order yang terus diisi ulang = iceberg order = institusi menyembunyikan posisi besar</>,
              <><strong className="text-slate-200">Spoofing</strong> — order besar yang muncul lalu hilang tanpa di-fill = manipulasi, jangan ikuti</>,
              <><strong className="text-slate-200">DOM pull</strong> — tiba-tiba order di satu sisi ditarik semua → harga akan bergerak cepat</>,
              <><strong className="text-slate-200">Imbalance bids vs asks</strong> — rasio 70:30 ke salah satu sisi → bias arah jangka pendek</>,
            ]}
          />
        </Card>
        <Alert tone="warn">
          <strong>Peringatan untuk Forex &amp; Gold:</strong> DOM di Forex bukan centralized — tiap broker punya likuiditas
          berbeda. DOM paling akurat untuk Futures (CME Gold = GC). Untuk XAUUSD gunakan footprint + cumulative delta
          sebagai pengganti, dan DOM sebagai konfirmasi sekunder.
        </Alert>
      </section>

      <section id="sd" className="scroll-mt-20 border-b border-white/[0.05] py-10">
        <Eyebrow>Supply &amp; Demand</Eyebrow>
        <H2>Supply &amp; Demand — Fondasi Pergerakan Harga</H2>
        <Lead>Supply &amp; Demand adalah versi lebih akurat dari Support/Resistance konvensional. Bukan sekadar level harga, tapi zona di mana order institusional masih menggantung.</Lead>
        <H3>Cara mengidentifikasi zona S&amp;D yang valid</H3>
        <StepList
          steps={[
            { title: 'Cari Base (Konsolidasi) sebelum Impulsive Move', body: 'Zona S&D terbentuk ketika ada area konsolidasi (2–5 candle kecil) yang diikuti pergerakan impulsif kuat. Base = tempat institusi memasang order.' },
            { title: 'Identifikasi Tipe Zona', body: 'RBR (Rally-Base-Rally) = Demand dalam uptrend. DBD (Drop-Base-Drop) = Supply dalam downtrend. RBD = Supply reversal. DBR = Demand reversal. Zona reversal biasanya lebih kuat.' },
            { title: 'Validasi Kualitas Zona', body: 'Zona kuat: (1) Departure kuat, (2) Belum pernah di-retrace, (3) Volume spike saat terbentuk, (4) Berkorelasi dengan POC atau level Volume Profile.' },
            { title: 'Tunggu Harga Kembali ke Zona', body: 'Jangan kejar harga. Tandai zona, pasang alert, tunggu. Retest pertama biasanya paling kuat — baru aktifkan konfirmasi order flow sebelum entry.' },
            { title: 'Konfirmasi dengan Order Flow', body: 'Saat harga masuk zona Demand → cek footprint: absorption? delta mulai positif? DOM bid stacking? Masuk saat 2 dari 3 konfirmasi terpenuhi.' },
          ]}
        />
        <div className="grid md:grid-cols-2 gap-4">
          <Card accent="green" title="✅ Zona S&D Berkualitas Tinggi">
            <BulletList
              items={[
                <><strong className="text-slate-200">Departure candle besar</strong> (body 60%+ dari range)</>,
                <><strong className="text-slate-200">Volume spike</strong> saat departure</>,
                <>Zona <strong className="text-slate-200">belum pernah di-retrace</strong></>,
                <>Bertepatan dengan <strong className="text-slate-200">POC atau VAH/VAL</strong></>,
                <>Terbentuk di area <strong className="text-slate-200">round number</strong> (2400, 2350)</>,
                <><strong className="text-slate-200">Zona dari timeframe lebih tinggi</strong> (lebih kuat)</>,
              ]}
            />
          </Card>
          <Card accent="red" title="❌ Zona S&D yang Lemah / Hindari">
            <BulletList
              items={[
                <>Sudah pernah di-retrace <strong className="text-slate-200">3+ kali</strong> (habis)</>,
                <>Departure lemah, <strong className="text-slate-200">candle kecil-kecil</strong></>,
                <>Volume <strong className="text-slate-200">rendah</strong> saat zona terbentuk</>,
                <><strong className="text-slate-200">Zona terlalu lebar</strong> (di atas 20 pips untuk Gold)</>,
                <>Berlawanan dengan <strong className="text-slate-200">tren timeframe lebih tinggi</strong></>,
                <><strong className="text-slate-200">Tidak ada konfluensi</strong> dengan alat lain</>,
              ]}
            />
          </Card>
        </div>
      </section>

      <section id="gold" className="scroll-mt-20 border-b border-white/[0.05] py-10">
        <Eyebrow>Gold Setup</Eyebrow>
        <H2>Setup Khusus Gold (XAUUSD)</H2>
        <Lead>Gold memiliki karakteristik unik — volatil, dipengaruhi oleh sesi London dan New York, dan sangat sensitif terhadap sentimen dolar AS dan berita geopolitik.</Lead>
        <div className="grid md:grid-cols-3 gap-4">
          <Card accent="purple" title="Sesi Terpenting">
            London (08:00–17:00 WIB) dan New York (15:00–24:00 WIB) adalah sesi paling aktif. Overlap London-NY
            (15:00–17:00 WIB) = volatilitas tertinggi. Hindari hold posisi besar saat sesi Asia.
          </Card>
          <Card accent="orange" title="Korelasi Penting">
            Gold bergerak <em>berlawanan</em> dengan DXY (Dollar Index). Jika DXY naik kuat → Gold cenderung turun, dan
            sebaliknya. Selalu cek DXY H1 sebelum trade Gold.
          </Card>
          <Card accent="gold" title="Level Psikologis">
            Round number 2300, 2350, 2400, 2450 sangat penting. Institusi sering menarget dan memantul di angka bulat
            ratusan. Volume Profile biasanya menunjukkan POC kuat di sekitar level ini.
          </Card>
        </div>
        <div className="flex h-9 rounded-lg overflow-hidden border border-white/[0.07] my-6 font-mono text-[10px]">
          <span className="flex items-center justify-center flex-[0.25] bg-purple-500/20 text-purple-300">ASIA 00:00–08:00</span>
          <span className="flex items-center justify-center flex-[0.35] bg-sky-500/20 text-sky-300">LONDON 08:00–17:00</span>
          <span className="flex items-center justify-center flex-[0.25] bg-amber-400/20 text-amber-300">NEW YORK 15:00–24:00</span>
          <span className="flex items-center justify-center flex-[0.15] bg-white/[0.03] text-slate-500">TUTUP</span>
        </div>
        <p className="text-[11px] text-slate-600 -mt-4 mb-6">Waktu WIB (UTC+7) · Gold paling volatile di overlap London-NY (15:00–17:00 WIB)</p>

        <SetupCard
          title="📈 LONG — Demand Retest (Paling Sering)"
          badges={[{ label: 'High Probability', tone: 'emerald' }, { label: 'Trending Market', tone: 'amber' }]}
          rows={[
            { key: 'Kondisi', value: 'Uptrend H4/Daily. Higher Highs & Higher Lows masih terjaga.' },
            { key: 'Zona Tunggu', value: 'Demand zone H1 yang bertepatan dengan POC Volume Profile Daily', tone: 'gold' },
            { key: 'Konfirmasi', value: 'Absorption di footprint + delta positif + DOM bid stacking' },
            { key: 'Entry', value: 'Limit order di tepi atas zona Demand (lebih aman) atau market setelah konfirmasi candle M5' },
            { key: 'Stop Loss', value: '10–15 pips di bawah zona Demand (di bawah LVN terdekat)', tone: 'bear' },
            { key: 'Target 1', value: 'POC sesi sebelumnya / VAH terdekat', tone: 'bull' },
            { key: 'Target 2', value: 'Swing High terakhir / LVN berikutnya', tone: 'bull' },
            { key: 'R:R Minimum', value: '1:2 (idealnya 1:3)', tone: 'gold' },
          ]}
        />
        <SetupCard
          title="⚡ FADE — London Fake Breakout (Wyckoff)"
          badges={[{ label: 'Intraday', tone: 'cyan' }, { label: 'Counter-trend', tone: 'rose' }]}
          rows={[
            { key: 'Kondisi', value: 'London buka, harga spike ke luar High/Low Asian session dengan volume tipis' },
            { key: 'Tanda', value: 'Volume rendah saat spike, delta tidak mendukung arah, DOM menunjukkan absorption di ekstrem', tone: 'gold' },
            { key: 'Entry', value: 'Saat candle M5 reversal terbentuk kembali dalam Asian range + konfirmasi order flow' },
            { key: 'Stop Loss', value: 'Di atas/bawah wick yang terbentuk (5–8 pips)', tone: 'bear' },
            { key: 'Target', value: 'POC Asian session / tengah range Asia', tone: 'bull' },
          ]}
        />
        <SetupCard
          title="🚀 MOMENTUM — NY Open Continuation"
          badges={[{ label: 'High Volatility', tone: 'amber' }, { label: 'Trending', tone: 'emerald' }]}
          rows={[
            { key: 'Kondisi', value: 'London sudah membentuk arah, NY open (21:30 WIB) membentuk pullback ke area VWAP' },
            { key: 'Tanda', value: 'Harga retrace ke VWAP/Anchored VWAP yang bertepatan dengan Demand atau POC London', tone: 'gold' },
            { key: 'Konfirmasi', value: 'Volume naik saat bounce dari VWAP + delta positif kembali + cumulative delta tidak lebih rendah' },
            { key: 'Target', value: 'London High (atau Low untuk short) + extension 1.272 / 1.618 Fibonacci', tone: 'bull' },
          ]}
        />
        <Alert tone="danger">
          <strong>Hindari trading Gold saat:</strong> Rilis NFP, CPI, FOMC, Powell speech — volatilitas ekstrem tanpa
          pola. Tunggu 30–60 menit setelah berita besar baru analisa kembali. Cek kalender ekonomi setiap hari.
        </Alert>
      </section>

      <section id="workflow" className="scroll-mt-20 border-b border-white/[0.05] py-10">
        <Eyebrow>Workflow</Eyebrow>
        <H2>Workflow Harian — Rutinitas Trader Profesional</H2>
        <Lead>Trader profesional bukan yang paling banyak trade — tapi yang paling disiplin dalam prosesnya.</Lead>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <H3>🌅 Pagi (Sebelum Sesi London)</H3>
            <StepList
              steps={[
                { title: 'Baca konteks makro (10 menit)', body: 'Cek berita semalam, DXY arah, sentimen pasar umum (risk-on/risk-off). Apakah ada berita besar hari ini?' },
                { title: 'Analisis Daily & H4 (15 menit)', body: 'Update struktur pasar: apakah masih uptrend? Tandai zona Supply/Demand baru. Update Volume Profile Weekly/Daily.' },
                { title: 'Rencana trading hari ini (10 menit)', body: 'Tentukan: (1) Bias directional, (2) Level yang diwatch, (3) Kondisi yang harus terpenuhi sebelum entry.' },
              ]}
            />
          </div>
          <div>
            <H3>🎯 Intraday (Selama Sesi Aktif)</H3>
            <StepList
              steps={[
                { title: 'Monitor dengan sabar', body: 'Jangan buka banyak chart sekaligus. Fokus pada 1–2 pair yang sudah dianalisa. Tunggu harga mendekati zona rencana.' },
                { title: 'Aktivasi order flow saat mendekati zona', body: 'Baru buka footprint/DOM saat harga 5–10 pips dari zona. Jangan terus-menerus menatap DOM — bikin bias.' },
                { title: 'Entry atau skip', body: 'Jika tidak ada konfirmasi order flow di zona → skip trade. No setup = no trade. Ini disiplin terpenting.' },
              ]}
            />
          </div>
        </div>
        <H3>📓 Journal &amp; Review (30 menit)</H3>
        <Card accent="gold" title="Journaling adalah perbedaan terbesar antara trader yang berkembang dan yang stagnan">
          <BulletList
            items={[
              <><strong className="text-slate-200">Screenshot chart</strong> saat entry, exit, dan sesudahnya</>,
              <><strong className="text-slate-200">Mengapa masuk?</strong> Alasan setup dan semua konfirmasi yang ada</>,
              <><strong className="text-slate-200">Apa yang terjadi?</strong> Apakah sesuai rencana?</>,
              <><strong className="text-slate-200">Apa yang bisa diperbaiki?</strong> Timing? Sizing? Zona yang salah?</>,
              <><strong className="text-slate-200">Emosi saat trade?</strong> FOMO? Takut? Overconfident?</>,
            ]}
          />
        </Card>
      </section>

      <section id="checklist" className="scroll-mt-20 border-b border-white/[0.05] py-10">
        <Eyebrow>Checklist</Eyebrow>
        <H2>Pre-Trade Checklist</H2>
        <Lead>Gunakan checklist ini sebelum setiap trade. Centang semua item — jika ada yang tidak terpenuhi, pertimbangkan untuk skip trade tersebut.</Lead>
        <CheckList
          items={SMC_CHECKLIST}
          onVerdict={(n, total) => {
            if (n === total) return '✅ Setup premium — semua konfluensi terpenuhi. Eksekusi dengan disiplin.';
            if (n >= 9) return '⚡ Setup kuat — pertimbangkan item yang belum tercentang sebelum masuk.';
            if (n >= 6) return '⚠️ Setup cukup tapi banyak faktor belum terpenuhi — pertimbangkan untuk skip.';
            return n > 0 ? '❌ Terlalu sedikit konfirmasi — skip trade ini, tunggu setup lebih baik.' : '';
          }}
        />
        <CheckList
          items={PRE_TRADE_CHECKLIST}
          accent="amber"
          onVerdict={(n, total) => {
            if (n === total) return '✅ Semua konfirmasi terpenuhi — setup siap dieksekusi dengan disiplin.';
            if (n >= 7) return '⚡ Setup cukup kuat, tapi pertimbangkan kembali item yang belum tercentang.';
            if (n >= 4) return '⚠️ Setup masih lemah — tunggu lebih banyak konfirmasi atau skip trade ini.';
            return n > 0 ? '❌ Terlalu banyak konfirmasi yang kurang — skip trade ini.' : '';
          }}
        />
      </section>

      <section id="risk" className="scroll-mt-20 py-10">
        <Eyebrow>Risk Management</Eyebrow>
        <H2>Risk Management — Bertahan untuk Profit</H2>
        <Lead>Trader terbaik di dunia bukan yang paling sering benar — tapi yang paling sedikit rugi saat salah. Manajemen risiko adalah fondasi dari segalanya.</Lead>
        <HBox>
          <strong className="text-amber-300">&ldquo;Kamu tidak bisa mengontrol apakah trade akan profit — tapi kamu 100% mengontrol berapa besar kamu rugi.&rdquo;</strong>
        </HBox>
        <div className="grid md:grid-cols-3 gap-4">
          <Card accent="red" title="Risiko per Trade">
            Maksimum <strong className="text-slate-200">1–2% dari total akun</strong> per trade. Akun $1000 → risiko maksimal
            $10–20 per trade. Ini bukan soal lot size, tapi soal berapa uang yang kamu rela hilang.
          </Card>
          <Card accent="gold" title="R:R Minimum">
            Selalu target minimum <strong className="text-slate-200">1:2</strong> (lebih baik 1:3). Dengan win rate 40% saja,
            R:R 1:3 masih profitable.
          </Card>
          <Card accent="blue" title="Daily Loss Limit">
            Tetapkan batas rugi harian: jika sudah rugi <strong className="text-slate-200">3–5% dari akun</strong> dalam sehari →
            berhenti trading. Jangan balas dendam pada market.
          </Card>
        </div>
        <H3>Kalkulasi Posisi Size (Position Sizing)</H3>
        <div className="rounded-xl bg-[#131921] border border-white/[0.07] p-5 font-mono text-xs text-slate-400 leading-relaxed overflow-x-auto">
          <p className="text-slate-600">// Formula Position Sizing untuk Gold (XAUUSD)</p>
          <p><span className="text-amber-300">Modal Akun</span> = $10,000</p>
          <p><span className="text-amber-300">Risk per trade</span> = 1% → <span className="text-emerald-400">$100</span></p>
          <p><span className="text-amber-300">Stop Loss</span> = 15 pips (15 poin pada Gold)</p>
          <p className="text-slate-600 mt-2">// Nilai 1 pip Gold per 0.01 lot ≈ $0.1</p>
          <p><span className="text-amber-300">Lot Size</span> = Risk / (SL × Nilai per pip)</p>
          <p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;= $100 / (15 × $10 per pip per 1 lot)</p>
          <p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;= $100 / $150</p>
          <p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;= <span className="text-emerald-400">0.67 lot</span> (bulatkan ke 0.65 lot)</p>
          <p className="text-slate-600 mt-2">// Untuk akun mini ($1000):</p>
          <p><span className="text-amber-300">Risk per trade</span> = 1% → <span className="text-emerald-400">$10</span></p>
          <p><span className="text-amber-300">Lot Size</span> = $10 / $150 = <span className="text-emerald-400">0.07 lot</span></p>
        </div>
        <H3>Aturan Psikologi Trading</H3>
        <BulletList
          items={[
            <><strong className="text-slate-200">Tidak ada trade karena FOMO</strong> — jika ragu, tidak masuk. Market selalu ada peluang besok.</>,
            <><strong className="text-slate-200">Tidak ada revenge trading</strong> — setelah stop out, istirahat minimal 30 menit sebelum analisa ulang.</>,
            <><strong className="text-slate-200">Trade sesuai rencana, bukan emosi</strong> — jika setup berubah setelah entry, exit sesuai rencana awal.</>,
            <><strong className="text-slate-200">Partial profit is fine</strong> — close 50% posisi di target 1, trailing stop sisanya ke target 2.</>,
            <><strong className="text-slate-200">Konsistensi di atas segalanya</strong> — 1 trade dengan R:R baik lebih baik dari 10 trade asal-asalan.</>,
          ]}
        />
        <Alert tone="success">
          <strong>Target realistis untuk retail trader:</strong> Win rate 40–55% dengan R:R rata-rata 1:2 sudah
          menghasilkan profit konsisten jangka panjang. Fokus bukan pada menang setiap trade, tapi pada{' '}
          <em>kualitas eksekusi setup</em>.
        </Alert>
      </section>

      <p className="text-center text-xs text-slate-600 py-6">
        Panduan ini untuk tujuan edukasi. Seluruh trading mengandung risiko kerugian. Selalu gunakan demo account
        sebelum trading dengan uang nyata.
      </p>
    </div>
  );
}