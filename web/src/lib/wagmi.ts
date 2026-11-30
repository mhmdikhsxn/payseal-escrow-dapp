import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { http } from 'wagmi';
import { baseSepolia } from 'wagmi/chains';
import { APP_CONFIG } from './contracts';

const projectId =
  import.meta.env.VITE_WALLETCONNECT_PROJECT_ID?.trim() ||
  'pactflow-base-sepolia-dev-id';

export const wagmiConfig = getDefaultConfig({
  appName: 'Payseal.Fi | PactFlow Escrow',
  projectId,
  chains: [baseSepolia],
  transports: {
    [baseSepolia.id]: http(APP_CONFIG.rpcUrl),
  },
  ssr: false,
});
