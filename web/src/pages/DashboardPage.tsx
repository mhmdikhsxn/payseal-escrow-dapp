import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useRouterState } from '@tanstack/react-router';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Inbox,
  Lock,
  LogOut,
  MoreVertical,
  Paperclip,
  Plus,
  RotateCw,
  Scale,
  Search,
  Send,
  ShieldCheck,
  Smartphone,
  Trash2,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import { useConnectModal } from '@rainbow-me/rainbowkit';
import { useDisconnect } from 'wagmi';
import {
  NetworkArbitrumOne,
  NetworkAvalanche,
  NetworkBase,
  NetworkBinanceSmartChain,
  NetworkEthereum,
  NetworkGnosis,
  NetworkLinea,
  NetworkOptimism,
  NetworkPolygon,
  NetworkZksync,
  TokenUSDC,
  TokenUSDT,
} from '@web3icons/react';
import { useEscrowActions } from '@/hooks/useEscrowActions';
import { useEscrowProjects } from '@/hooks/useEscrowData';
import { useTxToast } from '@/hooks/useTxToast';
import { APP_CONFIG } from '@/lib/contracts';
import { shortAddr } from '@/lib/utils';

type NavTab = 'projects' | 'invoices' | 'wallet' | 'transactions' | 'disputes';
type ProjectFilter = 'all' | 'created' | 'payee' | 'approvals';
type ProjectDetailTab = 'milestones' | 'participants' | 'chat' | 'notes' | 'activity' | 'files';

interface MockProject {
  id: string;
  title: string;
  description: string;
  category: string;
  status: 'INACTIVE' | 'ACTIVE' | 'COMPLETED';
  daysLeft: number;
  totalMilestones: number;
  completedMilestones: number;
  amount: number;
  ownerName: string;
  payeeName: string;
  approversCount: number;
  chain: string;
  createdDate: string;
  roleType: 'created' | 'payee' | 'approvals';
  milestones: Array<{
    id: string;
    title: string;
    amount: number;
    deadline: string;
    approvers: string;
    tasksCount: number;
    isFunded: boolean;
    isReleased?: boolean;
  }>;
}

interface MockTransaction {
  id: string;
  type:
    | 'Project Created'
    | 'Milestone Funded'
    | 'Milestone Released'
    | 'Project Payout'
    | 'Bridge Initiated'
    | 'Bridge Completed'
    | 'Dispute Raised'
    | 'Fee';
  project: string;
  amount: number;
  token: 'USDC' | 'USDT';
  chain: 'Base Sepolia' | 'Ethereum' | 'Arbitrum' | 'Optimism';
  status: 'Confirmed' | 'Pending';
  txHash: string;
  date: string;
}

interface MockNotification {
  id: string;
  category: 'milestones' | 'disputes' | 'wallet' | 'invites' | 'approvals';
  title: string;
  desc: string;
  time: string;
  unread: boolean;
}

const INITIAL_PROJECTS: MockProject[] = [
  {
    id: 'proj-1',
    title: 'Mobile Dev',
    description: 'End-to-end React Native mobile application with embedded Base wallet sign-in and milestone payment tracking.',
    category: 'Mobile Application',
    status: 'INACTIVE',
    daysLeft: 29,
    totalMilestones: 1,
    completedMilestones: 0,
    amount: 10000,
    ownerName: 'mhmdikhsn.id',
    payeeName: 'mhmdikhsn.id',
    approversCount: 1,
    chain: 'Base',
    createdDate: '11/29/2026',
    roleType: 'created',
    milestones: [
      {
        id: 'm-1',
        title: 'UI/UX & React Native Core',
        amount: 10000,
        deadline: '12/08/2026',
        approvers: '0/1',
        tasksCount: 4,
        isFunded: false,
      },
    ],
  },
  {
    id: 'proj-2',
    title: 'Smart Contract Audit & Escrow QA',
    description: 'Comprehensive security audit of MilestoneEscrow.sol covering ReentrancyGuard, SafeERC20, and 7-day safety hatch.',
    category: 'Security & Solidity',
    status: 'ACTIVE',
    daysLeft: 14,
    totalMilestones: 2,
    completedMilestones: 1,
    amount: 6500,
    ownerName: 'guildtreasury.eth',
    payeeName: 'soliditydev.base',
    approversCount: 2,
    chain: 'Base',
    createdDate: '11/24/2026',
    roleType: 'payee',
    milestones: [
      {
        id: 'm-2a',
        title: 'Reentrancy & Gas Optimization',
        amount: 3250,
        deadline: '12/01/2026',
        approvers: '1/1',
        tasksCount: 3,
        isFunded: true,
        isReleased: true,
      },
      {
        id: 'm-2b',
        title: 'Mainnet Canary Verification',
        amount: 3250,
        deadline: '12/15/2026',
        approvers: '0/1',
        tasksCount: 2,
        isFunded: true,
      },
    ],
  },
  {
    id: 'proj-3',
    title: 'DeFi Staking Frontend & Subgraph',
    description: 'Real-time staking dashboard with TheGraph indexing, APR calculators, and multi-tranche escrow payouts.',
    category: 'Web3 Frontend',
    status: 'ACTIVE',
    daysLeft: 9,
    totalMilestones: 3,
    completedMilestones: 2,
    amount: 4800,
    ownerName: 'apexprotocol.eth',
    payeeName: 'mhmdikhsn.id',
    approversCount: 1,
    chain: 'Base',
    createdDate: '11/18/2026',
    roleType: 'approvals',
    milestones: [
      {
        id: 'm-3a',
        title: 'Wallet Connect & Staking Hooks',
        amount: 1600,
        deadline: '11/25/2026',
        approvers: '1/1',
        tasksCount: 2,
        isFunded: true,
        isReleased: true,
      },
      {
        id: 'm-3b',
        title: 'TheGraph Indexer Sync',
        amount: 1600,
        deadline: '11/28/2026',
        approvers: '1/1',
        tasksCount: 2,
        isFunded: true,
        isReleased: true,
      },
      {
        id: 'm-3c',
        title: 'Analytics Dashboard & QA',
        amount: 1600,
        deadline: '12/08/2026',
        approvers: '0/1',
        tasksCount: 3,
        isFunded: true,
      },
    ],
  },
  {
    id: 'proj-4',
    title: 'Cross-Chain Bridge UI Overhaul',
    description: 'Complete UI/UX overhaul for cross-chain USDC/USDT bridge flows across 10 EVM networks.',
    category: 'Design & Architecture',
    status: 'COMPLETED',
    daysLeft: 0,
    totalMilestones: 2,
    completedMilestones: 2,
    amount: 12000,
    ownerName: 'orbitlabs.base',
    payeeName: 'horizonstudio.eth',
    approversCount: 1,
    chain: 'Base',
    createdDate: '11/02/2026',
    roleType: 'created',
    milestones: [
      {
        id: 'm-4a',
        title: 'Figma Design System',
        amount: 5000,
        deadline: '11/12/2026',
        approvers: '1/1',
        tasksCount: 5,
        isFunded: true,
        isReleased: true,
      },
      {
        id: 'm-4b',
        title: 'Production React Implementation',
        amount: 7000,
        deadline: '11/22/2026',
        approvers: '1/1',
        tasksCount: 6,
        isFunded: true,
        isReleased: true,
      },
    ],
  },
];

const INITIAL_TRANSACTIONS: MockTransaction[] = [
  {
    id: 'tx-1',
    type: 'Milestone Released',
    project: 'Smart Contract Audit & Escrow QA',
    amount: 3250,
    token: 'USDC',
    chain: 'Base Sepolia',
    status: 'Confirmed',
    txHash: '0x8f4d...92a1',
    date: 'Nov 29, 2026 · 14:22',
  },
  {
    id: 'tx-2',
    type: 'Milestone Funded',
    project: 'DeFi Staking Frontend & Subgraph',
    amount: 4800,
    token: 'USDC',
    chain: 'Base Sepolia',
    status: 'Confirmed',
    txHash: '0x3a9c...41e8',
    date: 'Nov 28, 2026 · 09:15',
  },
  {
    id: 'tx-3',
    type: 'Project Payout',
    project: 'Cross-Chain Bridge UI Overhaul',
    amount: 11820,
    token: 'USDC',
    chain: 'Base Sepolia',
    status: 'Confirmed',
    txHash: '0xb71e...77c3',
    date: 'Nov 22, 2026 · 18:40',
  },
  {
    id: 'tx-4',
    type: 'Fee',
    project: 'Cross-Chain Bridge UI Overhaul',
    amount: 180,
    token: 'USDC',
    chain: 'Base Sepolia',
    status: 'Confirmed',
    txHash: '0xb71e...77c3',
    date: 'Nov 22, 2026 · 18:40',
  },
  {
    id: 'tx-5',
    type: 'Project Created',
    project: 'Mobile Dev',
    amount: 10000,
    token: 'USDC',
    chain: 'Base Sepolia',
    status: 'Confirmed',
    txHash: '0x5c42...10f9',
    date: 'Nov 29, 2026 · 21:05',
  },
  {
    id: 'tx-6',
    type: 'Bridge Completed',
    project: 'Treasury Rebalance',
    amount: 2200,
    token: 'USDT',
    chain: 'Arbitrum',
    status: 'Confirmed',
    txHash: '0x91da...66b2',
    date: 'Nov 20, 2026 · 11:30',
  },
];

const INITIAL_INVOICES = [
  {
    id: 'INV-2026-041',
    project: 'Mobile Dev',
    client: 'mhmdikhsn.id',
    amount: 10000,
    dueDate: 'Dec 08, 2026',
    status: 'Pending Escrow',
  },
  {
    id: 'INV-2026-039',
    project: 'Smart Contract Audit & Escrow QA',
    client: 'guildtreasury.eth',
    amount: 3250,
    dueDate: 'Dec 01, 2026',
    status: 'Paid',
  },
  {
    id: 'INV-2026-035',
    project: 'Cross-Chain Bridge UI Overhaul',
    client: 'orbitlabs.base',
    amount: 7000,
    dueDate: 'Nov 22, 2026',
    status: 'Paid',
  },
];

const INITIAL_NOTIFICATIONS: MockNotification[] = [
  {
    id: 'n-1',
    category: 'milestones',
    title: 'Milestone #1 Released ($3,250 USDC)',
    desc: 'guildtreasury.eth approved your deliverable for Smart Contract Audit & Escrow QA.',
    time: '12m ago',
    unread: true,
  },
  {
    id: 'n-2',
    category: 'approvals',
    title: 'Deliverable Proof Submitted',
    desc: 'ApexProtocol submitted PR #48 with EIP-191 signature for Analytics Dashboard & QA.',
    time: '2h ago',
    unread: true,
  },
  {
    id: 'n-3',
    category: 'invites',
    title: 'New Escrow Created: Mobile Dev',
    desc: 'You were assigned as Payee on Mobile Dev ($10,000 USDC). Verify identity to unlock funding.',
    time: '5h ago',
    unread: true,
  },
  {
    id: 'n-4',
    category: 'wallet',
    title: 'Base Sepolia Bridge Synced',
    desc: '$2,200 USDT bridged and confirmed across supported L2 networks.',
    time: '1d ago',
    unread: false,
  },
];

const TX_TYPE_OPTIONS = [
  'All',
  'Project Created',
  'Milestone Funded',
  'Milestone Released',
  'Project Payout',
  'Bridge Initiated',
  'Bridge Completed',
  'Dispute Raised',
  'Dispute Funded',
  'Dispute Resolved',
  'Fee',
] as const;

const DUMMY_BALANCES = [
  14850.0,
  14854.25,
  14851.8,
  14858.4,
  14855.1,
  14862.5,
  14853.9,
];

const digitVariants = {
  enter: (dir: number) => ({
    y: dir > 0 ? '100%' : '-100%',
    opacity: 0,
  }),
  center: {
    y: '0%',
    opacity: 1,
  },
  exit: (dir: number) => ({
    y: dir > 0 ? '-100%' : '100%',
    opacity: 0,
  }),
};

export function DashboardPage() {
  const navigate = useNavigate();
  const { location } = useRouterState();
  const { disconnect } = useDisconnect();
  const { env, refetchAll } = useEscrowProjects();
  const { openConnectModal } = useConnectModal();
  const { showToast } = useTxToast();
  const { mintFaucet } = useEscrowActions(refetchAll);

  // Navigation derived directly from URL path
  const pathname = location.pathname;
  const isNotificationsOpen = pathname.startsWith('/notifications');
  const activeNav: NavTab = pathname.startsWith('/invoices')
    ? 'invoices'
    : pathname.startsWith('/wallet')
      ? 'wallet'
      : pathname.startsWith('/transactions')
        ? 'transactions'
        : pathname.startsWith('/disputes')
          ? 'disputes'
          : 'projects';

  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [isTabLoading, setIsTabLoading] = useState<boolean>(true);

  useEffect(() => {
    setIsTabLoading(true);
    const timer = setTimeout(() => {
      setIsTabLoading(false);
    }, 360);
    return () => clearTimeout(timer);
  }, [pathname, selectedProjectId]);
  const [projectFilter, setProjectFilter] = useState<ProjectFilter>('all');
  const [activeDetailTab, setActiveDetailTab] = useState<ProjectDetailTab>('milestones');
  const [notifFilter, setNotifFilter] = useState<string>('all');
  const [notifications, setNotifications] = useState<MockNotification[]>(INITIAL_NOTIFICATIONS);

  // Wallet tab states
  const [showWalletBalance, setShowWalletBalance] = useState(true);
  const [balanceIdx, setBalanceIdx] = useState(0);
  const [direction, setDirection] = useState(1); // 1 = naik, -1 = turun
  const [sparkHistory, setSparkHistory] = useState<number[]>([
    14848.5, 14851.2, 14849.8, 14853.4, 14850.6, 14847.9, 14852.1, 14850.0,
  ]);

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;

    const scheduleNext = () => {
      // Random delay antara 3 detik - 5.5 detik biar natural
      const randomDelay = 3000 + Math.random() * 2500;

      timeoutId = setTimeout(() => {
        setBalanceIdx((prevIdx) => {
          const nextIdx = (prevIdx + 1) % DUMMY_BALANCES.length;
          const isUp = DUMMY_BALANCES[nextIdx] >= DUMMY_BALANCES[prevIdx];
          setDirection(isUp ? 1 : -1);
          setSparkHistory((prevHist) => [...prevHist.slice(1), DUMMY_BALANCES[nextIdx]]);
          return nextIdx;
        });
        scheduleNext();
      }, randomDelay);
    };

    scheduleNext();
    return () => clearTimeout(timeoutId);
  }, []);

  const formattedBalance = `$${DUMMY_BALANCES[balanceIdx].toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
  const [wholeBalancePart, decimalBalancePart = '00'] = formattedBalance.split('.');

  const walletSpark = useMemo(() => {
    const w = 220;
    const h = 60;
    const min = Math.min(...sparkHistory);
    const max = Math.max(...sparkHistory);
    const range = max - min || 1;
    const pts = sparkHistory.map((val, i) => ({
      x: (i / Math.max(1, sparkHistory.length - 1)) * w,
      y: h - 10 - ((val - min) / range) * (h - 20),
    }));
    const linePath = pts.reduce((acc, p, i, arr) => {
      if (i === 0) return `M ${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      const prev = arr[i - 1];
      const cx = ((prev.x + p.x) / 2).toFixed(1);
      return `${acc} C ${cx},${prev.y.toFixed(1)} ${cx},${p.y.toFixed(1)} ${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    }, '');
    const areaPath = `${linePath} L ${w},${h} L 0,${h} Z`;
    const lastY = pts[pts.length - 1]?.y ?? 30;
    return { linePath, areaPath, lastY };
  }, [sparkHistory]);
  const [selectedWalletChain, setSelectedWalletChain] = useState<string>('All chains');
  const [walletAssetTab, setWalletAssetTab] = useState<'tokens' | 'chains'>('tokens');
  const [walletSearchQuery, setWalletSearchQuery] = useState('');

  // Transactions tab states (Dropdowns)
  const [txTypeFilter, setTxTypeFilter] = useState<string>('All');
  const [txChainFilter, setTxChainFilter] = useState<string>('All chains');
  const [txTokenFilter, setTxTokenFilter] = useState<string>('All tokens');

  // Modals & Identity Verification state
  const [isIdentityVerified, setIsIdentityVerified] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
  const [isDepositModalOpen, setIsDepositModalOpen] = useState(false);
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
  const [isFundMilestoneModalOpen, setIsFundMilestoneModalOpen] = useState(false);
  const [isAddScopeModalOpen, setIsAddScopeModalOpen] = useState(false);
  const [selectedMilestoneToFund, setSelectedMilestoneToFund] = useState<string | null>(null);

  // Withdraw Modal State
  const [withdrawMethod, setWithdrawMethod] = useState<'same' | 'bridge'>('same');
  const [withdrawSourceNetwork, setWithdrawSourceNetwork] = useState<string>('');
  const [withdrawDestNetwork, setWithdrawDestNetwork] = useState<string>('Ethereum');
  const [withdrawToken, setWithdrawToken] = useState<'USDC' | 'USDT'>('USDC');
  const [withdrawDestAddress, setWithdrawDestAddress] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawQuote, setWithdrawQuote] = useState<{
    route: string;
    fee: string;
    receiveAmount: string;
    eta: string;
  } | null>(null);

  // Deposit Modal State
  const [depositNetwork, setDepositNetwork] = useState<string>('Base');
  const [depositToken, setDepositToken] = useState<'USDC' | 'USDT'>('USDC');

  // New Project Form State (Title, Description, Multiple Milestones)
  const [newProjectTitle, setNewProjectTitle] = useState('');
  const [newProjectDescription, setNewProjectDescription] = useState('');
  const [newProjectPayee, setNewProjectPayee] = useState('');
  const [newProjectMilestones, setNewProjectMilestones] = useState<
    Array<{ title: string; amount: string; deadline: string }>
  >([
    { title: 'UI/UX & Architecture', amount: '5000', deadline: '12/15/2026' },
  ]);

  // Add Scope / Milestone to existing project state
  const [newScopeTitle, setNewScopeTitle] = useState('');
  const [newScopeAmount, setNewScopeAmount] = useState('2500');
  const [newScopeDeadline, setNewScopeDeadline] = useState('12/25/2026');

  // Edit General Details CRUD Modal state
  const [isEditProjectModalOpen, setIsEditProjectModalOpen] = useState(false);
  const [editProjectTitle, setEditProjectTitle] = useState('');
  const [editProjectDescription, setEditProjectDescription] = useState('');
  const [editProjectCategory, setEditProjectCategory] = useState('Smart Contract & DApp');
  const [editProjectPayee, setEditProjectPayee] = useState('');
  const [editProjectChain, setEditProjectChain] = useState('Base Sepolia');
  const [editProjectDaysLeft, setEditProjectDaysLeft] = useState('30');
  const [editProjectStatus, setEditProjectStatus] = useState<MockProject['status']>('INACTIVE');

  const [invoiceList] = useState(() => {
    try {
      const saved = localStorage.getItem('payseal_custom_invoices');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return [...parsed, ...INITIAL_INVOICES];
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_INVOICES;
  });

  const [projectList, setProjectList] = useState<MockProject[]>(() => {
    try {
      const saved = localStorage.getItem('payseal_custom_projects');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return [...parsed, ...INITIAL_PROJECTS];
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_PROJECTS;
  });

  // Filtered Projects
  const filteredProjects = useMemo(() => {
    if (projectFilter === 'all') return projectList;
    return projectList.filter((p) => p.roleType === projectFilter);
  }, [projectList, projectFilter]);

  // Active selected project
  const currentSelectedProject = useMemo(() => {
    return projectList.find((p) => p.id === selectedProjectId) ?? null;
  }, [projectList, selectedProjectId]);

  // Filtered Transactions
  const filteredTransactions = useMemo(() => {
    return INITIAL_TRANSACTIONS.filter((tx) => {
      if (txTypeFilter !== 'All' && tx.type !== txTypeFilter) return false;
      if (txChainFilter !== 'All chains' && tx.chain !== txChainFilter) return false;
      if (txTokenFilter !== 'All tokens' && tx.token !== txTokenFilter) return false;
      return true;
    });
  }, [txTypeFilter, txChainFilter, txTokenFilter]);

  // Filtered Notifications
  const filteredNotifications = useMemo(() => {
    return notifications.filter((n) => {
      if (notifFilter === 'all') return true;
      if (notifFilter === 'unread') return n.unread;
      return n.category === notifFilter;
    });
  }, [notifications, notifFilter]);

  const unreadCount = notifications.filter((n) => n.unread).length;
  const activeAddr = env.activeAddress ? shortAddr(env.activeAddress) : '0xc501..dcf8';
  const displayUsername = env.activeAddress ? `${shortAddr(env.activeAddress)}` : 'mhmdikhsn.id';

  const handleVerifyIdentity = () => {
    setIsIdentityVerified(true);
    showToast('EIP-191 Identity Verified: Wallet credentials cryptographically proven.');
  };

  const openEditProjectModal = (proj: MockProject) => {
    setEditProjectTitle(proj.title);
    setEditProjectDescription(proj.description);
    setEditProjectCategory(proj.category);
    setEditProjectPayee(proj.payeeName);
    setEditProjectChain(proj.chain);
    setEditProjectDaysLeft(String(proj.daysLeft));
    setEditProjectStatus(proj.status);
    setIsEditProjectModalOpen(true);
  };

  const syncCustomProjectsStorage = (nextList: MockProject[]) => {
    try {
      const initialIds = new Set(INITIAL_PROJECTS.map((p) => p.id));
      const customOnly = nextList.filter((p) => !initialIds.has(p.id));
      localStorage.setItem('payseal_custom_projects', JSON.stringify(customOnly));
    } catch {
      // ignore storage errors
    }
  };

  const handleSaveProjectEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId || !editProjectTitle.trim()) return;

    setProjectList((prev) => {
      const next = prev.map((proj) => {
        if (proj.id !== selectedProjectId) return proj;
        return {
          ...proj,
          title: editProjectTitle.trim(),
          description: editProjectDescription.trim() || proj.description,
          category: editProjectCategory.trim() || proj.category,
          payeeName: editProjectPayee.trim() || proj.payeeName,
          chain: editProjectChain.trim() || proj.chain,
          daysLeft: Math.max(0, Number(editProjectDaysLeft) || proj.daysLeft),
          status: editProjectStatus,
        };
      });
      syncCustomProjectsStorage(next);
      return next;
    });

    setIsEditProjectModalOpen(false);
    showToast('General details updated successfully.');
  };

  const handleDeleteCurrentProject = () => {
    if (!selectedProjectId) return;
    setProjectList((prev) => {
      const next = prev.filter((proj) => proj.id !== selectedProjectId);
      syncCustomProjectsStorage(next);
      return next;
    });
    setIsEditProjectModalOpen(false);
    setSelectedProjectId(null);
    showToast('Project removed from workspace.');
  };

  const handleFundMilestoneSubmit = () => {
    if (!isIdentityVerified) {
      showToast('Please verify your identity first before funding milestones.');
      return;
    }
    if (selectedProjectId) {
      setProjectList((prev) =>
        prev.map((proj) => {
          if (proj.id === selectedProjectId) {
            return {
              ...proj,
              status: 'ACTIVE',
              milestones: proj.milestones.map((m) =>
                m.id === selectedMilestoneToFund || proj.milestones.length === 1
                  ? { ...m, isFunded: true }
                  : m
              ),
            };
          }
          return proj;
        })
      );
    }
    setIsFundMilestoneModalOpen(false);
    showToast('Success: Milestone funds locked into MilestoneEscrow on Base Sepolia!');
  };

  const handleCreateNewProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectTitle.trim()) return;

    const validMilestones = newProjectMilestones.map((m, idx) => ({
      id: `m-${Date.now()}-${idx}`,
      title: m.title.trim() || `Milestone #${idx + 1}`,
      amount: Number(m.amount) || 1000,
      deadline: m.deadline.trim() || '12/30/2026',
      approvers: '0/1',
      tasksCount: 1,
      isFunded: false,
    }));

    const totalVal = validMilestones.reduce((sum, m) => sum + m.amount, 0);

    const newProj: MockProject = {
      id: `proj-${Date.now()}`,
      title: newProjectTitle.trim(),
      description:
        newProjectDescription.trim() ||
        'Non-custodial milestone escrow agreement deployed on Base Sepolia.',
      category: 'Smart Contract & DApp',
      status: 'INACTIVE',
      daysLeft: 30,
      totalMilestones: validMilestones.length,
      completedMilestones: 0,
      amount: totalVal,
      ownerName: displayUsername,
      payeeName: newProjectPayee.trim() || 'freelancer.eth',
      approversCount: 1,
      chain: 'Base',
      createdDate: new Date().toLocaleDateString('en-US'),
      roleType: 'created',
      milestones: validMilestones,
    };

    setProjectList((prev) => [newProj, ...prev]);
    setIsNewProjectModalOpen(false);
    setNewProjectTitle('');
    setNewProjectDescription('');
    setNewProjectMilestones([
      { title: 'UI/UX & Architecture', amount: '5000', deadline: '12/15/2026' },
    ]);
    setSelectedProjectId(newProj.id);
    showToast(`Project "${newProj.title}" created with ${validMilestones.length} milestone(s)!`);
  };

  const handleAddScopeToProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId || !newScopeTitle.trim()) return;
    const addedAmt = Number(newScopeAmount) || 1000;

    setProjectList((prev) =>
      prev.map((proj) => {
        if (proj.id === selectedProjectId) {
          const newMilestone = {
            id: `m-${Date.now()}`,
            title: newScopeTitle.trim(),
            amount: addedAmt,
            deadline: newScopeDeadline.trim() || '12/30/2026',
            approvers: '0/1',
            tasksCount: 1,
            isFunded: false,
          };
          return {
            ...proj,
            totalMilestones: proj.totalMilestones + 1,
            amount: proj.amount + addedAmt,
            milestones: [...proj.milestones, newMilestone],
          };
        }
        return proj;
      })
    );

    setIsAddScopeModalOpen(false);
    setNewScopeTitle('');
    setNewScopeAmount('2500');
    showToast('New milestone scope added to project!');
  };

  const copyAddress = () => {
    navigator.clipboard?.writeText(env.activeAddress || '0xc501b447813a893414902194cf81c2d92131dcf8');
    showToast('Address copied to clipboard!');
  };

  const card3DClass =
    'rounded-3xl bg-gradient-to-b from-[#161923] via-[#11131b] to-[#0b0d13] border border-white/10 border-t-white/20 shadow-[0_18px_36px_-6px_rgba(0,0,0,0.85),inset_0_1px_1px_rgba(255,255,255,0.1)]';

  const renderMenuSkeleton = () => {
    if (isNotificationsOpen) {
      return (
        <div className="space-y-6 animate-pulse">
          <div className={`${card3DClass} p-8 sm:p-10 space-y-4`}>
            <div className="h-3 w-36 rounded bg-white/10" />
            <div className="h-9 w-80 max-w-full rounded-xl bg-white/10" />
            <div className="h-4 w-96 max-w-full rounded bg-white/5" />
            <div className="flex flex-wrap gap-2 pt-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-8 w-20 rounded-full bg-white/10" />
              ))}
            </div>
          </div>
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className={`${card3DClass} p-5 flex items-center justify-between gap-4`}>
                <div className="space-y-2 flex-1">
                  <div className="h-4 w-56 max-w-full rounded bg-white/10" />
                  <div className="h-3 w-80 max-w-full rounded bg-white/5" />
                </div>
                <div className="h-3 w-12 rounded bg-white/5 shrink-0" />
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (activeNav === 'projects' && selectedProjectId) {
      return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-pulse">
          <div className="lg:col-span-9 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-white/10" />
                <div className="space-y-1.5">
                  <div className="h-3.5 w-28 rounded bg-white/10" />
                  <div className="h-2.5 w-20 rounded bg-white/5" />
                </div>
              </div>
              <div className="flex gap-2">
                <div className="h-7 w-20 rounded-full bg-white/10" />
                <div className="h-7 w-24 rounded-full bg-white/10" />
              </div>
            </div>
            <div className="space-y-2.5">
              <div className="h-9 w-64 rounded-xl bg-white/10" />
              <div className="h-4 w-full max-w-xl rounded bg-white/5" />
            </div>
            <div className={`${card3DClass} p-5 h-32`} />
            <div className={`${card3DClass} p-4 h-12`} />
            <div className="flex gap-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-8 w-24 rounded-full bg-white/10" />
              ))}
            </div>
            <div className={`${card3DClass} p-6 h-40`} />
          </div>
          <div className="lg:col-span-3 rounded-3xl bg-white/5 border border-white/10 p-6 h-72" />
        </div>
      );
    }

    if (activeNav === 'projects') {
      return (
        <div className="space-y-6 animate-pulse">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="h-9 w-48 rounded-xl bg-white/10" />
              <div className="h-3.5 w-72 max-w-full rounded bg-white/5" />
            </div>
            <div className="h-10 w-36 rounded-full bg-white/10" />
          </div>
          <div className="flex gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-8 w-20 rounded-full bg-white/10" />
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className={`${card3DClass} p-6 space-y-5`}>
                <div className="flex items-center justify-between">
                  <div className="h-5 w-36 rounded bg-white/10" />
                  <div className="h-6 w-20 rounded-full bg-white/10" />
                </div>
                <div className="space-y-2.5">
                  <div className="h-3 w-24 rounded bg-white/5" />
                  <div className="h-2 w-full rounded-full bg-white/10" />
                </div>
                <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                  <div className="h-6 w-24 rounded bg-white/10" />
                  <div className="h-5 w-24 rounded-full bg-white/5" />
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (activeNav === 'wallet') {
      return (
        <div className="space-y-6 animate-pulse">
          <div className={`${card3DClass} p-5 sm:p-8 space-y-6`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-3">
                <div className="h-3 w-28 rounded bg-white/10" />
                <div className="h-11 w-48 rounded-xl bg-white/10" />
                <div className="h-3.5 w-64 rounded bg-white/5" />
              </div>
              <div className="space-y-2 sm:items-end flex flex-col">
                <div className="h-8 w-36 rounded-lg bg-white/10" />
                <div className="h-14 w-44 rounded-xl bg-white/5" />
              </div>
            </div>
            <div className="flex gap-3 pt-4 border-t border-white/10">
              <div className="h-9 w-28 rounded-full bg-white/10" />
              <div className="h-9 w-28 rounded-full bg-white/10" />
              <div className="h-9 w-28 rounded-full bg-white/10" />
            </div>
          </div>
          <div className="flex gap-2 overflow-hidden">
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="h-9 w-24 rounded-full bg-white/10 shrink-0" />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className={`lg:col-span-8 ${card3DClass} p-6 space-y-4`}>
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-white/10" />
                    <div className="space-y-1.5">
                      <div className="h-3.5 w-16 rounded bg-white/10" />
                      <div className="h-3 w-24 rounded bg-white/5" />
                    </div>
                  </div>
                  <div className="h-4 w-20 rounded bg-white/10" />
                </div>
              ))}
            </div>
            <div className="lg:col-span-4 space-y-6">
              <div className={`${card3DClass} p-6 h-32`} />
              <div className={`${card3DClass} p-6 h-56`} />
            </div>
          </div>
        </div>
      );
    }

    if (activeNav === 'transactions') {
      return (
        <div className="space-y-6 animate-pulse">
          <div className="space-y-2">
            <div className="h-9 w-48 rounded-xl bg-white/10" />
            <div className="h-4 w-64 rounded bg-white/5" />
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className={`${card3DClass} p-4 sm:p-5 space-y-2`}>
                <div className="h-3 w-24 rounded bg-white/10" />
                <div className="h-7 w-28 rounded bg-white/10" />
              </div>
            ))}
          </div>
          <div className="flex gap-3">
            <div className="h-9 w-36 rounded-xl bg-white/10" />
            <div className="h-9 w-32 rounded-xl bg-white/10" />
            <div className="h-9 w-32 rounded-xl bg-white/10" />
          </div>
          <div className={`${card3DClass} p-6 space-y-4`}>
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-10 w-full rounded-xl bg-white/5" />
            ))}
          </div>
        </div>
      );
    }

    if (activeNav === 'disputes') {
      return (
        <div className="space-y-6 animate-pulse">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-9 w-56 rounded-xl bg-white/10" />
              <div className="h-4 w-80 max-w-full rounded bg-white/5" />
            </div>
            <div className="flex gap-6">
              <div className="h-10 w-16 rounded bg-white/10" />
              <div className="h-10 w-24 rounded bg-white/10" />
            </div>
          </div>
          <div className={`${card3DClass} p-16 flex flex-col items-center space-y-3`}>
            <div className="w-12 h-12 rounded-full bg-white/10" />
            <div className="h-5 w-44 rounded bg-white/10" />
            <div className="h-3 w-64 rounded bg-white/5" />
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-6 animate-pulse">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-9 w-36 rounded-xl bg-white/10" />
            <div className="h-4 w-72 max-w-full rounded bg-white/5" />
          </div>
          <div className="h-10 w-36 rounded-full bg-white/10" />
        </div>
        <div className={`${card3DClass} p-6 space-y-4`}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-12 w-full rounded-xl bg-white/5" />
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen text-white flex flex-col font-sans">
      {/* 1. Header (Dark Obsidian matching Landing Page + Payseal.Fi Branding) */}
      <header className="sticky top-0 z-40 bg-[#080a0f]/90 backdrop-blur-xl border-b border-white/10 px-3 sm:px-8 py-3 sm:py-3.5 shadow-[0_6px_24px_rgba(0,0,0,0.5)]">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Left: Payseal.Fi Brand Logo */}
          <Link
            to="/"
            className="flex items-center gap-2.5 text-white hover:opacity-90 transition group cursor-pointer"
          >
            <img
              src="/payseal-logo.png"
              alt="Payseal.Fi logo"
              className="w-6 h-6 rotate-90 object-contain shrink-0 drop-shadow-[0_2px_10px_rgba(6,182,212,0.25)]"
            />
            <span className="text-lg font-bold tracking-tight text-white flex items-center gap-1.5">
              Payseal.Fi
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 font-semibold border border-cyan-500/30">
                Beta
              </span>
            </span>
          </Link>

          {/* Center Navigation Pill Bar */}
          <nav className="hidden md:inline-flex items-center p-1 rounded-full bg-[#12151f] border border-white/10 text-xs font-medium shadow-inner">
            {(
              [
                { id: 'projects', label: 'Projects' },
                { id: 'invoices', label: 'Invoices' },
                { id: 'wallet', label: 'Wallet' },
                { id: 'transactions', label: 'Transactions' },
                { id: 'disputes', label: 'Disputes' },
              ] as const
            ).map((tab) => {
              const isActive = activeNav === tab.id && !isNotificationsOpen;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    navigate({ to: `/${tab.id}` });
                    setSelectedProjectId(null);
                  }}
                  className={`relative px-4 py-1.5 rounded-full transition-colors duration-200 cursor-pointer ${
                    isActive
                      ? 'text-black font-semibold'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="dashboardNavPill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-white shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right: Actions, Notifications & Connected Wallet */}
          <div className="flex items-center gap-2.5">
            {/* Notification Bell */}
            <button
              type="button"
              onClick={() =>
                navigate({ to: isNotificationsOpen ? '/projects' : '/notifications' })
              }
              aria-label="Notifications"
              className={`relative p-2 rounded-full border transition cursor-pointer ${
                isNotificationsOpen
                  ? 'bg-white text-black border-white'
                  : 'bg-[#12151f] hover:bg-white/10 text-zinc-300 border-white/10'
              }`}
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
              )}
            </button>

           
            {/* Profile Avatar / Connect Wallet */}
            {env.isConnected ? (
              <button
                type="button"
                onClick={() => setIsProfileModalOpen(true)}
                title="Open Profile & Account Info"
                className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 rounded-full bg-[#12151f] hover:bg-white/10 border border-white/10 hover:border-cyan-500/40 text-xs font-medium text-white transition cursor-pointer shadow-sm"
              >
                <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-cyan-500 to-emerald-400 flex items-center justify-center text-[10px] font-bold text-black shrink-0">
                  P
                </div>
                <span className="font-mono text-zinc-200 hidden sm:inline">{displayUsername}</span>
                <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsProfileModalOpen(true)}
                  title="Open Profile Info"
                  className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 rounded-full bg-[#12151f] hover:bg-white/10 border border-white/10 hover:border-cyan-500/40 text-xs font-medium text-white transition cursor-pointer shadow-sm"
                >
                  <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-cyan-500 to-emerald-400 flex items-center justify-center text-[10px] font-bold text-black shrink-0">
                    P
                  </div>
                  <span className="font-mono text-zinc-200 hidden sm:inline">mhmdikhsn.id</span>
                  <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
                </button>
                <button
                  type="button"
                  onClick={openConnectModal}
                  className="px-3 sm:px-4 py-2 rounded-full bg-gradient-to-r from-[#077A65] via-[#098C76] to-[#0A8884] hover:brightness-110 text-white text-xs font-semibold shadow-sm transition cursor-pointer flex items-center gap-1.5"
                >
                  <Wallet className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Connect Wallet</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar (Full Rounded Pill) */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 px-3 pb-3 pt-1 pointer-events-none"
      >
        <div className="pointer-events-auto mx-auto max-w-md rounded-full bg-[#0b0d13]/95 backdrop-blur-2xl border border-white/10 shadow-[0_-10px_40px_rgba(0,0,0,0.8)] grid grid-cols-5 gap-1 p-1.5">
          {(
            [
              { id: 'projects', label: 'Projects', icon: Lock },
              { id: 'invoices', label: 'Invoices', icon: FileText },
              { id: 'wallet', label: 'Wallet', icon: Wallet },
              { id: 'transactions', label: 'Activity', icon: Clock },
              { id: 'disputes', label: 'Disputes', icon: Scale },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const isActive = activeNav === tab.id && !isNotificationsOpen;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  navigate({ to: `/${tab.id}` });
                  setSelectedProjectId(null);
                }}
                className={`relative flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-full transition-colors cursor-pointer ${
                  isActive
                    ? 'text-black font-semibold'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="mobileDashboardNavPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-white shadow-sm"
                  />
                )}
                <Icon className="relative z-10 w-4 h-4 shrink-0" />
                <span className="relative z-10 text-[10px] leading-none truncate max-w-full">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-8 pt-5 pb-24 md:py-10">
        {isTabLoading ? (
          renderMenuSkeleton()
        ) : isNotificationsOpen ? (
          <div className="space-y-6">
            {/* Hero Card */}
            <div className={`${card3DClass} p-8 sm:p-10 space-y-4 relative overflow-hidden`}>
              <div className="pointer-events-none absolute -right-16 -top-16 w-72 h-72 rounded-full bg-cyan-500/10 blur-3xl" />
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="text-[11px] font-mono tracking-widest uppercase text-cyan-400 font-bold">
                  PAYSEAL NOTIFICATIONS
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
                      showToast('All notifications marked as read.');
                    }}
                    className="text-xs font-medium text-cyan-400 hover:text-cyan-300 transition cursor-pointer self-start sm:self-auto"
                  >
                    Mark all as read
                  </button>
                )}
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                Everything that needs your attention.
              </h1>
              <p className="text-sm text-zinc-400 max-w-xl">
                See milestone approvals, disputes, wallet funding and EIP-191 actions in one responsive feed.
              </p>

              {/* Filters */}
              <div className="pt-2 flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono uppercase text-zinc-500 font-bold mr-1">
                  FILTERS
                </span>
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'unread', label: `Unread (${unreadCount})` },
                    { id: 'milestones', label: 'Milestones' },
                    { id: 'disputes', label: 'Disputes' },
                    { id: 'wallet', label: 'Wallet' },
                    { id: 'invites', label: 'Invites' },
                    { id: 'approvals', label: 'Approvals' },
                  ] as const
                ).map((pill) => {
                  const isActive = notifFilter === pill.id;
                  return (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => setNotifFilter(pill.id)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                        isActive
                          ? 'bg-white text-black font-semibold shadow-sm'
                          : 'bg-[#181b25] hover:bg-white/10 text-zinc-400 border border-white/10'
                      }`}
                    >
                      {pill.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Notification Items or Empty State */}
            {filteredNotifications.length === 0 ? (
              <div className={`${card3DClass} p-16 text-center flex flex-col items-center justify-center space-y-3`}>
                <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-zinc-400">
                  <Inbox className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-white">You&apos;re all caught up</h3>
                <p className="text-xs text-zinc-500">Nothing in this filter right now.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredNotifications.map((notif) => (
                  <div
                    key={notif.id}
                    onClick={() =>
                      setNotifications((prev) =>
                        prev.map((item) => (item.id === notif.id ? { ...item, unread: false } : item))
                      )
                    }
                    className={`${card3DClass} p-5 flex items-start justify-between gap-4 cursor-pointer hover:border-cyan-500/30 transition`}
                  >
                    <div className="flex items-start gap-3.5">
                      <div
                        className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${
                          notif.unread ? 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]' : 'bg-zinc-600'
                        }`}
                      />
                      <div>
                        <h4 className="text-sm font-bold text-white">{notif.title}</h4>
                        <p className="text-xs text-zinc-400 mt-1">{notif.desc}</p>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono text-zinc-500 shrink-0">{notif.time}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : activeNav === 'projects' ? (
          /* VIEW 1: Projects List or Project Detail */
          selectedProjectId && currentSelectedProject ? (
            /* PROJECT DETAIL VIEW */
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Area: Main Project Content */}
                <div className="lg:col-span-9 space-y-6">
                  {/* Top Bar with Back, Title & Controls */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedProjectId(null)}
                        aria-label="Back to projects list"
                        className="p-2 rounded-full bg-[#141720] hover:bg-white/10 border border-white/10 transition cursor-pointer text-white"
                      >
                        <ArrowLeft className="w-4 h-4" />
                      </button>
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-500 flex items-center justify-center font-bold text-xs text-white shrink-0">
                          {currentSelectedProject.ownerName.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-white">{currentSelectedProject.ownerName}</div>
                          <div className="text-[11px] text-zinc-400">Project Owner</div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-auto">
                      <span
                        className={`px-3 py-1 rounded-full border text-xs font-semibold flex items-center gap-1.5 ${
                          currentSelectedProject.status === 'ACTIVE'
                            ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                            : currentSelectedProject.status === 'COMPLETED'
                              ? 'bg-blue-500/15 border-blue-500/30 text-blue-300'
                              : 'bg-white/5 border-white/10 text-zinc-300'
                        }`}
                      >
                        <Lock className="w-3 h-3" />
                        {currentSelectedProject.status}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-[#141720] border border-white/10 text-xs text-zinc-300 flex items-center gap-1.5">
                        <Clock className="w-3 h-3 text-zinc-400" />
                        {currentSelectedProject.daysLeft} days left
                      </span>
                     
                    
                    </div>
                  </div>

                  {/* Title & Description */}
                  <div className="space-y-2">
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                      {currentSelectedProject.title}
                    </h1>
                    <p className="text-sm text-zinc-400 leading-relaxed max-w-2xl">
                      {currentSelectedProject.description}
                    </p>
                  </div>

                  {/* Payee, Approvers, Chain Meta */}
                  <div className="flex flex-wrap items-center gap-6 text-xs text-zinc-400">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 flex items-center justify-center font-bold text-[10px]">
                        P
                      </div>
                      <div>
                        <div className="text-[11px] text-zinc-500">Payee</div>
                        <div className="font-semibold text-white">{currentSelectedProject.payeeName}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center font-bold text-[10px] text-white">
                        {currentSelectedProject.approversCount}
                      </div>
                      <div>
                        <div className="text-[11px] text-zinc-500">Approvers</div>
                        <div className="font-semibold text-white">{currentSelectedProject.approversCount}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <NetworkBase variant="branded" size={24} className="shrink-0" />
                      <div>
                        <div className="text-[11px] text-zinc-500">Chain</div>
                        <div className="font-semibold text-white">{currentSelectedProject.chain}</div>
                      </div>
                    </div>
                  </div>

                  {/* Stepper Card */}
                  <div className={`${card3DClass} p-5 space-y-4`}>
                    <div className="flex items-center gap-4 text-xs font-semibold">
                      <div className="flex items-center gap-1.5 text-emerald-400">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Register</span>
                      </div>
                      <span className="w-4 h-px bg-zinc-700" />
                      <div className={`flex items-center gap-1.5 ${isIdentityVerified ? 'text-emerald-400' : 'text-cyan-400'}`}>
                        <span className="w-4 h-4 rounded-full border border-current flex items-center justify-center text-[10px] font-bold">
                          {isIdentityVerified ? <Check className="w-2.5 h-2.5" /> : '2'}
                        </span>
                        <span>Verify</span>
                      </div>
                      <span className="w-4 h-px bg-zinc-700" />
                      <div className="flex items-center gap-1.5 text-zinc-500">
                        <span className="w-4 h-4 rounded-full border border-current flex items-center justify-center text-[10px] font-bold">
                          3
                        </span>
                        <span>Fund</span>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-white/10">
                      <div>
                        <div className="text-sm font-bold text-white">
                          {isIdentityVerified ? 'EIP-191 Identity Verified' : 'Verify your identity'}
                        </div>
                        <div className="text-xs text-zinc-400 mt-0.5">
                          {isIdentityVerified
                            ? 'Ready for non-custodial escrow funding on Base.'
                            : 'Required before the first milestone can be funded.'}
                        </div>
                      </div>
                      {!isIdentityVerified ? (
                        <button
                          type="button"
                          onClick={handleVerifyIdentity}
                          className="px-5 py-2 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs shadow-sm transition cursor-pointer shrink-0"
                        >
                          Verify identity
                        </button>
                      ) : (
                        <span className="px-4 py-1.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-semibold inline-flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" />
                          <span>Verified</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Timeline Tracker */}
                  <div className={`${card3DClass} p-4 flex items-center gap-3`}>
                    <span className="text-xs font-bold text-zinc-300 font-mono">
                      {currentSelectedProject.daysLeft} Days Left
                    </span>
                    <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full"
                        style={{
                          width: `${Math.max(
                            15,
                            (currentSelectedProject.completedMilestones / currentSelectedProject.totalMilestones) * 100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Sub-Tabs & Add Scope / Milestone Button */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                      {(
                        [
                          { id: 'milestones', label: 'Milestones' },
                          { id: 'participants', label: 'Participants' },
                          { id: 'chat', label: 'Chat' },
                          { id: 'notes', label: 'Notes' },
                          { id: 'activity', label: 'Activity' },
                          { id: 'files', label: 'Files' },
                        ] as const
                      ).map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setActiveDetailTab(t.id)}
                          className={`px-4 py-2 rounded-full text-xs font-medium transition cursor-pointer ${
                            activeDetailTab === t.id
                              ? 'bg-white text-black font-semibold'
                              : 'text-zinc-400 hover:text-white bg-[#141720] border border-white/10'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>

                    {activeDetailTab === 'milestones' && (
                      <button
                        type="button"
                        onClick={() => setIsAddScopeModalOpen(true)}
                        className="px-4 py-2 rounded-full bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer self-start sm:self-auto shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Scope / Milestone</span>
                      </button>
                    )}
                  </div>

                  {/* Sub-Tab Content */}
                  {activeDetailTab === 'milestones' ? (
                    <div className="space-y-4">
                      {currentSelectedProject.milestones.map((m, idx) => (
                        <div key={m.id} className={`${card3DClass} p-6 space-y-4`}>
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-cyan-400 font-mono text-xs font-bold">
                                #{idx + 1}
                              </div>
                              <div>
                                <h4 className="text-base font-bold text-white">{m.title}</h4>
                                <div className="text-xs text-zinc-400">{currentSelectedProject.category}</div>
                              </div>
                            </div>

                            <div>
                              {m.isReleased ? (
                                <span className="px-4 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-semibold text-xs inline-flex items-center gap-1.5">
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Released</span>
                                </span>
                              ) : m.isFunded ? (
                                <span className="px-4 py-1.5 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300 font-semibold text-xs inline-flex items-center gap-1.5">
                                  <Lock className="w-3.5 h-3.5" />
                                  <span>Locked in Escrow</span>
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedMilestoneToFund(m.id);
                                    setIsFundMilestoneModalOpen(true);
                                  }}
                                  className="px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-sm transition cursor-pointer"
                                >
                                  Fund milestone
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-white/10 text-xs">
                            <span className="px-3 py-1 rounded-md bg-white/5 border border-white/10 font-mono text-zinc-400">
                              AMOUNT <strong className="text-white font-bold">${m.amount.toLocaleString('en-US')}</strong>
                            </span>
                            <span className="px-3 py-1 rounded-md bg-white/5 border border-white/10 font-mono text-zinc-400">
                              DEADLINE <strong className="text-white font-bold">{m.deadline}</strong>
                            </span>
                            <span className="px-3 py-1 rounded-md bg-white/5 border border-white/10 font-mono text-zinc-400">
                              APPROVERS <strong className="text-white font-bold">{m.approvers}</strong>
                            </span>
                            <span className="px-3 py-1 rounded-md bg-white/5 border border-white/10 font-mono text-zinc-400">
                              TASKS <strong className="text-white font-bold">{m.tasksCount}</strong>
                            </span>
                          </div>

                          {!m.isFunded && (
                            <p className="text-[11px] text-zinc-500">
                              All required participants must complete EIP-191 verification before escrow funding.
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : activeDetailTab === 'chat' ? (
                    <div className={`${card3DClass} p-6 space-y-4`}>
                      <div className="h-56 overflow-y-auto space-y-3 p-3 bg-[#090b10] rounded-2xl border border-white/5">
                        <div className="flex items-start gap-2.5 max-w-md">
                          <div className="w-7 h-7 rounded-full bg-cyan-500 text-black flex items-center justify-center text-xs font-bold shrink-0">
                            P
                          </div>
                          <div className="bg-[#161923] p-3 rounded-2xl border border-white/10 text-xs text-zinc-300 space-y-1">
                            <div className="font-semibold text-white">Payseal.Fi Escrow Room</div>
                            <div>Escrow agreement initialized. Signed EIP-191 metadata ready for review.</div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="Type an encrypted message or attach deliverable..."
                          className="flex-1 px-4 py-2.5 rounded-full bg-[#0b0d13] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-500"
                        />
                        <button
                          type="button"
                          onClick={() => showToast('Encrypted message sent to participants.')}
                          className="p-2.5 rounded-full bg-cyan-500 text-black hover:bg-cyan-400 transition cursor-pointer"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className={`${card3DClass} p-8 text-center text-zinc-400 text-xs`}>
                      No records under {activeDetailTab} yet.
                    </div>
                  )}
                </div>

                {/* Right Card: General Details (Sticky down to the bottom boundary of Left Column!) */}
                <div className="lg:col-span-3 lg:sticky lg:top-24 rounded-3xl bg-gradient-to-br from-[#0e7490] via-[#0f52ba] to-[#1d4ed8] text-white p-6 shadow-[0_18px_36px_-6px_rgba(14,116,144,0.4),inset_0_1px_1px_rgba(255,255,255,0.25)] border border-white/15 space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold tracking-tight">General Details</h3>
                    <button
                      type="button"
                      onClick={() => openEditProjectModal(currentSelectedProject)}
                      aria-label="Edit project details"
                      className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition cursor-pointer text-white"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <div className="text-[11px] font-mono tracking-wider uppercase text-cyan-200">
                        PROJECT VALUE
                      </div>
                      <div className="text-2xl font-extrabold flex items-center gap-1.5 mt-1 font-mono">
                        <span>${currentSelectedProject.amount.toLocaleString('en-US')}</span>
                        <span className="text-xs font-normal text-cyan-100">USDC</span>
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] font-mono tracking-wider uppercase text-cyan-200">
                        VAULT BALANCE
                      </div>
                      <div className="text-2xl font-extrabold flex items-center gap-1.5 mt-1 font-mono">
                        <span>
                          $
                          {currentSelectedProject.milestones
                            .filter((m) => m.isFunded && !m.isReleased)
                            .reduce((sum, m) => sum + m.amount, 0)
                            .toLocaleString('en-US')}
                        </span>
                        <span className="text-xs font-normal text-cyan-100">USDC</span>
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] font-mono tracking-wider uppercase text-cyan-200">
                        MILESTONES
                      </div>
                      <div className="text-sm font-bold mt-1 font-mono">
                        {currentSelectedProject.completedMilestones} of {currentSelectedProject.totalMilestones} Settled
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/15 text-xs text-cyan-100 font-mono">
                    Created {currentSelectedProject.createdDate}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* PROJECTS LIST VIEW */
            <div className="space-y-6">
              {/* Header Title + New Project Button */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                    My Projects
                  </h1>
                  <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                    Manage your active non-custodial milestone escrows on Base Sepolia
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => navigate({ to: '/project/create' })}
                  className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-white font-semibold text-xs sm:text-sm flex items-center gap-2 shadow-[0_4px_15px_rgba(6,182,212,0.3)] transition active:scale-95 cursor-pointer self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>New Project</span>
                </button>
              </div>

              {/* Sub-Tabs: All, Created, Payee, Approvals */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'created', label: 'Created' },
                    { id: 'payee', label: 'Payee' },
                    { id: 'approvals', label: 'Approvals' },
                  ] as const
                ).map((tab) => {
                  const isActive = projectFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setProjectFilter(tab.id)}
                      className={`px-4 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                        isActive
                          ? 'bg-white text-black font-semibold'
                          : 'bg-[#141720] hover:bg-white/10 text-zinc-400 border border-white/10'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Project Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProjects.map((project) => (
                  <div
                    key={project.id}
                    onClick={() => setSelectedProjectId(project.id)}
                    className={`${card3DClass} p-6 hover:-translate-y-1.5 hover:border-cyan-500/40 transition-all duration-300 cursor-pointer space-y-5 group`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition truncate">
                        {project.title}
                      </h3>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase shrink-0 border ${
                          project.status === 'ACTIVE'
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                            : project.status === 'COMPLETED'
                              ? 'bg-blue-500/15 text-blue-300 border-blue-500/30'
                              : 'bg-white/5 text-zinc-400 border-white/10'
                        }`}
                      >
                        {project.status}
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                        <Clock className="w-3.5 h-3.5 text-zinc-500" />
                        <span>{project.daysLeft} days left</span>
                      </div>

                      {/* Progress Bar */}
                      <div>
                        <div className="text-[11px] text-zinc-400 font-mono mb-1.5">
                          {project.completedMilestones} of {project.totalMilestones} milestones
                        </div>
                        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full transition-all duration-500"
                            style={{
                              width: `${(project.completedMilestones / project.totalMilestones) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Footer Amount & User */}
                    <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                      <div>
                        <div className="text-xl font-extrabold text-white tracking-tight font-mono">
                          ${project.amount.toLocaleString('en-US')}
                        </div>
                        <div className="text-[11px] text-zinc-500 font-mono">USDC</div>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-[10px] font-bold text-white shrink-0">
                          {project.ownerName.slice(0, 2).toUpperCase()}
                        </div>
                        <span className="text-xs font-medium text-zinc-300">{project.ownerName}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        ) : activeNav === 'wallet' ? (
          /* VIEW 2: Payseal Wallet */
          <div className="space-y-6">
            {/* Top Payseal Wallet Hero Card */}
            <div className={`${card3DClass} p-4 sm:p-8 space-y-5 sm:space-y-6 relative overflow-hidden`}>
              <div className="pointer-events-none absolute -right-20 -top-20 w-72 h-72 rounded-full bg-cyan-500/15 blur-3xl" />

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
                <div className="space-y-2">
                  <div className="text-[11px] font-mono tracking-widest uppercase text-cyan-400 font-bold">
                    PAYSEAL WALLET
                  </div>
                  <div className="flex items-center justify-between sm:justify-start gap-3">
                    <span className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight font-mono tabular-nums inline-flex items-start">
                      {showWalletBalance ? (
                        <>
                          <span className="inline-flex items-center">
                            {wholeBalancePart.split('').map((char, idx) => {
                              const isDigit = /\d/.test(char);
                              if (!isDigit) {
                                return (
                                  <span key={`sep-${idx}`} className="inline-block">
                                    {char}
                                  </span>
                                );
                              }

                              return (
                                <span
                                  key={`slot-${idx}`}
                                  className="relative inline-flex overflow-hidden h-[1.15em] leading-[1.15em]"
                                >
                                  <AnimatePresence mode="popLayout" initial={false} custom={direction}>
                                    <motion.span
                                      key={char}
                                      custom={direction}
                                      variants={digitVariants}
                                      initial="enter"
                                      animate="center"
                                      exit="exit"
                                      transition={{
                                        type: 'spring',
                                        stiffness: 320,
                                        damping: 28,
                                        delay: idx * 0.06,
                                      }}
                                      className="inline-block"
                                    >
                                      {char}
                                    </motion.span>
                                  </AnimatePresence>
                                </span>
                              );
                            })}
                          </span>
                          <span className="inline-flex items-center text-lg sm:text-2xl font-bold text-zinc-300 mt-0.5 sm:mt-1 ml-0.5">
                            <span>.</span>
                            {decimalBalancePart.split('').map((char, idx) => (
                              <span
                                key={`dec-slot-${idx}`}
                                className="relative inline-flex overflow-hidden h-[1.15em] leading-[1.15em]"
                              >
                                <AnimatePresence mode="popLayout" initial={false} custom={direction}>
                                  <motion.span
                                    key={char}
                                    custom={direction}
                                    variants={digitVariants}
                                    initial="enter"
                                    animate="center"
                                    exit="exit"
                                    transition={{
                                      type: 'spring',
                                      stiffness: 320,
                                      damping: 28,
                                      delay: (wholeBalancePart.length + idx) * 0.06,
                                    }}
                                    className="inline-block"
                                  >
                                    {char}
                                  </motion.span>
                                </AnimatePresence>
                              </span>
                            ))}
                          </span>
                        </>
                      ) : (
                        '••••••'
                      )}
                    </span>

                    <button
                      type="button"
                      onClick={() => setShowWalletBalance((prev) => !prev)}
                      aria-label="Toggle wallet balance visibility"
                      className="text-zinc-400 hover:text-white transition cursor-pointer"
                    >
                      {showWalletBalance ? (
                        <Eye className="w-5 h-5" />
                      ) : (
                        <EyeOff className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] sm:text-xs text-zinc-400">
                    <span className="text-emerald-400 font-semibold flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5" />
                      Stablecoin &bull; 1:1 USD
                    </span>
                    <span className="hidden sm:inline">&bull;</span>
                    <span>Across 10 supported networks</span>
                    <span className="hidden sm:inline">&bull;</span>
                    <span className="hidden sm:inline text-zinc-500">Synced just now</span>
                  </div>
                </div>

                {/* Right Address & Sparkline Chart */}
                <div className="w-full sm:w-auto flex flex-col items-stretch sm:items-end gap-2 p-3 rounded-2xl bg-white/[0.025] border border-white/[0.06] sm:p-0 sm:bg-transparent sm:border-0">
                  <div className="flex items-center justify-between sm:justify-end gap-2">
                    <span className="sm:hidden text-[10px] font-mono uppercase tracking-wider text-cyan-400">
                      Live 24h
                    </span>
                    <div className="text-[11px] text-zinc-500">Last updated 1m ago</div>
                  </div>

                  {/* Smooth Area Sparkline Chart */}
                  <div className="w-full sm:w-52 h-14 mt-0.5 sm:mt-1">
                    <svg viewBox="0 0 220 60" className="w-full h-full overflow-visible">
                      <defs>
                        <linearGradient id="walletSparkGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.35" />
                          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <motion.path
                        animate={{ d: walletSpark.areaPath }}
                        transition={{ duration: 0.55, ease: 'easeInOut' }}
                        fill="url(#walletSparkGrad)"
                      />
                      <motion.path
                        animate={{ d: walletSpark.linePath }}
                        transition={{ duration: 0.55, ease: 'easeInOut' }}
                        fill="none"
                        stroke="#38bdf8"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                      <motion.circle
                        cx="220"
                        animate={{ cy: walletSpark.lastY }}
                        transition={{ duration: 0.55, ease: 'easeInOut' }}
                        r="3"
                        fill="#38bdf8"
                        className="animate-pulse"
                      />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Action Buttons: Deposit, Withdraw, Explorer */}
              <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-3 pt-4 border-t border-white/10 relative z-10">
                <button
                  type="button"
                  onClick={() => setIsDepositModalOpen(true)}
                  className="px-3 sm:px-5 py-2.5 rounded-full bg-white hover:bg-zinc-200 text-black font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer shadow-sm"
                >
                  <ArrowDownLeft className="w-3.5 h-3.5 shrink-0" />
                  <span>Deposit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsWithdrawModalOpen(true)}
                  className="px-3 sm:px-5 py-2.5 rounded-full bg-[#181b25] hover:bg-white/10 text-white border border-white/15 font-medium text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                  <span>Withdraw</span>
                </button>
                <a
                  href={`https://sepolia.basescan.org/address/${APP_CONFIG.escrowAddress || ''}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 sm:px-5 py-2.5 rounded-full bg-[#181b25] hover:bg-white/10 text-white border border-white/15 font-medium text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  <span>Explorer</span>
                </a>
              </div>
            </div>

            {/* Chain Selector with Official Crypto Network Icons */}
            <div className="flex items-center gap-2 overflow-x-auto -mx-1 px-1 pb-1 text-xs">
              {(
                [
                  { id: 'All chains', label: 'All chains', icon: null },
                  { id: 'Base Sepolia', label: 'Base', icon: <NetworkBase variant="branded" size={16} /> },
                  { id: 'Ethereum', label: 'Ethereum', icon: <NetworkEthereum variant="branded" size={16} /> },
                  { id: 'Optimism', label: 'Optimism', icon: <NetworkOptimism variant="branded" size={16} /> },
                  { id: 'BNB Smart Chain', label: 'BNB Smart Chain', icon: <NetworkBinanceSmartChain variant="branded" size={16} /> },
                  { id: 'Polygon', label: 'Polygon', icon: <NetworkPolygon variant="branded" size={16} /> },
                  { id: 'zkSync', label: 'zkSync', icon: <NetworkZksync variant="branded" size={16} /> },
                  { id: 'Arbitrum', label: 'Arbitrum', icon: <NetworkArbitrumOne variant="branded" size={16} /> },
                  { id: 'Avalanche', label: 'Avalanche', icon: <NetworkAvalanche variant="branded" size={16} /> },
                ] as const
              ).map((chain) => {
                const isActive = selectedWalletChain === chain.id;
                return (
                  <button
                    key={chain.id}
                    type="button"
                    onClick={() => setSelectedWalletChain(chain.id)}
                    className={`px-3.5 py-2 rounded-full font-medium transition cursor-pointer whitespace-nowrap inline-flex items-center gap-2 ${
                      isActive
                        ? 'bg-white text-black font-semibold shadow-sm'
                        : 'bg-[#141720] hover:bg-white/10 text-zinc-300 border border-white/10'
                    }`}
                  >
                    {chain.icon && <span className="shrink-0 flex items-center">{chain.icon}</span>}
                    <span>{chain.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Bottom Grid: Assets Table & Supported Tokens */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
              {/* Left Assets Table */}
              <div className={`lg:col-span-8 ${card3DClass} p-4 sm:p-6 space-y-4`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                  <div className="flex items-center gap-1 p-1 rounded-full bg-white/5 border border-white/10 text-xs font-medium self-start">
                    <button
                      type="button"
                      onClick={() => setWalletAssetTab('tokens')}
                      className={`px-3.5 py-1 rounded-full transition cursor-pointer ${
                        walletAssetTab === 'tokens' ? 'bg-white text-black font-semibold' : 'text-zinc-400'
                      }`}
                    >
                      Tokens
                    </button>
                    <button
                      type="button"
                      onClick={() => setWalletAssetTab('chains')}
                      className={`px-3.5 py-1 rounded-full transition cursor-pointer ${
                        walletAssetTab === 'chains' ? 'bg-white text-black font-semibold' : 'text-zinc-400'
                      }`}
                    >
                      Chains
                    </button>
                  </div>

                  {/* Search Input */}
                  <div className="relative w-full sm:flex-1 sm:max-w-xs">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                    <input
                      type="text"
                      placeholder="Search asset or chain"
                      value={walletSearchQuery}
                      onChange={(e) => setWalletSearchQuery(e.target.value)}
                      className="w-full pl-8 pr-4 py-2 sm:py-1.5 rounded-full bg-[#0b0d13] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                {/* Table of Assets */}
                <div className="divide-y divide-white/5 pt-2">
                  <div className="flex items-center justify-between py-2 text-[11px] font-mono uppercase text-zinc-500 font-semibold">
                    <span>ASSET</span>
                    <span>HOLDINGS</span>
                  </div>

                  {[
                    {
                      token: 'USDC',
                      chain: 'Base Sepolia',
                      balance: '$8,450.00',
                      raw: '8,450 mUSDC',
                      tokenIcon: <TokenUSDC variant="branded" size={34} />,
                      chainIcon: <NetworkBase variant="branded" size={16} />,
                    },
                    {
                      token: 'USDC',
                      chain: 'Ethereum',
                      balance: '$4,200.00',
                      raw: '4,200 USDC',
                      tokenIcon: <TokenUSDC variant="branded" size={34} />,
                      chainIcon: <NetworkEthereum variant="branded" size={16} />,
                    },
                    {
                      token: 'USDT',
                      chain: 'Arbitrum',
                      balance: '$2,200.00',
                      raw: '2,200 USDT',
                      tokenIcon: <TokenUSDT variant="branded" size={34} />,
                      chainIcon: <NetworkArbitrumOne variant="branded" size={16} />,
                    },
                    {
                      token: 'USDC',
                      chain: 'Optimism',
                      balance: '$0.00',
                      raw: '0 USDC',
                      tokenIcon: <TokenUSDC variant="branded" size={34} />,
                      chainIcon: <NetworkOptimism variant="branded" size={16} />,
                    },
                    {
                      token: 'USDT',
                      chain: 'BNB Smart Chain',
                      balance: '$0.00',
                      raw: '0 USDT',
                      tokenIcon: <TokenUSDT variant="branded" size={34} />,
                      chainIcon: <NetworkBinanceSmartChain variant="branded" size={16} />,
                    },
                    {
                      token: 'USDC',
                      chain: 'Polygon',
                      balance: '$0.00',
                      raw: '0 USDC',
                      tokenIcon: <TokenUSDC variant="branded" size={34} />,
                      chainIcon: <NetworkPolygon variant="branded" size={16} />,
                    },
                  ]
                    .filter(
                      (item) =>
                        (selectedWalletChain === 'All chains' || item.chain === selectedWalletChain) &&
                        (item.token.toLowerCase().includes(walletSearchQuery.toLowerCase()) ||
                          item.chain.toLowerCase().includes(walletSearchQuery.toLowerCase()))
                    )
                    .map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between py-3.5 hover:bg-white/[0.03] px-2 rounded-xl transition">
                        <div className="flex items-center gap-3.5">
                          <div className="relative shrink-0">
                            {item.tokenIcon}
                            <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#11131b] border border-white/20 flex items-center justify-center overflow-hidden shadow-sm">
                              {item.chainIcon}
                            </span>
                          </div>
                          <div>
                            <div className="text-sm font-bold text-white">{item.token}</div>
                            <div className="text-xs text-zinc-400">{item.chain}</div>
                          </div>
                        </div>

                        <div className="text-right flex items-center gap-3">
                          <div>
                            <div className="text-sm font-bold text-white font-mono">{item.balance}</div>
                            <div className="text-xs font-mono text-zinc-500">{item.raw}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              refetchAll?.();
                              showToast(`Synced ${item.token} on ${item.chain}`);
                            }}
                            aria-label={`Refresh ${item.token} balance`}
                            className="p-1.5 rounded-full text-zinc-500 hover:text-white transition cursor-pointer"
                          >
                            <RotateCw className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Right Cards: Supported Tokens & Active Networks */}
              <div className="lg:col-span-4 space-y-5 sm:space-y-6">
                <div className={`${card3DClass} p-4 sm:p-6 space-y-4`}>
                  <div className="text-xs font-mono font-bold uppercase text-zinc-400">
                    SUPPORTED TOKENS
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-2.5">
                      <TokenUSDC variant="branded" size={26} className="shrink-0" />
                      <div>
                        <div className="font-bold text-sm text-white leading-tight">USDC</div>
                        <div className="text-[10px] text-zinc-400">1:1 USD</div>
                      </div>
                    </div>
                    <div className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-2.5">
                      <TokenUSDT variant="branded" size={26} className="shrink-0" />
                      <div>
                        <div className="font-bold text-sm text-white leading-tight">USDT</div>
                        <div className="text-[10px] text-zinc-400">1:1 USD</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className={`${card3DClass} p-4 sm:p-6 space-y-4`}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold uppercase text-zinc-400">
                      ACTIVE NETWORKS
                    </span>
                    <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Operational
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 sm:gap-2.5 text-center text-xs text-zinc-300">
                    {[
                      { name: 'Base', icon: <NetworkBase variant="branded" size={22} /> },
                      { name: 'Ethereum', icon: <NetworkEthereum variant="branded" size={22} /> },
                      { name: 'Optimism', icon: <NetworkOptimism variant="branded" size={22} /> },
                      { name: 'BNB', icon: <NetworkBinanceSmartChain variant="branded" size={22} /> },
                      { name: 'Gnosis', icon: <NetworkGnosis variant="branded" size={22} /> },
                      { name: 'Polygon', icon: <NetworkPolygon variant="branded" size={22} /> },
                      { name: 'zkSync', icon: <NetworkZksync variant="branded" size={22} /> },
                      { name: 'Arbitrum', icon: <NetworkArbitrumOne variant="branded" size={22} /> },
                      { name: 'Avalanche', icon: <NetworkAvalanche variant="branded" size={22} /> },
                    ].map((n, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-white/5 border border-white/10 font-medium flex flex-col items-center gap-1.5 hover:bg-white/10 transition"
                      >
                        {n.icon}
                        <span className="text-[11px]">{n.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : activeNav === 'transactions' ? (
          /* VIEW 3: Transactions (With Dropdown Filter instead of Scrollable Pills) */
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                Transactions
              </h1>
              <p className="text-sm text-zinc-400 mt-1">
                All on-chain Payseal.Fi activity for your account
              </p>
            </div>

            {/* 4 KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className={`${card3DClass} p-4 sm:p-5 space-y-1`}>
                <div className="text-[10px] sm:text-[11px] font-mono text-zinc-400 uppercase font-bold">TOTAL VOLUME</div>
                <div className="text-lg sm:text-2xl font-extrabold text-white font-mono">$33,300 <span className="text-xs text-zinc-500 font-normal">USDC</span></div>
              </div>
              <div className={`${card3DClass} p-4 sm:p-5 space-y-1`}>
                <div className="text-[10px] sm:text-[11px] font-mono text-zinc-400 uppercase font-bold">FUNDING FEES PAID</div>
                <div className="text-lg sm:text-2xl font-extrabold text-white font-mono">$333.00 <span className="text-xs text-zinc-500 font-normal">USDC</span></div>
              </div>
              <div className={`${card3DClass} p-4 sm:p-5 space-y-1`}>
                <div className="text-[10px] sm:text-[11px] font-mono text-zinc-400 uppercase font-bold">PAYOUT FEES PAID</div>
                <div className="text-lg sm:text-2xl font-extrabold text-white font-mono">$214.50 <span className="text-xs text-zinc-500 font-normal">USDC</span></div>
              </div>
              <div className={`${card3DClass} p-4 sm:p-5 space-y-1`}>
                <div className="text-[10px] sm:text-[11px] font-mono text-zinc-400 uppercase font-bold">DISPUTE DEPOSITS</div>
                <div className="text-lg sm:text-2xl font-extrabold text-white font-mono">$0 <span className="text-xs text-zinc-500 font-normal">USDC</span></div>
              </div>
            </div>

            {/* Clean Dropdown Selectors (Type, Chain, Token) */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3">
              <div className="relative flex items-center justify-between gap-2 px-3.5 sm:px-4 py-2 rounded-xl bg-[#141720] border border-white/10 text-xs text-zinc-300">
                <span className="text-zinc-500">Type:</span>
                <select
                  value={txTypeFilter}
                  onChange={(e) => setTxTypeFilter(e.target.value)}
                  className="bg-transparent text-white font-medium focus:outline-none cursor-pointer pr-1 truncate"
                >
                  {TX_TYPE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt} className="bg-[#141720] text-white">
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative flex items-center justify-between gap-2 px-3.5 sm:px-4 py-2 rounded-xl bg-[#141720] border border-white/10 text-xs text-zinc-300">
                <span className="text-zinc-500">Chain:</span>
                <select
                  value={txChainFilter}
                  onChange={(e) => setTxChainFilter(e.target.value)}
                  className="bg-transparent text-white font-medium focus:outline-none cursor-pointer pr-1 truncate"
                >
                  <option value="All chains" className="bg-[#141720] text-white">All chains</option>
                  <option value="Base Sepolia" className="bg-[#141720] text-white">Base Sepolia</option>
                  <option value="Ethereum" className="bg-[#141720] text-white">Ethereum</option>
                  <option value="Arbitrum" className="bg-[#141720] text-white">Arbitrum</option>
                </select>
              </div>

              <div className="col-span-2 sm:col-span-1 relative flex items-center justify-between gap-2 px-3.5 sm:px-4 py-2 rounded-xl bg-[#141720] border border-white/10 text-xs text-zinc-300">
                <span className="text-zinc-500">Token:</span>
                <select
                  value={txTokenFilter}
                  onChange={(e) => setTxTokenFilter(e.target.value)}
                  className="bg-transparent text-white font-medium focus:outline-none cursor-pointer pr-1"
                >
                  <option value="All tokens" className="bg-[#141720] text-white">All tokens</option>
                  <option value="USDC" className="bg-[#141720] text-white">USDC</option>
                  <option value="USDT" className="bg-[#141720] text-white">USDT</option>
                </select>
              </div>
            </div>

            {/* Mobile Transactions Cards */}
            <div className="md:hidden space-y-3">
              {filteredTransactions.length === 0 ? (
                <div className={`${card3DClass} p-8 text-center text-xs text-zinc-500 font-medium`}>
                  No transactions matching filters
                </div>
              ) : (
                filteredTransactions.map((tx) => (
                  <div key={tx.id} className={`${card3DClass} p-4 space-y-2.5`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white">{tx.type}</span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[10px] font-medium">
                        {tx.status}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs text-zinc-400 truncate">{tx.project}</span>
                      <span className="text-sm font-mono font-bold text-emerald-400 shrink-0">
                        ${tx.amount.toLocaleString('en-US')} {tx.token}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-zinc-500 pt-2 border-t border-white/5">
                      <span>{tx.chain}</span>
                      <span className="font-mono text-cyan-400">{tx.txHash}</span>
                      <span>{tx.date}</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Desktop Transactions Table */}
            <div className={`hidden md:block ${card3DClass} overflow-hidden`}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-white/[0.03] border-b border-white/10 text-[11px] font-mono uppercase text-zinc-400">
                    <tr>
                      <th className="px-6 py-3.5">TYPE</th>
                      <th className="px-6 py-3.5">PROJECT</th>
                      <th className="px-6 py-3.5">AMOUNT</th>
                      <th className="px-6 py-3.5">TOKEN</th>
                      <th className="px-6 py-3.5">CHAIN</th>
                      <th className="px-6 py-3.5">STATUS</th>
                      <th className="px-6 py-3.5">TX HASH</th>
                      <th className="px-6 py-3.5">DATE</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredTransactions.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="px-6 py-12 text-center text-zinc-500 font-medium">
                          No transactions matching filters
                        </td>
                      </tr>
                    ) : (
                      filteredTransactions.map((tx) => (
                        <tr key={tx.id} className="hover:bg-white/[0.02] transition">
                          <td className="px-6 py-4 font-semibold text-white whitespace-nowrap">{tx.type}</td>
                          <td className="px-6 py-4 text-zinc-300">{tx.project}</td>
                          <td className="px-6 py-4 font-mono font-bold text-emerald-400">
                            ${tx.amount.toLocaleString('en-US')}
                          </td>
                          <td className="px-6 py-4 font-mono text-zinc-400">{tx.token}</td>
                          <td className="px-6 py-4 text-zinc-400">{tx.chain}</td>
                          <td className="px-6 py-4">
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[11px] font-medium">
                              {tx.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 font-mono text-cyan-400">{tx.txHash}</td>
                          <td className="px-6 py-4 text-zinc-500 whitespace-nowrap">{tx.date}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : activeNav === 'disputes' ? (
          /* VIEW 4: Disputes */
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                  Dispute Overview
                </h1>
                <p className="text-sm text-zinc-400 mt-1">
                  Resolve issues with an auditable evidence trail and assigned arbitrators.
                </p>
              </div>

              <div className="flex items-center gap-8 self-start sm:self-auto text-right">
                <div>
                  <div className="text-[11px] font-mono text-zinc-500 uppercase font-bold">OPEN</div>
                  <div className="text-2xl font-extrabold text-white">0</div>
                </div>
                <div>
                  <div className="text-[11px] font-mono text-zinc-500 uppercase font-bold">AWAITING ACTION</div>
                  <div className="text-2xl font-extrabold text-white">0</div>
                </div>
              </div>
            </div>

            {/* Everything Healthy Card */}
            <div className={`${card3DClass} p-16 text-center flex flex-col items-center justify-center space-y-3`}>
              <div className="w-12 h-12 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-[0_0_16px_rgba(16,185,129,0.2)]">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white">Everything else is healthy</h3>
              <p className="text-xs text-zinc-400">
                Disputes only appear here when an escrow needs intervention.
              </p>
            </div>
          </div>
        ) : (
          /* VIEW 5: Invoices */
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                  Invoices
                </h1>
                <p className="text-sm text-zinc-400 mt-1">
                  Verifiable Web3 invoices backed by on-chain milestone escrow locks.
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate({ to: '/invoices/new' })}
                className="px-5 py-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-white font-semibold text-sm flex items-center gap-2 shadow-sm transition cursor-pointer self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" />
                <span>Create Invoice</span>
              </button>
            </div>

            {/* Mobile Invoices Cards */}
            <div className="md:hidden space-y-3">
              {invoiceList.map((inv) => (
                <button
                  key={inv.id}
                  type="button"
                  onClick={() => navigate({ to: '/invoices/$id', params: { id: inv.id } })}
                  className={`w-full text-left ${card3DClass} p-4 space-y-2.5 cursor-pointer`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-bold text-cyan-400">{inv.id}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                        inv.status === 'Paid'
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                          : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                      }`}
                    >
                      {inv.status}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-white truncate">{inv.project}</div>
                  <div className="flex items-center justify-between text-xs pt-1.5 border-t border-white/5">
                    <span className="text-zinc-400 font-mono truncate">{inv.client}</span>
                    <span className="font-mono font-bold text-white shrink-0">
                      ${inv.amount.toLocaleString('en-US')} USDC
                    </span>
                  </div>
                  <div className="text-[11px] text-zinc-500">Due: {inv.dueDate}</div>
                </button>
              ))}
            </div>

            {/* Desktop Invoices Table */}
            <div className={`hidden md:block ${card3DClass} overflow-hidden`}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-white/[0.03] border-b border-white/10 text-[11px] font-mono uppercase text-zinc-400">
                    <tr>
                      <th className="px-6 py-3.5">INVOICE ID</th>
                      <th className="px-6 py-3.5">PROJECT</th>
                      <th className="px-6 py-3.5">CLIENT</th>
                      <th className="px-6 py-3.5">AMOUNT</th>
                      <th className="px-6 py-3.5">DUE DATE</th>
                      <th className="px-6 py-3.5">STATUS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {invoiceList.map((inv) => (
                      <tr
                        key={inv.id}
                        onClick={() => navigate({ to: '/invoices/$id', params: { id: inv.id } })}
                        className="hover:bg-white/[0.04] transition cursor-pointer group"
                      >
                        <td className="px-6 py-4 font-mono font-bold text-cyan-400 group-hover:underline">
                          {inv.id}
                        </td>
                        <td className="px-6 py-4 text-white font-medium">{inv.project}</td>
                        <td className="px-6 py-4 text-zinc-400 font-mono">{inv.client}</td>
                        <td className="px-6 py-4 font-mono font-bold text-white">
                          ${inv.amount.toLocaleString('en-US')} USDC
                        </td>
                        <td className="px-6 py-4 text-zinc-400">{inv.dueDate}</td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                              inv.status === 'Paid'
                                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                            }`}
                          >
                            {inv.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* 2. Modal: + New Project */}
      <AnimatePresence>
        {isNewProjectModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsNewProjectModalOpen(false)}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className={`relative w-full max-w-lg ${card3DClass} p-6 sm:p-8 z-10 space-y-6`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-white">Create New Project</h3>
                  <p className="text-xs text-zinc-400 mt-0.5">Deploy an escrow milestone contract on Base</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsNewProjectModalOpen(false)}
                  className="p-1 rounded-full text-zinc-400 hover:text-white transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateNewProject} className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-300">Project Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Mobile Dev"
                    value={newProjectTitle}
                    onChange={(e) => setNewProjectTitle(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090b10] border border-white/10 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-300">Project Description</label>
                  <textarea
                    rows={2}
                    required
                    placeholder="Describe deliverables, tech stack, and agreement scope..."
                    value={newProjectDescription}
                    onChange={(e) => setNewProjectDescription(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090b10] border border-white/10 text-sm text-white focus:outline-none focus:border-cyan-500 resize-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-300">Payee Address or ENS</label>
                  <input
                    type="text"
                    required
                    placeholder="0x... or mhmdikhsn.id"
                    value={newProjectPayee}
                    onChange={(e) => setNewProjectPayee(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090b10] border border-white/10 text-sm text-white focus:outline-none focus:border-cyan-500 font-mono"
                  />
                </div>

                {/* Multi-Milestone & Scope Builder */}
                <div className="space-y-2.5 pt-2 border-t border-white/10">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-zinc-300">
                      Milestones &amp; Scopes ({newProjectMilestones.length})
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setNewProjectMilestones((prev) => [
                          ...prev,
                          { title: '', amount: '2500', deadline: '12/30/2026' },
                        ])
                      }
                      className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Milestone</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {newProjectMilestones.map((m, idx) => (
                      <div key={idx} className="p-3 rounded-2xl bg-[#090b10] border border-white/10 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-mono text-cyan-400 font-bold">
                            MILESTONE #{idx + 1}
                          </span>
                          {newProjectMilestones.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setNewProjectMilestones((prev) => prev.filter((_, i) => i !== idx))
                              }
                              aria-label="Remove milestone"
                              className="text-zinc-500 hover:text-rose-400 transition cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        <input
                          type="text"
                          required
                          placeholder="Scope / Milestone title (e.g. Smart Contract)"
                          value={m.title}
                          onChange={(e) =>
                            setNewProjectMilestones((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, title: e.target.value } : item))
                            )
                          }
                          className="w-full px-3 py-2 rounded-lg bg-[#141720] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-500"
                        />
                        <div className="grid grid-cols-2 gap-2.5">
                          <input
                            type="number"
                            required
                            min="10"
                            placeholder="Amount (USDC)"
                            value={m.amount}
                            onChange={(e) =>
                              setNewProjectMilestones((prev) =>
                                prev.map((item, i) => (i === idx ? { ...item, amount: e.target.value } : item))
                              )
                            }
                            className="w-full px-3 py-2 rounded-lg bg-[#141720] border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-cyan-500"
                          />
                          <input
                            type="text"
                            required
                            placeholder="Deadline (MM/DD/YYYY)"
                            value={m.deadline}
                            onChange={(e) =>
                              setNewProjectMilestones((prev) =>
                                prev.map((item, i) => (i === idx ? { ...item, deadline: e.target.value } : item))
                              )
                            }
                            className="w-full px-3 py-2 rounded-lg bg-[#141720] border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-cyan-500"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Total Summary */}
                <div className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs font-mono">
                  <span className="text-zinc-400">Total Escrow Value</span>
                  <span className="text-white font-bold">
                    $
                    {newProjectMilestones
                      .reduce((sum, m) => sum + (Number(m.amount) || 0), 0)
                      .toLocaleString('en-US')}{' '}
                    USDC
                  </span>
                </div>

                <div className="pt-2 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsNewProjectModalOpen(false)}
                    className="px-5 py-2.5 rounded-full text-xs font-medium text-zinc-400 hover:text-white transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-white font-semibold text-xs shadow-sm transition cursor-pointer"
                  >
                    Create Escrow
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2b. Modal: + Add Scope / Milestone to Existing Project */}
      <AnimatePresence>
        {isAddScopeModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddScopeModalOpen(false)}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className={`relative w-full max-w-md ${card3DClass} p-6 sm:p-8 z-10 space-y-6`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-white">Add Scope / Milestone</h3>
                  <p className="text-xs text-zinc-400 mt-0.5">Append a new milestone tranche to this project</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddScopeModalOpen(false)}
                  className="p-1 rounded-full text-zinc-400 hover:text-white transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddScopeToProject} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-300">Scope / Milestone Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Backend Subgraph Integration"
                    value={newScopeTitle}
                    onChange={(e) => setNewScopeTitle(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090b10] border border-white/10 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-300">Amount (USDC)</label>
                    <input
                      type="number"
                      required
                      min="10"
                      value={newScopeAmount}
                      onChange={(e) => setNewScopeAmount(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#090b10] border border-white/10 text-sm text-white font-mono focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-300">Deadline</label>
                    <input
                      type="text"
                      required
                      value={newScopeDeadline}
                      onChange={(e) => setNewScopeDeadline(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#090b10] border border-white/10 text-sm text-white font-mono focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsAddScopeModalOpen(false)}
                    className="px-5 py-2.5 rounded-full text-xs font-medium text-zinc-400 hover:text-white transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-white font-semibold text-xs shadow-sm transition cursor-pointer"
                  >
                    Add Milestone
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 3. Modal: Fund Milestone */}
      <AnimatePresence>
        {isFundMilestoneModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFundMilestoneModalOpen(false)}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className={`relative w-full max-w-md ${card3DClass} p-6 sm:p-8 z-10 space-y-6`}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-white">Lock Funds in Escrow</h3>
                <button
                  type="button"
                  onClick={() => setIsFundMilestoneModalOpen(false)}
                  className="p-1 rounded-full text-zinc-400 hover:text-white transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/25 space-y-2 text-xs text-cyan-100">
                <div className="font-bold flex items-center gap-1.5 text-cyan-300">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Non-Custodial Smart Escrow Lock</span>
                </div>
                <p>
                  You are locking funds into <span className="font-mono">MilestoneEscrow.sol</span> on Base Sepolia.
                  Funds remain protected by OpenZeppelin ReentrancyGuard and release automatically upon your review.
                </p>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsFundMilestoneModalOpen(false)}
                  className="px-5 py-2.5 rounded-full text-xs font-medium text-zinc-400 hover:text-white transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleFundMilestoneSubmit}
                  className="px-6 py-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-white font-semibold text-xs shadow-sm transition cursor-pointer"
                >
                  Confirm &amp; Lock Funds
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 4. Modal: Deposit Funds */}
      <AnimatePresence>
        {isDepositModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDepositModalOpen(false)}
              className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className={`relative w-full max-w-lg ${card3DClass} p-6 sm:p-8 z-10 space-y-5 max-h-[88vh] overflow-y-auto`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-xl font-bold text-white">Deposit funds</h3>
                  <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                    Choose the network and token you want to fund, then send funds to your Payseal.Fi wallet address.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsDepositModalOpen(false)}
                  className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Network Selector (10 Supported Networks with Official Icons) */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-zinc-300">Network</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    { name: 'Ethereum', icon: <NetworkEthereum variant="branded" size={16} /> },
                    { name: 'Optimism', icon: <NetworkOptimism variant="branded" size={16} /> },
                    { name: 'BNB Smart Chain', icon: <NetworkBinanceSmartChain variant="branded" size={16} /> },
                    { name: 'Gnosis', icon: <NetworkGnosis variant="branded" size={16} /> },
                    { name: 'Polygon', icon: <NetworkPolygon variant="branded" size={16} /> },
                    { name: 'zkSync', icon: <NetworkZksync variant="branded" size={16} /> },
                    { name: 'Base', icon: <NetworkBase variant="branded" size={16} /> },
                    { name: 'Arbitrum', icon: <NetworkArbitrumOne variant="branded" size={16} /> },
                    { name: 'Avalanche', icon: <NetworkAvalanche variant="branded" size={16} /> },
                    { name: 'Linea', icon: <NetworkLinea variant="branded" size={16} /> },
                  ].map((net) => {
                    const isSelected = depositNetwork === net.name;
                    return (
                      <button
                        key={net.name}
                        type="button"
                        onClick={() => setDepositNetwork(net.name)}
                        className={`px-3 py-2 rounded-xl border text-xs font-medium flex items-center gap-2 transition cursor-pointer ${
                          isSelected
                            ? 'bg-white text-black border-white font-semibold shadow-sm'
                            : 'bg-[#090b10] hover:bg-white/5 text-zinc-300 border-white/10'
                        }`}
                      >
                        <span className="shrink-0 flex items-center">{net.icon}</span>
                        <span className="truncate">{net.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Token Selector */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-zinc-300">Token</label>
                <div className="grid grid-cols-2 gap-3">
                  {(
                    [
                      { id: 'USDC', icon: <TokenUSDC variant="branded" size={20} /> },
                      { id: 'USDT', icon: <TokenUSDT variant="branded" size={20} /> },
                    ] as const
                  ).map((tok) => {
                    const isSelected = depositToken === tok.id;
                    return (
                      <button
                        key={tok.id}
                        type="button"
                        onClick={() => setDepositToken(tok.id)}
                        className={`px-4 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2.5 transition cursor-pointer ${
                          isSelected
                            ? 'bg-cyan-500/15 border-cyan-500/50 text-white'
                            : 'bg-[#090b10] hover:bg-white/5 border-white/10 text-zinc-400'
                        }`}
                      >
                        {tok.icon}
                        <span>{tok.id}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Deposit Address */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-zinc-300">Deposit address</label>
                <div className="p-3.5 rounded-xl bg-[#090b10] border border-white/10 text-xs font-mono text-zinc-200 break-all">
                  {env.activeAddress || '0xe501a7b24106d47f45830180a5ed9b071fdcdef8'}
                </div>
                <p className="text-[11px] text-zinc-400">
                  Send only the selected token ({depositToken}) on the selected network ({depositNetwork}) to this address.
                </p>
              </div>

              {depositNetwork === 'Base' && (
                <button
                  type="button"
                  onClick={() => {
                    mintFaucet?.();
                    setIsDepositModalOpen(false);
                    showToast('Minted 5,000 mUSDC on Base Sepolia for testing!');
                  }}
                  className="w-full py-2.5 rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 font-semibold text-xs transition cursor-pointer"
                >
                  Testnet Faucet: Mint 5,000 mUSDC on Base
                </button>
              )}

              {/* Footer */}
              <div className="pt-2 flex items-center justify-end gap-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsDepositModalOpen(false)}
                  className="px-5 py-2.5 rounded-full text-xs font-medium text-zinc-400 hover:text-white transition cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(
                      env.activeAddress || '0xe501a7b24106d47f45830180a5ed9b071fdcdef8'
                    );
                    showToast('Deposit address copied to clipboard!');
                  }}
                  className="px-6 py-2.5 rounded-full bg-white hover:bg-zinc-200 text-black font-semibold text-xs shadow-sm transition cursor-pointer flex items-center gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy address</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 5. Modal: Withdraw Funds (Route, Quote & Confirm) */}
      <AnimatePresence>
        {isWithdrawModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsWithdrawModalOpen(false)}
              className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className={`relative w-full max-w-xl ${card3DClass} p-6 sm:p-8 z-10 space-y-5 max-h-[88vh] overflow-y-auto`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-xl font-bold text-white">Withdraw funds</h3>
                  <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                    Choose the withdrawal route, review the quote, and confirm once the destination amount and fee look right.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsWithdrawModalOpen(false)}
                  className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Withdrawal Method */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-zinc-300">Withdrawal method</label>
                <div className="grid grid-cols-1 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setWithdrawMethod('same');
                      setWithdrawQuote(null);
                    }}
                    className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                      withdrawMethod === 'same'
                        ? 'bg-cyan-500/10 border-cyan-500/50'
                        : 'bg-[#090b10] hover:bg-white/5 border-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">Send on same network</span>
                      {withdrawMethod === 'same' && <CheckCircle2 className="w-4 h-4 text-cyan-400" />}
                    </div>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      Fast direct transfer to another wallet on the selected chain.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setWithdrawMethod('bridge');
                      setWithdrawQuote(null);
                    }}
                    className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                      withdrawMethod === 'bridge'
                        ? 'bg-cyan-500/10 border-cyan-500/50'
                        : 'bg-[#090b10] hover:bg-white/5 border-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">Bridge to another network</span>
                      {withdrawMethod === 'bridge' && <CheckCircle2 className="w-4 h-4 text-cyan-400" />}
                    </div>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      Withdraw from one supported chain and receive on a different supported chain.
                    </p>
                  </button>

                  <div className="p-3.5 rounded-2xl border border-white/5 bg-[#090b10]/60 opacity-60 cursor-not-allowed">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-zinc-300">Withdraw to bank</span>
                      <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-mono text-zinc-400">
                        Coming soon
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-500 mt-0.5">
                      Fiat bank transfer rails are coming soon.
                    </p>
                  </div>
                </div>
              </div>

              {/* Source & Destination Network */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-300">Source network</label>
                  <select
                    value={withdrawSourceNetwork}
                    onChange={(e) => {
                      setWithdrawSourceNetwork(e.target.value);
                      setWithdrawQuote(null);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090b10] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
                  >
                    <option value="">Select a source network</option>
                    <option value="Base">Base ($8,450.00)</option>
                    <option value="Ethereum">Ethereum ($4,200.00)</option>
                    <option value="Arbitrum">Arbitrum ($2,200.00)</option>
                    <option value="Optimism">Optimism ($0.00)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-300">Destination network</label>
                  {withdrawMethod === 'same' ? (
                    <div className="w-full px-3.5 py-2.5 rounded-xl bg-[#090b10]/60 border border-white/5 text-xs text-zinc-500">
                      Same chain
                    </div>
                  ) : (
                    <select
                      value={withdrawDestNetwork}
                      onChange={(e) => {
                        setWithdrawDestNetwork(e.target.value);
                        setWithdrawQuote(null);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#090b10] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
                    >
                      <option value="Ethereum">Ethereum</option>
                      <option value="Base">Base</option>
                      <option value="Arbitrum">Arbitrum</option>
                      <option value="Optimism">Optimism</option>
                      <option value="Polygon">Polygon</option>
                    </select>
                  )}
                </div>
              </div>

              {/* Token & Available Balance */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-zinc-300">Token</label>
                  <span className="text-[11px] text-zinc-500">
                    {withdrawSourceNetwork
                      ? `Available: ${
                          withdrawSourceNetwork === 'Base'
                            ? '8,450.00'
                            : withdrawSourceNetwork === 'Ethereum'
                              ? '4,200.00'
                              : withdrawSourceNetwork === 'Arbitrum'
                                ? '2,200.00'
                                : '0.00'
                        } ${withdrawToken}`
                      : 'Select a network to see available balance.'}
                  </span>
                </div>
                <select
                  value={withdrawToken}
                  onChange={(e) => {
                    setWithdrawToken(e.target.value as 'USDC' | 'USDT');
                    setWithdrawQuote(null);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090b10] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
                >
                  <option value="USDC">USDC</option>
                  <option value="USDT">USDT</option>
                </select>
              </div>

              {/* Destination Address & Amount */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-300">Destination address</label>
                  <input
                    type="text"
                    placeholder="0x..."
                    value={withdrawDestAddress}
                    onChange={(e) => {
                      setWithdrawDestAddress(e.target.value);
                      setWithdrawQuote(null);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090b10] border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-300">Amount</label>
                  <div className="relative">
                    <input
                      type="number"
                      placeholder="0.00"
                      value={withdrawAmount}
                      onChange={(e) => {
                        setWithdrawAmount(e.target.value);
                        setWithdrawQuote(null);
                      }}
                      className="w-full pl-3.5 pr-14 py-2.5 rounded-xl bg-[#090b10] border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-cyan-500"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const maxAmt =
                          withdrawSourceNetwork === 'Base'
                            ? '8450'
                            : withdrawSourceNetwork === 'Ethereum'
                              ? '4200'
                              : withdrawSourceNetwork === 'Arbitrum'
                                ? '2200'
                                : '1000';
                        setWithdrawAmount(maxAmt);
                        setWithdrawQuote(null);
                      }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 rounded-md bg-white/10 hover:bg-white/20 text-[10px] font-bold text-cyan-400 cursor-pointer"
                    >
                      Max
                    </button>
                  </div>
                </div>
              </div>

              {/* Quote Preview */}
              <div className="p-4 rounded-2xl bg-[#090b10] border border-white/10 space-y-2">
                <div className="text-[11px] font-mono uppercase text-zinc-500 font-bold">
                  Quote preview
                </div>
                {!withdrawQuote ? (
                  <div>
                    <div className="text-xs font-semibold text-zinc-300">No quote yet</div>
                    <p className="text-[11px] text-zinc-500 mt-0.5 leading-relaxed">
                      Enter the withdrawal details, then click Get quote to review the route, fees, and destination amount before confirming.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1.5 text-xs font-mono">
                    <div className="flex justify-between text-zinc-400">
                      <span>Route</span>
                      <span className="text-white">{withdrawQuote.route}</span>
                    </div>
                    <div className="flex justify-between text-zinc-400">
                      <span>Estimated Gas &amp; Bridge Fee</span>
                      <span className="text-zinc-200">{withdrawQuote.fee}</span>
                    </div>
                    <div className="flex justify-between text-zinc-400">
                      <span>Estimated Arrival</span>
                      <span className="text-cyan-400">{withdrawQuote.eta}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-white/10 font-bold">
                      <span className="text-emerald-400">Destination Amount</span>
                      <span className="text-emerald-400">{withdrawQuote.receiveAmount}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="pt-2 flex items-center justify-end gap-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsWithdrawModalOpen(false)}
                  className="px-5 py-2.5 rounded-full text-xs font-medium text-zinc-400 hover:text-white transition cursor-pointer"
                >
                  Cancel
                </button>
                {!withdrawQuote ? (
                  <button
                    type="button"
                    onClick={() => {
                      const amt = Number(withdrawAmount) || 0;
                      if (!withdrawSourceNetwork) {
                        showToast('Please select a source network first.');
                        return;
                      }
                      if (amt <= 0) {
                        showToast('Please enter a valid withdrawal amount.');
                        return;
                      }
                      const feeNum = withdrawMethod === 'same' ? 0.01 : 1.85;
                      const receiveNum = Math.max(0, amt - feeNum).toFixed(2);
                      setWithdrawQuote({
                        route:
                          withdrawMethod === 'same'
                            ? `${withdrawSourceNetwork} Direct`
                            : `${withdrawSourceNetwork} → ${withdrawDestNetwork}`,
                        fee: `$${feeNum.toFixed(2)} ${withdrawToken}`,
                        receiveAmount: `$${Number(receiveNum).toLocaleString('en-US', {
                          minimumFractionDigits: 2,
                        })} ${withdrawToken}`,
                        eta: withdrawMethod === 'same' ? '~2 seconds' : '~45 seconds',
                      });
                    }}
                    className="px-6 py-2.5 rounded-full bg-white hover:bg-zinc-200 text-black font-semibold text-xs shadow-sm transition cursor-pointer"
                  >
                    Get quote
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setIsWithdrawModalOpen(false);
                      setWithdrawQuote(null);
                      showToast(
                        `Withdrawal confirmed: ${withdrawQuote.receiveAmount} sent via ${withdrawQuote.route}!`
                      );
                    }}
                    className="px-6 py-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-white font-semibold text-xs shadow-sm transition cursor-pointer"
                  >
                    Confirm Withdrawal
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 5B. Modal: Edit Project General Details (CRUD) */}
      <AnimatePresence>
        {isEditProjectModalOpen && currentSelectedProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsEditProjectModalOpen(false)}
              className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            />
            <motion.form
              onSubmit={handleSaveProjectEdit}
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className={`relative w-full max-w-lg ${card3DClass} p-5 sm:p-7 z-10 space-y-4 max-h-[90vh] overflow-y-auto`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-widest text-cyan-400 font-bold">
                    EDIT GENERAL DETAILS
                  </span>
                  <h3 className="text-lg font-bold text-white mt-0.5">
                    Update Project Scope &amp; Info
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsEditProjectModalOpen(false)}
                  aria-label="Close edit modal"
                  className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-zinc-400 mb-1 font-medium">Project Title</label>
                  <input
                    type="text"
                    required
                    value={editProjectTitle}
                    onChange={(e) => setEditProjectTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090b10] border border-white/10 text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 mb-1 font-medium">Description</label>
                  <textarea
                    rows={3}
                    value={editProjectDescription}
                    onChange={(e) => setEditProjectDescription(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090b10] border border-white/10 text-white focus:outline-none focus:border-cyan-500 resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-zinc-400 mb-1 font-medium">Payee</label>
                    <input
                      type="text"
                      value={editProjectPayee}
                      onChange={(e) => setEditProjectPayee(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#090b10] border border-white/10 text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1 font-medium">Category</label>
                    <input
                      type="text"
                      value={editProjectCategory}
                      onChange={(e) => setEditProjectCategory(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#090b10] border border-white/10 text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-zinc-400 mb-1 font-medium">Status</label>
                    <select
                      value={editProjectStatus}
                      onChange={(e) =>
                        setEditProjectStatus(e.target.value as MockProject['status'])
                      }
                      className="w-full px-3 py-2.5 rounded-xl bg-[#090b10] border border-white/10 text-white focus:outline-none focus:border-cyan-500"
                    >
                      <option value="INACTIVE">INACTIVE</option>
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="COMPLETED">COMPLETED</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1 font-medium">Chain</label>
                    <select
                      value={editProjectChain}
                      onChange={(e) => setEditProjectChain(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#090b10] border border-white/10 text-white focus:outline-none focus:border-cyan-500"
                    >
                      <option value="Base">Base</option>
                      <option value="Base Sepolia">Base Sepolia</option>
                      <option value="Ethereum">Ethereum</option>
                      <option value="Arbitrum">Arbitrum</option>
                      <option value="Optimism">Optimism</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1 font-medium">Days Left</label>
                    <input
                      type="number"
                      min="0"
                      value={editProjectDaysLeft}
                      onChange={(e) => setEditProjectDaysLeft(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#090b10] border border-white/10 text-white font-mono focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2.5 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={handleDeleteCurrentProject}
                  className="px-4 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 font-semibold text-xs inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Project</span>
                </button>

                <div className="flex items-center gap-2 justify-end">
                  <button
                    type="button"
                    onClick={() => setIsEditProjectModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 font-medium text-xs transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-white font-semibold text-xs transition cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* 6. Modal: Profile Info & Logout */}
      <AnimatePresence>
        {isProfileModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsProfileModalOpen(false)}
              className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="relative w-full max-w-[400px] rounded-3xl bg-[#0d1017]/95 backdrop-blur-xl border border-white/[0.08] shadow-[0_24px_60px_rgba(0,0,0,0.65)] p-6 z-10 space-y-5 overflow-hidden"
            >
              {/* Subtle Top Ambient Highlight */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              <div className="pointer-events-none absolute -right-12 -top-12 w-36 h-36 rounded-full bg-blue-500/10 blur-3xl" />

              {/* Header */}
              <div className="flex items-center justify-between relative z-10">
                <span className="text-xs font-medium tracking-wide text-zinc-400">
                  Account Profile
                </span>
                <button
                  type="button"
                  onClick={() => setIsProfileModalOpen(false)}
                  aria-label="Close profile modal"
                  className="p-1.5 rounded-full bg-white/[0.04] hover:bg-white/10 border border-white/[0.06] text-zinc-400 hover:text-white transition cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Centered Identity */}
              <div className="flex flex-col items-center text-center pt-1 pb-2 relative z-10">
                <div className="relative">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-b from-white/10 to-white/[0.02] border border-white/15 flex items-center justify-center text-xl font-bold text-white shadow-inner">
                    {(env.isConnected ? displayUsername : 'P').slice(0, 2).toUpperCase()}
                  </div>
                  <span
                    title="Base Sepolia Network"
                    className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-[#0d1017] border border-white/10 flex items-center justify-center"
                  >
                    <NetworkBase variant="branded" size={14} />
                  </span>
                </div>

                <div className="mt-3.5 flex items-center gap-2">
                  <h3 className="text-lg font-semibold text-white tracking-tight">
                    {env.isConnected ? displayUsername : 'mhmdikhsn.id'}
                  </h3>
                  {isIdentityVerified && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[10px] font-medium inline-flex items-center gap-1">
                      <Check className="w-2.5 h-2.5" />
                      Verified
                    </span>
                  )}
                </div>

                <div className="mt-1 flex items-center gap-1.5 text-xs text-zinc-500">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span>Base Sepolia Network</span>
                </div>
              </div>

              {/* Wallet Address Bar */}
              <div className="px-3.5 py-3 rounded-2xl bg-white/[0.025] border border-white/[0.07] flex items-center justify-between gap-3 relative z-10">
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-wider text-zinc-500 font-medium">
                    Wallet Address
                  </div>
                  <div className="text-xs font-mono text-zinc-200 truncate mt-0.5">
                    {env.activeAddress || '0xc501b447813a893414902194cf81c2d92131dcf8'}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={copyAddress}
                    title="Copy address"
                    className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/10 border border-white/[0.07] text-zinc-300 hover:text-white transition cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <a
                    href={`https://sepolia.basescan.org/address/${env.activeAddress || '0xc501b447813a893414902194cf81c2d92131dcf8'}`}
                    target="_blank"
                    rel="noreferrer"
                    title="View on BaseScan"
                    className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/10 border border-white/[0.07] text-zinc-300 hover:text-white transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Unified Stats Strip */}
              <div className="grid grid-cols-3 rounded-2xl bg-white/[0.02] border border-white/[0.07] divide-x divide-white/[0.07] relative z-10">
                <div className="py-3 px-2 text-center">
                  <div className="text-[10px] uppercase tracking-wider text-zinc-500">Balance</div>
                  <div className="text-sm font-semibold text-white font-mono mt-1">$14,850</div>
                </div>
                <div className="py-3 px-2 text-center">
                  <div className="text-[10px] uppercase tracking-wider text-zinc-500">Escrows</div>
                  <div className="text-sm font-semibold text-white font-mono mt-1">{projectList.length} Active</div>
                </div>
                <div className="py-3 px-2 text-center">
                  <div className="text-[10px] uppercase tracking-wider text-zinc-500">EIP-191</div>
                  <div className={`text-sm font-semibold font-mono mt-1 ${isIdentityVerified ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {isIdentityVerified ? 'Signed' : 'Pending'}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-1 relative z-10">
                {!isIdentityVerified && (
                  <button
                    type="button"
                    onClick={handleVerifyIdentity}
                    className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs transition cursor-pointer flex items-center justify-center gap-2"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Verify EIP-191 Identity</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    disconnect();
                    setIsProfileModalOpen(false);
                    showToast('Logged out & wallet disconnected.');
                    navigate({ to: '/' });
                  }}
                  className="w-full py-2.5 rounded-xl bg-white/[0.03] hover:bg-rose-500/10 border border-white/[0.08] hover:border-rose-500/25 text-zinc-300 hover:text-rose-300 font-medium text-xs transition cursor-pointer flex items-center justify-center gap-2"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Disconnect Wallet</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
