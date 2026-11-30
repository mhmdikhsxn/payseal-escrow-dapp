import { isAddress } from 'viem';
import { BASE_SEPOLIA_CHAIN_ID, BASE_SEPOLIA_EXPLORER } from '@pactflow/shared';

const ZERO_ADDR = '0x0000000000000000000000000000000000000000';

function parseConfiguredAddress(value?: string): `0x${string}` | undefined {
  const trimmed = value?.trim();
  if (!trimmed || !isAddress(trimmed) || trimmed.toLowerCase() === ZERO_ADDR) {
    return undefined;
  }
  return trimmed;
}

const mockUsdcAddress = parseConfiguredAddress(import.meta.env.VITE_MOCK_USDC_ADDRESS);
const escrowAddress = parseConfiguredAddress(import.meta.env.VITE_ESCROW_ADDRESS);
const defaultArbiter = parseConfiguredAddress(import.meta.env.VITE_DEFAULT_ARBITER);

export const APP_CONFIG = {
  chainId: BASE_SEPOLIA_CHAIN_ID,
  chainName: 'Base Sepolia',
  explorerBase: BASE_SEPOLIA_EXPLORER,
  rpcUrl: import.meta.env.VITE_BASE_SEPOLIA_RPC_URL?.trim() || 'https://sepolia.base.org',
  mockUsdcAddress,
  escrowAddress,
  defaultArbiter,
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL?.trim() ?? '',
  isContractsConfigured: Boolean(mockUsdcAddress && escrowAddress),
};
