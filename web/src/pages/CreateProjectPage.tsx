import { useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Check,
  CheckCircle2,
  Plus,
  RotateCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Wallet,
} from 'lucide-react';
import { useConnectModal } from '@rainbow-me/rainbowkit';
import {
  NetworkArbitrumOne,
  NetworkBase,
  NetworkEthereum,
  NetworkOptimism,
} from '@web3icons/react';
import { useEscrowProjects } from '@/hooks/useEscrowData';
import { useTxToast } from '@/hooks/useTxToast';
import { shortAddr } from '@/lib/utils';

type WizardStep = 1 | 2 | 3;

interface DraftMilestone {
  title: string;
  amount: string;
  deadline: string;
}

export function CreateProjectPage() {
  const navigate = useNavigate();
  const { env, refetchAll } = useEscrowProjects();
  const { openConnectModal } = useConnectModal();
  const { showToast } = useTxToast();

  const [step, setStep] = useState<WizardStep>(1);

  // Step 1: Project Details
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [payeeEmail, setPayeeEmail] = useState('');
  const [payeeWallet, setPayeeWallet] = useState('');
  const [selectedChain, setSelectedChain] = useState('Base');

  // Step 2: Milestones
  const [milestones, setMilestones] = useState<DraftMilestone[]>([
    { title: 'UI/UX & Architecture', amount: '5000', deadline: '12/15/2026' },
  ]);

  const totalEscrowValue = milestones.reduce(
    (sum, m) => sum + (Number(m.amount) || 0),
    0
  );

  const displayUsername = env.activeAddress
    ? `${shortAddr(env.activeAddress)}`
    : 'mhmdikhsn.id';

  const card3DClass =
    'rounded-3xl bg-gradient-to-b from-[#161923] via-[#11131b] to-[#0b0d13] border border-white/10 border-t-white/20 shadow-[0_18px_36px_-6px_rgba(0,0,0,0.85),inset_0_1px_1px_rgba(255,255,255,0.1)]';

  const handleAiAssistant = () => {
    setTitle('Mobile App Development');
    setDescription(
      'End-to-end React Native mobile app with Base smart wallet authentication, milestone escrow notifications, and USDC payout settlement.'
    );
    setPayeeEmail('builder@payseal.fi');
    setPayeeWallet('0x742d35Cc6634C0532925a3b844Bc454e4438f44e');
    setMilestones([
      { title: 'UI/UX Prototype & Design System', amount: '3000', deadline: '12/10/2026' },
      { title: 'Core App & Web3 Integration', amount: '5000', deadline: '12/22/2026' },
      { title: 'QA Testing & Store Release', amount: '2000', deadline: '12/30/2026' },
    ]);
    showToast('AI Assistant populated a 3-milestone project template!');
  };

  const handleSaveProject = () => {
    if (!title.trim()) {
      setStep(1);
      showToast('Please enter a Project Title.');
      return;
    }

    const newProject = {
      id: `proj-${Date.now()}`,
      title: title.trim(),
      description:
        description.trim() ||
        'Non-custodial milestone escrow agreement deployed on Base Sepolia.',
      category: 'Smart Contract & DApp',
      status: 'INACTIVE' as const,
      daysLeft: 30,
      totalMilestones: milestones.length,
      completedMilestones: 0,
      amount: totalEscrowValue || 1000,
      ownerName: displayUsername,
      payeeName: payeeEmail.trim() || payeeWallet.trim() || 'freelancer.eth',
      approversCount: 1,
      chain: selectedChain,
      createdDate: new Date().toLocaleDateString('en-US'),
      roleType: 'created' as const,
      milestones: milestones.map((m, idx) => ({
        id: `m-${Date.now()}-${idx}`,
        title: m.title.trim() || `Milestone #${idx + 1}`,
        amount: Number(m.amount) || 1000,
        deadline: m.deadline.trim() || '12/30/2026',
        approvers: '0/1',
        tasksCount: 2,
        isFunded: false,
      })),
    };

    try {
      const existingRaw = localStorage.getItem('payseal_custom_projects');
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      localStorage.setItem(
        'payseal_custom_projects',
        JSON.stringify([newProject, ...existing])
      );
    } catch {
      // ignore storage errors
    }

    showToast(`Project "${newProject.title}" created successfully!`);
    navigate({ to: '/projects' });
  };

  return (
    <div className="min-h-screen text-white flex flex-col font-sans">
      {/* Top Header matching Dashboard */}
      <header className="sticky top-0 z-40 bg-[#080a0f]/90 backdrop-blur-xl border-b border-white/10 px-4 sm:px-8 py-3.5 shadow-[0_6px_24px_rgba(0,0,0,0.5)]">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <Link
            to="/"
            className="flex items-center gap-2 text-white hover:opacity-90 transition cursor-pointer"
          >
            <img
              src="/payseal-logo.png"
              alt="Payseal.Fi logo"
              className="w-6 h-6 rotate-90 object-contain shrink-0 drop-shadow-[0_2px_10px_rgba(6,182,212,0.25)]"
            />
            <span className="text-base sm:text-lg font-bold tracking-tight text-white flex items-center gap-1.5">
              Payseal.Fi
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 font-semibold border border-cyan-500/30">
                Base
              </span>
            </span>
          </Link>

          <nav className="hidden md:inline-flex items-center p-1 rounded-full bg-[#12151f] border border-white/10 text-xs font-medium shadow-inner">
            {(
              [
                { label: 'Projects', to: '/projects', active: true },
                { label: 'Invoices', to: '/invoices', active: false },
                { label: 'Wallet', to: '/wallet', active: false },
                { label: 'Transactions', to: '/transactions', active: false },
                { label: 'Disputes', to: '/disputes', active: false },
              ] as const
            ).map((tab) => (
              <Link
                key={tab.label}
                to={tab.to}
                className={`px-4 py-1.5 rounded-full transition-all duration-200 ${
                  tab.active
                    ? 'bg-white text-black font-semibold shadow-sm'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {tab.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/notifications"
              aria-label="Notifications"
              className="p-2 rounded-full bg-[#12151f] hover:bg-white/10 text-zinc-300 border border-white/10 transition"
            >
              <Bell className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={() => {
                refetchAll?.();
                showToast('Synced on-chain state');
              }}
              aria-label="Refresh"
              className="p-2 rounded-full bg-[#12151f] hover:bg-white/10 text-zinc-300 border border-white/10 transition cursor-pointer"
            >
              <RotateCw className="w-4 h-4" />
            </button>

            {env.isConnected ? (
              <Link
                to="/projects"
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#12151f] hover:bg-white/10 border border-white/10 text-xs font-medium text-white transition"
              >
                <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-cyan-500 to-emerald-400 flex items-center justify-center text-[10px] font-bold text-black shrink-0">
                  P
                </div>
                <span className="font-mono text-zinc-200 hidden sm:inline">
                  {displayUsername}
                </span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={openConnectModal}
                className="px-3.5 py-2 rounded-full bg-gradient-to-r from-[#077A65] via-[#098C76] to-[#0A8884] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Wallet className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Connect Wallet</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6 sm:space-y-8">
        {/* Back Link */}
        <div>
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </Link>
        </div>

        {/* Title Row + AI Assistant */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Create Project
          </h1>

          <button
            type="button"
            onClick={handleAiAssistant}
            className="px-4 py-2 rounded-full bg-[#141720] hover:bg-white/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold inline-flex items-center gap-2 transition cursor-pointer self-start sm:self-auto shadow-[0_0_16px_rgba(6,182,212,0.15)]"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI assistant</span>
          </button>
        </div>

        {/* 3-Step Indicator */}
        <div className="flex items-center justify-center gap-2 sm:gap-5 text-xs overflow-x-auto pb-1">
          {[
            { num: 1 as const, label: 'Project Details' },
            { num: 2 as const, label: 'Milestones' },
            { num: 3 as const, label: 'Review & Save' },
          ].map((item, idx) => {
            const isActive = step === item.num;
            const isDone = step > item.num;
            return (
              <div key={item.num} className="flex items-center gap-2 sm:gap-4 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    if (item.num < step || (item.num === 2 && title.trim())) {
                      setStep(item.num);
                    }
                  }}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold transition ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-[0_0_12px_rgba(37,99,235,0.5)]'
                        : isDone
                          ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-400'
                          : 'bg-[#181b25] border border-white/10 text-zinc-400'
                    }`}
                  >
                    {isDone ? <Check className="w-3 h-3" /> : item.num}
                  </span>
                  <span
                    className={`font-semibold whitespace-nowrap ${
                      isActive
                        ? 'text-white'
                        : isDone
                          ? 'text-emerald-400'
                          : 'text-zinc-500'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
                {idx < 2 && (
                  <div className="w-6 sm:w-12 h-[1px] bg-white/10 shrink-0" />
                )}
              </div>
            );
          })}
        </div>

        {/* Step Content Card */}
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className={`${card3DClass} p-5 sm:p-8 space-y-6`}
        >
          {step === 1 ? (
            /* STEP 1: Project Details */
            <div className="space-y-5">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-white">
                  Project Details
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Define the project title, scope description, and payee details.
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-300">
                  Project Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Mobile App Development"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-[#090b10] border border-white/10 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-cyan-500 transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-300">
                  Description
                </label>
                <textarea
                  rows={4}
                  placeholder="Describe the scope and deliverables..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-[#090b10] border border-white/10 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-cyan-500 transition resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-300">
                    Payee Email
                  </label>
                  <input
                    type="email"
                    placeholder="payee@company.com"
                    value={payeeEmail}
                    onChange={(e) => setPayeeEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl bg-[#090b10] border border-white/10 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-cyan-500 transition"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-300">
                    Payee Wallet / ENS (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="0x... or mhmdikhsn.id"
                    value={payeeWallet}
                    onChange={(e) => setPayeeWallet(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl bg-[#090b10] border border-white/10 text-sm text-white font-mono placeholder:text-zinc-600 focus:outline-none focus:border-cyan-500 transition"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-zinc-300">
                  Settlement Network
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    { name: 'Base', icon: <NetworkBase variant="branded" size={18} /> },
                    { name: 'Ethereum', icon: <NetworkEthereum variant="branded" size={18} /> },
                    { name: 'Arbitrum', icon: <NetworkArbitrumOne variant="branded" size={18} /> },
                    { name: 'Optimism', icon: <NetworkOptimism variant="branded" size={18} /> },
                  ].map((net) => {
                    const isSelected = selectedChain === net.name;
                    return (
                      <button
                        key={net.name}
                        type="button"
                        onClick={() => setSelectedChain(net.name)}
                        className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition cursor-pointer ${
                          isSelected
                            ? 'bg-white text-black border-white shadow-sm'
                            : 'bg-[#090b10] hover:bg-white/5 text-zinc-300 border-white/10'
                        }`}
                      >
                        {net.icon}
                        <span>{net.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    if (!title.trim()) {
                      showToast('Please enter a Project Title first.');
                      return;
                    }
                    setStep(2);
                  }}
                  className="px-6 py-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-white font-semibold text-xs inline-flex items-center gap-2 transition cursor-pointer"
                >
                  <span>Next: Milestones</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : step === 2 ? (
            /* STEP 2: Milestones */
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-white">
                    Milestones &amp; Scopes
                  </h2>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Split deliverables into secure escrow tranches.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setMilestones((prev) => [
                      ...prev,
                      { title: '', amount: '2500', deadline: '12/30/2026' },
                    ])
                  }
                  className="px-4 py-2 rounded-full bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer self-start sm:self-auto"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Milestone</span>
                </button>
              </div>

              <div className="space-y-3">
                {milestones.map((m, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-[#090b10] border border-white/10 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-cyan-400">
                        MILESTONE #{idx + 1}
                      </span>
                      {milestones.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setMilestones((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label="Remove milestone"
                          className="text-zinc-500 hover:text-rose-400 transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-semibold text-zinc-400">
                        Scope / Deliverable Title
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. UI/UX Design & Architecture"
                        value={m.title}
                        onChange={(e) =>
                          setMilestones((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, title: e.target.value } : item
                            )
                          )
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#141720] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-500"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-semibold text-zinc-400">
                          Amount (USDC)
                        </label>
                        <input
                          type="number"
                          min="10"
                          value={m.amount}
                          onChange={(e) =>
                            setMilestones((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, amount: e.target.value } : item
                              )
                            )
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#141720] border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-cyan-500"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[11px] font-semibold text-zinc-400">
                          Deadline
                        </label>
                        <input
                          type="text"
                          placeholder="MM/DD/YYYY"
                          value={m.deadline}
                          onChange={(e) =>
                            setMilestones((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, deadline: e.target.value } : item
                              )
                            )
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#141720] border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-cyan-500"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-xs font-mono">
                <span className="text-zinc-400">Total Escrow Value</span>
                <span className="text-base font-bold text-white">
                  ${totalEscrowValue.toLocaleString('en-US')} USDC
                </span>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-5 py-2.5 rounded-full text-xs font-medium text-zinc-400 hover:text-white transition cursor-pointer inline-flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-6 py-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-white font-semibold text-xs inline-flex items-center gap-2 transition cursor-pointer"
                >
                  <span>Next: Review &amp; Save</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            /* STEP 3: Review & Save */
            <div className="space-y-6">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-white">
                  Review &amp; Save
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Confirm your project details and milestone tranches before saving.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-[#090b10] border border-white/10 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-mono text-cyan-400 uppercase font-bold">
                      {selectedChain} Escrow
                    </div>
                    <h3 className="text-xl font-bold text-white mt-0.5">
                      {title || 'Untitled Project'}
                    </h3>
                    <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
                      {description || 'No description provided.'}
                    </p>
                  </div>
                  <div className="text-left sm:text-right shrink-0">
                    <div className="text-[11px] font-mono text-zinc-500 uppercase">
                      Total Value
                    </div>
                    <div className="text-xl font-extrabold text-emerald-400 font-mono">
                      ${totalEscrowValue.toLocaleString('en-US')} USDC
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-zinc-500">Payee Email: </span>
                    <span className="text-white font-medium">
                      {payeeEmail || 'Not specified'}
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-500">Payee Wallet: </span>
                    <span className="text-white font-mono">
                      {payeeWallet ? shortAddr(payeeWallet) : 'Will sign via invite'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="text-xs font-mono uppercase text-zinc-400 font-bold">
                  Milestones ({milestones.length})
                </div>
                {milestones.map((m, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-6 h-6 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center font-mono text-[11px] text-cyan-400 font-bold shrink-0">
                        #{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="font-semibold text-white truncate">
                          {m.title || `Milestone #${idx + 1}`}
                        </div>
                        <div className="text-[11px] text-zinc-500 font-mono">
                          Due: {m.deadline}
                        </div>
                      </div>
                    </div>
                    <span className="font-mono font-bold text-white shrink-0">
                      ${(Number(m.amount) || 0).toLocaleString('en-US')} USDC
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-5 py-2.5 rounded-full text-xs font-medium text-zinc-400 hover:text-white transition cursor-pointer inline-flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveProject}
                  className="px-6 py-2.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-black font-bold text-xs inline-flex items-center gap-2 transition cursor-pointer shadow-[0_0_20px_rgba(16,185,129,0.3)]"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Create &amp; Save Project</span>
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </main>
    </div>
  );
}
