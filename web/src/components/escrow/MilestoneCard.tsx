import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Flag,
  Link as LinkIcon,
  ShieldAlert,
  Upload,
} from 'lucide-react';
import type { MilestoneDTO, ProjectDTO } from '@pactflow/shared';
import { StatusBadge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { fmtUSDC } from '@/lib/utils';
import { TokenUSDC } from '@web3icons/react';

interface MilestoneCardProps {
  project: ProjectDTO;
  milestone: MilestoneDTO;
  activeParty: 'client' | 'freelancer' | 'arbiter' | 'viewer';
  onOpenSubmit: () => void;
  onApprove: () => void;
  onClaimTimeout: () => void;
  onOpenDispute: () => void;
  onResolveDispute: (clientPct: number, note: string) => void;
}

export function MilestoneCard({
  project,
  milestone,
  activeParty,
  onOpenSubmit,
  onApprove,
  onClaimTimeout,
  onOpenDispute,
  onResolveDispute,
}: MilestoneCardProps) {
  const [clientPct, setClientPct] = useState(50);
  const [arbiterNote, setArbiterNote] = useState('');

  const idx = milestone.index;
  const daysSinceSubmit = milestone.submittedAt
    ? Math.floor((Date.now() - milestone.submittedAt) / 86400000)
    : 0;
  const canClaimTimeout = milestone.status === 'Submitted' && daysSinceSubmit >= 7;

  const arbiterFee = (milestone.amount * project.arbiterFeeBps) / 10000;
  const distributable = milestone.amount - arbiterFee;
  const clientShare = (distributable * clientPct) / 100;
  const freelancerShare = distributable - clientShare;

  return (
    <div
      className={`glass-card rounded-2xl p-5 sm:p-6 space-y-4 ${
        milestone.status === 'Disputed' ? 'border-red-500/40' : ''
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-mono text-zinc-500">
              MILESTONE #{idx + 1}
            </span>
            <StatusBadge status={milestone.status} />
            <span className="text-[11px] font-mono text-zinc-500">
              Due: {milestone.deadline}
            </span>
          </div>
          <h3 className="text-base font-semibold text-white">{milestone.title}</h3>
          <p className="text-xs text-zinc-400">{milestone.scope}</p>
        </div>

        <div className="text-left sm:text-right shrink-0">
          <div className="text-lg font-mono font-semibold text-white inline-flex items-center gap-1.5">
            <TokenUSDC variant="branded" size={16} />
            <span>{fmtUSDC(milestone.amount)}</span>
            <span className="text-xs text-zinc-400">mUSDC</span>
          </div>
        </div>
      </div>

      {/* Deliverable Box */}
      {milestone.deliverableUrl && (
        <div className="rounded-xl bg-obsidian/80 border border-white/10 p-3.5 text-xs space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-zinc-400 font-medium">
              Deliverable Submitted ({daysSinceSubmit}d ago)
            </span>
            <span className="font-mono text-[10px] text-zinc-500">
              Hash: {milestone.deliverableHash}
            </span>
          </div>
          <a
            href={milestone.deliverableUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-400 hover:underline break-all inline-flex items-center gap-1"
          >
            <LinkIcon className="w-3 h-3 shrink-0" />
            <span>{milestone.deliverableUrl}</span>
          </a>
          {milestone.deliverableNotes && (
            <p className="text-zinc-300">{milestone.deliverableNotes}</p>
          )}
        </div>
      )}

      {/* Dispute Notice */}
      {milestone.status === 'Disputed' && (
        <div className="rounded-xl bg-red-950/30 border border-red-500/30 p-3.5 text-xs text-red-200">
          <div className="font-semibold flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-red-400" />
            <span>
              Funds Frozen — Raised by {milestone.disputeRaisedBy || 'Party'}
            </span>
          </div>
          <p className="mt-1 text-red-100/80">
            &ldquo;{milestone.disputeReason || 'Awaiting Arbiter review.'}&rdquo;
          </p>
        </div>
      )}

      {/* Resolution Result */}
      {milestone.resolutionSummary && (
        <div className="rounded-xl bg-purple-950/30 border border-purple-500/30 p-3.5 text-xs text-purple-200">
          <div className="font-semibold">Arbiter Resolution Executed</div>
          <p className="mt-1 text-purple-100/80">{milestone.resolutionSummary}</p>
        </div>
      )}

      {/* Arbiter Resolution Panel */}
      {milestone.status === 'Disputed' && activeParty === 'arbiter' && (
        <div className="rounded-xl bg-obsidian border border-purple-500/40 p-4 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-purple-300">
              Arbiter Resolution Panel
            </span>
            <span className="text-xs font-mono text-white">
              Client {clientPct}% / Freelancer {100 - clientPct}%
            </span>
          </div>

          <div>
            <Slider
              aria-label="Client Split Percentage"
              min={0}
              max={100}
              step={1}
              value={[clientPct]}
              onValueChange={(vals) => setClientPct(vals[0] ?? 50)}
            />
            <div className="flex justify-between text-[10px] font-mono text-zinc-500 mt-1">
              <span>100% Freelancer</span>
              <span>50 / 50</span>
              <span>100% Client Refund</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg bg-surface p-2.5 border border-white/5">
              <div className="text-[10px] text-zinc-500">Client Refund</div>
              <div className="font-mono font-semibold text-white mt-0.5">
                {fmtUSDC(clientShare)} mUSDC
              </div>
            </div>
            <div className="rounded-lg bg-surface p-2.5 border border-white/5">
              <div className="text-[10px] text-zinc-500">Freelancer Payout</div>
              <div className="font-mono font-semibold text-emerald-400 mt-0.5">
                {fmtUSDC(freelancerShare)} mUSDC
              </div>
            </div>
            <div className="rounded-lg bg-surface p-2.5 border border-white/5">
              <div className="text-[10px] text-zinc-500">
                Arbiter Fee ({project.arbiterFeeBps / 100}%)
              </div>
              <div className="font-mono font-semibold text-purple-300 mt-0.5">
                {fmtUSDC(arbiterFee)} mUSDC
              </div>
            </div>
          </div>

          <input
            type="text"
            value={arbiterNote}
            onChange={(e) => setArbiterNote(e.target.value)}
            placeholder="Arbitration decision notes..."
            className="w-full rounded-lg bg-surface border border-white/10 px-3 py-2 text-xs text-white outline-none focus:border-purple-400"
          />

          <button
            type="button"
            onClick={() => onResolveDispute(clientPct, arbiterNote)}
            className="w-full py-2.5 rounded-xl bg-purple-500 hover:bg-purple-400 text-white font-semibold text-xs transition cursor-pointer"
          >
            Execute resolveDispute() On-Chain
          </button>
        </div>
      )}

      {/* Dynamic Action Bar based on Connected Party Role */}
      {project.status === 'Active' &&
        (milestone.status === 'Pending' || milestone.status === 'Submitted') && (
          <div className="pt-3 border-t border-white/5 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              {activeParty === 'freelancer' && milestone.status === 'Pending' && (
                <button
                  type="button"
                  onClick={onOpenSubmit}
                  className="btn-primary px-4 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Submit Deliverable</span>
                </button>
              )}

              {activeParty === 'freelancer' && milestone.status === 'Submitted' && (
                <button
                  type="button"
                  onClick={onClaimTimeout}
                  disabled={!canClaimTimeout}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold border transition inline-flex items-center gap-1.5 ${
                    canClaimTimeout
                      ? 'bg-emerald-500 text-obsidian border-emerald-400 hover:bg-emerald-400 cursor-pointer'
                      : 'bg-white/5 border-white/10 text-zinc-500 cursor-not-allowed'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>
                    {canClaimTimeout
                      ? 'Claim Timeout Auto-Release'
                      : `Timeout Claim (${Math.max(0, 7 - daysSinceSubmit)}d left)`}
                  </span>
                </button>
              )}

              {activeParty === 'client' && milestone.status === 'Submitted' && (
                <button
                  type="button"
                  onClick={onApprove}
                  className="btn-primary px-4 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Approve &amp; Release {fmtUSDC(milestone.amount)} mUSDC</span>
                </button>
              )}

              {activeParty === 'client' && milestone.status === 'Pending' && (
                <span className="text-xs text-zinc-500">
                  Awaiting deliverable submission from Freelancer.
                </span>
              )}

              {activeParty === 'arbiter' && (
                <span className="text-xs text-zinc-500">
                  Arbiter actions are only enabled when a milestone is Disputed.
                </span>
              )}

              {activeParty === 'viewer' && (
                <span className="text-xs text-zinc-500">
                  Connect as Client, Freelancer, or Arbiter to execute milestone actions.
                </span>
              )}
            </div>

            {(activeParty === 'client' || activeParty === 'freelancer') && (
              <button
                type="button"
                onClick={onOpenDispute}
                className="px-3 py-1.5 rounded-lg border border-red-500/30 text-red-300 hover:bg-red-500/10 text-xs transition inline-flex items-center gap-1 cursor-pointer"
              >
                <Flag className="w-3 h-3" />
                <span>Raise Dispute</span>
              </button>
            )}
          </div>
        )}

      {milestone.status === 'Disputed' && activeParty !== 'arbiter' && (
        <div className="pt-2 border-t border-white/5 flex items-center justify-between text-xs">
          <span className="text-zinc-400">
            Awaiting resolution from the designated Arbiter wallet.
          </span>
        </div>
      )}
    </div>
  );
}
