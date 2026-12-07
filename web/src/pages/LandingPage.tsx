import { useState, useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { useConnectModal } from "@rainbow-me/rainbowkit";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Building2,
  Calculator,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  FileCheck2,
  HelpCircle,
  Layers,
  Lock,
  MessageCircle,
  Paperclip,
  Plus,
  RefreshCw,
  Scale,
  ShieldCheck,
  Signature,
  Sparkles,
  Star,
  TrendingUp,
  UserCheck,
  Wallet,
  Wifi,
  X,
  Zap,
} from "lucide-react";
import { useEscrowProjects } from "@/hooks/useEscrowData";
import { useTxToast } from "@/hooks/useTxToast";
import { APP_CONFIG } from "@/lib/contracts";
import { navigateToSectionSmooth } from "@/lib/scroll";
import { fmtUSDC, shortAddr } from "@/lib/utils";
import { NetworkSepolia, TokenUSDC, TokenUSDT } from "@web3icons/react";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const FLOATING_OUTER_BEZEL_SHADOW =
  "rgba(0, 0, 0, 0.4) 0px 4px 12px, rgba(16, 185, 129, 0.12) 0px 0px 24px, rgba(255, 255, 255, 0.12) 0px 1px 1px inset, rgba(0, 0, 0, 0.2) 0px -1.66px 1.66px inset, rgba(255, 255, 255, 0.1) 0px 0px 0px 1px inset";

const FLOATING_CYAN_PILL_INSET_SHADOW =
  "rgba(6, 182, 212, 0.3) 0px -3px 6px inset, rgba(16, 185, 129, 0.45) -4px 0px 8px inset, rgba(6, 182, 212, 0.45) 4px 0px 8px inset, rgba(16, 185, 129, 0.75) 0px 6px 8px inset, rgba(0, 0, 0, 0.15) 0px 0px 0px 1px inset";

type RegistryTimeframe = "7D" | "30D" | "90D" | "ALL";

interface RegistryDataPoint {
  label: string;
  sublabel: string;
  volume: number;
  volumeFmt: string;
  txCount: number;
  gasFee: string;
  finality: string;
}

const REGISTRY_CHART_DATA: Record<RegistryTimeframe, RegistryDataPoint[]> = {
  "7D": [
    { label: "Mon", sublabel: "Nov 24", volume: 28400, volumeFmt: "$28,400", txCount: 38, gasFee: "$0.003", finality: "1.8s" },
    { label: "Tue", sublabel: "Nov 25", volume: 39500, volumeFmt: "$39,500", txCount: 52, gasFee: "$0.003", finality: "1.7s" },
    { label: "Wed", sublabel: "Nov 26", volume: 51200, volumeFmt: "$51,200", txCount: 67, gasFee: "$0.004", finality: "1.9s" },
    { label: "Thu", sublabel: "Nov 27", volume: 68400, volumeFmt: "$68,400", txCount: 89, gasFee: "$0.003", finality: "1.8s" },
    { label: "Fri", sublabel: "Nov 28", volume: 84900, volumeFmt: "$84,900", txCount: 112, gasFee: "$0.003", finality: "1.7s" },
    { label: "Sat", sublabel: "Nov 29", volume: 104200, volumeFmt: "$104,200", txCount: 138, gasFee: "$0.002", finality: "1.8s" },
    { label: "Sun", sublabel: "Today", volume: 128500, volumeFmt: "$128,500", txCount: 164, gasFee: "$0.002", finality: "1.7s" },
  ],
  "30D": [
    { label: "W1", sublabel: "Nov 01-07", volume: 22000, volumeFmt: "$22,000", txCount: 45, gasFee: "$0.004", finality: "1.9s" },
    { label: "W2", sublabel: "Nov 08-14", volume: 54000, volumeFmt: "$54,000", txCount: 98, gasFee: "$0.003", finality: "1.8s" },
    { label: "W3", sublabel: "Nov 15-21", volume: 89000, volumeFmt: "$89,000", txCount: 156, gasFee: "$0.003", finality: "1.8s" },
    { label: "W4", sublabel: "Nov 22-30", volume: 128500, volumeFmt: "$128,500", txCount: 218, gasFee: "$0.002", finality: "1.7s" },
  ],
  "90D": [
    { label: "Sep", sublabel: "Sep 2026", volume: 45000, volumeFmt: "$45,000", txCount: 92, gasFee: "$0.005", finality: "2.1s" },
    { label: "Oct", sublabel: "Oct 2026", volume: 112000, volumeFmt: "$112,000", txCount: 230, gasFee: "$0.004", finality: "1.9s" },
    { label: "Nov", sublabel: "Nov 2026", volume: 284000, volumeFmt: "$284,000", txCount: 540, gasFee: "$0.003", finality: "1.7s" },
  ],
  ALL: [
    { label: "Q1", sublabel: "Genesis", volume: 18000, volumeFmt: "$18,000", txCount: 35, gasFee: "$0.006", finality: "2.4s" },
    { label: "Q2", sublabel: "Audit Phase", volume: 92000, volumeFmt: "$92,000", txCount: 180, gasFee: "$0.004", finality: "2.0s" },
    { label: "Q3", sublabel: "Public Beta", volume: 210000, volumeFmt: "$210,000", txCount: 420, gasFee: "$0.003", finality: "1.8s" },
    { label: "Q4", sublabel: "Base Sepolia", volume: 428000, volumeFmt: "$428,000", txCount: 860, gasFee: "$0.002", finality: "1.7s" },
  ],
};

type AudienceTab = "freelancers" | "clients";
type TestimonialFilter = "all" | "freelancers" | "clients";

const FREELANCER_STEPS = [
  {
    id: 1,
    title: "Milestone #1 Approved",
    amount: "1,500 mUSDC",
    badge: "Settled to Wallet",
    progress: 33,
    tone: "emerald",
  },
  {
    id: 2,
    title: "Milestone #2 Funded",
    amount: "1,800 mUSDC",
    badge: "Locked On-Chain",
    progress: 68,
    tone: "blue",
  },
  {
    id: 3,
    title: "7-Day Safety Hatch Ready",
    amount: "2,200 mUSDC",
    badge: "Anti-Ghosting Active",
    progress: 100,
    tone: "amber",
  },
] as const;

const FEE_RINGS = [
  {
    id: "payseal",
    label: "Payseal.Fi",
    feePct: 1.5,
    keepPct: 98.5,
    strokeClass: "text-emerald-400",
    badgeClass: "border-emerald-400/50 text-emerald-300 bg-emerald-500/10",
    note: "You keep $985 of $1,000 (just 1.5% fee)",
  },
  {
    id: "upwork",
    label: "Upwork",
    feePct: 15,
    keepPct: 85,
    strokeClass: "text-zinc-400",
    badgeClass: "border-white/15 text-zinc-300 bg-white/5",
    note: "Upwork deducts up to $150 on a $1,000 contract",
  },
  {
    id: "fiverr",
    label: "Fiverr",
    feePct: 20,
    keepPct: 80,
    strokeClass: "text-zinc-500",
    badgeClass: "border-white/10 text-zinc-400 bg-white/[0.03]",
    note: "Fiverr deducts $200 on a $1,000 order",
  },
] as const;

const BUDGET_TRANCHES = [
  {
    id: "m1",
    label: "M1 Design Spec",
    pct: 30,
    amount: 300,
    status: "Approved & Paid",
  },
  {
    id: "m2",
    label: "M2 Core Build",
    pct: 40,
    amount: 400,
    status: "Escrowed On-Chain",
  },
  {
    id: "m3",
    label: "M3 Final Audit",
    pct: 30,
    amount: 300,
    status: "Unfunded (Cancelable)",
  },
] as const;

const TESTIMONIALS = [
  {
    id: "audit-studio",
    category: "freelancers" as const,
    name: "Raka Pratama",
    role: "Smart Contract Auditor • Independent Lead",
    project: "$6,400 Security Audit Escrow",
    highlight: "1.5% Fee • Saved ~$864",
    quote:
      "Instead of losing 15% on legacy freelance platforms or chasing wire transfers across borders, our client locked three USDC milestones in one transaction and every tranche settled within seconds.",
  },
  {
    id: "dao-ops",
    category: "clients" as const,
    name: "Elena Vance",
    role: "Operations Lead • Guild Protocol Treasury",
    project: "$12,000 Protocol UI Overhaul",
    highlight: "Scope & Milestone Control",
    quote:
      "Splitting deliverables by milestone keeps our DAO treasury protected. Funds only leave the contract once the PR proof passes review, and if a contractor ever disappears, unfunded stages remain cancelable.",
  },
  {
    id: "web3-agency",
    category: "freelancers" as const,
    name: "Marcus Tan",
    role: "Principal Designer • Horizon Studio",
    project: "$4,500 Brand & DApp Sprint",
    highlight: "7-Day Safety Hatch",
    quote:
      "The 7-day auto-release window removes the stress of unresponsive stakeholders. Knowing every submitted deliverable starts a verifiable on-chain countdown gives our whole studio confidence.",
  },
  {
    id: "defi-founder",
    category: "clients" as const,
    name: "Dina Kusuma",
    role: "Co-Founder • OrbitLayer Labs",
    project: "$8,000 Subgraph & API Integration",
    highlight: "Private EIP-191 Rooms",
    quote:
      "We did not want internal architecture links exposed publicly. Payseal.Fi keeps scopes and proof attachments private behind signed EIP-191 wallet verification while payouts stay 100% auditable on Base.",
  },
  {
    id: "apex-protocol",
    category: "clients" as const,
    name: "Sarah Jenkins",
    role: "Product Lead • Apex Protocol",
    project: "$5,200 UI/UX Token System",
    highlight: "Instant Approval",
    quote:
      "Instant milestone approvals meant our contractors received USDC the second our review was finished, without waiting on banking delays or payment processor risk.",
  },
  {
    id: "solo-builder",
    category: "freelancers" as const,
    name: "Alex Rivera",
    role: "Full-Stack Web3 Dev • Solo Builder",
    project: "$9,800 Staking Frontend",
    highlight: "Keep 98.5% Earnings",
    quote:
      "Legacy platforms took nearly $1,500 on a $10k gig. With Payseal, 98.5% landed straight into my wallet in Base USDC with under $0.01 in network gas.",
  },
] as const;

const FAQ_ITEMS = [
  {
    q: "How does Payseal.Fi protect my USDC without holding custody?",
    a: "All escrowed funds are deposited directly into the verified MilestoneEscrow smart contract via ERC-20 approve and fundProject(). Neither Payseal.Fi nor any platform operator can move user funds; releases are governed strictly by OpenZeppelin ReentrancyGuard and SafeERC20 state transitions.",
  },
  {
    q: "Why are Payseal.Fi fees so much lower than legacy platforms?",
    a: "Traditional freelance marketplaces charge freelancers 15% to 20% plus steep client markups to subsidize manual ops and card processors. Payseal.Fi runs on Base L2 with ultra-low protocol pricing, just 1.5% for freelancers and 1.0% for clients, letting builders keep 98.5% of every milestone.",
  },
  {
    q: "What happens if a client stops responding after work is delivered?",
    a: "Payseal.Fi includes a built-in 7-Day Safety Hatch. Once you attach deliverables and submit proof on-chain, a 7-day review timer starts. If the client neither approves nor raises a dispute before the timer expires, you can trigger auto-release to claim the milestone directly.",
  },
  {
    q: "How are disputes resolved if deliverables fall short?",
    a: "Either the Client or the Freelancer can freeze an active milestone for arbitration. The pre-agreed neutral Arbiter reviews the signed deliverables and executes a proportional split in basis points (0% to 100% between Freelancer and Client).",
  },
  {
    q: "Are private contract details and deliverable links visible publicly?",
    a: "No. While USDC settlements are verifiable on BaseScan, project scopes, deliverable URLs, and dispute notes stay off-chain behind unique 256-bit room hashes (/escrow/$hash) authenticated with EIP-191 wallet signatures.",
  },
  {
    q: "What wallet and token do I need to use Payseal.Fi right now?",
    a: "Connect any EVM wallet (MetaMask, Coinbase Wallet, Rainbow, or WalletConnect) on Base Sepolia (Chain ID 84532) with MockUSDC (mUSDC, 6 decimals) and a small amount of Base Sepolia ETH for transaction gas.",
  },
] as const;

const COMPARISON_ROWS = [
  {
    feature: "Escrow payment protection",
    upwork: "Fixed / Hourly rules only",
    fiverr: "Order-based only",
    payseal: "Per-Milestone Smart Contract",
    paper: "None",
  },
  {
    feature: "Payment freedom",
    upwork: "USD & local bank rails",
    fiverr: "USD & local bank rails",
    payseal: "Native USDC on Base (ERC-20)",
    paper: "Manual bank transfers",
  },
  {
    feature: "Non-custodial & Web3",
    upwork: "Custodial (Platform holds)",
    fiverr: "Custodial (Platform holds)",
    payseal: "100% Non-Custodial On-Chain",
    paper: "Difficult to enforce",
  },
  {
    feature: "Freelancer's Fees",
    upwork: "Up to 15%",
    fiverr: "20%",
    payseal: "1.5%",
    paper: "0%",
  },
  {
    feature: "Client's Fees",
    upwork: "5% to 30%",
    fiverr: "5.5%",
    payseal: "1.0%",
    paper: "0%",
  },
  {
    feature: "Anti-ghosting protection",
    upwork: "Manual support queue",
    fiverr: "Manual support queue",
    payseal: "7-Day Safety Hatch Auto-Release",
    paper: "None",
  },
  {
    feature: "Privacy & verification",
    upwork: "Public profile & KYC",
    fiverr: "Public profile & KYC",
    payseal: "EIP-191 Wallet Signatures",
    paper: "Manual paper trail",
  },
];

const fmtUSDCCents = (amount: number) =>
  amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const WORKFLOW_DEMO_MILESTONES = [
  {
    num: 1,
    title: "Design & Architecture",
    amount: 1500,
    proofName: "Production-Build.zip",
    proofHash: "0x8f4d...",
  },
  {
    num: 2,
    title: "Smart Contract Core & Audit",
    amount: 3200,
    proofName: "MilestoneEscrow-v2.sol",
    proofHash: "0x3a9c...",
  },
  {
    num: 3,
    title: "Frontend DApp & Web3 Hookup",
    amount: 2400,
    proofName: "DApp-Release-v1.zip",
    proofHash: "0xb71e...",
  },
  {
    num: 4,
    title: "Subgraph Indexer & API Sync",
    amount: 1800,
    proofName: "Subgraph-Schema.graphql",
    proofHash: "0x5c42...",
  },
  {
    num: 5,
    title: "Mainnet Deployment & QA",
    amount: 4500,
    proofName: "Final-Verification.pdf",
    proofHash: "0x91da...",
  },
] as const;

function AnimatedDollarCounter({ target, duration = 1200 }: { target: number; duration?: number }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTimestamp: number | null = null;
    let animId: number;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setCount(Math.round(ease * target));
      if (progress < 1) {
        animId = requestAnimationFrame(step);
      }
    };

    setCount(0);
    animId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animId);
  }, [target, duration]);

  return <span>${count.toLocaleString("en-US")} USDC</span>;
}

function AnimatedReceiptRows({ grossTarget }: { grossTarget: number }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let startTimestamp: number | null = null;
    let animId: number;
    const duration = 1350;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const elapsed = timestamp - startTimestamp;
      const p = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setProgress(ease);

      if (p < 1) {
        animId = requestAnimationFrame(step);
      }
    };

    setProgress(0);
    animId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animId);
  }, [grossTarget]);

  const currentGross = (grossTarget * progress).toFixed(2);
  const feeAmount = (grossTarget * 0.015 * progress).toFixed(2);
  const netAmount = (grossTarget * 0.985 * progress).toFixed(2);

  return (
    <div className="space-y-1.5 py-1 text-xs font-mono">
      <div className="flex justify-between text-zinc-400 text-[11px]">
        <span>Contract Gross</span>
        <span className="text-zinc-200">
          ${Number(currentGross).toLocaleString("en-US", { minimumFractionDigits: 2 })} USDC
        </span>
      </div>
      <div className="flex justify-between text-zinc-400 text-[11px]">
        <span>Platform Fee (1.5%)</span>
        <span className="text-zinc-200">
          -${Number(feeAmount).toLocaleString("en-US", { minimumFractionDigits: 2 })} USDC
        </span>
      </div>
      <div className="flex justify-between text-white font-bold text-xs pt-1.5 border-t border-white/10">
        <span className="text-emerald-400">Net to Wallet</span>
        <span className="text-emerald-400 font-bold">
          ${Number(netAmount).toLocaleString("en-US", { minimumFractionDigits: 2 })} USDC
        </span>
      </div>
    </div>
  );
}

export function LandingPage() {
  const { env, protocolMetrics } = useEscrowProjects();
  const { openConnectModal } = useConnectModal();
  const { showToast } = useTxToast();
  const [audience, setAudience] = useState<AudienceTab>("freelancers");
  const [budgetPreset, setBudgetPreset] = useState<number>(1000);
  const [isSliderInteracting, setIsSliderInteracting] =
    useState<boolean>(false);
  const sliderDirectionRef = useRef<number>(1);
  const pauseCounterRef = useRef<number>(50); // Start with 3s hold on initial $1,000
  const isPointerDownRef = useRef<boolean>(false);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Auto-sliding budget calculator in Card 05 (loops back & forth, holds 3s at every $1,000, pauses on drag)
  useEffect(() => {
    if (isSliderInteracting) return;

    const interval = setInterval(() => {
      if (pauseCounterRef.current > 0) {
        pauseCounterRef.current -= 1;
        return;
      }

      setBudgetPreset((prev) => {
        let next = prev + sliderDirectionRef.current * 100;
        if (next >= 10000) {
          next = 10000;
          sliderDirectionRef.current = -1;
        } else if (next <= 500) {
          next = 500;
          sliderDirectionRef.current = 1;
          pauseCounterRef.current = 10; // ~600ms turnaround at min $500
          return next;
        }

        // Hold for 3 seconds (50 ticks * 60ms = 3,000ms) at every multiple of $1,000
        if (next % 1000 === 0) {
          pauseCounterRef.current = 50;
        }
        return next;
      });
    }, 60);

    return () => clearInterval(interval);
  }, [isSliderInteracting]);

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, []);

  const handleSliderPointerDown = () => {
    isPointerDownRef.current = true;
    if (resumeTimerRef.current) {
      clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
    setIsSliderInteracting(true);
  };

  const handleSliderPointerUp = () => {
    isPointerDownRef.current = false;
    if (resumeTimerRef.current) {
      clearTimeout(resumeTimerRef.current);
    }
    resumeTimerRef.current = setTimeout(() => {
      setIsSliderInteracting(false);
    }, 1500);
  };

  // Interactive Bento states ("For Freelancers & Agencies" / "For Businesses & Clients")
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);
  const [paymentRail, setPaymentRail] = useState<"usdc" | "base">("usdc");
  const [hashMasked, setHashMasked] = useState<boolean>(false);
  const [selectedFeeId, setSelectedFeeId] = useState<string>("payseal");
  const [vaultUnlocked, setVaultUnlocked] = useState<boolean>(false);
  const [activeTrancheIdx, setActiveTrancheIdx] = useState<number>(1);
  const [disputeFreelancerPct, setDisputeFreelancerPct] = useState<number>(70);

  // Testimonials, Comparison & FAQ states
  const [hoveredComparisonRow, setHoveredComparisonRow] = useState<
    number | null
  >(null);
  const [isPaysealBoosted, setIsPaysealBoosted] = useState<boolean>(false);
  const [mobileCompareTarget, setMobileCompareTarget] = useState<
    "upwork" | "fiverr" | "paper"
  >("upwork");
  const [testimonialFilter, setTestimonialFilter] =
    useState<TestimonialFilter>("all");
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Interactive Phone Mockup States in CTA Banner with Auto-Looping Animation
  const [activePhoneTab, setActivePhoneTab] = useState<"all" | "m1" | "m2">(
    "all",
  );
  const [phoneWithdrawStatus, setPhoneWithdrawStatus] = useState<
    "idle" | "processing" | "claimed"
  >("idle");
  const [isPhoneUserInteracting, setIsPhoneUserInteracting] =
    useState<boolean>(false);
  const userInteractionTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-loop sequence for the phone mockup
  useEffect(() => {
    if (isPhoneUserInteracting) return;

    let step = 0;
    let timer: NodeJS.Timeout;

    const runLoopStep = () => {
      if (isPhoneUserInteracting) return;

      if (step === 0) {
        // Stage 0: All milestones, ready to withdraw
        setActivePhoneTab("all");
        setPhoneWithdrawStatus("idle");
        timer = setTimeout(() => {
          step = 1;
          runLoopStep();
        }, 3000);
      } else if (step === 1) {
        // Stage 1: Simulating on-chain settlement
        setPhoneWithdrawStatus("processing");
        timer = setTimeout(() => {
          step = 2;
          runLoopStep();
        }, 1400);
      } else if (step === 2) {
        // Stage 2: Claimed!
        setPhoneWithdrawStatus("claimed");
        timer = setTimeout(() => {
          step = 3;
          runLoopStep();
        }, 2800);
      } else if (step === 3) {
        // Stage 3: Switch to M1
        setActivePhoneTab("m1");
        setPhoneWithdrawStatus("idle");
        timer = setTimeout(() => {
          step = 4;
          runLoopStep();
        }, 2800);
      } else if (step === 4) {
        // Stage 4: Switch to M2
        setActivePhoneTab("m2");
        setPhoneWithdrawStatus("idle");
        timer = setTimeout(() => {
          step = 0;
          runLoopStep();
        }, 2800);
      }
    };

    runLoopStep();

    return () => {
      clearTimeout(timer);
    };
  }, [isPhoneUserInteracting]);

  // When user interacts manually: pause auto-loop for 7 seconds, then resume
  const notifyUserInteraction = () => {
    setIsPhoneUserInteracting(true);
    if (userInteractionTimeoutRef.current) {
      clearTimeout(userInteractionTimeoutRef.current);
    }
    userInteractionTimeoutRef.current = setTimeout(() => {
      setIsPhoneUserInteracting(false);
    }, 7000);
  };

  const handlePhoneWithdraw = () => {
    notifyUserInteraction();
    if (phoneWithdrawStatus !== "idle") return;
    setPhoneWithdrawStatus("processing");
    setTimeout(() => {
      setPhoneWithdrawStatus("claimed");
      showToast(
        "Instant Settlement: 8,350 USDC received on Base Sepolia in 1.4s!",
      );
    }, 1200);
  };

  const handleResetPhone = (e: React.MouseEvent) => {
    e.stopPropagation();
    notifyUserInteraction();
    setPhoneWithdrawStatus("idle");
  };

  const handleManualTabChange = (tab: "all" | "m1" | "m2") => {
    notifyUserInteraction();
    setActivePhoneTab(tab);
    setPhoneWithdrawStatus("idle");
  };

  // "How Payseal.Fi Works" Step States
  const [activeWorkflowStep, setActiveWorkflowStep] = useState<number>(1);
  const [workflowRole, setWorkflowRole] = useState<"freelancers" | "clients">(
    "freelancers",
  );

  // Staggered milestone progression for "How Payseal.Fi Works" cards:
  // Step 1 (kiri) starts at 0s -> Step 2 (tengah) delayed by 1s -> Step 3 (kanan) delayed by another 1s.
  const [step1MilestoneIdx, setStep1MilestoneIdx] = useState<number>(0);
  const [step2MilestoneIdx, setStep2MilestoneIdx] = useState<number>(0);
  const [step3MilestoneIdx, setStep3MilestoneIdx] = useState<number>(0);

  const [hatchCountdownSeconds, setHatchCountdownSeconds] = useState<number>(
    167 * 3600 + 59 * 60 + 59,
  );

  useEffect(() => {
    let nextIdx = 0;
    let timer2: ReturnType<typeof setTimeout>;
    let timer3: ReturnType<typeof setTimeout>;

    const cycle = () => {
      nextIdx = (nextIdx + 1) % WORKFLOW_DEMO_MILESTONES.length;

      // 1. Kiri dulu (t = 0s)
      setStep1MilestoneIdx(nextIdx);
      setActiveWorkflowStep(1);

      // 2. Terus tengah (delay 1s, t = 1s)
      timer2 = setTimeout(() => {
        setStep2MilestoneIdx(nextIdx);
        setActiveWorkflowStep(2);
      }, 1000);

      // 3. Terus kanan (delay 1s lagi, t = 2s)
      timer3 = setTimeout(() => {
        setStep3MilestoneIdx(nextIdx);
        setActiveWorkflowStep(3);
      }, 2000);
    };

    const interval = setInterval(cycle, 5400);

    return () => {
      clearInterval(interval);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, []);

  // Live countdown for Card 02 (7-Day Safety Hatch)
  useEffect(() => {
    const timer = setInterval(() => {
      setHatchCountdownSeconds((prev) => {
        if (prev <= 160 * 3600) {
          return 167 * 3600 + 59 * 60 + 59;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatHatchCountdown = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${h}h ${m.toString().padStart(2, "0")}m ${s.toString().padStart(2, "0")}s`;
  };

  const step1Milestone = WORKFLOW_DEMO_MILESTONES[step1MilestoneIdx];
  const step2Milestone = WORKFLOW_DEMO_MILESTONES[step2MilestoneIdx];
  const step3Milestone = WORKFLOW_DEMO_MILESTONES[step3MilestoneIdx];

  const selectedFee =
    FEE_RINGS.find((item) => item.id === selectedFeeId) ?? FEE_RINGS[0];
  const activeFreelancerStep = FREELANCER_STEPS[activeStepIdx];
  const activeTranche = BUDGET_TRANCHES[activeTrancheIdx];
  const filteredTestimonials =
    testimonialFilter === "all"
      ? TESTIMONIALS
      : TESTIMONIALS.filter((t) => t.category === testimonialFilter);

  // Desktop: slide 1 card to the left every 3 seconds
  const [desktopTestimonialStep, setDesktopTestimonialStep] = useState<number>(0);
  const [isDesktopTestimonialPaused, setIsDesktopTestimonialPaused] =
    useState<boolean>(false);

  // Mobile: 3 stacked cards animating sequentially top -> middle -> bottom linearly left
  const [mobileTestimonialSteps, setMobileTestimonialSteps] = useState<
    [number, number, number]
  >([0, 0, 0]);

  useEffect(() => {
    setDesktopTestimonialStep(0);
    setMobileTestimonialSteps([0, 0, 0]);
  }, [testimonialFilter]);

  useEffect(() => {
    if (isDesktopTestimonialPaused) return;
    const timer = setInterval(() => {
      setDesktopTestimonialStep((prev) => prev + 1);
    }, 3000);
    return () => clearInterval(timer);
  }, [isDesktopTestimonialPaused, testimonialFilter]);

  useEffect(() => {
    let t1: ReturnType<typeof setTimeout>;
    let t2: ReturnType<typeof setTimeout>;

    const runCascade = () => {
      // 1. Top card slides left first
      setMobileTestimonialSteps((prev) => [prev[0] + 1, prev[1], prev[2]]);

      // 2. Middle card follows after 650ms
      t1 = setTimeout(() => {
        setMobileTestimonialSteps((prev) => [prev[0], prev[1] + 1, prev[2]]);
      }, 650);

      // 3. Bottom card follows after 1300ms
      t2 = setTimeout(() => {
        setMobileTestimonialSteps((prev) => [prev[0], prev[1], prev[2] + 1]);
      }, 1300);
    };

    const interval = setInterval(runCascade, 5000);
    return () => {
      clearInterval(interval);
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [testimonialFilter]);

  const renderTestimonialCard = (item: (typeof TESTIMONIALS)[number]) => (
    <div className="h-full rounded-[24px] sm:rounded-[28px] p-5 sm:p-7 flex flex-col justify-between border border-teal-500/35 hover:border-teal-400/60 bg-[#06090e]/75 hover:bg-[#06090e]/90 backdrop-blur-md transition-colors duration-300 shadow-xl">
      <div className="space-y-4">
        <div className="text-sm sm:text-[14.5px] text-zinc-200 leading-relaxed font-normal min-h-[76px]">
          <span className="text-zinc-500 font-serif text-lg leading-none mr-1.5 select-none opacity-80">
            &ldquo;
          </span>
          <span>{item.quote}</span>
          <span className="text-zinc-500 font-serif text-lg leading-none ml-1.5 select-none opacity-80">
            &rdquo;
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 pt-1">
          <span className="text-[11px] font-mono px-3 py-1 rounded-lg border border-white/15 text-zinc-300 bg-white/[0.02]">
            {item.project}
          </span>
          <span className="text-[11px] font-mono px-3 py-1 rounded-full border border-white/15 text-zinc-300 bg-white/[0.02]">
            {item.highlight}
          </span>
        </div>
      </div>

      <div className="pt-4 border-t border-white/10 mt-4">
        <div className="text-sm sm:text-[15px] font-semibold text-white tracking-tight">
          {item.name}
        </div>
        <div className="text-xs text-zinc-400 truncate mt-0.5">{item.role}</div>
      </div>
    </div>
  );

  // Interactive On-Chain Registry Chart States
  const [registryTimeframe, setRegistryTimeframe] = useState<RegistryTimeframe>("7D");
  const [registryMetric, setRegistryMetric] = useState<"volume" | "tx">("volume");
  const [hoveredPointIdx, setHoveredPointIdx] = useState<number | null>(null);
  const [autoChartIdx, setAutoChartIdx] = useState<number>(0);
  const [copiedContract, setCopiedContract] = useState<string | null>(null);

  const copyContract = (addr: string, name: string) => {
    navigator.clipboard?.writeText(addr);
    setCopiedContract(name);
    showToast(`${name} address copied to clipboard.`);
    setTimeout(() => {
      setCopiedContract(null);
    }, 2500);
  };

  // Compute Registry SVG Chart Coordinates (Simple Cyan-Blue Theme)
  const activeChartData = REGISTRY_CHART_DATA[registryTimeframe];

  useEffect(() => {
    setAutoChartIdx(0);
    setHoveredPointIdx(null);
  }, [registryTimeframe]);

  useEffect(() => {
    if (hoveredPointIdx !== null) return;
    const len = activeChartData.length;
    const timer = setInterval(() => {
      setAutoChartIdx((prev) => (prev + 1) % len);
    }, 1200);
    return () => clearInterval(timer);
  }, [hoveredPointIdx, activeChartData.length]);

  const maxChartVal = Math.max(...activeChartData.map((d) => d.volume)) * 1.15;

  const chartPoints = activeChartData.map((d, i) => {
    const x = 45 + (i / (activeChartData.length - 1)) * (800 - 90);
    const y = 180 - 28 - (d.volume / maxChartVal) * (180 - 56);
    return { ...d, x, y };
  });

  const chartLinePath = chartPoints.reduce((acc, pt, idx, arr) => {
    if (idx === 0) return `M ${pt.x} ${pt.y}`;
    const prev = arr[idx - 1];
    const cpX = (prev.x + pt.x) / 2;
    return `${acc} C ${cpX} ${prev.y}, ${cpX} ${pt.y}, ${pt.x} ${pt.y}`;
  }, "");

  const chartAreaPath = `${chartLinePath} L ${chartPoints[chartPoints.length - 1].x} ${180 - 28} L ${chartPoints[0].x} ${180 - 28} Z`;

  const currentChartIdx = hoveredPointIdx ?? (autoChartIdx % chartPoints.length);
  const activeHoveredPoint = chartPoints[currentChartIdx] ?? chartPoints[chartPoints.length - 1];

  return (
    <section className="pt-4 pb-12 sm:pt-12 sm:pb-20 space-y-16 sm:space-y-24">
      {/* 1. Centered Hero Section */}
      <div className="max-w-4xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.16, ease: EASE_OUT }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-zinc-300 mb-6"
        >
          <NetworkSepolia variant="branded" size={16} />
          <span>
            Payseal.Fi • Base Sepolia • Non-Custodial Milestone Escrow
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.28, ease: EASE_OUT }}
          className="text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-white leading-[1.1]"
        >
          Trustless Milestone Escrow,{" "}
          <span className="font-serif italic font-normal text-zinc-300 block">
            built for borderless work.
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.4, ease: EASE_OUT }}
          className="text-base sm:text-lg text-zinc-400 mt-6 max-w-2xl mx-auto leading-relaxed"
        >
          Lock project budgets in{" "}
          <span className="text-white font-medium">USDC</span> inside an audited
          smart contract. Funds settle automatically per approved milestone, with
          a <span className="text-zinc-200">7-day safety hatch</span> and
          neutral on-chain arbitration.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.52, ease: EASE_OUT }}
          className="flex flex-wrap items-center justify-center gap-3.5 mt-9"
        >
          {env.isConnected ? (
            <>
              <Link
                to="/projects"
                className="btn-primary px-6 py-3 rounded-xl text-sm inline-flex items-center gap-2"
              >
                <span>Open Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/create"
                className="px-6 py-3 rounded-xl text-sm font-medium border border-white/15 bg-white/5 text-white hover:bg-white/10 transition inline-flex items-center gap-2"
              >
                <span>Create Escrow</span>
              </Link>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => openConnectModal?.()}
                className="btn-primary px-6 py-3 rounded-xl text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <Wallet className="w-4 h-4" />
                <span>Connect Wallet</span>
              </button>
              <a
                href="#how-it-works"
                onClick={(e) => {
                  e.preventDefault();
                  navigateToSectionSmooth('/#how-it-works', '/', () => {});
                }}
                className="px-6 py-3 rounded-xl text-sm font-medium border border-white/15 bg-white/5 text-white hover:bg-white/10 transition inline-flex items-center gap-2"
              >
                <span>How Payseal.Fi Works</span>
              </a>
            </>
          )}
        </motion.div>

        {/* Live Protocol Metrics Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-14 text-left">
          <div className="glass-card rounded-2xl p-5">
            <div className="text-xs font-mono uppercase tracking-wider text-zinc-400">
              Total On-Chain Projects
            </div>
            <div className="text-3xl font-semibold text-white mt-2 font-mono">
              {protocolMetrics.totalProjects}
            </div>
            <div className="text-xs text-zinc-500 mt-1">
              Single Manager Contract (Gas-optimized)
            </div>
          </div>

          <div className="glass-card rounded-2xl p-5">
            <div className="text-xs font-mono uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <TokenUSDC variant="branded" size={14} />
              <span>Total USDC Locked (TVL)</span>
            </div>
            <div className="text-3xl font-semibold text-blue-400 mt-2 font-mono flex items-baseline gap-2">
              <span>{fmtUSDC(protocolMetrics.totalLocked)}</span>
              <span className="text-sm font-normal text-zinc-400 inline-flex items-center gap-1">
                <TokenUSDC variant="branded" size={14} />
                <span>mUSDC</span>
              </span>
            </div>
            <div className="text-xs text-zinc-500 mt-1">
              Protected by ReentrancyGuard &amp; SafeERC20
            </div>
          </div>

          <div className="glass-card rounded-2xl p-5">
            <div className="text-xs font-mono uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <TokenUSDC variant="branded" size={14} />
              <span>Total Funds Released</span>
            </div>
            <div className="text-3xl font-semibold text-emerald-400 mt-2 font-mono flex items-baseline gap-2">
              <span>{fmtUSDC(protocolMetrics.totalReleased)}</span>
              <span className="text-sm font-normal text-zinc-400 inline-flex items-center gap-1">
                <TokenUSDC variant="branded" size={14} />
                <span>mUSDC</span>
              </span>
            </div>
            <div className="text-xs text-zinc-500 mt-1">
              Instant settlement to Freelancer wallets
            </div>
          </div>
        </div>
      </div>

      {/* 2. Interactive Animated Asymmetric Bento Grid with Role Pill Switcher */}
      <div id="roles" className="space-y-8">
        <div className="flex justify-center">
          <div className="inline-flex items-center gap-1.5 p-1.5 rounded-full bg-surface/90 border border-white/12 shadow-xl">
            <button
              type="button"
              onClick={() => setAudience("freelancers")}
              className={`relative px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                audience === "freelancers"
                  ? "text-obsidian font-semibold"
                  : "text-zinc-300 hover:text-white"
              }`}
            >
              {audience === "freelancers" && (
                <motion.span
                  layoutId="audience-pill-bg"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-full bg-white shadow"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-2">
                <UserCheck className="w-4 h-4" />
                <span>For Freelancers &amp; Agencies</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => setAudience("clients")}
              className={`relative px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                audience === "clients"
                  ? "text-obsidian font-semibold"
                  : "text-zinc-300 hover:text-white"
              }`}
            >
              {audience === "clients" && (
                <motion.span
                  layoutId="audience-pill-bg"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-full bg-white shadow"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-2">
                <Building2 className="w-4 h-4" />
                <span>For Businesses &amp; Clients</span>
              </span>
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {audience === "freelancers" ? (
            <motion.div
              key="bento-freelancers"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: EASE_OUT }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-4"
            >
              {/* Left Tall Bento Card: Interactive Milestone Protection */}
              <motion.div
                whileHover={{ y: -4 }}
                transition={{ type: "spring", stiffness: 320, damping: 26 }}
                className="lg:col-span-5 lg:row-span-2 glass-card rounded-3xl p-7 flex flex-col justify-between overflow-hidden relative min-h-[400px] hover:border-emerald-500/35 transition-colors"
              >
                <div className="space-y-2 relative z-10">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-emerald-400">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Click any stage to inspect status</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-semibold text-white">
                    Escrow protection
                  </h3>
                  <p className="text-sm text-zinc-400 max-w-xs leading-relaxed">
                    Funds are locked inside{" "}
                    <span className="font-mono text-zinc-200">
                      MilestoneEscrow
                    </span>{" "}
                    before you even start work.
                  </p>
                </div>

                {/* Interactive Animated Milestone Timeline */}
                <div className="mt-7 relative z-10 space-y-3">
                  <div className="space-y-2">
                    {FREELANCER_STEPS.map((step, idx) => {
                      const isSelected = activeStepIdx === idx;
                      return (
                        <motion.button
                          key={step.id}
                          type="button"
                          onClick={() => setActiveStepIdx(idx)}
                          whileHover={{ x: 4 }}
                          whileTap={{ scale: 0.99 }}
                          className={`w-full text-left rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs border transition cursor-pointer ${
                            isSelected
                              ? "bg-emerald-500/12 border-emerald-400/50 shadow-[0_0_24px_rgba(16,185,129,0.12)]"
                              : "bg-obsidian/85 border-white/10 hover:border-white/25"
                          }`}
                        >
                          <span className="inline-flex items-center gap-2.5 text-zinc-200">
                            <span
                              className={`w-5 h-5 rounded-full flex items-center justify-center ${
                                step.tone === "emerald"
                                  ? "bg-emerald-500/20 text-emerald-400"
                                  : step.tone === "blue"
                                    ? "bg-blue-500/20 text-blue-400"
                                    : "bg-amber-500/20 text-amber-400"
                              }`}
                            >
                              {step.tone === "emerald" ? (
                                <Check className="w-3 h-3" />
                              ) : step.tone === "blue" ? (
                                <Lock className="w-3 h-3" />
                              ) : (
                                <Clock className="w-3 h-3" />
                              )}
                            </span>
                            <span className="font-medium">{step.title}</span>
                          </span>
                          <span className="font-mono text-zinc-300">
                            {step.amount}
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>

                  {/* Animated Escrow Progress Meter */}
                  <div className="rounded-xl bg-obsidian/90 border border-white/10 p-3 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-zinc-400">
                        {activeFreelancerStep.badge}
                      </span>
                      <span className="text-emerald-400">
                        {activeFreelancerStep.progress}% Secured
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-baseblue"
                        initial={false}
                        animate={{ width: `${activeFreelancerStep.progress}%` }}
                        transition={{
                          type: "spring",
                          stiffness: 280,
                          damping: 28,
                        }}
                      />
                    </div>
                  </div>

                  <div className="pt-1 flex items-center justify-end">
                    <motion.div
                      animate={{ y: [0, -4, 0] }}
                      transition={{
                        duration: 3.4,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-mono"
                    >
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      <span>CEI + ReentrancyGuard</span>
                    </motion.div>
                  </div>
                </div>

                <div className="pointer-events-none absolute -bottom-16 -right-16 w-56 h-56 rounded-full bg-emerald-500/10 blur-3xl" />
              </motion.div>

              {/* Top Middle Card: Floating Payment Tokens */}
              <motion.div
                whileHover={{ y: -4 }}
                transition={{ type: "spring", stiffness: 320, damping: 26 }}
                className="lg:col-span-3 glass-card rounded-3xl p-6 flex flex-col justify-between overflow-hidden relative min-h-[220px] hover:border-blue-500/35 transition-colors"
              >
                <div className="space-y-1.5 relative z-10">
                  <h3 className="text-lg font-semibold text-white">
                    Payment freedom
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                    Receive instant on-chain USDC settlements directly to your
                    wallet.
                  </p>
                </div>
                <div className="mt-6 space-y-3 relative z-10">
                  <div className="flex items-center gap-2">
                    <motion.div
                      animate={{ y: [0, -5, 0] }}
                      transition={{
                        duration: 2.8,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="w-9 h-9 rounded-full flex items-center justify-center shadow-[0_0_16px_rgba(0,82,255,0.25)] shrink-0"
                    >
                      <TokenUSDC variant="branded" size={28} />
                    </motion.div>
                    <motion.div
                      animate={{ y: [0, 4, 0] }}
                      transition={{
                        duration: 3.1,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: 0.35,
                      }}
                      className="w-9 h-9 rounded-full flex items-center justify-center -ml-3 shrink-0"
                    >
                      <TokenUSDT variant="branded" size={28} />
                    </motion.div>
                    <button
                      type="button"
                      onClick={() =>
                        setPaymentRail((r) => (r === "usdc" ? "base" : "usdc"))
                      }
                      className="ml-auto rounded-xl bg-obsidian/90 border border-white/15 hover:border-blue-400/50 px-3 py-1.5 text-[11px] font-mono text-zinc-200 transition cursor-pointer inline-flex items-center gap-1.5"
                    >
                      {paymentRail === "usdc" ? (
                        <>
                          <TokenUSDC variant="branded" size={14} />
                          <span>USDC • 6 Decimals</span>
                        </>
                      ) : (
                        <>
                          <NetworkSepolia variant="branded" size={14} />
                          <span>Base Sepolia • ~2s Finality</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
                <div className="pointer-events-none absolute -bottom-10 -right-10 w-32 h-32 rounded-full bg-blue-500/10 blur-2xl" />
              </motion.div>

              {/* Top Right Card: Interactive Hash Mask & EIP-191 Pulse */}
              <motion.div
                whileHover={{ y: -4 }}
                transition={{ type: "spring", stiffness: 320, damping: 26 }}
                className="lg:col-span-4 glass-card rounded-3xl p-6 flex flex-col justify-between overflow-hidden relative min-h-[220px] hover:border-emerald-500/35 transition-colors"
              >
                <div className="space-y-1.5 relative z-10">
                  <h3 className="text-lg font-semibold text-white">
                    Complete privacy
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                    Escrow rooms are resolved via unique 256-bit hashes and
                    EIP-191 wallet auth.
                  </p>
                </div>
                <div className="mt-6 flex items-center justify-between gap-3 relative z-10">
                  <button
                    type="button"
                    onClick={() => setHashMasked((m) => !m)}
                    className="flex-1 rounded-xl bg-obsidian/90 border border-white/15 hover:border-emerald-400/45 px-3 py-2 text-[11px] font-mono text-zinc-200 flex items-center justify-between gap-2 transition cursor-pointer"
                  >
                    <span className="truncate">
                      {hashMasked
                        ? "/escrow/0x••••...••••"
                        : "/escrow/0x8a9c...c0d9"}
                    </span>
                    {hashMasked ? (
                      <Eye className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    )}
                  </button>
                  <motion.div
                    animate={{ scale: [1, 1.08, 1] }}
                    transition={{
                      duration: 2.6,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center text-emerald-400 shrink-0"
                  >
                    <Signature className="w-4 h-4" />
                  </motion.div>
                </div>
              </motion.div>

              {/* Bottom Wide Card: Animated Ring Fee Gauges */}
              <motion.div
                whileHover={{ y: -4 }}
                transition={{ type: "spring", stiffness: 320, damping: 26 }}
                className="lg:col-span-7 glass-card rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6 overflow-hidden relative min-h-[180px] hover:border-emerald-500/35 transition-colors"
              >
                <div className="space-y-2 max-w-sm relative z-10">
                  <h3 className="text-lg sm:text-xl font-semibold text-white">
                    Lower fees
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                    Cut fees by up to 90% with Payseal.Fi (just 1.5% fee)
                    instead of losing 15% to 20% on legacy marketplaces.
                  </p>
                  <div className="text-[11px] font-mono text-emerald-400 pt-1">
                    {selectedFee.note}
                  </div>
                </div>

                {/* Interactive Animated SVG Ring Gauges */}
                <div className="flex items-center gap-4 shrink-0 relative z-10">
                  {FEE_RINGS.map((item) => {
                    const isSelected = selectedFeeId === item.id;
                    const radius = 24;
                    const circumference = 2 * Math.PI * radius;
                    const strokeOffset =
                      circumference - (item.keepPct / 100) * circumference;

                    return (
                      <motion.button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedFeeId(item.id)}
                        whileHover={{ scale: 1.07 }}
                        whileTap={{ scale: 0.96 }}
                        className="text-center space-y-1.5 cursor-pointer group"
                      >
                        <div
                          className={`relative w-16 h-16 rounded-full flex items-center justify-center transition ${
                            isSelected ? "ring-2 ring-emerald-400/50" : ""
                          }`}
                        >
                          <svg
                            className="w-16 h-16 -rotate-90"
                            viewBox="0 0 60 60"
                            aria-hidden="true"
                          >
                            <circle
                              cx="30"
                              cy="30"
                              r={radius}
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="4"
                              className="text-white/10"
                            />
                            <motion.circle
                              cx="30"
                              cy="30"
                              r={radius}
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="4"
                              strokeLinecap="round"
                              strokeDasharray={circumference}
                              initial={{ strokeDashoffset: circumference }}
                              animate={{ strokeDashoffset: strokeOffset }}
                              transition={{ duration: 0.9, ease: EASE_OUT }}
                              className={item.strokeClass}
                            />
                          </svg>
                          <span className="absolute font-mono text-xs font-semibold text-white">
                            {item.feePct}%
                          </span>
                        </div>
                        <div
                          className={`text-[10px] font-mono transition-colors ${
                            isSelected
                              ? "text-white font-semibold"
                              : "text-zinc-400"
                          }`}
                        >
                          {item.label}
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>
            </motion.div>
          ) : (
            <motion.div
              key="bento-clients"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: EASE_OUT }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-4"
            >
              {/* Left Tall Bento Card: Interactive Animated Vault Dome */}
              <motion.div
                whileHover={{ y: -4 }}
                transition={{ type: "spring", stiffness: 320, damping: 26 }}
                className="lg:col-span-5 lg:row-span-2 glass-card rounded-3xl p-7 flex flex-col justify-between overflow-hidden relative min-h-[400px] hover:border-emerald-500/35 transition-colors"
              >
                <div className="space-y-2 relative z-10">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-emerald-400">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Click vault state to simulate release</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-semibold text-white">
                    Safety first
                  </h3>
                  <p className="text-sm text-zinc-400 max-w-xs leading-relaxed">
                    Funds are released only when submitted milestone
                    deliverables pass your review.
                  </p>
                </div>

                <div className="mt-6 relative z-10 flex flex-col items-center justify-center py-3">
                  <div className="relative w-40 h-40 flex items-center justify-center">
                    {/* Orbiting Ring */}
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{
                        duration: 16,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                      className="absolute inset-0 rounded-full border border-dashed border-emerald-400/35"
                    >
                      <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-sm bg-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.7)]" />
                      <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-sm bg-blue-400 shadow-[0_0_10px_rgba(0,82,255,0.7)]" />
                    </motion.div>

                    <motion.button
                      type="button"
                      onClick={() => setVaultUnlocked((v) => !v)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={`w-28 h-28 rounded-full border flex items-center justify-center relative cursor-pointer transition-colors ${
                        vaultUnlocked
                          ? "bg-emerald-500/20 border-emerald-400/60 shadow-[0_0_40px_rgba(16,185,129,0.28)]"
                          : "bg-blue-500/15 border-blue-400/45 shadow-[0_0_40px_rgba(0,82,255,0.2)]"
                      }`}
                    >
                      <span className="text-2xl font-mono font-bold text-white">
                        $
                      </span>
                      <motion.span
                        animate={{ scale: [1, 1.12, 1] }}
                        transition={{
                          duration: 2.2,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                        className="absolute -bottom-2 -right-2 w-10 h-10 rounded-xl bg-obsidian border border-white/15 flex items-center justify-center shadow-xl"
                      >
                        {vaultUnlocked ? (
                          <Check className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Lock className="w-4 h-4 text-blue-400" />
                        )}
                      </motion.span>
                    </motion.button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setVaultUnlocked((v) => !v)}
                    className="mt-4 px-3.5 py-1.5 rounded-full bg-obsidian/90 border border-white/12 text-xs font-mono text-zinc-300 hover:text-white transition cursor-pointer"
                  >
                    {vaultUnlocked
                      ? "Client Approved → Released to Freelancer"
                      : "Escrow Locked → Awaiting Deliverable Review"}
                  </button>
                </div>

                <div className="pointer-events-none absolute -bottom-16 -left-16 w-56 h-56 rounded-full bg-blue-500/10 blur-3xl" />
              </motion.div>

              {/* Top Middle: Interactive Budget Tranche Splitter */}
              <motion.div
                whileHover={{ y: -4 }}
                transition={{ type: "spring", stiffness: 320, damping: 26 }}
                className="lg:col-span-3 glass-card rounded-3xl p-6 flex flex-col justify-between overflow-hidden relative min-h-[220px] hover:border-blue-500/35 transition-colors"
              >
                <div className="space-y-1.5 relative z-10">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-white">
                      Budget control
                    </h3>
                    <Calculator className="w-4 h-4 text-blue-400" />
                  </div>
                  <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                    Split project budgets by milestone deadline to eliminate
                    scope creep.
                  </p>
                </div>

                <div className="mt-5 space-y-2.5 relative z-10">
                  <div className="flex gap-1.5">
                    {BUDGET_TRANCHES.map((tranche, idx) => (
                      <motion.button
                        key={tranche.id}
                        type="button"
                        onClick={() => setActiveTrancheIdx(idx)}
                        whileHover={{ y: -2 }}
                        style={{ width: `${tranche.pct}%` }}
                        className={`h-2.5 rounded-full transition cursor-pointer ${
                          activeTrancheIdx === idx
                            ? "bg-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.6)]"
                            : "bg-white/15 hover:bg-white/30"
                        }`}
                        title={tranche.label}
                      />
                    ))}
                  </div>
                  <div className="rounded-xl bg-obsidian/90 border border-white/10 px-3 py-2 text-[11px] font-mono flex items-center justify-between">
                    <span className="text-zinc-300">{activeTranche.label}</span>
                    <span className="text-emerald-400">
                      ${activeTranche.amount}
                    </span>
                  </div>
                </div>
              </motion.div>

              {/* Top Right: Animated Signer Verification Stack */}
              <motion.div
                whileHover={{ y: -4 }}
                transition={{ type: "spring", stiffness: 320, damping: 26 }}
                className="lg:col-span-4 glass-card rounded-3xl p-6 flex flex-col justify-between overflow-hidden relative min-h-[220px] hover:border-emerald-500/35 transition-colors"
              >
                <div className="space-y-1.5 relative z-10">
                  <h3 className="text-lg font-semibold text-white">
                    Verified wallet parties
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                    Only the designated Client, Freelancer, and Arbiter wallets
                    can mutate escrow state.
                  </p>
                </div>
                <div className="mt-5 grid grid-cols-3 gap-2 relative z-10">
                  {(["Client", "Freelancer", "Arbiter"] as const).map(
                    (role, i) => (
                      <motion.div
                        key={role}
                        animate={{
                          borderColor: [
                            "rgba(255,255,255,0.1)",
                            "rgba(16,185,129,0.5)",
                            "rgba(255,255,255,0.1)",
                          ],
                        }}
                        transition={{
                          duration: 3,
                          repeat: Infinity,
                          delay: i * 0.7,
                        }}
                        className="rounded-xl bg-obsidian/90 border px-2.5 py-2 text-center space-y-1"
                      >
                        <div className="w-5 h-5 mx-auto rounded-full bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                          <Check className="w-3 h-3" />
                        </div>
                        <div className="text-[11px] font-mono text-zinc-200">
                          {role}
                        </div>
                      </motion.div>
                    ),
                  )}
                </div>
              </motion.div>

              {/* Bottom Wide: Live Interactive Basis-Point Dispute Splitter */}
              <motion.div
                whileHover={{ y: -4 }}
                transition={{ type: "spring", stiffness: 320, damping: 26 }}
                className="lg:col-span-7 glass-card rounded-3xl p-6 flex flex-col justify-between gap-4 overflow-hidden relative min-h-[180px] hover:border-purple-500/35 transition-colors"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 relative z-10">
                  <div className="space-y-1 max-w-md">
                    <h3 className="text-lg sm:text-xl font-semibold text-white">
                      Dispute support
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                      Drag the preview slider to see how a neutral Arbiter
                      splits frozen funds proportionally by basis points.
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-2 rounded-xl bg-obsidian/90 border border-purple-500/35 px-3 py-1.5 text-xs font-mono text-purple-300">
                    <Scale className="w-3.5 h-3.5 text-purple-400" />
                    <span>{disputeFreelancerPct * 100} bps</span>
                  </div>
                </div>

                {/* Live Interactive Split Bar & Slider */}
                <div className="space-y-2 relative z-10">
                  <div className="h-2.5 rounded-full bg-blue-500/30 overflow-hidden flex">
                    <motion.div
                      className="h-full bg-emerald-400"
                      initial={false}
                      animate={{ width: `${disputeFreelancerPct}%` }}
                      transition={{
                        type: "spring",
                        stiffness: 300,
                        damping: 30,
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-4 text-[11px] font-mono">
                    <span className="text-emerald-400">
                      Freelancer: {disputeFreelancerPct}%
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={disputeFreelancerPct}
                      onChange={(e) =>
                        setDisputeFreelancerPct(Number(e.target.value))
                      }
                      aria-label="Simulate arbiter basis-point split"
                      className="flex-1 accent-emerald-400 cursor-pointer"
                    />
                    <span className="text-blue-400">
                      Client Refund: {100 - disputeFreelancerPct}%
                    </span>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 3. Midcontract-Style Comparison Table with Top-to-Bottom Stagger, Sticky Header, & Glowing Payseal Column */}
      <div className="space-y-8">
        <div className="max-w-2xl">
          <h2 className="text-2Jxl sm:text-4xl font-semibold tracking-tight text-white leading-tight">
            Enjoy low fees,
            <span className="md:block">
              {" "}work safely{" "}
              <span className="relative inline-block pb-1">
                <span className="inline-block pr-1 -mr-1 italic text-transparent bg-clip-text bg-[linear-gradient(110deg,#34d399_35%,#ecfdf5_50%,#34d399_65%)] bg-[length:200%_100%] animate-text-shimmer drop-shadow-[0_0_14px_rgba(52,211,153,0.45)]">
                  without overpaying
                </span>
                <span
                  aria-hidden="true"
                  className="absolute left-0 bottom-0 h-[2px] w-full overflow-hidden bg-gradient-to-r from-transparent via-emerald-400/25 to-transparent [mask-image:linear-gradient(to_right,transparent,black_15%,black_85%,transparent)]"
                >
                  <span className="block h-full w-1/2 bg-gradient-to-r from-transparent via-emerald-400 to-transparent animate-underline-sweep" />
                </span>
              </span>
              .
            </span>
          </h2>
        </div>

        {/* Mobile Comparison View (Clean 2-Column Card, Zero Horizontal Cut-off) */}
        <div className="md:hidden space-y-4">
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-surface/90 border border-white/10">
            {(
              [
                { key: "upwork", label: "vs Upwork" },
                { key: "fiverr", label: "vs Fiverr" },
                { key: "paper", label: "vs Paper" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setMobileCompareTarget(opt.key)}
                className={`py-2 px-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  mobileCompareTarget === opt.key
                    ? "bg-white text-black shadow-sm"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-white/10 bg-surface/80 backdrop-blur-xl overflow-hidden divide-y divide-white/10">
            <div className="grid grid-cols-2 text-xs font-semibold bg-white/[0.03]">
              <div className="p-3.5 text-emerald-400 border-r border-white/10 text-center bg-emerald-500/10">
                Payseal.Fi
              </div>
              <div className="p-3.5 text-zinc-300 text-center capitalize">
                {mobileCompareTarget === "paper"
                  ? "Paper contracts"
                  : mobileCompareTarget}
              </div>
            </div>

            {COMPARISON_ROWS.map((row) => (
              <div key={row.feature} className="p-3.5 space-y-2">
                <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                  {row.feature}
                </div>
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-white font-medium">
                    {row.payseal}
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-zinc-400">
                    {row[mobileCompareTarget]}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="hidden md:block overflow-x-auto md:overflow-visible py-4 px-1">
          <div
            onMouseLeave={() => {
              setHoveredComparisonRow(null);
              setIsPaysealBoosted(false);
            }}
            className={`relative min-w-[760px] rounded-3xl border border-white/10 bg-surface/80 backdrop-blur-xl ${
              isPaysealBoosted ? "payseal-column-active" : ""
            }`}
          >
            {/* Ambient aircraft double-strobe emerald aura behind Payseal.Fi column */}
            <div
              aria-hidden="true"
              className="payseal-beacon-aura pointer-events-none absolute inset-y-0 left-[60%] w-[20%] bg-emerald-500/20 blur-2xl rounded-3xl"
            />

            {/* Continuous glowing column frame with aircraft strobe pulse */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, ease: EASE_OUT }}
              className="payseal-beacon-col pointer-events-none absolute inset-y-0 left-[60%] w-[20%] z-10 rounded-2xl border-2"
            />

            {/* Sticky Illuminated Header Row */}
            <motion.div
              initial={{ opacity: 0, y: -16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.35, ease: EASE_OUT }}
              className="sticky top-16 z-20 grid grid-cols-5 border-b border-white/10 text-xs sm:text-sm rounded-t-3xl bg-surface/95 backdrop-blur-xl shadow-[0_10px_28px_rgba(0,0,0,0.55)]"
            >
              <div className="p-5 font-medium text-zinc-400 bg-white/[0.02] rounded-tl-3xl">
                Features
              </div>
              <div className="p-5 font-semibold text-center text-emerald-400/90">
                Upwork
              </div>
              <div className="p-5 font-semibold text-center text-zinc-200">
                fiverr<span className="text-emerald-400">.</span>
              </div>
              <div
                onMouseEnter={() => setIsPaysealBoosted(true)}
                onMouseLeave={() => setIsPaysealBoosted(false)}
                onClick={() => setIsPaysealBoosted((prev) => !prev)}
                className="payseal-beacon-col p-5 font-semibold text-center text-white bg-emerald-500/18 border-x-2 border-t-2 rounded-t-2xl flex items-center justify-center gap-2 cursor-pointer"
                title="Hover or click to boost beacon frequency"
              >
                <span>Payseal.Fi</span>
              </div>
              <div className="p-5 font-semibold text-center text-blue-400 rounded-tr-3xl">
                Paper contracts
              </div>
            </motion.div>

            {/* Sequentially Animated Data Rows (Top-to-Bottom) */}
            {COMPARISON_ROWS.map((row, idx) => {
              const isLast = idx === COMPARISON_ROWS.length - 1;
              const isRowHovered = hoveredComparisonRow === idx;
              return (
                <motion.div
                  key={row.feature}
                  initial={{ opacity: 0, y: -14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{
                    duration: 0.36,
                    delay: (idx + 1) * 0.08,
                    ease: EASE_OUT,
                  }}
                  onMouseEnter={() => setHoveredComparisonRow(idx)}
                  className={`relative z-10 grid grid-cols-5 text-xs sm:text-sm transition-colors duration-200 ${
                    !isLast ? "border-b border-white/10" : ""
                  } ${isRowHovered ? "bg-white/[0.03]" : ""}`}
                >
                  <div
                    className={`p-4 sm:p-5 text-zinc-300 bg-white/[0.015] font-medium ${
                      isLast ? "rounded-bl-3xl" : ""
                    }`}
                  >
                    {row.feature}
                  </div>
                  <div className="p-4 sm:p-5 text-center text-zinc-400 flex items-center justify-center">
                    {row.upwork}
                  </div>
                  <div className="p-4 sm:p-5 text-center text-zinc-400 flex items-center justify-center">
                    {row.fiverr}
                  </div>
                  <div
                    onMouseEnter={() => setIsPaysealBoosted(true)}
                    onMouseLeave={() => setIsPaysealBoosted(false)}
                    className={`p-4 sm:p-5 text-center text-white font-medium flex items-center justify-center transition-all duration-200 cursor-pointer ${
                      isRowHovered
                        ? "bg-emerald-500/22"
                        : "bg-emerald-500/[0.11]"
                    } ${isLast ? "rounded-b-2xl" : ""}`}
                  >
                    {row.payseal}
                  </div>
                  <div
                    className={`p-4 sm:p-5 text-center text-zinc-400 flex items-center justify-center ${
                      isLast ? "rounded-br-3xl" : ""
                    }`}
                  >
                    {row.paper}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. Midcontract-Style "Why Transfer" Section with Interlocking Tab Stack on the Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        {/* Left Column: Headline + CTA Card aligned with item 01 on the right */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-6 lg:pt-[80px]">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: EASE_OUT }}
          >
            <h2 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold tracking-tight text-white leading-[1.2]">
              Tired of{" "}
              <span className="inline-flex items-center px-3.5 py-0.5 rounded-full border border-white/15 bg-white/5 text-emerald-400 text-xl sm:text-3xl align-middle mx-1">
                Upwork
              </span>{" "}
              or{" "}
              <span className="inline-flex items-center px-3.5 py-0.5 rounded-full border border-white/15 bg-white/5 text-zinc-200 text-2xl sm:text-3xl align-middle mx-1">
                fiverr<span className="text-emerald-400">.</span>
              </span>{" "}
              eating your earnings?{" "}

              <span className="text-emerald-400 block mt-3 md:mt-2">
                Move your active contracts on-chain in minutes
              </span>
            </h2>
          </motion.div>

       {/* Left Transfer CTA Card */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.48, delay: 0.2, ease: EASE_OUT }}
            className="glass-card rounded-3xl p-7 sm:p-8 border border-emerald-500/25 bg-gradient-to-br from-surface via-obsidian to-emerald-950/25 flex flex-col justify-between gap-6 relative overflow-hidden"
          >
            <div className="text-center relative z-10">
              <p className="text-xl sm:text-3xl font-normal text-white leading-snug">
                You don&apos;t need permission
              </p>
              <p className="text-xl sm:text-3xl font-semibold text-emerald-400 leading-snug">
                to stop overpaying!
              </p>
              <p className="text-lg sm:text-2xl text-zinc-300 leading-snug pt-0.5">
                You just need a better contract
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 relative z-10">
              <div className="inline-flex items-center gap-2 rounded-2xl bg-obsidian/80 border border-white/10 px-3 py-2 text-[11px] font-mono text-emerald-300">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>98.5% Net Payout</span>
              </div>
            </div>

            <div className="pointer-events-none absolute -bottom-14 -right-14 w-52 h-52 rounded-full bg-emerald-500/15 blur-3xl" />
          </motion.div>
        </div>

        {/* Right Column: Unified Interlocking Card Stack ("Why switch?" -> 01..04 -> 05) */}
        <div className="lg:col-span-7 flex flex-col">
          {/* Header Card: Why switch? */}
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.4, ease: EASE_OUT }}
            className="relative z-0 rounded-t-3xl px-6 sm:px-7 pt-5 pb-9 bg-gradient-to-r from-emerald-500 to-emerald-600 border border-emerald-400/50 shadow-lg flex items-center justify-between"
          >
            <span className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
              Why switch?
            </span>
            <span className="text-[11px] font-mono text-emerald-950 font-semibold bg-white/90 px-3 py-1 rounded-full inline-flex items-center gap-1.5">
              <NetworkSepolia variant="branded" size={13} />
              <span>1.5% Fee</span>
            </span>
          </motion.div>

          {/* Overlapping Sequential Cards 01 - 04 */}
          {[
            {
              num: "01",
              content: (
                <>
                  Get paid <strong className="text-white">instantly</strong> in{" "}
                  <strong className="text-white">USDC</strong> directly
                  <br className="block md:hidden" /> to your
                  wallet
                </>
              ),
            },
            {
              num: "02",
              content: (
                <>
                  <strong className="text-white">No more waiting</strong> days
                  to withdraw. <br className="block md:hidden" /> The 7-day Safety Hatch unlocks stuck milestones
                </>
              ),
            },
            {
              num: "03",
              content: (
                <>
                  Your client saves too:{" "}
                  <strong className="text-white">just 1.0% fee</strong>
                </>
              ),
            },
            {
              num: "04",
              content: (
                <>
                  Total privacy:{" "}
                  <strong className="text-white">no public profile</strong>
                </>
              ),
            },
          ].map((row, idx) => (
            <motion.div
              key={row.num}
              initial={{ opacity: 0, y: -26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              whileHover={{ y: -3 }}
              transition={{
                duration: 0.42,
                delay: (idx + 1) * 0.09,
                ease: EASE_OUT,
              }}
              style={{ zIndex: idx + 1 }}
              className="relative -mt-4 rounded-t-3xl bg-[#0e1013] border-t border-x border-white/12 hover:border-emerald-400/45 px-6 sm:px-7 pt-5 pb-8 flex items-center gap-4 sm:gap-5 text-sm sm:text-base text-zinc-300 shadow-[0_-10px_28px_rgba(0,0,0,0.45)] transition-colors"
            >
              <span className="font-sans font-bold text-emerald-400 text-2xl sm:text-[1.7rem] tracking-tight shrink-0 w-9 leading-none">
                {row.num}
              </span>
              <span className="leading-snug">{row.content}</span>
            </motion.div>
          ))}

          {/* Overlapping Large 05 Calculator Card (flush bottom card inside right stack) */}
          <motion.div
            initial={{ opacity: 0, y: -26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{ duration: 0.48, delay: 0.45, ease: EASE_OUT }}
            className="relative z-[5] -mt-4 rounded-3xl px-6 sm:px-7 pt-6 pb-0 overflow-hidden bg-gradient-to-br from-emerald-500/28 via-emerald-950/75 to-[#071510] border border-emerald-400/55 shadow-[0_-12px_34px_rgba(0,0,0,0.55),0_0_45px_rgba(16,185,129,0.15)] flex flex-col justify-between gap-5"
          >
            {/* 05 Heading Row */}
            <div className="flex items-start gap-4">
              <span className="font-sans font-bold text-emerald-400 text-2xl sm:text-[1.85rem] leading-none pt-1">
                05
              </span>
              <div className="text-xl sm:text-2xl font-medium text-white leading-snug max-w-lg">
                Keep{" "}
                <strong className="font-semibold text-white">
                  up to 98.5%
                </strong>{" "} 
                of <br className="block md:hidden" /> what you earn
              </div>
            </div>

            {/* Inner Budget Bubble (with Slider) + Flush Bottom "You receive" Card */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start pt-1">
              {/* Left Budget Bubble with Right-Pointing Arrow */}
              <div className="sm:col-span-5 relative rounded-2xl bg-obsidian/95 border border-white/15 p-4 shadow-xl sm:mt-4">
                <div className="text-xs text-zinc-400 leading-snug">
                  Fixed price
                  <br />
                  contract budget
                </div>
                <div className="text-lg sm:text-xl font-mono font-bold text-white mt-2">
                  ${fmtUSDCCents(budgetPreset)}
                </div>

                <div className="mt-3 pt-2.5 border-t border-white/10 space-y-1.5">
                  <input
                    type="range"
                    min={500}
                    max={10000}
                    step={100}
                    value={budgetPreset}
                    onPointerDown={handleSliderPointerDown}
                    onPointerUp={handleSliderPointerUp}
                    onTouchStart={handleSliderPointerDown}
                    onTouchEnd={handleSliderPointerUp}
                    onMouseDown={handleSliderPointerDown}
                    onMouseUp={handleSliderPointerUp}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setBudgetPreset(val);
                      if (!isPointerDownRef.current) {
                        setIsSliderInteracting(true);
                        if (resumeTimerRef.current)
                          clearTimeout(resumeTimerRef.current);
                        resumeTimerRef.current = setTimeout(() => {
                          setIsSliderInteracting(false);
                        }, 1500);
                      }
                    }}
                    aria-label="Adjust fixed price contract budget"
                    className="w-full h-1.5 rounded-lg appearance-none bg-white/15 accent-emerald-400 cursor-pointer"
                  />
                  <div className="flex items-center justify-between text-[8px] font-mono text-zinc-500">
                    <span>$500</span>
                    <span className="text-emerald-400/80">
                      {isSliderInteracting
                        ? "Customizing (paused)"
                        : "Auto-slider"}
                    </span>
                    <span>$10,000</span>
                  </div>
                </div>

                <span
                  aria-hidden="true"
                  className="hidden sm:block absolute -right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rotate-45 bg-obsidian border-r border-t border-white/15"
                />
              </div>

              {/* Right Breakdown Card sitting flush at bottom */}
              <div className="sm:col-span-7 rounded-t-2xl bg-obsidian/95 border-t border-x border-white/15 p-4 sm:p-5 pb-5 space-y-3 text-xs shadow-2xl">
                <div className="font-semibold text-emerald-400 border-b border-emerald-500/40 pb-2 text-sm">
                  You receive
                </div>
                <div className="flex items-center justify-between text-zinc-400">
                  <span className="font-medium">On Upwork</span>
                  <span className="font-mono text-sm font-semibold text-zinc-200">
                    $ {fmtUSDCCents(budgetPreset * 0.85)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-zinc-400">
                  <span className="font-medium">On Fiverr</span>
                  <span className="font-mono text-sm font-semibold text-zinc-200">
                    $ {fmtUSDCCents(budgetPreset * 0.8)}
                  </span>
                </div>

                {/* Highlighted Emerald Result Box + Dark Badge */}
                <div className="rounded-xl bg-emerald-500/20 border border-emerald-400/50 p-3 space-y-2 mt-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-emerald-300">
                      On Payseal.Fi
                    </span>
                    <span className="font-mono text-sm font-bold text-white">
                      $ {fmtUSDCCents(budgetPreset * 0.985)}
                    </span>
                  </div>
                  <div className="flex justify-end">
                    <span className="inline-block px-2.5 py-1 rounded-md bg-obsidian border border-emerald-400/40 text-[11px] font-mono font-semibold text-emerald-300">
                      Keep up to 98.5%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* 5. How Payseal.Fi Works (Clean, Centered, Elegant Redesign) */}
      <div id="how-it-works" className="space-y-10">
        {/* Centered Section Header */}
        <div className="text-center space-y-4 max-w-4xl mx-auto">
       <div className="relative overflow-hidden inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/[0.06] border border-white/10 text-xs font-mono uppercase tracking-wider text-zinc-300">
  {/* Efek Kilau / Shimmer Bolak-balik */}
  <div className="pointer-events-none absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/15 to-transparent" />

  <span className="relative z-10 animate-pulse text-zinc-400">✦</span>
  <span className="relative z-10">3-STEP ESCROW WORKFLOW</span>
</div>

          <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-white leading-tight">
            How Payseal.Fi Works
          </h2>

          <p className="text-sm text-zinc-400 max-w-xl mx-auto leading-relaxed">
            Zero middlemen, zero custodial risk. <br /> Funds are secured on Base in
            audited smart contracts <br className="block md:hidden" /> and released automatically.
          </p>

          {/* Perspective Toggle */}
          <div className="pt-2">
            <div className="inline-flex items-center p-1 rounded-full bg-[#181a20] border border-white/10 text-xs">
              {(
                [
                  { id: "freelancers", label: "For Freelancers" },
                  { id: "clients", label: "For Clients" },
                ] as const
              ).map((tab) => {
                const isActive = workflowRole === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setWorkflowRole(tab.id)}
                    className={`relative px-4 py-1.5 rounded-full font-medium transition-colors duration-200 cursor-pointer ${
                      isActive
                        ? "text-black font-semibold"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="workflowRolePill"
                        transition={{
                          type: "spring",
                          stiffness: 500,
                          damping: 35,
                        }}
                        className="absolute inset-0 rounded-full bg-white shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 3 Columns Grid (Standalone text on top, 3D styled realistic product preview card below) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
          {/* Step 1 */}
          <div className="flex flex-col justify-between space-y-5">
            <div>
             
              <div className="flex items-baseline gap-2.5">
                <span className="text-xs font-mono font-bold text-zinc-400 shrink-0">
                  01
                </span>
                <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                  {workflowRole === "freelancers"
                    ? "Client Funds Smart Escrow"
                    : "Lock Funds in Smart Escrow"}
                </h3>
              </div>
              <p className="text-xs text-zinc-400 mt-2 leading-relaxed min-h-[44px]">
                {workflowRole === "freelancers"
                  ? "Your client deposits 100% of the milestone funds into  the non-custodial smart contract before work starts."
                  : "Define deliverables and lock USDC into on-chain escrow. Funds never touch a middleman account."}
              </p>
            </div>

            {/* 3D Realistic Product UI Component 01 (Step 1 - Starts at 0s) */}
            <div
              className="rounded-2xl bg-gradient-to-b from-[#181b24] via-[#13151d] to-[#0c0e14] border border-white/10 border-t-white/25 p-5 flex flex-col justify-between min-h-[195px] transition-all duration-300 hover:-translate-y-1.5"
              style={{
                boxShadow:
                  "0 18px 36px -6px rgba(0, 0, 0, 0.85), 0 2px 4px rgba(0, 0, 0, 0.5), inset 0 1px 1px rgba(255, 255, 255, 0.18), inset 0 -2px 4px rgba(0, 0, 0, 0.6)",
              }}
            >
              <div className="flex items-center justify-between">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={step1Milestone.num}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="text-sm font-semibold text-white"
                  >
                    Milestone #{step1Milestone.num}
                  </motion.span>
                </AnimatePresence>
                <span className="text-[11px] font-medium text-zinc-300 bg-white/5 border border-white/10 px-2.5 py-1 rounded-md shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                  Locked on Base
                </span>
              </div>
              <div className="py-2 min-h-[72px] flex flex-col justify-center">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={step1Milestone.num}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                  >
                    <div className="text-sm text-zinc-300">
                      {step1Milestone.title}
                    </div>
                    <div className="text-3xl font-extrabold text-white tracking-tight mt-1 drop-shadow-sm font-mono">
                      <AnimatedDollarCounter target={step1Milestone.amount} />
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
              <div className="flex items-center gap-2 text-xs text-zinc-400 pt-2 border-t border-white/5">
                <Lock className="w-3.5 h-3.5 text-zinc-400" />
                <span>Audited non-custodial lock</span>
              </div>
            </div>
          </div>

          {/* Step 2 */}
          <div className="flex flex-col justify-between space-y-5">
            <div>
            
              <div className="flex items-baseline gap-2.5">
                <span className="text-xs font-mono font-bold text-zinc-400 shrink-0">
                  02
                </span>
                <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                  Deliver Work with Anti-Ghosting
                </h3>
              </div>
              <p className="text-xs text-zinc-400 mt-2 leading-relaxed min-h-[44px]">
                Submit deliverables directly with cryptographic proof. A 7-day
                safety hatch automatically protects freelancers if clients
                stop responding.
              </p>
            </div>

            {/* 3D Realistic Product UI Component 02 (Step 2 - Starts after 1s delay) */}
            <div
              className="rounded-2xl bg-gradient-to-b from-[#181b24] via-[#13151d] to-[#0c0e14] border border-white/10 border-t-white/25 p-5 flex flex-col justify-between min-h-[195px] transition-all duration-300 hover:-translate-y-1.5"
              style={{
                boxShadow:
                  "0 18px 36px -6px rgba(0, 0, 0, 0.85), 0 2px 4px rgba(0, 0, 0, 0.5), inset 0 1px 1px rgba(255, 255, 255, 0.18), inset 0 -2px 4px rgba(0, 0, 0, 0.6)",
              }}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-white">
                  Proof Submitted
                </span>
                <span className="text-[11px] font-medium text-zinc-300 bg-white/5 border border-white/10 px-2.5 py-1 rounded-md shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                  Review Window
                </span>
              </div>
              <div className="rounded-xl bg-[#0b0c10]/85 border border-white/5 p-3 my-2 space-y-0.5 shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)] min-h-[62px] flex flex-col justify-center">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={step2Milestone.num}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <div className="flex items-center gap-2 text-xs text-zinc-200">
                      <Paperclip className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                      <span className="truncate">{step2Milestone.proofName}</span>
                    </div>
                    <div className="text-[11px] font-mono text-zinc-500 pl-5">
                      Hash: {step2Milestone.proofHash}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={step2Milestone.num}
                  initial={{ opacity: 0.7, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className="flex items-center gap-2 rounded-xl bg-amber-500/10 border border-amber-500/20 px-3 py-2 text-xs text-amber-300 shadow-[0_2px_8px_rgba(245,158,11,0.08),inset_0_1px_0_rgba(255,255,255,0.08)]"
                >
                  <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0 animate-pulse" />
                  <span className="font-medium">
                    7-Day Safety Hatch:{" "}
                    <span className="font-mono font-bold tracking-tight">
                      {formatHatchCountdown(hatchCountdownSeconds)}
                    </span>
                  </span>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Step 3 */}
          <div className="flex flex-col justify-between space-y-5">
            <div>
             
              <div className="flex items-baseline gap-2.5">
                <span className="text-xs font-mono font-bold text-zinc-400 shrink-0">
                  03
                </span>
                <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                  Instant Payout • Keep 98.5%
                </h3>
              </div>
              <p className="text-xs text-zinc-400 mt-2 leading-relaxed min-h-[44px]">
                Upon approval (or safety hatch expiry), funds settle in
                seconds directly into your wallet. No 14-day clearance holds,
                no 15% platform cut.
              </p>
            </div>

            {/* 3D Realistic Product UI Component 03 (Step 3 - Starts after another 1s delay) */}
            <div
              className="rounded-2xl bg-gradient-to-b from-[#181b24] via-[#13151d] to-[#0c0e14] border border-white/10 border-t-white/25 p-5 flex flex-col justify-between min-h-[195px] transition-all duration-300 hover:-translate-y-1.5"
              style={{
                boxShadow:
                  "0 18px 36px -6px rgba(0, 0, 0, 0.85), 0 2px 4px rgba(0, 0, 0, 0.5), inset 0 1px 1px rgba(255, 255, 255, 0.18), inset 0 -2px 4px rgba(0, 0, 0, 0.6)",
              }}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-white">
                  Settlement Receipt
                </span>
                <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-0.5 rounded-full shadow-[0_2px_8px_rgba(16,185,129,0.15),inset_0_1px_0_rgba(255,255,255,0.1)]">
                  Settled Instantly
                </span>
              </div>
              <div className="min-h-[82px] flex flex-col justify-center">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={step3Milestone.num}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <AnimatedReceiptRows grossTarget={step3Milestone.amount} />
                  </motion.div>
                </AnimatePresence>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-zinc-400 pt-2 border-t border-white/5">
                <Zap className="w-3.5 h-3.5 text-zinc-400" />
                <span>~2 Second Settlement • Zero withdrawal clearance period</span>
              </div>
            </div>
          </div>

        </div>

       {/* Feature Highlights beneath workflow (2 rows stacked vertically, clean, no background, lucide icons) */}
<div className="pt-2 flex flex-col gap-3 text-xs font-mono text-zinc-400">
  <div className="flex items-start gap-2.5">
    <Lock className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
    <div className="flex flex-col gap-0.5">
      <strong className="text-white font-semibold">Non-Custodial Escrow</strong>
      <span>Locked on Base, guarded by code</span>
    </div>
  </div>

  <div className="flex items-start gap-2.5">
    <UserCheck className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
    <div className="flex flex-col gap-0.5">
      <strong className="text-white font-semibold">Zero Client Friction</strong>
      <span>No account creation or KYC for client</span>
    </div>
  </div>
</div>
      </div>

      {/* 6. Security Architecture */}
      <div id="safeguards">
        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-white mt-1">
            Built for Trustless Collaboration
          </h2>
          <div className="text-xs mt-2 font-mono  tracking-wider text-white">
            # Security Architecture
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div
            className="rounded-2xl p-5 sm:p-6 flex items-start gap-4 border border-white/10 border-t-white/20 bg-gradient-to-b from-[#181b24] via-[#13151d] to-[#0c0e14] transition-all duration-300 hover:-translate-y-1.5 hover:border-emerald-500/40"
            style={{
              boxShadow:
                "0 18px 36px -6px rgba(0, 0, 0, 0.85), 0 2px 4px rgba(0, 0, 0, 0.5), inset 0 1px 1px rgba(255, 255, 255, 0.18), inset 0 -2px 4px rgba(0, 0, 0, 0.6)",
            }}
          >
            <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0 shadow-[0_0_18px_rgba(16,185,129,0.22),inset_0_1px_2px_rgba(255,255,255,0.2)]">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-white">
                Non-Custodial Smart Contracts
              </h3>
              <p className="text-xs sm:text-sm text-zinc-400 mt-1 leading-relaxed">
                Escrowed funds stay strictly inside{" "}
                <span className="font-mono text-zinc-300">
                  MilestoneEscrow.sol
                </span>{" "}
                guarded by OpenZeppelin ReentrancyGuard and SafeERC20.
              </p>
            </div>
          </div>

          <div
            className="rounded-2xl p-5 sm:p-6 flex items-start gap-4 border border-white/10 border-t-white/20 bg-gradient-to-b from-[#181b24] via-[#13151d] to-[#0c0e14] transition-all duration-300 hover:-translate-y-1.5 hover:border-blue-500/40"
            style={{
              boxShadow:
                "0 18px 36px -6px rgba(0, 0, 0, 0.85), 0 2px 4px rgba(0, 0, 0, 0.5), inset 0 1px 1px rgba(255, 255, 255, 0.18), inset 0 -2px 4px rgba(0, 0, 0, 0.6)",
            }}
          >
            <div className="w-12 h-12 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 flex items-center justify-center shrink-0 shadow-[0_0_18px_rgba(59,130,246,0.22),inset_0_1px_2px_rgba(255,255,255,0.2)]">
              <Clock className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-white">
                7-Day Safety Hatch Auto-Release
              </h3>
              <p className="text-xs sm:text-sm text-zinc-400 mt-1 leading-relaxed">
                Submitted milestones automatically unlock for Freelancer claim
                if a Client stays unresponsive for 7 consecutive days.
              </p>
            </div>
          </div>

          <div
            className="rounded-2xl p-5 sm:p-6 flex items-start gap-4 border border-white/10 border-t-white/20 bg-gradient-to-b from-[#181b24] via-[#13151d] to-[#0c0e14] transition-all duration-300 hover:-translate-y-1.5 hover:border-amber-500/40"
            style={{
              boxShadow:
                "0 18px 36px -6px rgba(0, 0, 0, 0.85), 0 2px 4px rgba(0, 0, 0, 0.5), inset 0 1px 1px rgba(255, 255, 255, 0.18), inset 0 -2px 4px rgba(0, 0, 0, 0.6)",
            }}
          >
            <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0 shadow-[0_0_18px_rgba(245,158,11,0.22),inset_0_1px_2px_rgba(255,255,255,0.2)]">
              <Signature className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-white">
                EIP-191 Authenticated Metadata
              </h3>
              <p className="text-xs sm:text-sm text-zinc-400 mt-1 leading-relaxed">
                Deliverable URLs, milestone scopes, and dispute notes are signed
                with EIP-191 and verified before persisting off-chain.
              </p>
            </div>
          </div>

          <div
            className="rounded-2xl p-5 sm:p-6 flex items-start gap-4 border border-white/10 border-t-white/20 bg-gradient-to-b from-[#181b24] via-[#13151d] to-[#0c0e14] transition-all duration-300 hover:-translate-y-1.5 hover:border-purple-500/40"
            style={{
              boxShadow:
                "0 18px 36px -6px rgba(0, 0, 0, 0.85), 0 2px 4px rgba(0, 0, 0, 0.5), inset 0 1px 1px rgba(255, 255, 255, 0.18), inset 0 -2px 4px rgba(0, 0, 0, 0.6)",
            }}
          >
            <div className="w-12 h-12 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-400 flex items-center justify-center shrink-0 shadow-[0_0_18px_rgba(168,85,247,0.22),inset_0_1px_2px_rgba(255,255,255,0.2)]">
              <Scale className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-white">
                Proportional Dispute Arbitration
              </h3>
              <p className="text-xs sm:text-sm text-zinc-400 mt-1 leading-relaxed">
                Any party can freeze a disputed milestone. The agreed Arbiter
                splits funds by basis points, charging their fee only on
                disputes.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 7. Client & Freelancer Testimonials */}
      <div id="testimonials" className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-semibold text-white mt-1">
              What Clients &amp; Freelancers Say
            </h2>
            <div className="text-xs font-mono mt-2  tracking-wider text-white">
              # Trusted by Web3 Builders &amp; Teams
            </div>
          </div>

         <div className="inline-flex items-center gap-1 p-1 rounded-full bg-surface/90 backdrop-blur-md border border-white/10 shadow-inner text-xs self-start">
            {(
              [
                { key: "all", label: "All Reviews" },
                { key: "freelancers", label: "Freelancers" },
                { key: "clients", label: "Clients" },
              ] as const
            ).map((tab) => {
              const isActive = testimonialFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setTestimonialFilter(tab.key)}
                  className={`relative px-3.5 py-1.5 rounded-full font-medium transition-colors duration-200 cursor-pointer active:scale-95 ${
                    isActive
                      ? "text-obsidian font-semibold"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="testimonialFilterPill"
                      transition={{
                        type: "spring",
                        stiffness: 500,
                        damping: 35,
                      }}
                      className="absolute inset-0 rounded-full bg-white shadow-[0_2px_10px_rgba(255,255,255,0.2)]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Desktop: Card-by-Card Step Carousel (Slides 1 card left every 3 seconds) */}
        <div
          onMouseEnter={() => setIsDesktopTestimonialPaused(true)}
          onMouseLeave={() => setIsDesktopTestimonialPaused(false)}
          className="hidden sm:block relative w-full overflow-hidden py-3 select-none"
        >
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 py-2">
            <AnimatePresence mode="popLayout" initial={false}>
              {[0, 1, 2].map((offset) => {
                const seqIdx = desktopTestimonialStep + offset;
                const item =
                  filteredTestimonials[seqIdx % filteredTestimonials.length];
                return (
                  <motion.div
                    key={`${testimonialFilter}-desk-${seqIdx}`}
                    layout
                    initial={{ opacity: 0, x: 96 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -96 }}
                    transition={{
                      duration: 0.55,
                      ease: EASE_OUT,
                    }}
                    className="h-full"
                  >
                    {renderTestimonialCard(item)}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>

        {/* Mobile: 3-Card Column Stacked Top-to-Bottom with Linear Leftward Cascade */}
        <div className="sm:hidden flex flex-col gap-4 overflow-hidden py-1 select-none">
          {[0, 1, 2].map((slotIdx) => {
            const stepCount = mobileTestimonialSteps[slotIdx];
            const item =
              filteredTestimonials[
                (slotIdx + stepCount) % filteredTestimonials.length
              ];
            return (
              <div key={`slot-wrap-${slotIdx}`} className="relative overflow-hidden">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`${testimonialFilter}-mob-${slotIdx}-${stepCount}`}
                    initial={{ opacity: 0, x: 72 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -72 }}
                    transition={{
                      duration: 0.34,
                      ease: EASE_OUT,
                    }}
                  >
                    {renderTestimonialCard(item)}
                  </motion.div>
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>

      {/* 8. On-Chain Contract Registry & Live Chart (Simplified Cyan-Blue Theme) */}
      <div
        id="contracts"
        className="relative overflow-hidden rounded-3xl sm:rounded-[32px] border border-cyan-500/25 bg-[#080a14] p-4 sm:p-8 lg:p-10 shadow-2xl space-y-5 sm:space-y-6"
      >
        {/* Dynamic Floating Ambient Cyan/Blue Glow (Organically drifting around) */}
        <motion.div
          className="pointer-events-none absolute -right-20 -top-20 w-[420px] h-[420px] rounded-full bg-gradient-to-br from-cyan-500/22 via-blue-500/18 to-teal-500/10 blur-3xl"
          animate={{
            x: [0, 55, -45, 35, -25, 0],
            y: [0, -45, 50, -35, 40, 0],
            scale: [1, 1.22, 0.92, 1.15, 0.96, 1],
            opacity: [0.75, 1, 0.65, 0.95, 0.7, 0.75],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            repeatType: "mirror",
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="pointer-events-none absolute -left-20 -bottom-20 w-[380px] h-[380px] rounded-full bg-gradient-to-tr from-blue-600/20 via-cyan-500/16 to-sky-400/10 blur-3xl"
          animate={{
            x: [0, -50, 45, -30, 55, 0],
            y: [0, 45, -40, 45, -25, 0],
            scale: [1, 0.92, 1.18, 0.95, 1.12, 1],
            opacity: [0.65, 0.9, 0.55, 0.95, 0.6, 0.65],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            repeatType: "mirror",
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="pointer-events-none absolute top-1/2 left-1/2 w-64 h-64 rounded-full bg-cyan-400/10 blur-3xl"
          animate={{
            x: ["-50%", "-30%", "-65%", "-40%", "-50%"],
            y: ["-50%", "-65%", "-35%", "-60%", "-50%"],
            scale: [0.85, 1.2, 0.9, 1.15, 0.85],
            opacity: [0.3, 0.65, 0.25, 0.55, 0.3],
          }}
          transition={{
            duration: 18,
            repeat: Infinity,
            repeatType: "mirror",
            ease: "easeInOut",
          }}
        />

        {/* Top Header: Title + Subtitle + Timeframe Selector */}
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
          
            <h2 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
              On-Chain Contract Registry
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl">
              All escrowed funds are held deterministically by verified smart contracts  with 6-decimal ERC-20 precision.
            </p>
          </div>

         {/* Clean Timeframe Selector */}
          <div className="inline-flex items-center gap-1 self-start md:self-center p-1 rounded-xl bg-white/[0.04] backdrop-blur-md border border-cyan-500/20 shadow-inner text-xs font-mono">
            {(["7D", "30D", "ALL"] as const).map((tf) => {
              const isActive = registryTimeframe === tf;
              return (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setRegistryTimeframe(tf)}
                  className={`relative px-3 py-1.5 rounded-lg transition-colors duration-200 cursor-pointer active:scale-95 ${
                    isActive
                      ? "text-cyan-200 font-semibold"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="registryTimeframePill"
                      transition={{
                        type: "spring",
                        stiffness: 500,
                        damping: 35,
                      }}
                      className="absolute inset-0 rounded-lg bg-cyan-500/20 border border-cyan-400/40 shadow-[0_0_12px_rgba(6,182,212,0.25)]"
                    />
                  )}
                  <span className="relative z-10">{tf}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Integrated Simple Cyan-Blue Chart Card with Per-Part Prices */}
        <div className="relative z-10 rounded-2xl bg-[#0b0e18]/90 border border-cyan-500/20 p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              <span className="text-zinc-300">Escrow Volume Growth:</span>
              <span className="text-cyan-400 font-bold text-sm sm:text-base">
                {activeHoveredPoint ? activeHoveredPoint.volumeFmt : "$128,500"} USDC
              </span>
            </div>
            {activeHoveredPoint && (
              <div className="flex items-center gap-2 text-zinc-400 text-[11px]">
                <span className="px-2 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 font-semibold">
                  {activeHoveredPoint.label}: {activeHoveredPoint.sublabel}
                </span>
                <span>&bull;</span>
                <span>{activeHoveredPoint.txCount} tranches settled</span>
              </div>
            )}
          </div>

          {/* Responsive Chart Wrapper: keeps proportions crisp without squishing circles/labels */}
          <div className="w-full overflow-x-auto sm:overflow-visible pb-1">
            <div
              className="relative min-w-[560px] sm:min-w-0 w-full h-52 sm:h-60 select-none"
              onMouseLeave={() => setHoveredPointIdx(null)}
            >
              {/* SVG Layer strictly for grid lines, area fill & smooth curve */}
              <svg
                className="w-full h-full overflow-visible"
                viewBox="0 0 800 180"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="cyanBlueAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.32" />
                    <stop offset="70%" stopColor="#3b82f6" stopOpacity="0.08" />
                    <stop offset="100%" stopColor="#080a14" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="cyanBlueStrokeGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="50%" stopColor="#06b6d4" />
                    <stop offset="100%" stopColor="#60a5fa" />
                  </linearGradient>
                </defs>

                {/* Grid lines */}
                {[0.25, 0.6, 0.95].map((ratio, idx) => {
                  const y = 180 - 24 - ratio * (180 - 48);
                  return (
                    <line
                      key={idx}
                      x1={35}
                      y1={y}
                      x2={765}
                      y2={y}
                      stroke="rgba(6, 182, 212, 0.1)"
                      strokeDasharray="4 4"
                      vectorEffect="non-scaling-stroke"
                    />
                  );
                })}

                {/* Area path */}
                <motion.path
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.45 }}
                  d={chartAreaPath}
                  fill="url(#cyanBlueAreaGrad)"
                />

                {/* Smooth continuous stroke path looping left-to-right draw sweep */}
                <motion.path
                  key={`line-${registryTimeframe}`}
                  initial={{ pathLength: 0, opacity: 0.4 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 1.4, ease: EASE_OUT }}
                  d={chartLinePath}
                  fill="none"
                  stroke="url(#cyanBlueStrokeGrad)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>

              {/* Crisp HTML/CSS Overlay for Circles, Value Pills & Labels (Never distorts or squishes) */}
              {chartPoints.map((pt, idx) => {
                const leftPct = (pt.x / 800) * 100;
                const topPct = (pt.y / 180) * 100;
                const isCurrentActive = currentChartIdx === idx;

                return (
                  <button
                    key={idx}
                    type="button"
                    onMouseEnter={() => setHoveredPointIdx(idx)}
                    onClick={() => setHoveredPointIdx(idx)}
                    aria-label={`${pt.label}: ${pt.volumeFmt}`}
                    style={{ left: `${leftPct}%` }}
                    className="group absolute inset-y-0 -translate-x-1/2 w-14 flex flex-col items-center cursor-pointer focus:outline-none"
                  >
                    {/* Vertical Dashed Guide Line (smoothly glides left-to-right) */}
                    {isCurrentActive && (
                      <motion.div
                        layoutId="registryActiveGuideLine"
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        className="pointer-events-none absolute top-3 bottom-6 w-px border-l border-dashed border-cyan-400/50"
                      />
                    )}

                    {/* Price Pill Above Point */}
                    <motion.div
                      style={{ top: `max(4px, calc(${topPct}% - 32px))` }}
                      animate={{
                        scale: isCurrentActive ? 1.06 : 1,
                        y: isCurrentActive ? -2 : 0,
                      }}
                      transition={{ duration: 0.3, ease: EASE_OUT }}
                      className={`pointer-events-none absolute px-2 py-0.5 rounded-md font-mono text-[10px] font-bold whitespace-nowrap border transition-colors duration-300 ${
                        isCurrentActive
                          ? "bg-cyan-400 text-[#080a14] border-sky-300 shadow-[0_0_16px_rgba(6,182,212,0.45)]"
                          : "bg-[#080a14]/95 text-sky-100 border-cyan-500/35"
                      }`}
                    >
                      {pt.volumeFmt}
                    </motion.div>

                    {/* Crisp Circular Node */}
                    <div
                      style={{ top: `${topPct}%` }}
                      className="pointer-events-none absolute -translate-y-1/2 flex items-center justify-center"
                    >
                      {isCurrentActive && (
                        <motion.span
                          layoutId="registryActiveNodeHalo"
                          transition={{ type: "spring", stiffness: 320, damping: 28 }}
                          className="absolute w-6 h-6 rounded-full bg-cyan-400/25 blur-[2px]"
                        />
                      )}
                      <span
                        className={`relative rounded-full bg-[#080a14] transition-all duration-300 ${
                          isCurrentActive
                            ? "w-3.5 h-3.5 border-[2.5px] border-sky-300 shadow-[0_0_12px_rgba(56,189,248,0.8)]"
                            : "w-2.5 h-2.5 border-2 border-cyan-500"
                        }`}
                      />
                    </div>

                    {/* Bottom Day / Axis Label */}
                    <span
                      className={`pointer-events-none absolute bottom-0 font-mono text-[11px] whitespace-nowrap transition-colors duration-300 ${
                        isCurrentActive
                          ? "text-white font-semibold"
                          : "text-white/45"
                      }`}
                    >
                      {pt.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

     
        </div>

        {/* Clean Contract Cards (Side-by-Side) */}
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* MockUSDC Card */}
          <div className="rounded-xl bg-[#0b0e18]/80 border border-cyan-500/20 hover:border-cyan-500/40 p-3.5 flex items-center justify-between gap-3 transition">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-cyan-500/10 border border-cyan-500/25 flex items-center justify-center shrink-0">
                <TokenUSDC variant="branded" size={20} />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] font-mono uppercase text-cyan-400">MockUSDC (mUSDC)</div>
                <div className="text-xs font-mono text-zinc-200 truncate mt-0.5">
                  {APP_CONFIG.mockUsdcAddress ? shortAddr(APP_CONFIG.mockUsdcAddress) : "Pending Config"}
                </div>
              </div>
            </div>
            {APP_CONFIG.mockUsdcAddress && (
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => copyContract(APP_CONFIG.mockUsdcAddress!, "MockUSDC")}
                  className="p-1.5 rounded-lg hover:bg-cyan-500/15 text-zinc-400 hover:text-cyan-300 transition cursor-pointer"
                  title="Copy address"
                >
                  {copiedContract === "MockUSDC" ? (
                    <Check className="w-3.5 h-3.5 text-cyan-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
                <a
                  href={`${APP_CONFIG.explorerBase}/address/${APP_CONFIG.mockUsdcAddress}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-lg hover:bg-cyan-500/15 text-zinc-400 hover:text-cyan-300 transition"
                  title="View on BaseScan"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>

          {/* MilestoneEscrow Card */}
          <div className="rounded-xl bg-[#0b0e18]/80 border border-cyan-500/20 hover:border-cyan-500/40 p-3.5 flex items-center justify-between gap-3 transition">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-cyan-500/10 border border-cyan-500/25 flex items-center justify-center shrink-0">
                <NetworkSepolia variant="branded" size={20} />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] font-mono uppercase text-cyan-400">MilestoneEscrow</div>
                <div className="text-xs font-mono text-zinc-200 truncate mt-0.5">
                  {APP_CONFIG.escrowAddress ? shortAddr(APP_CONFIG.escrowAddress) : "Pending Config"}
                </div>
              </div>
            </div>
            {APP_CONFIG.escrowAddress && (
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => copyContract(APP_CONFIG.escrowAddress!, "MilestoneEscrow")}
                  className="p-1.5 rounded-lg hover:bg-cyan-500/15 text-zinc-400 hover:text-cyan-300 transition cursor-pointer"
                  title="Copy address"
                >
                  {copiedContract === "MilestoneEscrow" ? (
                    <Check className="w-3.5 h-3.5 text-cyan-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
                <a
                  href={`${APP_CONFIG.explorerBase}/address/${APP_CONFIG.escrowAddress}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-lg hover:bg-cyan-500/15 text-zinc-400 hover:text-cyan-300 transition"
                  title="View on BaseScan"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 9. Final High-Contrast Dark CTA Banner - Interactive & Cyan Theme */}
      <div
        id="get-started"
        className="relative overflow-hidden rounded-[32px] border border-cyan-500/25 bg-[#080a10] p-6 sm:p-10 lg:p-12 shadow-2xl"
      >
        {/* Ambient Cyan/Emerald Glow on Right Side */}
        <div className="pointer-events-none absolute -right-20 top-1/2 -translate-y-1/2 w-[420px] h-[420px] rounded-full bg-gradient-to-br from-cyan-500/18 via-teal-500/14 to-emerald-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -left-20 -top-20 w-80 h-80 rounded-full bg-cyan-500/10 blur-3xl" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Heading, Description, CTA Button, Platform Badges */}
          <div className="lg:col-span-7 space-y-6 text-left">
           

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white leading-[1.15]">
              New Way to Manage{" "}
              <span className="block bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 bg-clip-text text-2xl md:text-3xl text-transparent drop-shadow-[0_0_25px_rgba(6,182,212,0.3)]">
                Contracts On-Chain
              </span>
            </h2>

            <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-lg">
              Experience non-custodial milestone escrows that are simple,
              secure, and flexible directly from your Web3 wallet on Base. Try
              the live interactive payout preview on the phone!
            </p>

            {/* Glowing Cyan CTA Button styled matching floating widget */}
            <div className="pt-1">
              {env.isConnected ? (
                <Link
                  to="/create"
                  className="group cursor-pointer rounded-full bg-[#0D0D0D] p-[5px] transition-all duration-300 hover:scale-[1.02] active:scale-[0.99] select-none inline-flex"
                  style={{ boxShadow: FLOATING_OUTER_BEZEL_SHADOW }}
                >
                  <span
                    className="flex min-w-[210px] h-12 justify-center items-center gap-3 rounded-full bg-gradient-to-r from-[#077A65] via-[#098C76] to-[#0A8884] px-6 text-white text-sm sm:text-base font-semibold transition-[filter] duration-200 group-hover:brightness-110"
                    style={{ boxShadow: FLOATING_CYAN_PILL_INSET_SHADOW }}
                  >
                    <span>Create Escrow Now!</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                </Link>
              ) : (
               <button
  type="button"
  onClick={() => openConnectModal?.()}
  className="group cursor-pointer rounded-full bg-[#0D0D0D] p-[5px] transition-all duration-300 hover:scale-[1.02] active:scale-[0.99] select-none inline-flex"
  style={{ boxShadow: FLOATING_OUTER_BEZEL_SHADOW }}
>
  <style>{`
    @keyframes connect-pill-shine {
      0% { transform: translateX(-160%) skewX(-25deg); }
      48%, 100% { transform: translateX(360%) skewX(-25deg); }
    }
  `}</style>

  <span
    className="relative overflow-hidden flex min-w-[220px] h-12 justify-center items-center gap-3 rounded-full bg-gradient-to-r from-[#077A65] via-[#098C76] to-[#0A8884] px-6 text-white text-sm sm:text-base font-semibold transition-[filter] duration-200 group-hover:brightness-110"
    style={{ boxShadow: FLOATING_CYAN_PILL_INSET_SHADOW }}
  >
    {/* Efek silau looping */}
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 left-0 w-[45%]"
      style={{
        background:
          "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.08) 25%, rgba(255,255,255,0.38) 50%, rgba(255,255,255,0.08) 75%, transparent 100%)",
        animation: "connect-pill-shine 3.2s ease-in-out infinite",
      }}
    />

    <Wallet className="relative z-10 w-4 h-4" />
    <span className="relative z-10">Connect Wallet Now!</span>
  </span>
</button>
              )}
            </div>

            {/* Badges: NETWORK Base Sepolia, SETTLEMENT USDC & USDT, PROTOCOL */}
<div className="pt-2 grid grid-cols-2 sm:flex sm:flex-wrap items-stretch sm:items-center gap-2 sm:gap-3">
  {/* Badge 1: NETWORK */}
  <div className="px-3 sm:px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-cyan-500/30 transition flex items-center gap-2.5 sm:gap-3 min-w-0">
    <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shrink-0">
      <NetworkSepolia variant="branded" size={20} />
    </div>
    <div className="min-w-0">
      <div className="text-[9px] sm:text-[10px] font-mono text-zinc-400 uppercase tracking-wider leading-tight">
        NETWORK
      </div>
      <div className="text-[11px] sm:text-xs font-semibold text-white truncate">
        Base Sepolia
      </div>
    </div>
  </div>

  {/* Badge 2: CURRENCY */}
  <div className="px-3 sm:px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-blue-500/30 transition flex items-center gap-2.5 sm:gap-3 min-w-0">
    <div className="h-8 px-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center -space-x-1.5 shrink-0">
      <TokenUSDC variant="branded" size={18} />
      <TokenUSDT variant="branded" size={18} />
    </div>
    <div className="min-w-0">
      <div className="text-[9px] sm:text-[10px] font-mono text-zinc-400 uppercase tracking-wider leading-tight">
        CURRENCY
      </div>
      <div className="text-[11px] sm:text-xs font-semibold text-white truncate">
        USDC &bull; USDT
      </div>
    </div>
  </div>

  {/* Badge 3: PROTOCOL */}
  <div className="col-span-2 sm:col-span-1 px-3 sm:px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-emerald-500/30 transition flex items-center gap-2.5 sm:gap-3 min-w-0">
    <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
      <ShieldCheck className="w-4 h-4" />
    </div>
    <div className="min-w-0">
      <div className="text-[9px] sm:text-[10px] font-mono text-zinc-400 uppercase tracking-wider leading-tight">
        PROTOCOL
      </div>
      <div className="text-[11px] sm:text-xs font-semibold text-white truncate">
        Non-Custodial
      </div>
    </div>
  </div>
</div>
          </div>

        {/* Right Column: Interactive Smartphone Mockup */}
<div className="lg:col-span-5 flex justify-center lg:justify-end">
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    whileHover={{ y: -8, rotateY: -2, rotateX: 2 }}
    transition={{ type: "spring", stiffness: 260, damping: 22 }}
    style={{ transformStyle: "preserve-3d" }}
    className="relative w-full max-w-[295px] sm:max-w-[315px] select-none group"
  >
    {/* Ambient Backlight Glow */}
    <div className="absolute -inset-2 rounded-[52px] bg-gradient-to-tr from-cyan-500/20 via-emerald-500/10 to-blue-500/20 blur-2xl opacity-75 group-hover:opacity-100 transition duration-500 pointer-events-none" />

    {/* Hardware Side Buttons (Left: Action + Volume) */}
    <div className="absolute -left-[3px] top-24 w-[3px] h-6 bg-zinc-700 rounded-l-sm" />
    <div className="absolute -left-[3px] top-34 w-[3px] h-10 bg-zinc-700 rounded-l-sm" />
    <div className="absolute -left-[3px] top-46 w-[3px] h-10 bg-zinc-700 rounded-l-sm" />
    {/* Hardware Side Button (Right: Power) */}
    <div className="absolute -right-[3px] top-36 w-[3px] h-14 bg-zinc-700 rounded-r-sm" />

    {/* Outer Titanium Metallic Frame */}
    <div className="relative rounded-[46px] p-[3px] bg-gradient-to-b from-zinc-600 via-zinc-800 to-zinc-700 shadow-[0_30px_70px_-15px_rgba(0,0,0,0.95)]">
      {/* Inner Black Glass Bezel */}
      <div className="relative rounded-[43px] bg-[#05070b] p-3 border-[4px] border-black overflow-hidden">
        {/* Subtle Glass Screen Reflection */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.02] to-white/[0.06] z-20" />

        {/* iOS Status Bar + Morphing Dynamic Island */}
        <div className="relative z-10 flex items-center justify-between text-[10px] font-semibold text-zinc-300 px-2 pt-0.5 mb-3">
          <span className="tracking-tight">9:41</span>

          {/* Dynamic Island */}
          <motion.div
            layout
            transition={{ type: "spring", stiffness: 400, damping: 28 }}
            className={`h-5 bg-black rounded-full border border-white/10 flex items-center justify-between px-2 shadow-inner ${
              phoneWithdrawStatus !== "idle" ? "w-32" : "w-24"
            }`}
          >
            {phoneWithdrawStatus === "processing" ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-1.5 w-full justify-center text-[8px] font-mono text-cyan-300"
              >
                <RefreshCw className="w-2.5 h-2.5 animate-spin text-cyan-400" />
                <span>Base Tx...</span>
              </motion.div>
            ) : phoneWithdrawStatus === "claimed" ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-1 w-full justify-center text-[8px] font-mono text-emerald-400"
              >
                <Check className="w-2.5 h-2.5" />
                <span>USDC Sent</span>
              </motion.div>
            ) : (
              <>
                <div className="w-2 h-2 rounded-full bg-zinc-900 border border-zinc-700/60" />
                <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_6px_rgba(6,182,212,0.9)]" />
              </>
            )}
          </motion.div>

          {/* Signal & Battery */}
          <div className="flex items-center gap-1 text-zinc-300">
            <Wifi className="w-3 h-3" />
            <div className="w-4 h-2 rounded-[3px] border border-zinc-400/70 p-[1px] flex items-center">
              <div className="w-full h-full bg-emerald-400 rounded-[1px]" />
            </div>
          </div>
        </div>

        {/* App Sub-Header */}
        <div className="flex items-center justify-between px-1 mb-2.5">
          <span className="text-[10px] font-mono text-zinc-500">
            payseal.fi/escrow
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 text-[9px] font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping inline-block" />
            <span>Live Demo</span>
          </span>
        </div>

        {/* Interactive Milestone Filter Tabs with Sliding Pill */}
        <div className="relative flex rounded-xl bg-white/[0.04] p-1 border border-white/10 mb-2.5">
          {(["all", "m1", "m2"] as const).map((tab) => {
            const isActive = activePhoneTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => handleManualTabChange(tab)}
                className={`relative flex-1 py-1.5 rounded-lg text-[9px] font-medium transition-colors cursor-pointer z-10 ${
                  isActive ? "text-cyan-200" : "text-zinc-400 hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="phoneTabActivePill"
                    transition={{ type: "spring", stiffness: 380, damping: 28 }}
                    className="absolute inset-0 rounded-lg bg-cyan-500/20 border border-cyan-500/40 shadow-[0_0_12px_rgba(6,182,212,0.2)] -z-10"
                  />
                )}
                {tab === "all"
                  ? "All ($8.3k)"
                  : tab === "m1"
                    ? "M1 ($3.5k)"
                    : "M2 ($4.8k)"}
              </button>
            );
          })}
        </div>

        {/* Balance Card with Animated Number & Interactive Payout Button */}
        <div className="rounded-2xl bg-gradient-to-b from-white/[0.06] to-white/[0.02] border border-white/10 p-3 space-y-2.5 mb-2.5 shadow-inner">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-zinc-400">
              {activePhoneTab === "all"
                ? "Total Available Escrow"
                : activePhoneTab === "m1"
                  ? "Milestone #1 Escrow"
                  : "Milestone #2 Escrow"}
            </span>
            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              +98.5% Net
            </span>
          </div>

          <div className="text-xl font-bold font-mono text-white tracking-tight flex items-center justify-between h-7">
            <span className="inline-flex items-center gap-1.5">
              <TokenUSDC variant="branded" size={19} />
              <AnimatePresence mode="wait">
                <motion.span
                  key={`${activePhoneTab}-${phoneWithdrawStatus}`}
                  initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
                  transition={{ duration: 0.2 }}
                >
                  {phoneWithdrawStatus === "claimed"
                    ? "$0.00"
                    : activePhoneTab === "all"
                      ? "$8,350.00"
                      : activePhoneTab === "m1"
                        ? "$3,500.00"
                        : "$4,850.00"}
                </motion.span>
              </AnimatePresence>
            </span>

            <AnimatePresence>
              {phoneWithdrawStatus === "claimed" && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.7 }}
                  className="text-[10px] font-sans font-medium text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/25"
                >
                  ✓ Settled
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          {/* Interactive Clickable Withdraw Button */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={handlePhoneWithdraw}
            disabled={phoneWithdrawStatus === "processing"}
            className="group/btn w-full cursor-pointer rounded-full bg-[#0D0D0D] p-[3.5px] transition-all duration-300 hover:scale-[1.015] select-none block"
            style={{ boxShadow: FLOATING_OUTER_BEZEL_SHADOW }}
          >
            <span
              className={`flex w-full h-9 justify-center items-center gap-1.5 rounded-full px-3 text-white text-[11px] font-medium transition-all duration-300 ${
                phoneWithdrawStatus === "claimed"
                  ? "bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600"
                  : phoneWithdrawStatus === "processing"
                    ? "bg-gradient-to-r from-[#077A65]/80 via-[#098C76]/80 to-[#0A8884]/80"
                    : "bg-gradient-to-r from-[#077A65] via-[#098C76] to-[#0A8884] group-hover/btn:brightness-110"
              }`}
              style={{ boxShadow: FLOATING_CYAN_PILL_INSET_SHADOW }}
            >
              {phoneWithdrawStatus === "processing" ? (
                <>
                  <RefreshCw className="w-3 h-3 animate-spin text-cyan-200" />
                  <span>Settling on Base...</span>
                </>
              ) : phoneWithdrawStatus === "claimed" ? (
                <span
                  className="inline-flex items-center gap-1.5"
                  onClick={handleResetPhone}
                >
                  <Check className="w-3.5 h-3.5 text-white" />
                  <span>Payout Claimed (Reset)</span>
                </span>
              ) : (
                <>
                  <span>Tap to Test Withdraw</span>
                  <ArrowRight className="w-3 h-3 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
                </>
              )}
            </span>
          </motion.button>
        </div>

        {/* Mini Stats Grid */}
        <div className="grid grid-cols-2 gap-2 mb-2.5 text-[10px]">
          <div className="rounded-xl bg-white/[0.03] border border-white/10 p-2.5">
            <div className="text-zinc-500 text-[9px]">Total Earned</div>
            <div className="font-semibold font-mono text-white mt-0.5">
              $24,000.00
            </div>
          </div>
          <div className="rounded-xl bg-white/[0.03] border border-white/10 p-2.5">
            <div className="text-zinc-500 text-[9px]">Fee Savings</div>
            <div className="font-semibold font-mono text-cyan-400 mt-0.5">
              $4,440.00
            </div>
          </div>
        </div>

        {/* Active Milestone Status Box */}
        <motion.div
          key={activePhoneTab}
          initial={{ opacity: 0.6, y: 3 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="rounded-xl bg-white/[0.03] border border-white/10 p-2.5 flex items-center justify-between text-[10px]"
        >
          <div>
            <div className="font-medium text-white text-[11px]">
              {activePhoneTab === "m1"
                ? "Milestone #1 Approved"
                : "Milestone #2 Locked"}
            </div>
            <div className="text-zinc-400 text-[9px]">
              7-Day Safety Hatch Active
            </div>
          </div>
          <span className="text-cyan-400 font-mono text-[11px] inline-flex items-center gap-1 bg-cyan-500/10 px-2 py-1 rounded-lg border border-cyan-500/20">
            <TokenUSDC variant="branded" size={13} />
            <span>
              {activePhoneTab === "m1" ? "3,500 USDC" : "4,850 USDC"}
            </span>
          </span>
        </motion.div>

        {/* iOS Bottom Home Indicator */}
        <div className="w-24 h-1 bg-white/30 rounded-full mx-auto mt-3.5" />
      </div>
    </div>
  </motion.div>
</div>
        </div>
      </div>

      {/* 10. Frequently Asked Questions (Positioned above Footer with Bottom Transparency) */}
      <div
        id="faq"
        className="relative rounded-[32px] border border-white/10 bg-gradient-to-b from-[#0c0d12] via-[#0c0d12]/80 to-transparent p-6 sm:p-10 lg:p-14 overflow-clip border-b-0 [mask-image:linear-gradient(to_bottom,black_75%,rgba(0,0,0,0.5)_90%,transparent_100%)] mt-8"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          {/* Left Column: Pill, Heading with downward fade, and Button */}
          <div className="lg:col-span-5 space-y-3 lg:sticky lg:top-24">

            <div className="inline-flex items-center  text-[14px] font-mono text-white shadow-inner">
              # Frequently Asked Questions
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white leading-[1.12] flex gap-2">
              Are you confused?
            </h2>

            <p className="text-[13px] mt-8 text-zinc-400 leading-relaxed max-w-lg">
              Everything you need to know about non-custodial USDC milestones,
             <br /> the 7-day safety hatch, dispute resolution, and private wallet
              verification.
            </p>
          </div>

          {/* Right Column: Accordion list with progressive transparency towards bottom */}
          <div className="lg:col-span-7 space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              // Progressive transparency towards bottom: item 0 has highest background opacity, bottom item is almost transparent
              const bgOpacity = Math.max(0.015, 0.08 - idx * 0.013);
              const borderOpacity = Math.max(0.02, 0.12 - idx * 0.02);

              return (
                <div
                  key={item.q}
                  style={{
                    backgroundColor: isOpen
                      ? "rgba(255, 255, 255, 0.08)"
                      : `rgba(255, 255, 255, ${bgOpacity})`,
                    borderColor: isOpen
                      ? "rgba(16, 185, 129, 0.4)"
                      : `rgba(255, 255, 255, ${borderOpacity})`,
                  }}
                  className={`rounded-2xl border transition-all duration-200 ${
                    isOpen
                      ? "shadow-lg shadow-black/40"
                      : "hover:border-white/20"
                  }`}
                >
                 <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-5 py-4 sm:py-4.5 flex items-center justify-between gap-4 text-left cursor-pointer group"
                  >
                    <span className="text-sm sm:text-base font-semibold text-white group-hover:text-zinc-200 transition-colors">
                      {item.q}
                    </span>
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-all duration-500 ${
                        isOpen
                          ? "bg-white/15 text-white"
                          : "bg-white/10 text-zinc-400 group-hover:text-white group-hover:bg-white/15"
                      }`}
                    >
                      <span className="relative w-3.5 h-3.5 flex items-center justify-center">
                        {/* Garis Horizontal */}
                        <span
                          className={`absolute w-3.5 h-[1.5px] bg-current rounded-full transition-transform duration-500 ease-in-out ${
                            isOpen ? "rotate-180" : "rotate-0"
                          }`}
                        />
                        {/* Garis Vertikal (muter & fade out pelan jadi minus) */}
                        <span
                          className={`absolute w-[1.5px] h-3.5 bg-current rounded-full transition-all duration-500 ease-in-out ${
                            isOpen
                              ? "rotate-90 opacity-0 scale-50"
                              : "rotate-0 opacity-100 scale-100"
                          }`}
                        />
                      </span>
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22, ease: EASE_OUT }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 text-xs sm:text-sm text-zinc-400 leading-relaxed border-t border-white/5 pt-3">
                          {item.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
