import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { useTxToast } from '@/hooks/useTxToast';

interface SubmitDeliverableDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  milestoneIndex: number;
  milestoneTitle: string;
  onConfirm: (url: string, notes: string) => Promise<void> | void;
}

export function SubmitDeliverableDialog({
  open,
  onOpenChange,
  milestoneIndex,
  milestoneTitle,
  onConfirm,
}: SubmitDeliverableDialogProps) {
  const [url, setUrl] = useState('');
  const [notes, setNotes] = useState('');
  const { showToast } = useTxToast();

  useEffect(() => {
    if (open) {
      setUrl('');
      setNotes(
        `All requirements for milestone "${milestoneTitle}" are complete and verified.`
      );
    }
  }, [open, milestoneTitle]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedUrl = url.trim();
    if (!trimmedUrl) {
      showToast('Deliverable URL is required.', 'error');
      return;
    }
    onOpenChange(false);
    await onConfirm(trimmedUrl, notes.trim());
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-xs font-mono text-blue-400 uppercase tracking-wider">
              Milestone #{milestoneIndex + 1}
            </div>
            <DialogTitle className="mt-0.5">Submit Deliverable</DialogTitle>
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
          Links &amp; notes are stored off-chain (PostgreSQL + EIP-191), while{' '}
          <span className="font-mono text-zinc-200">keccak256(deliverableHash)</span>{' '}
          is locked on-chain via{' '}
          <span className="font-mono text-zinc-200">submitMilestone()</span>.
        </DialogDescription>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Deliverable URL (GitHub PR / Figma / Staging)
            </label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://github.com/your-org/repo/pull/1"
              className="w-full rounded-xl bg-obsidian border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Completion Notes
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl bg-obsidian border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-blue-500 outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 mt-6 pt-2">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="px-4 py-2 rounded-xl border border-white/10 text-xs text-zinc-300 hover:bg-white/5 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary px-4 py-2 rounded-xl text-xs cursor-pointer"
            >
              Sign &amp; Submit On-Chain
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
