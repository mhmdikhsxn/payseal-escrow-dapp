import { AlertTriangle } from 'lucide-react';
import { useEscrowEnvironment } from '@/hooks/useEscrowData';
import { useEscrowActions } from '@/hooks/useEscrowActions';
import { NetworkSepolia } from '@web3icons/react';

export function NetworkBanner() {
  const env = useEscrowEnvironment();
  const { switchToBaseSepolia } = useEscrowActions();

  if (!env.isConnected || env.isCorrectNetwork) return null;

  return (
    <div className="relative z-50 bg-amber-500/15 border-b border-amber-500/30 px-4 py-2.5 text-sm">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-amber-200">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="inline-flex items-center gap-1.5 flex-wrap">
            Wallet is connected to <strong>Chain ID {env.chainId}</strong>.
            Payseal.Fi runs on <NetworkSepolia variant="branded" size={16} /> <strong>Base Sepolia (Chain ID 84532)</strong>.
          </span>
        </div>
        <button
          type="button"
          onClick={switchToBaseSepolia}
          className="px-3 py-1.5 rounded-md bg-amber-400 text-obsidian font-semibold text-xs hover:bg-amber-300 transition cursor-pointer inline-flex items-center gap-1.5"
        >
          <NetworkSepolia variant="branded" size={15} />
          <span>Switch to Base Sepolia</span>
        </button>
      </div>
    </div>
  );
}
