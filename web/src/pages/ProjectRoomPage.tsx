import { useState } from 'react';
import { Link, useParams } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { ArrowLeft, Copy, ExternalLink } from 'lucide-react';
import { ActivityLog } from '@/components/escrow/ActivityLog';
import { FundingBanner } from '@/components/escrow/FundingBanner';
import { MilestoneCard } from '@/components/escrow/MilestoneCard';
import { SafeguardsCard } from '@/components/escrow/SafeguardsCard';
import { WalletGate } from '@/components/layout/WalletGate';
import { RaiseDisputeDialog } from '@/components/modals/RaiseDisputeDialog';
import { SubmitDeliverableDialog } from '@/components/modals/SubmitDeliverableDialog';
import { StatusBadge } from '@/components/ui/badge';
import { useEscrowActions } from '@/hooks/useEscrowActions';
import { useEscrowProjectDetail } from '@/hooks/useEscrowData';
import { useTxToast } from '@/hooks/useTxToast';
import { APP_CONFIG } from '@/lib/contracts';
import { fmtUSDC, shortAddr } from '@/lib/utils';
import { NotFoundPage } from '@/pages/NotFoundPage';

export function ProjectRoomPage() {
  const { hash } = useParams({ from: '/escrow/$hash' });
  const { env, project, allProjects, isLoading, isNotFound, refetchProject } =
    useEscrowProjectDetail(hash);
  const actions = useEscrowActions(refetchProject);
  const { showToast } = useTxToast();

  const [submitModalIdx, setSubmitModalIdx] = useState<number | null>(null);
  const [disputeModalIdx, setDisputeModalIdx] = useState<number | null>(null);

  if (!env.isConnected) {
    return (
      <WalletGate
        title="Connect Wallet to Enter Escrow Room"
        description="Connect your wallet on Base Sepolia to inspect this escrow agreement and sign milestone actions."
      />
    );
  }

  if (isLoading) {
    return (
      <div className="glass-card rounded-2xl p-10 text-center text-sm text-zinc-400">
        Verifying escrow hash &amp; loading on-chain state...
      </div>
    );
  }

  if (isNotFound || !project) {
    return <NotFoundPage requestedRef={hash} />;
  }

  const activeAddr = env.activeAddress.toLowerCase();
  const activeParty: 'client' | 'freelancer' | 'arbiter' | 'viewer' =
    project.client.toLowerCase() === activeAddr
      ? 'client'
      : project.freelancer.toLowerCase() === activeAddr
        ? 'freelancer'
        : project.arbiter.toLowerCase() === activeAddr
          ? 'arbiter'
          : 'viewer';

  const fundedPct =
    project.totalAmount > 0
      ? Math.round((project.fundedAmount / project.totalAmount) * 100)
      : 0;
  const releasedPct =
    project.totalAmount > 0
      ? Math.round((project.releasedAmount / project.totalAmount) * 100)
      : 0;

  const copyAddress = (addr: string, label: string) => {
    navigator.clipboard?.writeText(addr);
    showToast(`${label} copied to clipboard.`);
  };

  const parties = [
    { label: 'Client', addr: project.client, key: 'cl//./ent' as const },
    { label: 'Freelancer', addr: project.freelancer, key: 'freelancer' as const },
    { label: 'Arbiter', addr: project.arbiter, key: 'arbiter' as const },
  ];

  const submitTargetMs =
    submitModalIdx !== null ? project.milestones[submitModalIdx] : null;
  const disputeTargetMs =
    disputeModalIdx !== null ? project.milestones[disputeModalIdx] : null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      {/* Back & Project Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Dashboard</span>
        </Link>

        {allProjects.length > 1 && (
          <div className="flex items-center gap-2 text-xs">
            <span className="text-zinc-500">Your Projects:</span>
            {allProjects.map((proj) => (
              <Link
                key={proj.id}
                to="/escrow/$hash"
                params={{ hash: proj.metadataHash }}
                className={`px-2.5 py-1 rounded-md font-mono border ${
                  proj.id === project.id
                    ? 'bg-white text-obsidian border-white font-semibold'
                    : 'border-white/10 text-zinc-400 hover:text-white'
                }`}
              >
                {shortAddr(proj.metadataHash)}
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Project Header Card */}
      <div className="glass-card rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono text-zinc-400">
                ESCROW #{project.id}
              </span>
              <StatusBadge status={project.status} />
              <span className="text-xs px-2 py-0.5 rounded bg-white/5 text-zinc-400">
                Arbiter Fee: {project.arbiterFeeBps / 100}%
              </span>
              <button
                type="button"
                onClick={() => copyAddress(project.metadataHash, 'Escrow Room Hash')}
                className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded bg-white/5 text-zinc-400 hover:text-white transition cursor-pointer"
                title="Copy secure escrow hash"
              >
                <span>Hash: {shortAddr(project.metadataHash)}</span>
                <Copy className="w-3 h-3" />
              </button>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-white">
              {project.title}
            </h1>
            <p className="text-sm text-zinc-400 leading-relaxed">
              {project.description}
            </p>
          </div>

          <div className="lg:text-right shrink-0 space-y-2">
            <div className="text-xs text-zinc-400">Total Escrow Value</div>
            <div className="text-3xl font-mono font-semibold text-white">
              {fmtUSDC(project.totalAmount)}{' '}
              <span className="text-sm text-zinc-400">mUSDC</span>
            </div>
            <div className="text-xs font-mono text-emerald-400">
              Released: {fmtUSDC(project.releasedAmount)} mUSDC ({releasedPct}%)
            </div>
            {project.status === 'Created' && activeParty === 'client' && (
              <button
                type="button"
                onClick={() => actions.cancelProject(project)}
                className="mt-2 px-3 py-1.5 rounded-lg border border-red-500/30 text-red-300 hover:bg-red-500/10 text-xs transition cursor-pointer"
              >
                Cancel Unfunded Project
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-6">
          <div className="flex justify-between text-[11px] font-mono text-zinc-400 mb-1.5">
            <span>
              Locked: {fmtUSDC(Math.max(0, project.fundedAmount - project.releasedAmount))}{' '}
              mUSDC
            </span>
            <span>
              Funded {fundedPct}% • Released {releasedPct}%
            </span>
          </div>
          <div className="h-2 bg-white/10 rounded-full overflow-hidden flex">
            <div
              className="h-full bg-emerald-400 transition-all duration-500"
              style={{ width: `${releasedPct}%` }}
            />
            <div
              className="h-full bg-blue-500 transition-all duration-500"
              style={{ width: `${Math.max(0, fundedPct - releasedPct)}%` }}
            />
          </div>
        </div>

        {/* 3 Parties Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 pt-5 border-t border-white/10 text-xs">
          {parties.map((party) => {
            const isYou = activeParty === party.key;
            return (
              <div
                key={party.key}
                className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 border ${
                  isYou
                    ? 'bg-blue-500/10 border-blue-500/40'
                    : 'bg-obsidian/60 border-white/5'
                }`}
              >
                <div>
                  <div
                    className={`text-[10px] uppercase tracking-wider ${
                      isYou ? 'text-blue-300 font-semibold' : 'text-zinc-500'
                    }`}
                  >
                    {party.label} {isYou ? '(You)' : ''}
                  </div>
                  <div className="font-mono text-zinc-200 mt-0.5">
                    {shortAddr(party.addr)}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => copyAddress(party.addr, `${party.label} address`)}
                    className="p-1.5 rounded-md hover:bg-white/10 text-zinc-400 hover:text-white cursor-pointer"
                    title="Copy address"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <a
                    href={`${APP_CONFIG.explorerBase}/address/${party.addr}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-md hover:bg-white/10 text-zinc-400 hover:text-white"
                    title="View on Basescan"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2-Step Funding Panel */}
      <FundingBanner
        project={project}
        isClient={activeParty === 'client'}
        onApprove={() => actions.approveUsdc(project)}
        onFund={() => actions.fundProject(project)}
      />

      {/* Main Content Grid: Milestones (Left 8 cols) + Activity Log (Right 4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">
              Interactive Milestone Timeline
            </h2>
            <span className="text-xs text-zinc-400">
              Viewing as <strong className="text-white">{env.activeLabel}</strong>
            </span>
          </div>

          {project.milestones.map((ms) => (
            <MilestoneCard
              key={ms.index}
              project={project}
              milestone={ms}
              activeParty={activeParty}
              onOpenSubmit={() => setSubmitModalIdx(ms.index)}
              onApprove={() => actions.approveMilestone(project, ms.index)}
              onClaimTimeout={() => actions.claimTimeout(project, ms.index)}
              onOpenDispute={() => setDisputeModalIdx(ms.index)}
              onResolveDispute={(pct, note) =>
                actions.resolveDispute(project, ms.index, pct, note)
              }
            />
          ))}
        </div>

        <div className="lg:col-span-4 space-y-4">
          <ActivityLog activities={project.activities} />
          <SafeguardsCard metadataHash={project.metadataHash} />
        </div>
      </div>

      {/* Radix Dialog Modals */}
      {submitTargetMs && (
        <SubmitDeliverableDialog
          open={submitModalIdx !== null}
          onOpenChange={(open) => !open && setSubmitModalIdx(null)}
          milestoneIndex={submitTargetMs.index}
          milestoneTitle={submitTargetMs.title}
          onConfirm={(url, notes) =>
            actions.submitDeliverable(project, submitTargetMs.index, url, notes)
          }
        />
      )}

      {disputeTargetMs && (
        <RaiseDisputeDialog
          open={disputeModalIdx !== null}
          onOpenChange={(open) => !open && setDisputeModalIdx(null)}
          milestoneIndex={disputeTargetMs.index}
          amount={disputeTargetMs.amount}
          onConfirm={(reason) =>
            actions.raiseDispute(project, disputeTargetMs.index, reason)
          }
        />
      )}
    </motion.section>
  );
}
