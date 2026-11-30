import { ShieldCheck } from 'lucide-react';
import { shortAddr } from '@/lib/utils';

export function SafeguardsCard({ metadataHash }: { metadataHash: string }) {
  return (
    <div className="glass-card rounded-2xl p-5 text-xs space-y-2.5">
      <div className="font-semibold text-white flex items-center gap-1.5">
        <ShieldCheck className="w-4 h-4 text-emerald-400" />
        <span>Contract Safeguards</span>
      </div>
      <div className="text-zinc-400 space-y-1.5 leading-relaxed">
        <div>
          • <span className="text-zinc-200">CEI Pattern + ReentrancyGuard</span> active across all token transfers.
        </div>
        <div>
          • <span className="text-zinc-200">6-Decimal Precision</span> identical to native USDC.
        </div>
        <div>
          • <span className="text-zinc-200">Metadata Hash:</span>{' '}
          <span className="font-mono text-[10px] text-zinc-500 break-all">
            {shortAddr(metadataHash)}
          </span>
        </div>
      </div>
    </div>
  );
}
