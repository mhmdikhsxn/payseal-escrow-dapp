export const BASE_SEPOLIA_CHAIN_ID = 84532;
export const BASE_SEPOLIA_EXPLORER = 'https://sepolia.basescan.org';

export const PROJECT_STATUSES = ['Created', 'Active', 'Completed', 'Cancelled'] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const MILESTONE_STATUSES = ['Pending', 'Submitted', 'Approved', 'Disputed', 'Refunded'] as const;
export type MilestoneStatus = (typeof MILESTONE_STATUSES)[number];

export const PROJECT_CATEGORIES = [
  'Web3 Development',
  'UI/UX Design',
  'Security Audit',
  'Full-Stack App',
  'Full-Stack Web3',
] as const;

export const USDC_DECIMALS = 6;
export const TIMEOUT_SECONDS = 7 * 24 * 60 * 60;
