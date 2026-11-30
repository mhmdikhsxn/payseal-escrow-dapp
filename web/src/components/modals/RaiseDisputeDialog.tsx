import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { fmtUSDC } from '@/lib/utils';

interface RaiseDisputeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  milestoneIndex: number;
  amount: number;
  onConfirm: (reason: string) => Promise<void> | void;
}

export function RaiseDisputeDialog({
  open,
  onOpenChange,
  milestoneIndex,
  amount,
  onConfirm,
}: RaiseDisputeDialogProps) {
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (open) setReason('');
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    onOpenChange(false);
    await onConfirm(reason);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-xs font-mono text-red-400 uppercase tracking-wider">
              Freeze Milestone #{milestoneIndex + 1}
            </div>
            <DialogTitle className="mt-0.5">Raise On-Chain Dispute</DialogTitle>
          </div>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="text-zinc-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <DialogDescription className="mb-4">
          Raising a dispute freezes{' '}
          <strong className="text-white">{fmtUSDC(amount)} mUSDC</strong> and
          pauses the auto-release timer until the Arbiter reaches a decision.
        </DialogDescription>

        <form onSubmit={handleSubmit}>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Dispute Reason &amp; Supporting Evidence
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain scope discrepancies or delivery issues..."
              className="w-full rounded-xl bg-obsidian border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-red-500 outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 mt-6">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="px-4 py-2 rounded-xl border border-white/10 text-xs text-zinc-300 hover:bg-white/5 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-red-500 text-white font-semibold text-xs hover:bg-red-400 transition cursor-pointer"
            >
              Lock Funds &amp; Raise Dispute
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
