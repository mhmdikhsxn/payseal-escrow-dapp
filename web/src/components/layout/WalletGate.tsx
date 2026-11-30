import { useConnectModal } from '@rainbow-me/rainbowkit';
import { motion } from 'framer-motion';
import { ShieldCheck, Wallet } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { NetworkSepolia } from '@web3icons/react';

interface WalletGateProps {
  title: string;
  description: string;
}

export function WalletGate({ title, description }: WalletGateProps) {
  const { openConnectModal } = useConnectModal();

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="max-w-xl mx-auto py-12"
    >
      <div className="glass-card rounded-2xl p-8 sm:p-10 text-center space-y-6 border border-white/12">
        <div className="w-12 h-12 rounded-2xl bg-blue-500/15 border border-blue-500/30 text-blue-400 flex items-center justify-center mx-auto">
          <Wallet className="w-6 h-6" />
        </div>

        <div className="space-y-2">
          <div className="text-xs font-mono uppercase tracking-wider text-blue-400">
            Wallet Connection Required
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-white">
            {title}
          </h1>
          <p className="text-sm text-zinc-400 leading-relaxed">{description}</p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => openConnectModal?.()}
            className="btn-primary px-6 py-3 rounded-xl text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <Wallet className="w-4 h-4" />
            <span>Connect Wallet</span>
          </button>
          <Link
            to="/"
            className="px-5 py-3 rounded-xl text-xs font-medium border border-white/15 bg-white/5 text-white hover:bg-white/10 transition"
          >
            Learn About Payseal.Fi
          </Link>
        </div>

        <div className="pt-4 border-t border-white/10 flex items-center justify-center gap-2 text-xs text-zinc-500">
          <NetworkSepolia variant="branded" size={14} />
          <span>Non-custodial • Base Sepolia • EIP-191 Authenticated</span>
        </div>
      </div>
    </motion.section>
  );
}
