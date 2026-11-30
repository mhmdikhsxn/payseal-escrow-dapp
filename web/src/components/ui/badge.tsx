import { cn } from '@/lib/utils';

const STATUS_STYLE_MAP: Record<string, string> = {
  Created: 'bg-zinc-500/15 text-zinc-300 border-zinc-500/30',
  Active: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  Completed: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Cancelled: 'bg-red-500/15 text-red-300 border-red-500/30',
  Pending: 'bg-zinc-500/15 text-zinc-300 border-zinc-500/30',
  Submitted: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Approved: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Disputed: 'bg-red-500/15 text-red-300 border-red-500/30',
  Refunded: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border',
        STATUS_STYLE_MAP[status] ?? STATUS_STYLE_MAP.Pending,
        className
      )}
    >
      {status}
    </span>
  );
}
