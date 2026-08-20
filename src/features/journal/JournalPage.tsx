import { Lock } from 'lucide-react';
import { NotebookPen } from 'lucide-react';
import SectionHeader from '../../components/ui/SectionHeader';
import GlassCard from '../../components/ui/GlassCard';
import PreSessionPanel from './PreSessionPanel';
import TradeForm from './TradeForm';
import TradeHistory from './TradeHistory';
import { usePreSession } from '../../hooks/usePreSession';
import { todayKey } from '../../lib/date';

export default function JournalPage() {
  const date = todayKey();
  const { data: session } = usePreSession(date);
  const unlocked = session?.is_completed === true;

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Journal Trade"
        icon={<NotebookPen size={14} />}
        title="Catat Setiap Trade dengan Disiplin"
        description="Lengkapi pre-session plan, lalu catat entri melalui 5 domain: aksi, teknikal, fundamental, manajemen, dan psikologi."
      />

      <PreSessionPanel />

      {unlocked ? (
        <>
          <TradeForm preSessionId={session?.id ?? null} />
          <TradeHistory />
        </>
      ) : (
        <GlassCard>
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
              <Lock size={22} className="text-amber-400" />
            </div>
            <div>
              <h3 className="font-bold text-white">Form entri terkunci</h3>
              <p className="text-sm text-slate-400">
                Selesaikan Pre-Session Plan di atas untuk membuka form entri trade dan riwayat hari ini.
              </p>
            </div>
          </div>
        </GlassCard>
      )}
    </div>
  );
}