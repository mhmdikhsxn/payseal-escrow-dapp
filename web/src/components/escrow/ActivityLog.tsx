import type { ActivityDTO } from '@pactflow/shared';
import { APP_CONFIG } from '@/lib/contracts';
import { shortAddr } from '@/lib/utils';

export function ActivityLog({ activities }: { activities: ActivityDTO[] }) {
  return (
    <div className="glass-card rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-white">On-Chain Activity Log</h3>
        <span className="text-[10px] font-mono text-emerald-400">Synced RPC</span>
      </div>

      <div className="space-y-4">
        {activities.length === 0 ? (
          <div className="text-xs text-zinc-500">No on-chain events recorded yet.</div>
        ) : (
          activities.map((act, i) => (
            <div
              key={`${act.hash}-${i}`}
              className="relative pl-4 border-l border-white/10 space-y-1"
            >
              <span className="w-2 h-2 rounded-full bg-blue-400 absolute -left-[4.5px] top-1.5" />
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono font-semibold text-zinc-200">
                  {act.event}
                </span>
                <span className="text-[10px] text-zinc-500">{act.time}</span>
              </div>
              <p className="text-xs text-zinc-400 leading-snug">{act.detail}</p>
              <a
                href={`${APP_CONFIG.explorerBase}/tx/${act.hash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[10px] font-mono text-blue-400 hover:underline"
              >
                {shortAddr(act.hash)} ↗
              </a>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
