import React, { useState, useMemo, useEffect } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, ReferenceLine, AreaChart, Area
} from 'recharts';
import {
  Calculator, TrendingUp, ShieldAlert, Settings, PieChart, Activity, Lock, ArrowRight, DollarSign, Target, Percent, RefreshCcw, AlertTriangle, TrendingDown, Info, Layers
} from 'lucide-react';

export default function TradingSuperApp() {
  const [activeTab, setActiveTab] = useState('lot-calculator');

  // Global State (Persisted across tabs for better UX)
  const [globalBalance, setGlobalBalance] = useState(3000);
  const [pipValue, setPipValue] = useState(10); // Standard Cent = 10, Standard USD = 10

  // === TAB 1: Lot Calculator State ===
  const [riskPercent, setRiskPercent] = useState(2);
  const [slPips, setSlPips] = useState(50);
  const [rrRatio, setRrRatio] = useState(2);

  // === TAB 2: Compounding Planner State ===
  const [targetBalance, setTargetBalance] = useState(50000);

  // === TAB 3: Monte Carlo State ===
  const [winRate, setWinRate] = useState(40);
  const [mcSimulations, setMcSimulations] = useState([]);

  // === TAB 4: Sequence Risk State ===
  const [tradeData, setTradeData] = useState([]);
  const [summary, setSummary] = useState(null);
  const [busted, setBusted] = useState(false);
  const [seqRiskPercent, setSeqRiskPercent] = useState(25);
  const [seqRrRatio, setSeqRrRatio] = useState(2);
  const [seqTradesCount, setSeqTradesCount] = useState(10);
  const [seqWinRate, setSeqWinRate] = useState(40);
  const [seqTargetBalance, setSeqTargetBalance] = useState(4500);

  // === TAB 5: Drawdown Consequence State ===
  const [drawdownPercent, setDrawdownPercent] = useState(20);

  // === TAB 6: Averaging Planner State ===
  const [avgTotalLot, setAvgTotalLot] = useState(0.1);
  const [avgLayers, setAvgLayers] = useState(5);
  const [avgSlPips, setAvgSlPips] = useState(70);
  const [avgLotStrategy, setAvgLotStrategy] = useState('multiplier'); // 'flat', 'multiplier', 'custom'
  const [avgMultiplier, setAvgMultiplier] = useState(1.5);
  const [avgCustomLotsStr, setAvgCustomLotsStr] = useState('0.01, 0.02, 0.04, 0.08, 0.16');

  // Derived values for Calculator
  const riskAmount = globalBalance * (riskPercent / 100);
  const lotSize = slPips > 0 && pipValue > 0 ? riskAmount / (slPips * pipValue) : 0;
  const rewardAmount = riskAmount * rrRatio;
  const tpPips = slPips * rrRatio;

  // AI Risk Recommendation Logic
  const getRiskStatus = (risk) => {
    if (risk <= 2) return { text: 'Sangat Aman (Pro)', color: 'text-emerald-400', bg: 'bg-emerald-950/30', border: 'border-emerald-500/30', glow: 'shadow-[0_0_15px_rgba(52,211,153,0.15)]' };
    if (risk <= 5) return { text: 'Moderat (Agresif)', color: 'text-amber-400', bg: 'bg-amber-950/30', border: 'border-amber-500/30', glow: 'shadow-[0_0_15px_rgba(251,191,36,0.15)]' };
    if (risk <= 10) return { text: 'Berbahaya (High Risk)', color: 'text-orange-400', bg: 'bg-orange-950/30', border: 'border-orange-500/30', glow: 'shadow-[0_0_15px_rgba(249,115,22,0.15)]' };
    return { text: 'Zona Bunuh Diri Finansial', color: 'text-rose-500', bg: 'bg-rose-950/30', border: 'border-rose-500/30', glow: 'shadow-[0_0_15px_rgba(244,63,94,0.15)]' };
  };
  const riskStatus = getRiskStatus(riskPercent);

  const compoundingPlan = useMemo(() => {
    let data = [];
    let current = globalBalance;
    let trade = 0;
    // Cap at 100 trades to prevent infinite loops if settings are crazy
    while (current < targetBalance && trade < 100) {
      trade++;
      const currentRisk = current * (riskPercent / 100);
      const currentReward = currentRisk * rrRatio;
      const currentLot = currentRisk / (slPips * pipValue);

      data.push({
        trade,
        start: current,
        lot: Number(currentLot.toFixed(2)),
        profit: currentReward,
        loss: currentRisk,
        end: current + currentReward
      });
      current += currentReward;
    }
    return data;
  }, [globalBalance, targetBalance, riskPercent, rrRatio, slPips, pipValue]);

  const runMonteCarlo = () => {
    const lines = 5; // Draw 5 possible realities
    const tradesToSimulate = 50;
    let newSims = [];

    for (let line = 0; line < lines; line++) {
      let currentEquity = globalBalance;
      let path = [{ trade: 0, [`equity_${line}`]: currentEquity }];

      for (let t = 1; t <= tradesToSimulate; t++) {
        if (currentEquity <= 0) {
          path.push({ trade: t, [`equity_${line}`]: 0 });
          continue;
        }

        const isWin = Math.random() * 100 <= winRate;
        const riskAmt = currentEquity * (riskPercent / 100);
        const pnl = isWin ? (riskAmt * rrRatio) : -riskAmt;

        currentEquity += pnl;
        if (currentEquity < 0) currentEquity = 0;

        path.push({ trade: t, [`equity_${line}`]: currentEquity });
      }
      newSims.push(path);
    }

    // Merge paths for Recharts
    let mergedData = [];
    for (let t = 0; t <= tradesToSimulate; t++) {
      let point = { trade: t };
      newSims.forEach((sim, idx) => {
        point[`equity_${idx}`] = sim[t][`equity_${idx}`];
      });
      mergedData.push(point);
    }
    setMcSimulations(mergedData);
  };

  // --- Sequence Risk Logic ---
  const shuffleArray = (array) => {
    let shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const runSequenceSimulation = () => {
    const sequenceRiskAmount = globalBalance * (seqRiskPercent / 100);
    const sequenceRewardAmount = sequenceRiskAmount * seqRrRatio;
    const targetCapital = seqTargetBalance;

    const winCount = Math.round(seqTradesCount * (seqWinRate / 100));
    const lossCount = seqTradesCount - winCount;
    let baseOutcomes = [];
    for (let i = 0; i < winCount; i++) baseOutcomes.push('WIN');
    for (let i = 0; i < lossCount; i++) baseOutcomes.push('LOSS');

    const shuffledOutcomes = shuffleArray(baseOutcomes);
    let currentCapital = globalBalance;
    let data = [{ trade: 0, equity: currentCapital, result: 'START', pnl: 0 }];
    let isBusted = false;
    let bustTrade = null;
    let targetHit = false;
    let targetTrade = null;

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
        data.push({ trade: i + 1, equity: currentCapital, result: outcome, pnl: pnl });
        break;
      }

      data.push({ trade: i + 1, equity: currentCapital, result: outcome, pnl: pnl });

      if (currentCapital >= targetCapital) {
        targetHit = true;
        targetTrade = i + 1;
        break;
      }
    }

    setTradeData(data);
    setBusted(isBusted);
    setSummary({ finalEquity: currentCapital, isBusted, bustTrade, targetHit, targetTrade });
  };

  useEffect(() => {
    runMonteCarlo();
    runSequenceSimulation();
  }, [globalBalance, riskPercent, rrRatio, winRate, seqRiskPercent, seqRrRatio, seqTradesCount, seqWinRate, seqTargetBalance]); // Auto-run on mount or param change

  const averagingPlan = useMemo(() => {
    let layersData = [];
    let pipStep = avgLayers > 0 ? avgSlPips / avgLayers : 0;
    let totalRisk = 0;

    // Calculate lot sizes based on strategy
    let lots = [];
    if (avgLotStrategy === 'flat') {
      const lotPerLayer = avgTotalLot / avgLayers;
      lots = Array(avgLayers).fill(lotPerLayer);
    } else if (avgLotStrategy === 'multiplier') {
      let a = 0;
      if (avgMultiplier === 1) {
        a = avgTotalLot / avgLayers;
        lots = Array(avgLayers).fill(a);
      } else {
        a = avgTotalLot / ((1 - Math.pow(avgMultiplier, avgLayers)) / (1 - avgMultiplier));
        for (let i = 0; i < avgLayers; i++) {
          lots.push(a * Math.pow(avgMultiplier, i));
        }
      }
    } else if (avgLotStrategy === 'custom') {
      const parsedLots = avgCustomLotsStr.split(',').map(s => Number(s.trim())).filter(n => !isNaN(n));
      for (let i = 0; i < avgLayers; i++) {
        if (i < parsedLots.length) {
          lots.push(parsedLots[i]);
        } else {
          lots.push(parsedLots.length > 0 ? parsedLots[parsedLots.length - 1] : 0.01);
        }
      }
    }

    // Rounding to nearest 0.01
    lots = lots.map(l => Math.max(0.01, Math.round(l * 100) / 100));

    const trueTotalLot = lots.reduce((acc, val) => acc + val, 0);

    for (let i = 0; i < avgLayers; i++) {
      const entryDistance = i * pipStep;
      const slDistance = avgSlPips - entryDistance;
      const lot = lots[i];
      const risk = lot * slDistance * pipValue;

      totalRisk += risk;

      layersData.push({
        layer: i + 1,
        entryDistance: Number(entryDistance.toFixed(1)),
        lot: Number(lot.toFixed(2)),
        slDistance: Number(slDistance.toFixed(1)),
        risk: risk
      });
    }

    const averageEntryPrice = trueTotalLot > 0 ? (layersData.reduce((acc, curr) => acc + (curr.entryDistance * curr.lot), 0) / trueTotalLot) : 0;

    return { layers: layersData, totalRisk, trueTotalLot, averageEntryPrice };
  }, [avgTotalLot, avgLayers, avgSlPips, avgLotStrategy, avgMultiplier, avgCustomLotsStr, pipValue]);

  // Custom styling classes
  const glassCard = "bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] shadow-2xl rounded-2xl";
  const glassInput = "w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none backdrop-blur-sm";

  // === XAU/USD Scalping SOP State ===
  const xauTabs = ['pre', 'active', 'setup', 'calc', 'journal', 'danger'];
  const xauChecklist = {
    pre: [
      'Cek kondisi fisik dan mental — jika tidak prima, skip trading hari ini.',
      'Buka Forex Factory dan catat jam berita high-impact XAUUSD hari ini.',
      'Analisis bias H1 XAUUSD: bullish, bearish, atau ranging?',
      'Tandai level S/R mayor, OB/FVG aktif, dan area liquidity jelas.',
      'Cek Volume Profile hari ini: POC, VAH, dan VAL di mana?',
      'Tentukan 2 skenario: IF naik → entry di mana | IF turun → entry di mana.',
      'Hitung lot size untuk setiap skenario (SL 50–70 poin, risiko 2%).',
      'Set alert harga di zona entry yang sudah diidentifikasi.'
    ],
    active: [
      'Entry hanya jika minimal 2 konfluens terpenuhi dan setup sesuai A/B/C/D.',
      'Pasang SL sebelum klik Buy/Sell — tidak ada trade tanpa SL.',
      'Catat trade: waktu, arah, SL, alasan entry singkat di HP atau jurnal.',
      'Jika profit 1R, geser SL ke breakeven.',
      'Jika sinyal reversal kuat muncul sebelum TP, pertimbangkan partial atau full close.',
      'Jika daily loss 5% tercapai, tutup semua dan off platform.',
      'Jika sudah 3 trade hari ini, tutup platform. Profit atau loss — cukup.',
      'Dilarang full margin, revenge trade, atau entry tanpa setup jelas.'
    ],
    post: [
      'Review setiap trade: apakah entry sesuai setup A/B/C/D?',
      'Screenshot chart entry terbaik dan entry yang menyimpang dari SOP.',
      'Evaluasi: ada pelanggaran aturan hari ini? Catat dengan jujur.',
      'Hitung akumulasi equity hari ini.',
      'Setiap Jumat: hitung performa mingguan (win rate, RR, total P/L).'
    ]
  };

  const [xauTab, setXauTab] = useState('pre');
  const [xauChecks, setXauChecks] = useState({ pre: Array(8).fill(false), active: Array(8).fill(false), post: Array(5).fill(false) });
  const [xauOpenSetup, setXauOpenSetup] = useState('A');
  const [xauForm, setXauForm] = useState({ setup: '', direction: '', pl: '', conf: '', sop: '', notes: '' });
  const [xauTrades, setXauTrades] = useState([]);
  const [xauError, setXauError] = useState('');
  const [xauCommit, setXauCommit] = useState('');

  const xauSetupCards = [
    {
      key: 'A',
      label: 'Breakout + Retest S/R',
      color: 'from-indigo-500/20 to-indigo-500/5',
      tone: 'text-indigo-400',
      detail: 'Breakout impulsif di S/R mayor, entry saat retest dengan rejection candle atau pin bar.',
      rr: '1:2',
      sl: '50–70p',
      tf: 'M5',
      body: 'Trigger: candle impulsif + volume tinggi menembus S/R. Konfirmasi: rejection/pin bar saat retest. SL: 50–70p di bawah/atas level breakout.'
    },
    {
      key: 'B',
      label: 'Pullback ke OB / FVG',
      color: 'from-emerald-500/20 to-emerald-500/5',
      tone: 'text-emerald-400',
      detail: 'Setelah BOS di M15/M30, entry pullback ke OB/FVG confluent dengan S/R mayor.',
      rr: '1:2',
      sl: '+10–15p',
      tf: 'M15/M30',
      body: 'Trigger: BOS teridentifikasi. Konfirmasi: rejection/engulfing candle di OB/FVG. SL: di luar OB/FVG + buffer 10–15 poin.'
    },
    {
      key: 'C',
      label: 'Reversal Premium/Discount',
      color: 'from-amber-500/20 to-amber-500/5',
      tone: 'text-amber-400',
      detail: 'Fibonacci retracement — buy di discount, sell di premium.',
      rr: '1:1.5',
      sl: '71% Fib',
      tf: 'Fib + OB',
      body: 'Tool: Fibonacci retracement swing high → low. Entry buy di discount, sell di premium. SL: beyond Fib 70.5%.'
    },
    {
      key: 'D',
      label: 'Liquidity Sweep + Reversal',
      color: 'from-rose-500/20 to-rose-500/5',
      tone: 'text-rose-400',
      detail: 'Stop hunt di equal highs/lows, entry setelah konfirmasi reversal. RR tertinggi.',
      rr: '1:3',
      sl: '+10p wick',
      tf: 'Tertinggi',
      body: 'Target: equal highs/lows atau swing high/low jelas. Konfirmasi: wick panjang + engulfing/pin bar reversal. SL: di atas/bawah wick sweep + buffer.'
    }
  ];

  const toggleXauCheck = (group, index) => {
    setXauChecks(prev => ({
      ...prev,
      [group]: prev[group].map((value, i) => i === index ? !value : value)
    }));
  };

  const xauRiskInfo = useMemo(() => {
    const risk = globalBalance * 0.02;
    const dailyLimit = globalBalance * 0.05;
    const lot = risk / 60;
    return { risk, dailyLimit, lot };
  }, [globalBalance]);

  const xauJournalSummary = useMemo(() => {
    const done = xauTrades.filter((trade) => trade.pl !== null && trade.pl !== '');
    const wins = done.filter((trade) => Number(trade.pl) > 0).length;
    const total = done.reduce((sum, trade) => sum + Number(trade.pl || 0), 0);
    const winRate = done.length ? Math.round((wins / done.length) * 100) : null;

    return { done, wins, total, winRate, count: xauTrades.length };
  }, [xauTrades]);

  const handleXauFormChange = (field, value) => {
    setXauForm(prev => ({ ...prev, [field]: value }));
  };

  const handleXauSubmit = () => {
    const { setup, direction, conf, sop } = xauForm;
    setXauError('');

    if (!setup || !direction) {
      setXauError('Isi setup dan arah terlebih dahulu sebelum menyimpan trade.');
      return;
    }

    if (xauTrades.length >= 3) {
      setXauError('Sudah 3 trade hari ini — sesuai SOP, stop trading sekarang. Tutup platform.');
      return;
    }

    const nextTrade = {
      setup,
      direction,
      pl: xauForm.pl === '' ? null : Number(xauForm.pl),
      conf: conf || '—',
      sop: sop || '—',
      notes: xauForm.notes || '—'
    };

    setXauTrades(prev => [...prev, nextTrade]);
    setXauForm({ setup: '', direction: '', pl: '', conf: '', sop: '', notes: '' });
  };

  const xauProgress = (group) => {
    const values = xauChecks[group];
    if (!values || values.length === 0) return 0;
    return Math.round((values.filter(Boolean).length / values.length) * 100);
  };

  return (
    <div className="min-h-screen bg-[#030712] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-[#030712] to-[#030712] text-slate-200 font-sans flex flex-col md:flex-row selection:bg-indigo-500/30 overflow-hidden">

      {/* Abstract Background Orbs */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-600/10 blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[40%] rounded-full bg-emerald-600/10 blur-[120px]"></div>
      </div>

      {/* Sidebar Navigation */}
      <div className="w-full md:w-72 bg-white/[0.02] backdrop-blur-2xl border-b md:border-b-0 md:border-r border-white/[0.05] flex flex-col z-10 shadow-2xl">
        <div className="p-8">
          <div className="flex items-center gap-3 mb-2 group cursor-pointer">
            <div className="p-2 bg-indigo-500/10 rounded-xl border border-indigo-500/20 group-hover:bg-indigo-500/20 group-hover:scale-105 transition-all shadow-[0_0_15px_rgba(99,102,241,0.2)]">
              <Activity size={24} className="text-indigo-400" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white group-hover:text-indigo-50 transition-colors">
              Trade<span className="text-indigo-500">Pro</span>
            </h1>
          </div>
          <p className="text-[10px] text-slate-500 uppercase tracking-[0.2em] font-semibold mt-2 ml-1">Advanced Terminal</p>
        </div>

        <nav className="flex-1 px-4 space-y-2 overflow-x-auto md:overflow-x-visible flex md:flex-col pb-4 md:pb-0 scrollbar-hide">
          <button
            onClick={() => setActiveTab('lot-calculator')}
            className={`flex items-center gap-3 w-full text-left px-5 py-3.5 rounded-xl transition-all duration-300 whitespace-nowrap md:whitespace-normal group ${activeTab === 'lot-calculator' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shadow-[0_0_15px_rgba(99,102,241,0.1)] translate-x-1' : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200 border border-transparent hover:translate-x-1'}`}
          >
            <Calculator size={18} className={activeTab === 'lot-calculator' ? 'text-indigo-400' : 'text-slate-500 group-hover:text-slate-300 transition-colors'} />
            <span className="font-medium">Lot Calculator</span>
          </button>
          <button
            onClick={() => setActiveTab('compounding')}
            className={`flex items-center gap-3 w-full text-left px-5 py-3.5 rounded-xl transition-all duration-300 whitespace-nowrap md:whitespace-normal group ${activeTab === 'compounding' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shadow-[0_0_15px_rgba(99,102,241,0.1)] translate-x-1' : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200 border border-transparent hover:translate-x-1'}`}
          >
            <TrendingUp size={18} className={activeTab === 'compounding' ? 'text-indigo-400' : 'text-slate-500 group-hover:text-slate-300 transition-colors'} />
            <span className="font-medium">Compounding Plan</span>
          </button>
          <button
            onClick={() => setActiveTab('monte-carlo')}
            className={`flex items-center gap-3 w-full text-left px-5 py-3.5 rounded-xl transition-all duration-300 whitespace-nowrap md:whitespace-normal group ${activeTab === 'monte-carlo' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.1)] translate-x-1' : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200 border border-transparent hover:translate-x-1'}`}
          >
            <PieChart size={18} className={activeTab === 'monte-carlo' ? 'text-amber-400' : 'text-slate-500 group-hover:text-slate-300 transition-colors'} />
            <span className="font-medium flex-1">Monte Carlo</span>
            <span className={`text-[9px] px-2 py-0.5 rounded-full border font-bold uppercase tracking-wider ${activeTab === 'monte-carlo' ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' : 'bg-white/5 text-slate-500 border-white/10'}`}>PRO</span>
          </button>
          <button
            onClick={() => setActiveTab('sequence-risk')}
            className={`flex items-center gap-3 w-full text-left px-5 py-3.5 rounded-xl transition-all duration-300 whitespace-nowrap md:whitespace-normal group ${activeTab === 'sequence-risk' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20 shadow-[0_0_15px_rgba(244,63,94,0.1)] translate-x-1' : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200 border border-transparent hover:translate-x-1'}`}
          >
            <AlertTriangle size={18} className={activeTab === 'sequence-risk' ? 'text-rose-400' : 'text-slate-500 group-hover:text-slate-300 transition-colors'} />
            <span className="font-medium flex-1">Trade Sequence</span>
          </button>
          <button
            onClick={() => setActiveTab('drawdown-consequence')}
            className={`flex items-center gap-3 w-full text-left px-5 py-3.5 rounded-xl transition-all duration-300 whitespace-nowrap md:whitespace-normal group ${activeTab === 'drawdown-consequence' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20 shadow-[0_0_15px_rgba(168,85,247,0.1)] translate-x-1' : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200 border border-transparent hover:translate-x-1'}`}
          >
            <TrendingDown size={18} className={activeTab === 'drawdown-consequence' ? 'text-purple-400' : 'text-slate-500 group-hover:text-slate-300 transition-colors'} />
            <span className="font-medium flex-1">Drawdown Math</span>
          </button>
          <button
            onClick={() => setActiveTab('averaging-planner')}
            className={`flex items-center gap-3 w-full text-left px-5 py-3.5 rounded-xl transition-all duration-300 whitespace-nowrap md:whitespace-normal group ${activeTab === 'averaging-planner' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.1)] translate-x-1' : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200 border border-transparent hover:translate-x-1'}`}
          >
            <Layers size={18} className={activeTab === 'averaging-planner' ? 'text-cyan-400' : 'text-slate-500 group-hover:text-slate-300 transition-colors'} />
            <span className="font-medium flex-1">Averaging Plan</span>
          </button>
          <button
            onClick={() => setActiveTab('xau-sop')}
            className={`flex items-center gap-3 w-full text-left px-5 py-3.5 rounded-xl transition-all duration-300 whitespace-nowrap md:whitespace-normal group ${activeTab === 'xau-sop' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.1)] translate-x-1' : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200 border border-transparent hover:translate-x-1'}`}
          >
            <Target size={18} className={activeTab === 'xau-sop' ? 'text-amber-400' : 'text-slate-500 group-hover:text-slate-300 transition-colors'} />
            <span className="font-medium flex-1">XAU/USD SOP</span>
          </button>
        </nav>

        {/* Global Settings Summary (Sidebar Bottom) */}
        <div className="p-6 hidden md:block mt-auto relative">
          <div className="absolute top-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <h3 className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold mb-4 flex items-center gap-2">
            <Settings size={14} className="text-slate-400" /> Global Profile
          </h3>
          <div className="space-y-4">
            <div className="group">
              <label className="text-xs text-slate-400 group-focus-within:text-indigo-400 transition-colors block mb-1.5 ml-1">Active Balance</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <DollarSign size={14} className="text-slate-400 group-focus-within:text-indigo-400 transition-colors" />
                </div>
                <input
                  type="number"
                  value={globalBalance}
                  onChange={(e) => setGlobalBalance(Number(e.target.value))}
                  className={`${glassInput} pl-9 text-base font-semibold tracking-wide`}
                />
              </div>
            </div>
            <div className="group">
              <label className="text-xs text-slate-400 group-focus-within:text-indigo-400 transition-colors block mb-1.5 ml-1">Pip Value (1 Lot)</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <DollarSign size={14} className="text-slate-400 group-focus-within:text-indigo-400 transition-colors" />
                </div>
                <input
                  type="number"
                  value={pipValue}
                  onChange={(e) => setPipValue(Number(e.target.value))}
                  className={`${glassInput} pl-9 font-mono`}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 p-4 md:p-10 overflow-y-auto h-screen scroll-smooth z-10 relative">

        {activeTab === 'lot-calculator' && (
          <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700 ease-out">
            <div className="flex flex-col gap-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold w-fit mb-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse"></span>
                Smart Position Sizing
              </div>
              <h2 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">Lot Calculator</h2>
              <p className="text-slate-400 text-sm md:text-base max-w-xl leading-relaxed">Calculate your optimal position size based on professional risk management references to protect your capital.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Input Card */}
              <div className={`lg:col-span-7 ${glassCard} p-8`}>
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-widest mb-8 flex items-center gap-3">
                  <Settings size={16} className="text-indigo-400" /> Trade Parameters
                </h3>

                <div className="space-y-8">
                  <div className="group">
                    <div className="flex justify-between items-end mb-4">
                      <div>
                        <label className="text-sm text-slate-400 block mb-1">Risk per Trade (%)</label>
                        <span className="text-3xl font-black text-white">{riskPercent}<span className="text-slate-500 text-xl font-medium">%</span></span>
                      </div>
                      <span className={`text-xs font-bold px-3 py-1 rounded-full border ${riskStatus.bg} ${riskStatus.color} ${riskStatus.border} ${riskStatus.glow} transition-all duration-300`}>
                        {riskStatus.text}
                      </span>
                    </div>
                    <div className="relative w-full h-2 bg-black/40 rounded-full mt-2">
                      <input
                        type="range" min="0.5" max="30" step="0.5"
                        value={riskPercent}
                        onChange={(e) => setRiskPercent(Number(e.target.value))}
                        className="absolute top-0 w-full h-full opacity-0 cursor-pointer z-10"
                      />
                      <div className="absolute top-0 left-0 h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full" style={{ width: `${(riskPercent / 30) * 100}%` }}></div>
                      <div className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.5)] pointer-events-none transition-all" style={{ left: `calc(${(riskPercent / 30) * 100}% - 8px)` }}></div>
                    </div>

                    <div className="flex justify-end gap-2 mt-4">
                      <button onClick={() => setRiskPercent(1)} className="px-4 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-medium text-slate-300 transition-all border border-white/5 hover:border-white/10">Safe (1%)</button>
                      <button onClick={() => setRiskPercent(3)} className="px-4 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-medium text-slate-300 transition-all border border-white/5 hover:border-white/10">Moderate (3%)</button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="group">
                      <label className="text-xs text-slate-400 group-focus-within:text-indigo-400 transition-colors block mb-2 ml-1 uppercase tracking-wider font-semibold">Stop Loss (Pips)</label>
                      <input type="number" value={slPips} onChange={(e) => setSlPips(Number(e.target.value))} className={`${glassInput} text-xl font-bold py-3`} />
                    </div>
                    <div className="group">
                      <label className="text-xs text-slate-400 group-focus-within:text-indigo-400 transition-colors block mb-2 ml-1 uppercase tracking-wider font-semibold">Risk : Reward</label>
                      <div className={`flex items-center w-full bg-black/20 border border-white/10 rounded-xl px-4 focus-within:border-indigo-500/50 focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all backdrop-blur-sm overflow-hidden`}>
                        <span className="text-slate-500 font-bold text-lg">1 :</span>
                        <input type="number" step="0.5" value={rrRatio} onChange={(e) => setRrRatio(Number(e.target.value))} className="w-full bg-transparent py-3 pl-2 text-white text-xl font-bold outline-none" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Output Card */}
              <div className="lg:col-span-5 relative group">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-500 opacity-50"></div>
                <div className="bg-gradient-to-br from-indigo-900/80 to-slate-900/90 backdrop-blur-xl border border-indigo-500/30 p-8 rounded-2xl shadow-2xl flex flex-col justify-center relative overflow-hidden h-full">
                  <div className="absolute top-[-50%] right-[-50%] w-full h-full bg-indigo-500/10 blur-[80px] rounded-full pointer-events-none"></div>

                  <h3 className="text-xs font-bold text-indigo-300 uppercase tracking-widest mb-4 z-10 opacity-80">Recommended Lot Size</h3>
                  <div className="flex items-baseline gap-3 z-10 mb-10">
                    <span className="text-7xl font-black text-white tracking-tighter drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">{lotSize.toFixed(2)}</span>
                    <span className="text-2xl text-indigo-400 font-bold">LOTS</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4 z-10 mt-auto">
                    <div className="bg-rose-950/20 backdrop-blur-md p-5 rounded-xl border border-rose-500/20 hover:bg-rose-950/30 transition-colors">
                      <p className="text-[10px] text-rose-300/70 font-semibold uppercase tracking-wider mb-2">Hit Stop Loss ({slPips} p)</p>
                      <p className="text-2xl font-black text-rose-400 mb-1">-{riskAmount.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
                      <p className="text-xs text-rose-500/70 font-medium">Losing {riskPercent}% of capital</p>
                    </div>
                    <div className="bg-emerald-950/20 backdrop-blur-md p-5 rounded-xl border border-emerald-500/20 hover:bg-emerald-950/30 transition-colors">
                      <p className="text-[10px] text-emerald-300/70 font-semibold uppercase tracking-wider mb-2">Hit Target ({tpPips} p)</p>
                      <p className="text-2xl font-black text-emerald-400 mb-1">+{rewardAmount.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
                      <p className="text-xs text-emerald-500/70 font-medium">Gaining +{riskPercent * rrRatio}% profit</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* AI Warning Box */}
            {riskPercent > 5 && (
              <div className="bg-rose-950/20 backdrop-blur-xl border border-rose-500/30 p-6 rounded-2xl flex gap-5 items-start shadow-[0_0_30px_rgba(244,63,94,0.1)] animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="p-3 bg-rose-500/10 rounded-full border border-rose-500/20 shrink-0">
                  <ShieldAlert className="text-rose-400" size={24} />
                </div>
                <div>
                  <h4 className="text-rose-400 font-bold text-lg mb-2 tracking-tight">AI Warning: Exponential Risk Exposure</h4>
                  <p className="text-rose-200/70 text-sm leading-relaxed">
                    Risking {riskPercent}% per trade means a margin call or severe drawdown is highly probable within just {Math.floor(100 / riskPercent)} consecutive losses. Professional institutions strictly cap risk at 1% - 2% per trade to survive inevitable losing streaks and ensure long-term portfolio growth.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'compounding' && (
          <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700 ease-out">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="flex flex-col gap-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold w-fit mb-2">
                  <Target size={14} />
                  Goal Oriented
                </div>
                <h2 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">Compounding Roadmap</h2>
                <p className="text-slate-400 text-sm md:text-base max-w-xl leading-relaxed">Projected fastest route to your target balance based on an ideal scenario.</p>
              </div>
              <div className="bg-white/[0.03] backdrop-blur-xl border border-white/10 px-6 py-4 rounded-2xl flex items-center gap-4 shadow-xl">
                <div className="p-2.5 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                  <Target size={20} className="text-emerald-400" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold mb-1">Target Balance</p>
                  <div className="flex items-center gap-1 group">
                    <span className="text-emerald-400 font-bold">$</span>
                    <input type="number" value={targetBalance} onChange={(e) => setTargetBalance(Number(e.target.value))} className="bg-transparent text-2xl font-black text-white w-32 outline-none group-focus-within:text-emerald-50 transition-colors" />
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
              {/* Chart */}
              <div className={`lg:col-span-2 ${glassCard} p-6 lg:p-8 h-[400px] flex flex-col`}>
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-widest mb-6">Exponential Growth Curve</h3>
                <div className="flex-1 w-full h-full min-h-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={compoundingPlan} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorEquity" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#34d399" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                      <XAxis dataKey="trade" stroke="#64748b" tick={{ fill: '#64748b', fontSize: 12 }} tickLine={false} axisLine={false} minTickGap={20} />
                      <YAxis stroke="#64748b" tick={{ fill: '#64748b', fontSize: 12 }} tickLine={false} axisLine={false} tickFormatter={(val) => `${(val / 1000)}k`} />
                      <RechartsTooltip
                        contentStyle={{ backgroundColor: 'rgba(3,7,18,0.8)', backdropFilter: 'blur(12px)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', color: '#f8fafc', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)' }}
                        itemStyle={{ color: '#34d399', fontWeight: 'bold' }}
                        formatter={(value) => `$${Number(value).toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
                        labelFormatter={(label) => `Trade #${label}`}
                      />
                      <Area type="monotone" dataKey="end" stroke="#34d399" strokeWidth={4} fillOpacity={1} fill="url(#colorEquity)" activeDot={{ r: 6, fill: '#34d399', stroke: '#030712', strokeWidth: 2 }} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Summary Stats */}
              <div className="lg:col-span-1 space-y-6">
                <div className="bg-gradient-to-br from-emerald-900/30 to-slate-900/40 backdrop-blur-xl border border-emerald-500/20 p-8 rounded-2xl shadow-xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-3xl rounded-full pointer-events-none group-hover:bg-emerald-500/20 transition-all duration-700"></div>
                  <p className="text-xs text-emerald-400/80 font-bold uppercase tracking-widest mb-2">Required</p>
                  <div className="flex items-baseline gap-3 mb-4">
                    <span className="text-6xl font-black text-white tracking-tighter drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]">{compoundingPlan.length}</span>
                    <span className="text-xl text-emerald-400 font-bold">Trades</span>
                  </div>
                  <p className="text-sm text-slate-400 leading-relaxed">Consecutive wins required to grow from <span className="text-white font-semibold">${globalBalance}</span> to <span className="text-emerald-400 font-semibold">${targetBalance}</span>.</p>
                </div>

                <div className={`${glassCard} p-8`}>
                  <h4 className="text-sm font-bold text-slate-200 uppercase tracking-widest mb-6">Route Statistics</h4>
                  <ul className="space-y-4 text-sm">
                    <li className="flex justify-between items-center">
                      <span className="text-slate-400">Growth per Trade</span>
                      <span className="font-black text-white text-base">+{riskPercent * rrRatio}%</span>
                    </li>
                    <li className="flex justify-between items-center">
                      <span className="text-slate-400">Total Multiplier</span>
                      <span className="font-black text-indigo-400 text-base">{((targetBalance / globalBalance)).toFixed(1)}x</span>
                    </li>
                    <li className="pt-4 border-t border-white/5"></li>
                    <li className="flex justify-between items-center">
                      <span className="text-slate-400">Initial Lot</span>
                      <span className="font-black text-amber-400 text-base">{compoundingPlan[0]?.lot}</span>
                    </li>
                    <li className="flex justify-between items-center">
                      <span className="text-slate-400">Final Lot</span>
                      <span className="font-black text-rose-400 text-base">{compoundingPlan[compoundingPlan.length - 1]?.lot}</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Table */}
            <div className={`${glassCard} overflow-hidden`}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-300 whitespace-nowrap">
                  <thead className="bg-white/[0.02] text-slate-400 border-b border-white/[0.05]">
                    <tr>
                      <th className="px-8 py-5 font-bold uppercase tracking-wider text-xs">Step</th>
                      <th className="px-8 py-5 font-bold uppercase tracking-wider text-xs">Starting Balance</th>
                      <th className="px-8 py-5 font-bold uppercase tracking-wider text-xs text-amber-400/80">Lot Size</th>
                      <th className="px-8 py-5 font-bold uppercase tracking-wider text-xs text-emerald-400/80">Profit (+{riskPercent * rrRatio}%)</th>
                      <th className="px-8 py-5 font-bold uppercase tracking-wider text-xs text-rose-400/80">Loss (-{riskPercent}%)</th>
                      <th className="px-8 py-5 font-bold uppercase tracking-wider text-xs text-white/80">Ending Balance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {compoundingPlan.map((row, i) => (
                      <tr key={i} className="border-b border-white/[0.02] hover:bg-white/[0.02] transition-colors group">
                        <td className="px-8 py-4 font-medium text-slate-500 group-hover:text-slate-300 transition-colors">#{row.trade}</td>
                        <td className="px-8 py-4 font-mono">${row.start.toLocaleString(undefined, { maximumFractionDigits: 0 })}</td>
                        <td className="px-8 py-4 font-bold text-amber-400 bg-amber-500/5">${row.lot}</td>
                        <td className="px-8 py-4 text-emerald-400 font-mono font-medium">+{row.profit.toLocaleString(undefined, { maximumFractionDigits: 0 })}</td>
                        <td className="px-8 py-4 text-rose-400 font-mono font-medium">-{row.loss.toLocaleString(undefined, { maximumFractionDigits: 0 })}</td>
                        <td className="px-8 py-4 font-black text-white font-mono">${row.end.toLocaleString(undefined, { maximumFractionDigits: 0 })}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'monte-carlo' && (
          <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700 ease-out">
            <div className="relative overflow-hidden bg-gradient-to-r from-amber-500/10 via-amber-900/20 to-transparent p-8 md:p-10 rounded-3xl border border-amber-500/20 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-[0_0_40px_rgba(245,158,11,0.05)]">
              <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 blur-[80px] rounded-full pointer-events-none"></div>
              <div className="z-10">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-amber-500/20 rounded-lg border border-amber-500/30">
                    <Lock size={18} className="text-amber-400" />
                  </div>
                  <h2 className="text-2xl md:text-3xl font-extrabold text-amber-400 tracking-tight">Monte Carlo Reality Check</h2>
                </div>
                <p className="text-amber-100/60 text-sm md:text-base max-w-xl leading-relaxed">Simulates 5 parallel future realities (50 trades) based on your Win Rate to visualize potential drawdowns and growth trajectories.</p>
              </div>
              <button className="z-10 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-amber-950 px-8 py-3.5 rounded-xl font-bold text-sm transition-all shadow-[0_0_20px_rgba(245,158,11,0.4)] hover:shadow-[0_0_30px_rgba(245,158,11,0.6)] hover:-translate-y-0.5">
                Unlock Full Report
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-8">
              {/* Controls */}
              <div className={`lg:col-span-1 ${glassCard} p-8 space-y-8`}>
                <div className="group">
                  <label className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-4 block flex items-center gap-2 group-focus-within:text-amber-400 transition-colors">
                    <Percent size={14} className="text-amber-400" /> Real Win Rate (%)
                  </label>
                  <div className="relative w-full h-2 bg-black/40 rounded-full mt-2 mb-6">
                    <input
                      type="range" min="10" max="90" step="5"
                      value={winRate}
                      onChange={(e) => setWinRate(Number(e.target.value))}
                      className="absolute top-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    <div className="absolute top-0 left-0 h-full bg-gradient-to-r from-amber-600 to-amber-400 rounded-full" style={{ width: `${(winRate - 10) / 80 * 100}%` }}></div>
                    <div className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.5)] pointer-events-none transition-all" style={{ left: `calc(${(winRate - 10) / 80 * 100}% - 8px)` }}></div>
                  </div>
                  <div className="text-4xl font-black text-amber-400 tracking-tighter drop-shadow-[0_0_10px_rgba(245,158,11,0.2)]">{winRate}<span className="text-2xl text-amber-500/50">%</span></div>
                  <p className="text-[10px] text-slate-500 mt-2 uppercase tracking-wider font-semibold">Retail average: 35% - 45%</p>
                </div>

                <div className="pt-6 border-t border-white/5 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 text-sm font-medium">Risk per Trade</span>
                    <span className="text-white font-bold text-base">{riskPercent}%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 text-sm font-medium">Reward</span>
                    <span className="text-emerald-400 font-bold text-base">{riskPercent * rrRatio}%</span>
                  </div>
                </div>

                <button
                  onClick={runMonteCarlo}
                  className="w-full py-3.5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-white rounded-xl text-sm font-bold transition-all flex justify-center items-center gap-2 hover:shadow-[0_0_20px_rgba(255,255,255,0.05)] active:scale-95"
                >
                  <RefreshCcw size={16} /> Re-roll Simulation
                </button>
              </div>

              {/* Chart */}
              <div className={`lg:col-span-3 ${glassCard} p-6 lg:p-8 h-[500px] flex flex-col relative overflow-hidden`}>
                <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-900/5 via-transparent to-transparent pointer-events-none"></div>

                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-widest mb-1 z-10">5 Multiverse Paths</h3>
                <p className="text-xs text-slate-500 mb-6 z-10">Lines dipping sharply indicate severe drawdowns from consecutive losses.</p>

                <div className="flex-1 w-full min-h-0 z-10">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={mcSimulations} margin={{ top: 10, right: 10, bottom: 5, left: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                      <XAxis dataKey="trade" stroke="#64748b" tick={{ fill: '#64748b', fontSize: 12 }} tickLine={false} axisLine={false} />
                      <YAxis stroke="#64748b" tick={{ fill: '#64748b', fontSize: 12 }} tickLine={false} axisLine={false} tickFormatter={(val) => val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val} />
                      <RechartsTooltip
                        contentStyle={{ backgroundColor: 'rgba(3,7,18,0.85)', backdropFilter: 'blur(12px)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', color: '#f8fafc', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)' }}
                        itemStyle={{ fontSize: '13px', fontWeight: 'bold' }}
                        labelStyle={{ color: '#94a3b8', marginBottom: '8px', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px' }}
                        labelFormatter={(label) => `Trade #${label}`}
                      />
                      <ReferenceLine y={globalBalance} stroke="rgba(255,255,255,0.1)" strokeDasharray="3 3" />
                      <Line type="monotone" dataKey="equity_0" stroke="#f43f5e" strokeWidth={2} dot={false} isAnimationActive={true} animationDuration={1500} />
                      <Line type="monotone" dataKey="equity_1" stroke="#3b82f6" strokeWidth={2} dot={false} isAnimationActive={true} animationDuration={1500} />
                      <Line type="monotone" dataKey="equity_2" stroke="#10b981" strokeWidth={2} dot={false} isAnimationActive={true} animationDuration={1500} />
                      <Line type="monotone" dataKey="equity_3" stroke="#f59e0b" strokeWidth={2} dot={false} isAnimationActive={true} animationDuration={1500} />
                      <Line type="monotone" dataKey="equity_4" stroke="#8b5cf6" strokeWidth={2} dot={false} isAnimationActive={true} animationDuration={1500} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'sequence-risk' && (
          <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700 ease-out">
            <div className="relative overflow-hidden bg-gradient-to-r from-rose-500/10 via-rose-900/20 to-transparent p-8 md:p-10 rounded-3xl border border-rose-500/20 shadow-[0_0_40px_rgba(244,63,94,0.05)]">
              <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/10 blur-[80px] rounded-full pointer-events-none"></div>
              <div className="z-10 relative">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-rose-500/20 rounded-lg border border-rose-500/30">
                    <DollarSign size={18} className="text-rose-400" />
                  </div>
                  <h2 className="text-2xl md:text-3xl font-extrabold text-rose-400 tracking-tight">Extreme Scalping Simulator</h2>
                </div>
                <p className="text-rose-100/60 text-sm md:text-base max-w-2xl leading-relaxed">
                  Simulate sequence risk. The order of wins and losses is randomized. If you hit your target early, trading stops. If you run out of capital, you get a Margin Call.
                </p>
              </div>
            </div>

            {/* Dynamic Controls */}
            <div className={`grid grid-cols-2 md:grid-cols-5 gap-4 ${glassCard} p-6`}>
              <div>
                <label className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-2 block">Risk / Trade (%)</label>
                <input type="number" value={seqRiskPercent} onChange={(e) => setSeqRiskPercent(Number(e.target.value))} className={`${glassInput} font-bold text-rose-400`} />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-2 block">RR Ratio (1:X)</label>
                <input type="number" step="0.5" value={seqRrRatio} onChange={(e) => setSeqRrRatio(Number(e.target.value))} className={`${glassInput} font-bold text-emerald-400`} />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-2 block">Max Trades</label>
                <input type="number" value={seqTradesCount} onChange={(e) => setSeqTradesCount(Number(e.target.value))} className={`${glassInput} font-bold`} />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-2 block">Win Rate (%)</label>
                <input type="number" value={seqWinRate} onChange={(e) => setSeqWinRate(Number(e.target.value))} className={`${glassInput} font-bold text-amber-400`} />
              </div>
              <div className="col-span-2 md:col-span-1">
                <label className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-2 block">Target Balance ($)</label>
                <input type="number" value={seqTargetBalance} onChange={(e) => setSeqTargetBalance(Number(e.target.value))} className={`${glassInput} font-bold text-indigo-400`} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
              <button
                onClick={runSequenceSimulation}
                className="col-span-1 flex flex-col items-center justify-center gap-3 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all py-8 rounded-2xl shadow-xl hover:shadow-[0_0_20px_rgba(255,255,255,0.05)] active:scale-95 group"
              >
                <div className="p-3 bg-indigo-500/20 rounded-full border border-indigo-500/30 group-hover:bg-indigo-500/30 transition-colors">
                  <RefreshCcw size={24} className="text-indigo-400" />
                </div>
                <span className="font-bold text-slate-200">Shuffle Sequence</span>
              </button>

              <div className={`col-span-1 md:col-span-2 ${glassCard} p-8 flex flex-col justify-center`}>
                <div className="flex justify-between items-center mb-4">
                  <span className="text-slate-400 text-sm font-bold uppercase tracking-widest">Final Simulated Balance:</span>
                  <span className={`text-4xl font-black tracking-tighter ${busted ? 'text-rose-500 drop-shadow-[0_0_15px_rgba(244,63,94,0.2)]' : (summary?.targetHit ? 'text-indigo-400 drop-shadow-[0_0_15px_rgba(99,102,241,0.2)]' : 'text-emerald-400 drop-shadow-[0_0_15px_rgba(52,211,153,0.2)]')}`}>
                    ${summary?.finalEquity.toLocaleString()}
                  </span>
                </div>
                {busted && (
                  <div className="mt-2 text-rose-400 text-sm flex items-center gap-3 bg-rose-950/30 border border-rose-500/20 p-4 rounded-xl shadow-[0_0_20px_rgba(244,63,94,0.1)]">
                    <AlertTriangle size={20} className="shrink-0" />
                    <span><strong className="font-bold">Margin Call!</strong> Account blown on Trade #{summary?.bustTrade}.</span>
                  </div>
                )}
                {!busted && summary?.targetHit && (
                  <div className="mt-2 text-indigo-400 text-sm flex items-center gap-3 bg-indigo-950/30 border border-indigo-500/20 p-4 rounded-xl shadow-[0_0_20px_rgba(99,102,241,0.1)]">
                    <Target size={20} className="shrink-0" />
                    <span><strong className="font-bold">Target Reached!</strong> Stopped early at Trade #{summary?.targetTrade} having reached ${seqTargetBalance.toLocaleString()} target.</span>
                  </div>
                )}
                {!busted && !summary?.targetHit && (
                  <div className="mt-2 text-emerald-400 text-sm flex items-center gap-3 bg-emerald-950/30 border border-emerald-500/20 p-4 rounded-xl shadow-[0_0_20px_rgba(52,211,153,0.1)]">
                    <Activity size={20} className="shrink-0" />
                    <span>Completed {seqTradesCount} trades. Survived the sequence but did not reach the ${seqTargetBalance.toLocaleString()} target.</span>
                  </div>
                )}
              </div>
            </div>

            <div className={`grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8`}>
              {/* Chart */}
              <div className={`${glassCard} p-6 lg:p-8 h-[400px] flex flex-col`}>
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-widest mb-6">Equity Curve (Intraday)</h3>
                <div className="flex-1 w-full min-h-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={tradeData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                      <XAxis dataKey="trade" stroke="#64748b" tick={{ fill: '#64748b', fontSize: 12 }} tickLine={false} axisLine={false} />
                      <YAxis stroke="#64748b" tick={{ fill: '#64748b', fontSize: 12 }} tickLine={false} axisLine={false} domain={[0, 'dataMax + 1000']} />
                      <RechartsTooltip
                        contentStyle={{ backgroundColor: 'rgba(3,7,18,0.85)', backdropFilter: 'blur(12px)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', color: '#f8fafc', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)' }}
                        itemStyle={{ fontSize: '13px', fontWeight: 'bold' }}
                        labelFormatter={(label) => `Trade #${label}`}
                      />
                      <ReferenceLine y={globalBalance} stroke="rgba(255,255,255,0.1)" strokeDasharray="3 3" />
                      <Line
                        type="monotone"
                        dataKey="equity"
                        stroke={busted ? "#f43f5e" : "#10b981"}
                        strokeWidth={3}
                        dot={{ r: 4, fill: busted ? "#f43f5e" : "#10b981", strokeWidth: 0 }}
                        activeDot={{ r: 6, stroke: '#030712', strokeWidth: 2 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Table */}
              <div className={`${glassCard} overflow-hidden h-[400px] flex flex-col`}>
                <div className="overflow-y-auto overflow-x-auto flex-1">
                  <table className="w-full text-left text-sm text-slate-300 whitespace-nowrap relative">
                    <thead className="bg-white/[0.02] text-slate-400 border-b border-white/[0.05] sticky top-0 backdrop-blur-xl z-10">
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
                          <tr key={idx} className="border-b border-white/[0.02] hover:bg-white/[0.02] transition-colors group">
                            <td className="px-6 py-3 font-medium text-slate-500">#{row.trade}</td>
                            <td className="px-6 py-3">
                              <span className={`px-2 py-1 rounded text-[10px] font-bold tracking-wider ${row.result === 'WIN' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}`}>
                                {row.result}
                              </span>
                            </td>
                            <td className={`px-6 py-3 font-mono font-medium ${row.pnl > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                              {row.pnl > 0 ? '+' : ''}{row.pnl.toLocaleString()}
                            </td>
                            <td className="px-6 py-3 font-mono font-bold text-white">${row.equity.toLocaleString()}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'drawdown-consequence' && (
          <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700 ease-out">
            <div className="relative overflow-hidden bg-gradient-to-r from-purple-500/10 via-purple-900/20 to-transparent p-8 md:p-10 rounded-3xl border border-purple-500/20 shadow-[0_0_40px_rgba(168,85,247,0.05)]">
              <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 blur-[80px] rounded-full pointer-events-none"></div>
              <div className="z-10 relative">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-purple-500/20 rounded-lg border border-purple-500/30">
                    <TrendingDown size={18} className="text-purple-400" />
                  </div>
                  <h2 className="text-2xl md:text-3xl font-extrabold text-purple-400 tracking-tight">Matematika Penurunan Modal</h2>
                </div>
                <p className="text-purple-100/60 text-sm md:text-base max-w-2xl leading-relaxed">
                  Realita drawdown: Semakin besar persentase loss Anda, semakin besar dan eksponensial persentase profit yang dibutuhkan HANYA untuk kembali ke modal awal. Gunakan kalkulator ini untuk merencanakan compounding recovery.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Input Card */}
              <div className={`lg:col-span-5 ${glassCard} p-8 flex flex-col`}>
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-widest mb-6 flex items-center gap-3">
                  <Settings size={16} className="text-purple-400" /> Simulasi Drawdown
                </h3>

                <div className="space-y-8 flex-1">
                  <div className="group">
                    <label className="text-xs text-slate-400 group-focus-within:text-purple-400 transition-colors block mb-2 uppercase tracking-wider font-semibold">Persentase Drawdown (Loss %)</label>
                    <div className="flex justify-between items-end mb-2">
                      <span className="text-4xl font-black text-rose-400 tracking-tighter drop-shadow-[0_0_10px_rgba(244,63,94,0.2)]">-{drawdownPercent}<span className="text-2xl text-rose-500/50">%</span></span>
                    </div>
                    <div className="relative w-full h-2 bg-black/40 rounded-full mt-4 mb-6">
                      <input
                        type="range" min="1" max="99" step="1"
                        value={drawdownPercent}
                        onChange={(e) => setDrawdownPercent(Number(e.target.value))}
                        className="absolute top-0 w-full h-full opacity-0 cursor-pointer z-10"
                      />
                      <div className="absolute top-0 left-0 h-full bg-gradient-to-r from-rose-400 to-rose-600 rounded-full" style={{ width: `${drawdownPercent}%` }}></div>
                      <div className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.5)] pointer-events-none transition-all" style={{ left: `calc(${drawdownPercent}% - 8px)` }}></div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="bg-black/20 rounded-xl p-4 border border-white/5">
                      <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold mb-1">Modal Awal</p>
                      <p className="text-xl font-bold text-white">${globalBalance.toLocaleString()}</p>
                    </div>
                    <div className="bg-rose-950/20 rounded-xl p-4 border border-rose-500/10">
                      <p className="text-xs text-rose-500/70 uppercase tracking-wider font-semibold mb-1">Sisa Saldo (-{drawdownPercent}%)</p>
                      <p className="text-xl font-bold text-rose-400">${(globalBalance * (1 - drawdownPercent / 100)).toLocaleString(undefined, { maximumFractionDigits: 2 })}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Output Result */}
              <div className={`lg:col-span-7 ${glassCard} p-8 relative overflow-hidden group`}>
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-indigo-500/10 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-500 opacity-50"></div>
                <div className="relative z-10 h-full flex flex-col justify-center">
                  <div className="bg-gradient-to-br from-purple-950/40 to-slate-900/90 backdrop-blur-xl border border-purple-500/30 p-8 rounded-2xl shadow-2xl relative overflow-hidden h-full flex flex-col items-center justify-center text-center">
                    <div className="absolute top-[-50%] right-[-50%] w-full h-full bg-purple-500/10 blur-[80px] rounded-full pointer-events-none"></div>

                    <div className="p-3 bg-purple-500/10 rounded-full border border-purple-500/20 mb-4 inline-block">
                      <TrendingUp size={24} className="text-purple-400" />
                    </div>
                    <h3 className="text-sm font-bold text-purple-300 uppercase tracking-widest mb-6 opacity-80">Upaya Recovery Dibutuhkan</h3>

                    <div className="flex items-baseline gap-2 mb-4 justify-center">
                      <span className="text-emerald-400 text-3xl font-bold">+</span>
                      <span className="text-7xl md:text-8xl font-black text-white tracking-tighter drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">
                        {((drawdownPercent / (100 - drawdownPercent)) * 100).toFixed(1)}
                      </span>
                      <span className="text-3xl text-purple-400 font-bold">%</span>
                    </div>

                    <p className="text-slate-300/80 text-sm md:text-base max-w-md mx-auto mt-4">
                      Untuk memulihkan modal dari sisa <span className="text-rose-400 font-bold">${(globalBalance * (1 - drawdownPercent / 100)).toLocaleString(undefined, { maximumFractionDigits: 2 })}</span> kembali ke <span className="text-emerald-400 font-bold">${globalBalance.toLocaleString()}</span>, Anda harus mencetak profit sebesar <strong className="text-white">{((drawdownPercent / (100 - drawdownPercent)) * 100).toFixed(1)}%</strong>.
                    </p>

                    {drawdownPercent >= 50 && (
                      <div className="mt-6 text-rose-400 text-xs flex items-start text-left gap-3 bg-rose-950/30 border border-rose-500/20 p-4 rounded-xl">
                        <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                        <span>Drawdown {drawdownPercent}% sangat mematikan. Anda harus mengembalikan uang tersebut berlipat ganda hanya untuk mencapai titik impas. Ini adalah alasan institusi menghindari drawdown besar.</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Cheat Sheet Table */}
            <div className={`${glassCard} overflow-hidden`}>
              <div className="p-6 md:p-8 border-b border-white/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-200 uppercase tracking-widest mb-1 flex items-center gap-2">
                    <Info size={16} className="text-slate-400" /> Tabel Referensi Drawdown
                  </h3>
                  <p className="text-xs text-slate-500">Realita pahit di balik kerugian matematis yang eksponensial.</p>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-300 whitespace-nowrap">
                  <thead className="bg-white/[0.02] text-slate-400 border-b border-white/[0.05]">
                    <tr>
                      <th className="px-8 py-5 font-bold uppercase tracking-wider text-xs">Kerugian (Drawdown)</th>
                      <th className="px-8 py-5 font-bold uppercase tracking-wider text-xs text-right">Sisa Modal</th>
                      <th className="px-8 py-5 font-bold uppercase tracking-wider text-xs text-right">Target Profit (Recovery)</th>
                      <th className="px-8 py-5 font-bold uppercase tracking-wider text-xs">Keterangan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[5, 10, 20, 25, 30, 40, 50, 60, 75, 90].map((loss) => {
                      const recovery = ((loss / (100 - loss)) * 100);
                      const isDanger = loss >= 50;
                      const isWarning = loss >= 20 && loss < 50;
                      return (
                        <tr key={loss} className="border-b border-white/[0.02] hover:bg-white/[0.02] transition-colors group">
                          <td className="px-8 py-4 font-black text-rose-400">-{loss}%</td>
                          <td className="px-8 py-4 font-mono text-right text-slate-400">{100 - loss}%</td>
                          <td className="px-8 py-4 text-right">
                            <span className={`font-black ${isDanger ? 'text-rose-400' : (isWarning ? 'text-amber-400' : 'text-emerald-400')}`}>
                              +{recovery.toFixed(2)}%
                            </span>
                          </td>
                          <td className="px-8 py-4 text-xs text-slate-500">
                            {loss <= 10 && "Masih mudah dipulihkan dengan Money Management normal."}
                            {loss > 10 && loss <= 25 && "Mulai sulit. Butuh konsistensi ekstra untuk kembali."}
                            {loss > 25 && loss < 50 && "Bahaya! Recovery butuh profit jauh lebih besar dari kerugian."}
                            {loss >= 50 && loss < 75 && "Tragis. Anda butuh profit 100%+ (Lipat Ganda) hanya untuk BEP."}
                            {loss >= 75 && "Game Over. Recovery hampir mustahil secara psikologis."}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'averaging-planner' && (
          <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700 ease-out">
            <div className="relative overflow-hidden bg-gradient-to-r from-cyan-500/10 via-cyan-900/20 to-transparent p-8 md:p-10 rounded-3xl border border-cyan-500/20 shadow-[0_0_40px_rgba(6,182,212,0.05)]">
              <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 blur-[80px] rounded-full pointer-events-none"></div>
              <div className="z-10 relative">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-cyan-500/20 rounded-lg border border-cyan-500/30">
                    <Layers size={18} className="text-cyan-400" />
                  </div>
                  <h2 className="text-2xl md:text-3xl font-extrabold text-cyan-400 tracking-tight">Lot Averaging Calculator</h2>
                </div>
                <p className="text-cyan-100/60 text-sm md:text-base max-w-2xl leading-relaxed">
                  Plan your layered entries. Calculate total risk, average entry price, and precise lot sizes for each layer to avoid over-leveraging when dollar-cost averaging (Martingale/Pyramiding).
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Controls */}
              <div className={`lg:col-span-4 ${glassCard} p-6 flex flex-col gap-6`}>
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-widest flex items-center gap-2">
                  <Settings size={16} className="text-cyan-400" /> Parameters
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-2 block">Total Max Lot</label>
                    <input type="number" step="0.01" value={avgTotalLot} onChange={(e) => setAvgTotalLot(Number(e.target.value))} className={`${glassInput} font-bold text-white text-lg`} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-2 block">Layers</label>
                      <input type="number" min="2" max="20" value={avgLayers} onChange={(e) => setAvgLayers(Number(e.target.value))} className={`${glassInput} font-bold text-white`} />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-2 block">Total SL (Pips)</label>
                      <input type="number" value={avgSlPips} onChange={(e) => setAvgSlPips(Number(e.target.value))} className={`${glassInput} font-bold text-rose-400`} />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/5">
                    <label className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-3 block">Lot Distribution Strategy</label>
                    <div className="flex bg-black/20 rounded-xl p-1 border border-white/10">
                      <button onClick={() => setAvgLotStrategy('flat')} className={`flex-1 text-xs py-2 rounded-lg font-bold transition-all ${avgLotStrategy === 'flat' ? 'bg-white/10 text-white shadow-md' : 'text-slate-500 hover:text-slate-300'}`}>Flat</button>
                      <button onClick={() => setAvgLotStrategy('multiplier')} className={`flex-1 text-xs py-2 rounded-lg font-bold transition-all ${avgLotStrategy === 'multiplier' ? 'bg-cyan-500/20 text-cyan-400 shadow-md border border-cyan-500/20' : 'text-slate-500 hover:text-slate-300'}`}>Multiplier</button>
                      <button onClick={() => setAvgLotStrategy('custom')} className={`flex-1 text-xs py-2 rounded-lg font-bold transition-all ${avgLotStrategy === 'custom' ? 'bg-purple-500/20 text-purple-400 shadow-md border border-purple-500/20' : 'text-slate-500 hover:text-slate-300'}`}>Custom</button>
                    </div>
                  </div>

                  {avgLotStrategy === 'multiplier' && (
                    <div className="animate-in fade-in slide-in-from-top-2">
                      <label className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-2 block flex items-center gap-2">
                        Multiplier (x) <span className="text-[9px] font-normal text-slate-500 lowercase">(martingale ratio)</span>
                      </label>
                      <input type="number" step="0.1" value={avgMultiplier} onChange={(e) => setAvgMultiplier(Number(e.target.value))} className={`${glassInput} font-bold text-cyan-400`} />
                    </div>
                  )}

                  {avgLotStrategy === 'custom' && (
                    <div className="animate-in fade-in slide-in-from-top-2">
                      <label className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-2 block">Custom Lots (comma separated)</label>
                      <input type="text" value={avgCustomLotsStr} onChange={(e) => setAvgCustomLotsStr(e.target.value)} placeholder="0.01, 0.02, 0.04" className={`${glassInput} font-mono text-xs`} />
                      <p className="text-[9px] text-slate-500 mt-1">If fewer values than layers, last value repeats.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Output */}
              <div className="lg:col-span-8 flex flex-col gap-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-gradient-to-br from-cyan-900/30 to-slate-900/40 backdrop-blur-xl border border-cyan-500/20 p-5 rounded-2xl shadow-xl">
                    <p className="text-[10px] text-cyan-400/80 font-bold uppercase tracking-widest mb-1">True Total Lot</p>
                    <p className="text-3xl font-black text-white">{averagingPlan.trueTotalLot.toFixed(2)}</p>
                    <p className="text-xs text-slate-500 mt-1">Due to 0.01 lot step rounding</p>
                  </div>
                  <div className="bg-gradient-to-br from-rose-900/30 to-slate-900/40 backdrop-blur-xl border border-rose-500/20 p-5 rounded-2xl shadow-xl">
                    <p className="text-[10px] text-rose-400/80 font-bold uppercase tracking-widest mb-1">Max Risk (All Hit SL)</p>
                    <p className="text-3xl font-black text-rose-400">-${averagingPlan.totalRisk.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
                    <p className="text-xs text-rose-500/70 mt-1">({((averagingPlan.totalRisk / globalBalance) * 100).toFixed(1)}% of Capital)</p>
                  </div>
                  <div className="bg-gradient-to-br from-indigo-900/30 to-slate-900/40 backdrop-blur-xl border border-indigo-500/20 p-5 rounded-2xl shadow-xl">
                    <p className="text-[10px] text-indigo-400/80 font-bold uppercase tracking-widest mb-1">Avg Entry Distance</p>
                    <p className="text-3xl font-black text-indigo-400">{averagingPlan.averageEntryPrice.toFixed(1)}<span className="text-lg text-indigo-500/50">p</span></p>
                    <p className="text-xs text-slate-500 mt-1">Breakeven is here</p>
                  </div>
                </div>

                <div className={`${glassCard} flex-1 overflow-hidden flex flex-col`}>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-300 whitespace-nowrap">
                      <thead className="bg-white/[0.02] text-slate-400 border-b border-white/[0.05]">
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
                            <td className="px-6 py-3.5 font-mono text-rose-400 font-medium">-${row.risk.toLocaleString(undefined, { maximumFractionDigits: 1 })}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'xau-sop' && (
          <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700 ease-out">
            <div className="relative overflow-hidden bg-gradient-to-r from-amber-500/10 via-amber-900/20 to-transparent p-8 md:p-10 rounded-3xl border border-amber-500/20 shadow-[0_0_40px_rgba(245,158,11,0.05)]">
              <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 blur-[80px] rounded-full pointer-events-none"></div>
              <div className="z-10 relative">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-amber-500/20 rounded-lg border border-amber-500/30">
                    <Target size={18} className="text-amber-400" />
                  </div>
                  <h2 className="text-2xl md:text-3xl font-extrabold text-amber-400 tracking-tight">XAU/USD Scalping SOP</h2>
                </div>
                <p className="text-amber-100/60 text-sm md:text-base max-w-2xl leading-relaxed">
                  Daily framework for disciplined XAUUSD scalping: pre-session preparation, setup selection, risk control, and post-session review.
                </p>
              </div>
            </div>

            <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-3 overflow-x-auto">
              <div className="flex gap-2 min-w-max">
                {xauTabs.map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setXauTab(tab)}
                    className={`px-4 py-2 rounded-xl text-[11px] font-bold uppercase tracking-[0.16em] transition-all ${xauTab === tab ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-slate-400 hover:bg-white/5'}`}
                  >
                    {tab === 'pre' && 'Pre-Session'}
                    {tab === 'active' && 'Sesi Aktif'}
                    {tab === 'setup' && '4 Setup'}
                    {tab === 'calc' && 'Risk Calc'}
                    {tab === 'journal' && 'Jurnal'}
                    {tab === 'danger' && 'Danger Zone'}
                  </button>
                ))}
              </div>
            </div>

            {xauTab === 'pre' && (
              <div className="space-y-6">
                <div className="bg-black/20 border border-white/10 rounded-2xl p-4">
                  <div className="mb-3 h-2 w-full bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-emerald-500 to-amber-400 rounded-full" style={{ width: `${xauProgress('pre')}%` }}></div>
                  </div>
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Checklist progress</p>
                </div>
                <div className="space-y-4">
                  {xauChecklist.pre.map((item, index) => (
                    <button
                      key={item}
                      onClick={() => toggleXauCheck('pre', index)}
                      className={`w-full flex items-start gap-3 p-4 rounded-2xl border text-left transition-all ${xauChecks.pre[index] ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-100' : 'bg-white/[0.02] border-white/10 text-slate-200'}`}
                    >
                      <span className={`mt-1 flex h-5 w-5 items-center justify-center rounded-md border text-[11px] font-black ${xauChecks.pre[index] ? 'bg-emerald-500 text-slate-950 border-emerald-400' : 'bg-transparent text-slate-500 border-slate-600'}`}>
                        {xauChecks.pre[index] ? '✓' : ''}
                      </span>
                      <span className="text-sm leading-6">{item}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {xauTab === 'active' && (
              <div className="space-y-6">
                <div className="bg-black/20 border border-white/10 rounded-2xl p-4">
                  <div className="mb-3 h-2 w-full bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-rose-500 to-orange-400 rounded-full" style={{ width: `${xauProgress('active')}%` }}></div>
                  </div>
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Execution protocol</p>
                </div>
                <div className="space-y-4">
                  {xauChecklist.active.map((item, index) => (
                    <button
                      key={item}
                      onClick={() => toggleXauCheck('active', index)}
                      className={`w-full flex items-start gap-3 p-4 rounded-2xl border text-left transition-all ${xauChecks.active[index] ? 'bg-rose-500/10 border-rose-500/20 text-rose-100' : 'bg-white/[0.02] border-white/10 text-slate-200'}`}
                    >
                      <span className={`mt-1 flex h-5 w-5 items-center justify-center rounded-md border text-[11px] font-black ${xauChecks.active[index] ? 'bg-rose-500 text-slate-950 border-rose-400' : 'bg-transparent text-slate-500 border-slate-600'}`}>
                        {xauChecks.active[index] ? '✓' : ''}
                      </span>
                      <span className="text-sm leading-6">{item}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {xauTab === 'setup' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                  {xauSetupCards.map((card) => (
                    <div key={card.key} className={`rounded-2xl border border-white/10 bg-gradient-to-br ${card.color} p-4 ${xauOpenSetup === card.key ? 'ring-1 ring-white/20' : ''}`}>
                      <div className="flex items-center justify-between gap-4">
                        <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950/60 text-lg font-black ${card.tone}`}>{card.key}</div>
                        <button onClick={() => setXauOpenSetup(xauOpenSetup === card.key ? '' : card.key)} className="text-[10px] uppercase tracking-[0.2em] text-slate-200">
                          {xauOpenSetup === card.key ? 'Hide' : 'View'}
                        </button>
                      </div>

                      <h3 className="mt-4 text-lg font-bold text-white">{card.label}</h3>
                      <p className="mt-2 text-sm leading-6 text-slate-300">{card.detail}</p>

                      <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                        <div className="rounded-xl bg-slate-950/20 p-2 border border-white/10">
                          <div className="text-slate-400 uppercase tracking-wider">Min RR</div>
                          <div className={`mt-2 font-bold ${card.tone}`}>{card.rr}</div>
                        </div>
                        <div className="rounded-xl bg-slate-950/20 p-2 border border-white/10">
                          <div className="text-slate-400 uppercase tracking-wider">SL</div>
                          <div className={`mt-2 font-bold ${card.tone}`}>{card.sl}</div>
                        </div>
                        <div className="rounded-xl bg-slate-950/20 p-2 border border-white/10">
                          <div className="text-slate-400 uppercase tracking-wider">TF</div>
                          <div className={`mt-2 font-bold ${card.tone}`}>{card.tf}</div>
                        </div>
                      </div>

                      {xauOpenSetup === card.key && (
                        <div className="mt-4 rounded-xl border border-white/10 bg-slate-950/30 p-3 text-sm leading-6 text-slate-300">
                          {card.body}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {xauTab === 'calc' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className={`${glassCard} p-6`}>
                    <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-slate-300 mb-5">Risk rule</h3>
                    <div className="space-y-4 text-sm text-slate-300">
                      <div className="flex justify-between border-b border-white/10 pb-3"><span>Risk per trade</span><span className="font-bold text-amber-400">2%</span></div>
                      <div className="flex justify-between border-b border-white/10 pb-3"><span>Daily loss cap</span><span className="font-bold text-rose-400">5%</span></div>
                      <div className="flex justify-between border-b border-white/10 pb-3"><span>Max trade/day</span><span className="font-bold text-emerald-400">3 trades</span></div>
                      <div className="flex justify-between"><span>SL XAUUSD</span><span className="font-bold text-white">50–70 poin</span></div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-amber-500/15 to-slate-900/80 border border-amber-500/20 rounded-2xl p-6 shadow-2xl">
                    <div className="text-[10px] uppercase tracking-[0.2em] text-amber-200/70 mb-3">Lot size permitted</div>
                    <div className="flex items-baseline gap-3 mb-4">
                      <span className="text-5xl font-black text-white tracking-tighter">{xauRiskInfo.lot.toFixed(2)}</span>
                      <span className="text-xl font-bold text-amber-300">lot</span>
                    </div>
                    <p className="text-sm text-slate-300">Risk: ${xauRiskInfo.risk.toFixed(2)} | Max daily loss: ${xauRiskInfo.dailyLimit.toFixed(2)}</p>
                  </div>
                </div>

                <div className={`${glassCard} overflow-hidden`}>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-300 whitespace-nowrap">
                      <thead className="bg-white/[0.02] text-slate-400 border-b border-white/[0.05]">
                        <tr>
                          <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px]">Balance</th>
                          <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px]">Risk 2%</th>
                          <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px]">SL 60p</th>
                          <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px]">Lot</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[200, 300, 400, 500].map((value) => (
                          <tr key={value} className="border-b border-white/[0.02]">
                            <td className="px-6 py-3 font-mono">${value}</td>
                            <td className="px-6 py-3 font-mono">${(value * 0.02).toFixed(2)}</td>
                            <td className="px-6 py-3">60p</td>
                            <td className="px-6 py-3 font-bold text-emerald-400">{((value * 0.02) / 60).toFixed(2)} lot</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {xauTab === 'journal' && (
              <div className="space-y-6">
                <div className={`${glassCard} p-6`}>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div>
                      <label className="text-[10px] uppercase tracking-[0.18em] text-slate-400 block mb-2">Setup</label>
                      <select value={xauForm.setup} onChange={(e) => handleXauFormChange('setup', e.target.value)} className={glassInput}>
                        <option value="">Pilih...</option>
                        <option value="A">A — Breakout</option>
                        <option value="B">B — OB/FVG</option>
                        <option value="C">C — Fibonacci</option>
                        <option value="D">D — Liquidity Sweep</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] uppercase tracking-[0.18em] text-slate-400 block mb-2">Arah</label>
                      <select value={xauForm.direction} onChange={(e) => handleXauFormChange('direction', e.target.value)} className={glassInput}>
                        <option value="">Pilih...</option>
                        <option value="BUY">BUY</option>
                        <option value="SELL">SELL</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] uppercase tracking-[0.18em] text-slate-400 block mb-2">P/L (R)</label>
                      <input type="number" step="0.5" value={xauForm.pl} onChange={(e) => handleXauFormChange('pl', e.target.value)} placeholder="e.g. 2 atau -1" className={glassInput} />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase tracking-[0.18em] text-slate-400 block mb-2">Konfluens</label>
                      <select value={xauForm.conf} onChange={(e) => handleXauFormChange('conf', e.target.value)} className={glassInput}>
                        <option value="">Berapa?</option>
                        <option value="2">2 faktor</option>
                        <option value="3">3 faktor</option>
                        <option value="4">4 faktor</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] uppercase tracking-[0.18em] text-slate-400 block mb-2">Sesuai SOP?</label>
                      <select value={xauForm.sop} onChange={(e) => handleXauFormChange('sop', e.target.value)} className={glassInput}>
                        <option value="">Pilih...</option>
                        <option value="ya">Ya, sesuai SOP</option>
                        <option value="tidak">Ada pelanggaran</option>
                      </select>
                    </div>
                    <div className="flex items-end">
                      <button onClick={handleXauSubmit} className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 font-black uppercase tracking-[0.12em] text-[10px]">Simpan trade</button>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase tracking-[0.18em] text-slate-400 block mb-2">Lesson learned</label>
                    <textarea value={xauForm.notes} onChange={(e) => handleXauFormChange('notes', e.target.value)} rows="3" placeholder="Kenapa entry? Pelanggaran SOP? Yang dipelajari?" className={`${glassInput} min-h-[90px] resize-none`} />
                  </div>

                  {xauError && <div className="mt-3 rounded-xl border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">{xauError}</div>}
                </div>

                <div className={`${glassCard} overflow-hidden`}>
                  <div className="p-6 border-b border-white/5">
                    <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-slate-300">Log trade hari ini</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-300 whitespace-nowrap">
                      <thead className="bg-white/[0.02] text-slate-400 border-b border-white/[0.05]">
                        <tr>
                          <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px]">#</th>
                          <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px]">Setup</th>
                          <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px]">Arah</th>
                          <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px]">Konfluens</th>
                          <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px]">P/L (R)</th>
                          <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px]">SOP</th>
                          <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px]">Notes</th>
                        </tr>
                      </thead>
                      <tbody>
                        {xauTrades.length === 0 ? (
                          <tr>
                            <td colSpan="7" className="px-6 py-8 text-center text-slate-500">Belum ada trade yang dicatat hari ini.</td>
                          </tr>
                        ) : (
                          xauTrades.map((trade, index) => (
                            <tr key={`${trade.setup}-${index}`} className="border-b border-white/[0.02]">
                              <td className="px-6 py-3">{index + 1}</td>
                              <td className="px-6 py-3">Setup {trade.setup}</td>
                              <td className={`px-6 py-3 font-bold ${trade.direction === 'BUY' ? 'text-emerald-400' : 'text-rose-400'}`}>{trade.direction}</td>
                              <td className="px-6 py-3">{trade.conf}</td>
                              <td className={`px-6 py-3 font-mono font-bold ${Number(trade.pl || 0) > 0 ? 'text-emerald-400' : Number(trade.pl || 0) < 0 ? 'text-rose-400' : 'text-slate-400'}`}>
                                {trade.pl === null ? '—' : `${Number(trade.pl) > 0 ? '+' : ''}${Number(trade.pl).toFixed(1)}R`}
                              </td>
                              <td className={`px-6 py-3 ${trade.sop === 'ya' ? 'text-emerald-400' : trade.sop === 'tidak' ? 'text-rose-400' : 'text-slate-400'}`}>
                                {trade.sop === 'ya' ? 'sesuai' : trade.sop === 'tidak' ? 'pelanggaran' : '—'}
                              </td>
                              <td className="px-6 py-3 text-slate-400">{trade.notes}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                  <div className="grid grid-cols-3 gap-4 p-6 border-t border-white/5 bg-white/[0.01]">
                    <div className="rounded-xl bg-white/[0.02] border border-white/10 p-4">
                      <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Total trade</div>
                      <div className="mt-2 text-2xl font-black text-white">{xauJournalSummary.count}/3</div>
                    </div>
                    <div className="rounded-xl bg-white/[0.02] border border-white/10 p-4">
                      <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Win rate</div>
                      <div className="mt-2 text-2xl font-black text-amber-400">{xauJournalSummary.winRate === null ? '—' : `${xauJournalSummary.winRate}%`}</div>
                    </div>
                    <div className="rounded-xl bg-white/[0.02] border border-white/10 p-4">
                      <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Total P/L</div>
                      <div className={`mt-2 text-2xl font-black ${xauJournalSummary.total >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {xauJournalSummary.total >= 0 ? '+' : ''}{xauJournalSummary.total.toFixed(1)}R
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {xauTab === 'danger' && (
              <div className="space-y-6">
                <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-5 text-sm text-rose-100/90">
                  Baca ini setiap kali ada dorongan untuk melanggar. Bukan untuk menghakimi — tapi pengingat keras sebelum membuat keputusan impulsif.
                </div>

                <div className="space-y-4">
                  <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-5">
                    <div className="text-[10px] uppercase tracking-[0.2em] text-rose-300 mb-2">Fatal #1</div>
                    <h3 className="text-xl font-bold text-white mb-2">Full margin untuk recover loss</h3>
                    <p className="text-sm leading-6 text-slate-200">Ini kebiasaan paling berbahaya. Satu trade full margin yang salah arah bisa menghapus semua kerja keras sebelumnya dalam hitungan menit.</p>
                    <div className="mt-4 rounded-xl border border-rose-500/20 bg-slate-950/40 p-3 text-sm text-rose-100">Lot size tidak pernah melebihi batas 2% risiko per trade — tidak peduli seberapa yakin dengan setupnya.</div>
                  </div>

                  <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-5">
                    <div className="text-[10px] uppercase tracking-[0.2em] text-rose-300 mb-2">Fatal #2</div>
                    <h3 className="text-xl font-bold text-white mb-2">Revenge trade setelah loss</h3>
                    <p className="text-sm leading-6 text-slate-200">Setelah loss, otak otomatis ingin 'balik modal' — ini bukan logika, ini emosi. Trade dalam kondisi emosi hampir selalu menghasilkan loss kedua yang lebih besar.</p>
                    <div className="mt-4 rounded-xl border border-rose-500/20 bg-slate-950/40 p-3 text-sm text-rose-100">Setelah loss, tutup platform dan istirahat minimal 20 menit. Setelah 2 loss berturut-turut, stop trading hari itu.</div>
                  </div>

                  <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-5">
                    <div className="text-[10px] uppercase tracking-[0.2em] text-rose-300 mb-2">Fatal #3</div>
                    <h3 className="text-xl font-bold text-white mb-2">Overtrading — lebih dari 3 posisi</h3>
                    <p className="text-sm leading-6 text-slate-200">Target 1–3 trade per hari sudah ditetapkan. Membuka lebih dari 3 posisi adalah tanda kamu sudah keluar dari sistem.</p>
                    <div className="mt-4 rounded-xl border border-rose-500/20 bg-slate-950/40 p-3 text-sm text-rose-100">Jika sudah 3 trade hari ini, platform ditutup. Profit atau loss — cukup.</div>
                  </div>
                </div>

                <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-5 text-center">
                  <p className="text-lg italic text-amber-100/90">"XAUUSD memberi peluang setiap hari — tugasku bukan menangkap semua, melainkan menangkap yang terbaik dengan risiko yang terukur."</p>
                  <button
                    onClick={() => setXauCommit('Komitmen tercatat — hari ini saya tidak akan full margin, tidak akan revenge trade, dan tidak akan overtrade.')}
                    className="mt-4 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 px-5 py-3 text-sm font-black uppercase tracking-[0.14em] text-slate-950"
                  >
                    Saya berkomitmen hari ini
                  </button>
                  {xauCommit && <div className="mt-4 text-sm text-emerald-300">{xauCommit}</div>}
                </div>
              </div>
            )}

            {xauTab === 'post' && null}
          </div>
        )}
      </div>
    </div>
  );
}