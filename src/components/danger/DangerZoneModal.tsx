import { ShieldAlert } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { formatDateLong } from '../../lib/date';

interface DangerZoneModalProps {
  open: boolean;
  onCommit: () => void;
}

const FATALS = [
  {
    no: 'Fatal #1',
    title: 'Full margin untuk recover loss',
    desc: 'Kebiasaan paling berbahaya. Satu trade full margin yang salah arah bisa menghapus semua kerja keras sebelumnya dalam hitungan menit.',
    rule: 'Lot size tidak pernah melebihi batas 2% risiko per trade — tidak peduli seberapa yakin dengan setupnya.',
  },
  {
    no: 'Fatal #2',
    title: 'Revenge trade setelah loss',
    desc: "Setelah loss, otak otomatis ingin 'balik modal' — ini bukan logika, ini emosi. Trade dalam kondisi emosi hampir selalu menghasilkan loss kedua yang lebih besar.",
    rule: 'Setelah loss, tutup platform dan istirahat minimal 20 menit. Setelah 2 loss berturut-turut, stop trading hari itu.',
  },
  {
    no: 'Fatal #3',
    title: 'Overtrading — lebih dari 3 posisi',
    desc: 'Target 1–3 trade per hari sudah ditetapkan. Membuka lebih dari 3 posisi adalah tanda kamu sudah keluar dari sistem.',
    rule: 'Jika sudah 3 trade hari ini, platform ditutup. Profit atau loss — cukup.',
  },
];

export default function DangerZoneModal({ open, onCommit }: DangerZoneModalProps) {
  return (
    <Modal open={open} title="Danger Zone" closable={false} size="lg">
      <div className="space-y-6">
        <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-5 text-sm text-rose-100/90 flex items-start gap-3">
          <ShieldAlert size={20} className="text-rose-400 shrink-0 mt-0.5" />
          <div>
            Baca ini setiap kali ada dorongan untuk melanggar. Bukan untuk menghakimi — tapi pengingat
            keras sebelum membuat keputusan impulsif. Komitmen ini dicatat otomatis setiap hari.
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {FATALS.map((f) => (
            <div key={f.no} className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-5">
              <div className="text-[10px] uppercase tracking-[0.2em] text-rose-300 mb-2">{f.no}</div>
              <h3 className="text-base font-bold text-white mb-2">{f.title}</h3>
              <p className="text-sm leading-6 text-slate-200">{f.desc}</p>
              <div className="mt-4 rounded-xl border border-rose-500/20 bg-slate-950/40 p-3 text-xs leading-5 text-rose-100">
                {f.rule}
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-6 text-center">
          <p className="text-base italic text-amber-100/90">
            &ldquo;XAUUSD memberi peluang setiap hari — tugasku bukan menangkap semua, melainkan menangkap
            yang terbaik dengan risiko yang terukur.&rdquo;
          </p>
          <div className="mt-5 flex flex-col items-center gap-3">
            <Button variant="amber" size="lg" onClick={onCommit} className="uppercase tracking-[0.14em]">
              Saya berkomitmen hari ini
            </Button>
            <p className="text-xs text-slate-500">Berlaku untuk {formatDateLong(new Date())}</p>
          </div>
        </div>
      </div>
    </Modal>
  );
}