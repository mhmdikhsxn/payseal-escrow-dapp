import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Plus, Rocket, Trash2 } from 'lucide-react';
import { isAddress } from 'viem';
import { WalletGate } from '@/components/layout/WalletGate';
import { useEscrowActions } from '@/hooks/useEscrowActions';
import { useEscrowProjects } from '@/hooks/useEscrowData';
import { useTxToast } from '@/hooks/useTxToast';
import { APP_CONFIG } from '@/lib/contracts';
import { fmtUSDC, shortAddr } from '@/lib/utils';
import { TokenUSDC } from '@web3icons/react';

interface DraftMilestone {
  title: string;
  amount: number;
  deadline: string;
  scope: string;
}

export function CreateWizardPage() {
  const { env, refetchAll } = useEscrowProjects();
  const { createProject } = useEscrowActions(refetchAll);
  const { showToast } = useTxToast();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Web3 Development');
  const [description, setDescription] = useState('');
  const [freelancer, setFreelancer] = useState('');
  const [arbiter, setArbiter] = useState<string>(APP_CONFIG.defaultArbiter ?? '');
  const [arbiterFeePct, setArbiterFeePct] = useState<number>(2);
  const [milestones, setMilestones] = useState<DraftMilestone[]>([
    {
      title: 'Milestone 1',
      amount: 1000,
      deadline: '2026-12-15',
      scope: 'Initial delivery and review.',
    },
  ]);

  if (!env.isConnected) {
    return (
      <WalletGate
        title="Connect Wallet to Create Escrow"
        description="Connect your Client wallet on Base Sepolia to deploy a new milestone escrow agreement and sign its metadata."
      />
    );
  }

  const arbiterFeeBps = Math.round(arbiterFeePct * 100);
  const total = milestones.reduce((s, m) => s + Number(m.amount || 0), 0);
  const steps = [
    '1. Parties & Scope',
    '2. Milestone Breakdown',
    '3. Review & Deploy',
  ];

  const goToStep = (next: 1 | 2 | 3) => {
    if (next === 2) {
      if (!title.trim()) {
        showToast('Project title is required before proceeding.', 'error');
        return;
      }
      if (!isAddress(freelancer.trim())) {
        showToast('Enter a valid Freelancer EVM wallet address (0x...).', 'error');
        return;
      }
      if (!isAddress(arbiter.trim())) {
        showToast('Enter a valid Arbiter EVM wallet address (0x...).', 'error');
        return;
      }
      const clientLower = env.activeAddress.toLowerCase();
      const flLower = freelancer.trim().toLowerCase();
      const arbLower = arbiter.trim().toLowerCase();
      if (flLower === clientLower || arbLower === clientLower || flLower === arbLower) {
        showToast(
          'Client, Freelancer, and Arbiter must be three distinct wallet addresses.',
          'error'
        );
        return;
      }
    }
    if (next === 3) {
      const invalid = milestones.some((m) => !m.title.trim() || Number(m.amount) <= 0);
      if (invalid || milestones.length === 0) {
        showToast(
          'Ensure every milestone has a title and an amount greater than 0 mUSDC.',
          'error'
        );
        return;
      }
    }
    setStep(next);
  };

  const addMilestone = () => {
    setMilestones((prev) => [
      ...prev,
      {
        title: `Milestone #${prev.length + 1}`,
        amount: 500,
        deadline: '2026-12-30',
        scope: 'Deliverable aligned with this stage specification.',
      },
    ]);
  };

  const removeMilestone = (idx: number) => {
    if (milestones.length <= 1) {
      showToast('At least 1 milestone is required.', 'error');
      return;
    }
    setMilestones((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateMilestone = (idx: number, patch: Partial<DraftMilestone>) => {
    setMilestones((prev) =>
      prev.map((m, i) => (i === idx ? { ...m, ...patch } : m))
    );
  };

  const handleDeploy = async () => {
    await createProject({
      title,
      category,
      description,
      freelancer: freelancer.trim(),
      arbiter: arbiter.trim(),
      arbiterFeeBps,
      milestones,
    });
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="max-w-3xl mx-auto space-y-8"
    >
      <div>
        <div className="text-xs font-mono uppercase tracking-wider text-blue-400">
          3-Step Escrow Builder
        </div>
        <h1 className="text-3xl font-semibold text-white mt-1">
          Create New Escrow
        </h1>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-3 gap-2">
        {steps.map((label, i) => {
          const num = (i + 1) as 1 | 2 | 3;
          const isCurrent = step === num;
          const isDone = step > num;
          return (
            <div
              key={label}
              className={`rounded-xl px-3.5 py-2.5 border text-xs font-medium flex items-center gap-2 ${
                isCurrent
                  ? 'bg-white/10 border-white/30 text-white'
                  : isDone
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                    : 'bg-surface/60 border-white/5 text-zinc-500'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono shrink-0 ${
                  isDone
                    ? 'bg-emerald-500 text-obsidian font-bold'
                    : isCurrent
                      ? 'bg-white text-obsidian font-bold'
                      : 'bg-white/10'
                }`}
              >
                {isDone ? '✓' : num}
              </span>
              <span className="truncate">{label.split('. ')[1]}</span>
            </div>
          );
        })}
      </div>

      <div className="glass-card rounded-2xl p-6 sm:p-8">
        {step === 1 && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs text-zinc-400 mb-1.5">
                  Project Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Landing Page & Staking Smart Contract"
                  className="w-full rounded-xl bg-obsidian border border-white/10 px-4 py-2.5 text-sm text-white focus:border-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl bg-obsidian border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-blue-500 outline-none"
                >
                  <option>Web3 Development</option>
                  <option>UI/UX Design</option>
                  <option>Security Audit</option>
                  <option>Full-Stack App</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1.5">
                Summary &amp; General Scope
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe expected deliverables and acceptance criteria..."
                className="w-full rounded-xl bg-obsidian border border-white/10 px-4 py-2.5 text-sm text-white focus:border-blue-500 outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/10">
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">
                  Freelancer Wallet (Recipient) *
                </label>
                <input
                  type="text"
                  value={freelancer}
                  onChange={(e) => setFreelancer(e.target.value)}
                  placeholder="0x... Freelancer address"
                  className="w-full rounded-xl bg-obsidian border border-white/10 px-3.5 py-2.5 text-xs font-mono text-white focus:border-blue-500 outline-none"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs text-zinc-400">
                    Arbiter Wallet (Dispute Mediator) *
                  </label>
                  {APP_CONFIG.defaultArbiter && (
                    <button
                      type="button"
                      onClick={() => {
                        setArbiter(APP_CONFIG.defaultArbiter!);
                        showToast('Protocol default Arbiter address applied.');
                      }}
                      className="text-[11px] text-blue-400 hover:underline cursor-pointer"
                    >
                      Use Default Arbiter
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={arbiter}
                  onChange={(e) => setArbiter(e.target.value)}
                  placeholder="0x... Arbiter address"
                  className="w-full rounded-xl bg-obsidian border border-white/10 px-3.5 py-2.5 text-xs font-mono text-white focus:border-blue-500 outline-none"
                />
              </div>
            </div>

            <div className="max-w-xs">
              <label className="block text-xs text-zinc-400 mb-1.5">
                Arbiter Fee (%) (Charged only if a Dispute occurs)
              </label>
              <input
                type="number"
                min={0}
                max={10}
                step={0.5}
                value={arbiterFeePct}
                onChange={(e) => setArbiterFeePct(Number(e.target.value || 0))}
                className="w-full rounded-xl bg-obsidian border border-white/10 px-4 py-2.5 text-sm font-mono text-white focus:border-blue-500 outline-none"
              />
            </div>

            <div className="flex justify-end pt-4">
              <button
                type="button"
                onClick={() => goToStep(2)}
                className="btn-primary px-6 py-2.5 rounded-xl text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Continue to Milestones</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Milestone Breakdown
                </h2>
                <p className="text-xs text-zinc-400">
                  Total funds are locked upfront and released progressively upon
                  approval.
                </p>
              </div>
              <div className="text-right">
                <div className="text-[11px] text-zinc-400">Total Escrow</div>
                <div className="text-xl font-mono font-semibold text-blue-400 flex items-center gap-1.5 justify-end">
                  <TokenUSDC variant="branded" size={18} />
                  <span>{fmtUSDC(total)} mUSDC</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {milestones.map((m, i) => (
                <div
                  key={i}
                  className="rounded-xl bg-obsidian/80 border border-white/10 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-zinc-400">
                      MILESTONE #{i + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeMilestone(i)}
                      className="text-xs text-red-400 hover:text-red-300 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <div className="sm:col-span-6">
                      <label className="block text-[11px] text-zinc-500 mb-1">
                        Milestone Title
                      </label>
                      <input
                        type="text"
                        value={m.title}
                        onChange={(e) =>
                          updateMilestone(i, { title: e.target.value })
                        }
                        className="w-full rounded-lg bg-surface border border-white/10 px-3 py-2 text-xs text-white outline-none focus:border-blue-500"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="flex items-center gap-1 text-[11px] text-zinc-400 mb-1">
                        <TokenUSDC variant="branded" size={12} />
                        <span>Amount (mUSDC)</span>
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={m.amount}
                        onChange={(e) =>
                          updateMilestone(i, { amount: Number(e.target.value) })
                        }
                        className="w-full rounded-lg bg-surface border border-white/10 px-3 py-2 text-xs font-mono text-white outline-none focus:border-blue-500"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="block text-[11px] text-zinc-500 mb-1">
                        Deadline
                      </label>
                      <input
                        type="date"
                        value={m.deadline}
                        onChange={(e) =>
                          updateMilestone(i, { deadline: e.target.value })
                        }
                        className="w-full rounded-lg bg-surface border border-white/10 px-3 py-2 text-xs font-mono text-white outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <input
                      type="text"
                      value={m.scope}
                      onChange={(e) =>
                        updateMilestone(i, { scope: e.target.value })
                      }
                      placeholder="Deliverable scope notes..."
                      className="w-full rounded-lg bg-surface border border-white/10 px-3 py-1.5 text-xs text-zinc-300 outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addMilestone}
              className="w-full py-2.5 rounded-xl border border-dashed border-white/20 text-xs text-zinc-300 hover:border-white/40 hover:bg-white/5 transition inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Milestone</span>
            </button>

            <div className="flex items-center justify-between pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => goToStep(1)}
                className="px-4 py-2.5 rounded-xl border border-white/10 text-xs text-zinc-300 hover:bg-white/5 cursor-pointer"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={() => goToStep(3)}
                className="btn-primary px-6 py-2.5 rounded-xl text-sm cursor-pointer"
              >
                Review &amp; Deploy →
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-white">
                Confirm &amp; Deploy On-Chain
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Once created on Base Sepolia, you will be redirected to the
                Project Room to deposit funds (Approve → Lock).
              </p>
            </div>

            <div className="rounded-xl bg-obsidian border border-white/10 p-5 space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-zinc-400">Project Title</span>
                <span className="font-medium text-white">{title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Freelancer</span>
                <span className="font-mono text-xs text-zinc-200">
                  {shortAddr(freelancer)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">
                  Arbiter (Fee {arbiterFeeBps / 100}%)
                </span>
                <span className="font-mono text-xs text-zinc-200">
                  {shortAddr(arbiter)}
                </span>
              </div>
              <div className="flex justify-between pt-3 border-t border-white/10">
                <span className="text-zinc-400">
                  Total Contract Value ({milestones.length} Milestones)
                </span>
                <span className="font-mono font-semibold text-blue-400">
                  {fmtUSDC(total)} mUSDC
                </span>
              </div>
            </div>

            <div className="space-y-2">
              {milestones.map((m, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between text-xs px-4 py-2.5 rounded-lg bg-white/5"
                >
                  <span className="text-zinc-200">
                    {i + 1}. {m.title}{' '}
                    <span className="text-zinc-500">({m.deadline})</span>
                  </span>
                  <span className="font-mono text-white">
                    {fmtUSDC(m.amount)} mUSDC
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => goToStep(2)}
                className="px-4 py-2.5 rounded-xl border border-white/10 text-xs text-zinc-300 hover:bg-white/5 cursor-pointer"
              >
                ← Edit Milestones
              </button>
              <button
                type="button"
                onClick={handleDeploy}
                disabled={!env.isContractsConfigured}
                className="btn-primary px-6 py-2.5 rounded-xl text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <Rocket className="w-4 h-4" />
                <span>Create Escrow On-Chain</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </motion.section>
  );
}
