import { Link } from '@tanstack/react-router';
import {
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  Lock,
  Scale,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { NetworkBase, TokenUSDC, TokenUSDT } from '@web3icons/react';

const PILLARS = [
  {
    icon: Lock,
    accent: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
    title: 'Non-Custodial Vaults',
    desc: 'Funds are locked directly inside audited smart contracts on Base Sepolia — never held by a centralized intermediary.',
  },
  {
    icon: FileCheck2,
    accent: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    title: 'Milestone-Based Releases',
    desc: 'Break projects into clear, verifiable deliverables. Clients approve each milestone before USDC/USDT is released.',
  },
  {
    icon: ShieldCheck,
    accent: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
    title: 'EIP-191 Identity Proofs',
    desc: 'Every project action, invoice, and approval is cryptographically signed by wallet owners without exposing private keys.',
  },
  {
    icon: Scale,
    accent: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
    title: 'Fair Dispute Arbitration',
    desc: 'Built-in 7-day safety hatch and neutral arbiter split controls protect both freelancers and clients against ghosting.',
  },
];

const HIGHLIGHTS = [
  'Zero platform custody — smart contracts enforce every payout rule',
  'Verifiable Web3 invoices with live PDF export and on-chain status tracking',
  'Multi-chain USDC & USDT support with Base Sepolia testnet sandbox',
  'Designed for independent contractors, DAOs, and Web3 product teams',
];

export function AboutPage() {
  return (
    <div className="space-y-12 py-4 sm:py-8">
      {/* Hero Section */}
      <section className="relative rounded-3xl border border-white/10 bg-[#0d1017]/90 backdrop-blur-xl p-6 sm:p-10 lg:p-12 overflow-hidden">
        <div className="pointer-events-none absolute -right-20 -top-20 w-72 h-72 rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -left-20 -bottom-20 w-72 h-72 rounded-full bg-emerald-500/10 blur-3xl" />

        <div className="relative z-10 max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 text-xs font-medium">
            <Sparkles className="w-3.5 h-3.5" />
            <span>About Payseal.Fi</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
            Trustless Escrow Infrastructure for{' '}
            <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 bg-clip-text text-transparent">
              Modern Web3 Work
            </span>
          </h1>

          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
            Payseal.Fi replaces high-fee freelance marketplaces and informal chat agreements with
            programmable milestone escrow vaults, verifiable stablecoin invoices, and cryptographic
            EIP-191 accountability.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to="/create"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-black font-semibold text-xs sm:text-sm hover:bg-zinc-200 transition"
            >
              <span>Create Escrow</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/[0.05] hover:bg-white/10 border border-white/10 text-white font-semibold text-xs sm:text-sm transition"
            >
              <span>Open Dashboard</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="space-y-5">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-white">Why We Built Payseal.Fi</h2>
          <p className="text-xs sm:text-sm text-zinc-400">
            Four core principles behind every smart contract and user flow.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-white/10 bg-[#0d1017]/80 p-5 sm:p-6 space-y-3 hover:border-white/20 transition"
              >
                <div
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center ${item.accent}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-white">{item.title}</h3>
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Architecture & Highlights */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#0d1017]/80 p-6 space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Zap className="w-4 h-4 text-cyan-400" />
            <span>Protocol Highlights</span>
          </h2>
          <ul className="space-y-3">
            {HIGHLIGHTS.map((text) => (
              <li key={text} className="flex items-start gap-2.5 text-xs sm:text-sm text-zinc-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-[#0d1017]/80 p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
              Settlement Layer
            </div>
            <div className="text-lg font-bold text-white">Base Sepolia &amp; Stablecoins</div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Low-latency EVM settlement powered by Solidity ^0.8.24 smart contracts, Wagmi v2,
              Viem, and RainbowKit.
            </p>
          </div>

          <div className="flex items-center gap-3 pt-2 border-t border-white/10">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white">
              <NetworkBase variant="branded" size={18} />
              <span>Base</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white">
              <TokenUSDC variant="branded" size={18} />
              <span>USDC</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white">
              <TokenUSDT variant="branded" size={18} />
              <span>USDT</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
