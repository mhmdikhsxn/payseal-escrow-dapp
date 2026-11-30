import { ArrowRight, Lock } from 'lucide-react';
import type { ProjectDTO } from '@pactflow/shared';
import { fmtUSDC } from '@/lib/utils';

interface FundingBannerProps {
  project: ProjectDTO;
  isClient: boolean;
  onApprove: () => void;
  onFund: () => void;
}

export function FundingBanner({
  project,
  isClient,
  onApprove,
  onFund,
}: FundingBannerProps) {
  if (project.status !== 'Created') return null;

  const isApprovedAllowance = project.approvedAllowance >= project.totalAmount;

  return (
    <div className="glass-card rounded-2xl p-6 border border-blue-500/35 bg-blue-950/15">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div>
          <div className="text-xs font-mono text-blue-400 uppercase tracking-wider">
            2-Step ERC-20 Funding Flow
          </div>
          <h2 className="text-lg font-semibold text-white mt-0.5">
            Lock {fmtUSDC(project.totalAmount)} mUSDC to Activate Escrow
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            {isClient
              ? 'Complete Step 1 (Approve Allowance) and Step 2 (Lock Funds) so the Freelancer can begin working on milestones.'
              : 'Awaiting Client wallet to approve allowance and deposit escrow funds into the smart contract.'}
          </p>
        </div>

        {isClient && (
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onApprove}
              disabled={isApprovedAllowance}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold border transition inline-flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed ${
                isApprovedAllowance
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                  : 'bg-white text-obsidian border-white hover:bg-zinc-200'
              }`}
            >
              <span>
                {isApprovedAllowance ? '✓ Step 1: Approved' : 'Step 1: Approve mUSDC'}
              </span>
            </button>
            <ArrowRight className="w-4 h-4 text-zinc-500" />
            <button
              type="button"
              onClick={onFund}
              disabled={!isApprovedAllowance}
              className="btn-primary px-5 py-2.5 rounded-xl text-xs inline-flex items-center gap-2 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Step 2: Lock Funds to Escrow</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
