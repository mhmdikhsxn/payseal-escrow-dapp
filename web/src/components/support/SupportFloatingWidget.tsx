import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  Eye,
  FileText,
  Headphones,
  MessageCircle,
  RotateCcw,
  Send,
  User,
  Video,
  Wallet,
  X,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';

interface FAQCategory {
  id: string;
  title: string;
  subtitle: string;
  icon: typeof Video;
  detailTitle: string;
  steps: string[];
  tips: string;
  keywords: string[];
  directAnswer: string;
}

const FAQ_TOPICS: FAQCategory[] = [
  {
    id: 'contract',
    title: 'Contracts & Escrow Milestones',
    subtitle: 'Contract creation, USDC escrow funding, or releasing funds',
    icon: Video,
    detailTitle: 'Contracts & Escrow Milestones Guide',
    steps: [
      'Click "Create Contract" in the navigation bar to start drafting your project agreement.',
      'Specify deliverables, deadlines, and budget allocations per milestone in USDC.',
      'Share the private escrow link with your client to review and fund on-chain on Base.',
      'Funds are locked securely in a non-custodial smart contract (MilestoneEscrow.sol) and cannot be unilaterally withdrawn.',
    ],
    tips: 'Clients do not need KYC or an account sign-up to deposit USDC into the escrow contract.',
    keywords: [
      'contract',
      'milestone',
      'create',
      'draft',
      'deposit',
      'lock',
      'escrow',
      'project',
      'agreement',
      'fund',
      'kontrak',
      'buat',
    ],
    directAnswer:
      'Contracts & Milestones: Every agreement is deployed non-custodially on the Base network. Clients lock USDC per milestone before work begins. Funds remain secure in the smart contract and release automatically once deliverables are approved.',
  },
  {
    id: 'payout',
    title: 'Payouts & Fund Withdrawal',
    subtitle: 'Instant settlement, claiming funds, transfer steps',
    icon: Wallet,
    detailTitle: 'USDC Payout & Settlement Guide',
    steps: [
      'Once deliverables are approved (or the 7-day review window elapses), milestone status switches to "Approved".',
      'The smart contract executes an instant on-chain transfer directly to your connected wallet address.',
      'Ensure your Web3 wallet (MetaMask / Coinbase / Rabby) is connected to Base Sepolia.',
      'Check your USDC balance. Funds arrive in ~2 seconds with zero 14-day clearance delays.',
    ],
    tips: 'Payseal charges only a flat 1.5% protocol fee, so you keep 98.5% of what you earn.',
    keywords: [
      'payout',
      'withdraw',
      'claim',
      'earnings',
      'funds',
      'balance',
      'transfer',
      'wallet',
      'money',
      'receive',
      'cair',
      'saldo',
    ],
    directAnswer:
      'Payouts & Earnings: Once deliverables are accepted (or the 7-day auto-release timer completes), funds settle to your Base wallet in seconds. No 14-day holds or delayed clearances.',
  },
  {
    id: 'ghosting',
    title: '7-Day Safety Hatch & Disputes',
    subtitle: 'Anti-ghosting protection, deliverable review, arbitration',
    icon: Eye,
    detailTitle: '7-Day Safety Hatch & Dispute Resolution',
    steps: [
      'Submitting deliverables logs a cryptographic SHA-256 proof on Base and triggers a 7-day review timer.',
      'If the client becomes unresponsive (ghosting) for 7 consecutive days, the smart contract unlocks the auto-claim hatch.',
      'The freelancer can claim 100% of the milestone funds directly on-chain without client permission.',
      'In case of disagreement, either party can initiate a Dispute for neutral arbiter resolution.',
    ],
    tips: 'This mechanism is enforced 100% by decentralized smart contract code, safeguarding freelancers from non-responsive clients.',
    keywords: [
      'safety hatch',
      'ghosting',
      'dispute',
      'timer',
      '7 days',
      'auto release',
      'arbitration',
      'unresponsive',
      'review',
      'kabur',
      'sengketa',
    ],
    directAnswer:
      'The 7-Day Safety Hatch protects you against client ghosting. After submitting your deliverable, if the client does not respond within 7 days (168 hours), you can immediately claim the milestone funds on-chain.',
  },
  {
    id: 'account',
    title: 'Account & Web3 Wallet',
    subtitle: 'Wallet sign-in, account settings, identity keys',
    icon: User,
    detailTitle: 'Account & Web3 Wallet Management',
    steps: [
      'Payseal does not require passwords or traditional email registrations.',
      'Your identity is your public crypto wallet address (Ethereum/Base address).',
      'Actions are authenticated via secure cryptographic signatures (EIP-191 wallet sign).',
      'To switch accounts, simply switch active accounts in your wallet extension and reconnect.',
    ],
    tips: 'Always safeguard your private keys and recovery phrase; never share them with anyone.',
    keywords: [
      'account',
      'login',
      'wallet',
      'connect',
      'metamask',
      'address',
      'eip-191',
      'keys',
      'profile',
      'akun',
      'daftar',
    ],
    directAnswer:
      'Account & Sign-in: Payseal uses Web3 Wallet Authentication (EIP-191). Connect your preferred wallet (MetaMask, Coinbase Wallet, Rabby) to manage and monitor your escrow contracts.',
  },
  {
    id: 'fees',
    title: 'Platform & Gas Fees',
    subtitle: '1.5% protocol fee, Base L2 gas costs, savings',
    icon: Wallet,
    detailTitle: 'Payseal Fee Structure & Base Gas Costs',
    steps: [
      'Freelancers pay a minimal 1.5% protocol fee on gross milestone amounts.',
      'Clients pay only a 1.0% escrow creation fee when funding milestones.',
      'The Base network features ultra-low transaction (gas) fees, averaging less than $0.05 per call.',
      'No hidden charges, currency conversion penalties, or withdrawal fees.',
    ],
    tips: 'Compared to Upwork (15%) or Fiverr (20%), you save over 85% in fees on Payseal.',
    keywords: [
      'fee',
      'fees',
      'gas',
      'cost',
      'protocol',
      'rate',
      'percentage',
      'cheaper',
      'cut',
      'biaya',
      'potongan',
    ],
    directAnswer:
      'Fees on Payseal are ultra-low: only 1.5% for freelancers (keep 98.5% of your pay) and 1.0% for clients. Base network gas fees typically average under $0.05.',
  },
];

// Stylings tuned to Green Cyan (Emerald / Cyan / Teal)
const OUTER_BEZEL_SHADOW =
  'rgba(0, 0, 0, 0.4) 0px 4px 12px, rgba(16, 185, 129, 0.12) 0px 0px 24px, rgba(255, 255, 255, 0.12) 0px 1px 1px inset, rgba(0, 0, 0, 0.2) 0px -1.66px 1.66px inset, rgba(255, 255, 255, 0.1) 0px 0px 0px 1px inset';

const CYAN_GREEN_PILL_INSET_SHADOW =
  'rgba(6, 182, 212, 0.3) 0px -3px 6px inset, rgba(16, 185, 129, 0.45) -4px 0px 8px inset, rgba(6, 182, 212, 0.45) 4px 0px 8px inset, rgba(16, 185, 129, 0.75) 0px 6px 8px inset, rgba(0, 0, 0, 0.15) 0px 0px 0px 1px inset';

const DARK_PILL_INSET_SHADOW =
  'rgba(255, 255, 255, 0.08) 0px 1px 1px inset, rgba(0, 0, 0, 0.35) 0px -2px 4px inset, rgba(0, 0, 0, 0.2) 0px 0px 0px 1px inset';

// Staggered variants: Open bottom-to-top, Close top-to-bottom
const menuItemVariants = {
  hidden: (i: number) => ({
    opacity: 0,
    y: 16,
    scale: 0.92,
    transition: {
      duration: 0.18,
      delay: (2 - i) * 0.06, // Exit top to bottom
    },
  }),
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.22,
      delay: i * 0.08, // Open bottom to top
    },
  }),
};

export function SupportFloatingWidget() {
  const [isOpenMenu, setIsOpenMenu] = useState<boolean>(false);
  const [isOpenChat, setIsOpenChat] = useState<boolean>(false);
  const [isTelegramModalOpen, setIsTelegramModalOpen] = useState<boolean>(false);
  const [selectedTopic, setSelectedTopic] = useState<FAQCategory | null>(null);

  const [inputText, setInputText] = useState<string>('');
  const chatScrollRef = useRef<HTMLDivElement>(null);

  // Hidden when at the top; visible when user scrolls down
  const [isScrolledPastHero, setIsScrolledPastHero] = useState<boolean>(false);

  useEffect(() => {
    const handleScroll = () => {
      // Hidden when near the top (scrollY <= 280px)
      if (window.scrollY > 280) {
        setIsScrolledPastHero(true);
      } else {
        setIsScrolledPastHero(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // When chat opens: scroll immediately to top
  useEffect(() => {
    if (isOpenChat) {
      if (chatScrollRef.current) {
        chatScrollRef.current.scrollTop = 0;
      }
    }
  }, [isOpenChat]);

  // When topic is selected or returning: scroll immediately to top
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = 0;
    }
  }, [selectedTopic]);

  // Find best matching topic from question keywords
  const findBestMatchingTopic = (queryText: string): FAQCategory => {
    const cleanQuery = queryText.toLowerCase().trim();

    let bestMatch: FAQCategory | null = null;
    let highestScore = 0;

    for (const topic of FAQ_TOPICS) {
      let score = 0;
      for (const kw of topic.keywords) {
        if (cleanQuery.includes(kw)) {
          score += 1;
        }
      }
      if (score > highestScore) {
        highestScore = score;
        bestMatch = topic;
      }
    }

    if (bestMatch && highestScore > 0) {
      return bestMatch;
    }

    // Default fallback if no specific keywords matched
    return {
      id: 'general',
      title: 'Help Search Results',
      subtitle: `Query: "${queryText}"`,
      icon: FileText,
      detailTitle: 'Information Regarding Your Query',
      steps: [
        'Payseal is a decentralized, non-custodial milestone escrow protocol on Base.',
        'Clients lock milestone USDC into verified smart contracts with zero intermediaries.',
        'Freelancers receive instant payouts (low 1.5% fee) once work deliverables are approved.',
        'Equipped with an automatic 7-Day Safety Hatch protecting against unresponsive clients.',
      ],
      tips: 'For technical questions or custom inquiries, chat directly with our team in the official Telegram community.',
      keywords: [],
      directAnswer: `Here is information regarding "${queryText}". You can review the smart contract workflow below or chat directly with our community on Telegram.`,
    };
  };

  // Submit question on enter: instantly navigate view to answer detail
  const handleSendMessage = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputText.trim()) return;

    const userText = inputText.trim();
    setInputText('');

    const matchedTopic = findBestMatchingTopic(userText);
    setSelectedTopic(matchedTopic);

    // Reset scroll to top of answer
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = 0;
    }
  };

  const handleResetChat = () => {
    setSelectedTopic(null);
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = 0;
    }
  };

  const handleBackToTopics = () => {
    setSelectedTopic(null);
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = 0;
    }
  };

  const openTelegramCommunity = () => {
    setIsOpenMenu(false);
    setIsOpenChat(false);
    setIsTelegramModalOpen(true);
  };

  const isWidgetVisible = isScrolledPastHero || isOpenChat || isOpenMenu || isTelegramModalOpen;

  return (
    <div
      className={`fixed bottom-6 right-6 ${
        isOpenChat ? 'z-50' : 'z-20'
      } flex flex-col items-end select-none`}
    >
      <AnimatePresence>
        {isWidgetVisible && (
          <motion.div
            key="support-floating-wrapper"
            initial={{ opacity: 0, scale: 0.88, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.88, y: 20 }}
            transition={{ type: 'spring', stiffness: 360, damping: 26 }}
            className="flex flex-col items-end"
          >
            {/* 1. Main Chatbot Modal */}
            <AnimatePresence>
              {isOpenChat && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.94, y: 24 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94, y: 24 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                  className="mb-3 w-[92vw] sm:w-[410px] h-[580px] max-h-[85vh] rounded-3xl bg-[#0c0f17]/95 border border-white/15 backdrop-blur-2xl shadow-[0_25px_70px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden text-zinc-100"
                >
                  {/* Header */}
                  <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-emerald-950/40 via-surface/60 to-transparent">
                    <div className="flex items-center gap-3">
                      <div className="relative w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 p-0.5 shadow-[0_0_15px_rgba(16,185,129,0.35)]">
                        <div className="w-full h-full rounded-full bg-[#0d1419] flex items-center justify-center">
                          <Headphones className="w-5 h-5 text-emerald-400" />
                        </div>
                        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-cyan-400 ring-2 ring-[#0c0f17]" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-white text-base leading-tight">
                          Help &amp; Support
                        </h3>
                        <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 mt-0.5 font-mono">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          <span>Online</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={handleResetChat}
                        title="Reset chat"
                        className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsOpenChat(false);
                          setSelectedTopic(null);
                        }}
                        title="Close support"
                        className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Chat Body */}
                  <div ref={chatScrollRef} className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs">
                    {selectedTopic ? (
                      /* Detail Answer View */
                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-4 pt-1"
                      >
                        {/* Back Button */}
                        <button
                          type="button"
                          onClick={handleBackToTopics}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-emerald-300 text-xs font-medium transition cursor-pointer border border-white/10"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                          <span>Back to Help Topics</span>
                        </button>

                        <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
                              <selectedTopic.icon className="w-4 h-4" />
                            </div>
                            <div>
                              <h4 className="font-semibold text-white text-sm">
                                {selectedTopic.title}
                              </h4>
                              <div className="text-[11px] text-zinc-400">
                                {selectedTopic.subtitle}
                              </div>
                            </div>
                          </div>

                          <div className="text-xs text-zinc-300 leading-relaxed pt-1">
                            {selectedTopic.directAnswer}
                          </div>

                          {/* Step-by-Step Breakdown */}
                          <div className="pt-2 border-t border-white/10 space-y-2">
                            <div className="font-semibold text-emerald-300 text-xs">
                              Steps &amp; Guidance:
                            </div>
                            {selectedTopic.steps.map((st, idx) => (
                              <div key={idx} className="flex items-start gap-2 text-zinc-300 text-[11px] leading-relaxed">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                                <span>{st}</span>
                              </div>
                            ))}
                          </div>

                          {/* Helpful Tips */}
                          <div className="p-2.5 rounded-xl bg-emerald-950/20 border border-emerald-500/20 text-[11px] text-emerald-200/90 leading-snug">
                            <strong>Tip:</strong> {selectedTopic.tips}
                          </div>
                        </div>

                        {/* Return to Category or Ask Question */}
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={handleBackToTopics}
                            className="flex-1 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-medium text-xs transition cursor-pointer text-center"
                          >
                            Choose Another Topic
                          </button>
                          <button
                            type="button"
                            onClick={openTelegramCommunity}
                            className="flex-1 py-2 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:brightness-110 text-white font-medium text-xs transition cursor-pointer text-center flex items-center justify-center gap-1.5 shadow-md shadow-emerald-950/50"
                          >
                            <span>Ask on Telegram</span>
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        </div>
                      </motion.div>
                    ) : (
                      /* Main Category List */
                      <>
                        {/* Bot Greeting Bubble */}
                        <div className="flex flex-col items-start">
                          <div className="max-w-[85%] rounded-2xl p-3 sm:p-3.5 leading-relaxed bg-white/10 border border-white/10 text-zinc-200 rounded-bl-none shadow-inner">
                            Hello! How can we help you today?
                          </div>
                        </div>

                        {/* 4 Topic Buttons */}
                        <div className="pt-2 space-y-2">
                          {FAQ_TOPICS.slice(0, 4).map((topic) => {
                            const Icon = topic.icon;
                            return (
                              <button
                                key={topic.id}
                                type="button"
                                onClick={() => setSelectedTopic(topic)}
                                className="w-full text-left p-3.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-emerald-500/40 transition-all flex items-start gap-3.5 cursor-pointer group"
                              >
                                <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5 group-hover:scale-105 transition-transform">
                                  <Icon className="w-4 h-4" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="font-semibold text-white text-xs group-hover:text-emerald-300 transition-colors">
                                    {topic.title}
                                  </div>
                                  <div className="text-[11px] text-zinc-400 truncate mt-0.5">
                                    {topic.subtitle}
                                  </div>
                                </div>
                              </button>
                            );
                          })}
                        </div>

                        {/* Community & Live Support Card */}
                        <div className="mt-3 p-3.5 rounded-2xl bg-gradient-to-br from-emerald-950/30 to-surface/80 border border-emerald-500/30 text-center space-y-1">
                          <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-emerald-300">
                            <Headphones className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Community &amp; Live Support</span>
                          </div>
                          <p className="text-[11px] text-zinc-400 leading-snug">
                            Type your question below (e.g. <em>withdraw funds</em>, <em>contracts</em>, <em>safety hatch</em>), or join our{' '}
                            <button
                              type="button"
                              onClick={openTelegramCommunity}
                              className="text-emerald-400 underline cursor-pointer hover:text-emerald-300"
                            >
                              Telegram Community
                            </button>
                            .
                          </p>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Input & Send Form */}
                  <form
                    onSubmit={handleSendMessage}
                    className="p-3 sm:p-4 border-t border-white/10 bg-[#0a0c14] flex items-center gap-2"
                  >
                    <input
                      type="text"
                      placeholder="Type a question here..."
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      className="flex-1 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500/50"
                    />

                    <button
                      type="submit"
                      disabled={!inputText.trim()}
                      aria-label="Send message"
                      className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 hover:brightness-110 disabled:opacity-40 text-white flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(16,185,129,0.4)] transition cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>

            {/* 2. Floating Action Menu (Staggered: Open Bottom-to-Top, Close Top-to-Bottom) */}
            <AnimatePresence>
              {isOpenMenu && !isOpenChat && (
                <div className="flex flex-col items-end gap-3 mb-3">
                  {/* Top Button: Contact Us (i=2) */}
                  <motion.div
                    custom={2}
                    variants={menuItemVariants}
                    initial="hidden"
                    animate="visible"
                    exit="hidden"
                  >
                    <button
                      type="button"
                      aria-label="Contact Us"
                      onClick={() => {
                        setIsOpenMenu(false);
                        setIsOpenChat(true);
                      }}
                      className="group cursor-pointer rounded-full bg-[#0D0D0D] p-[5px] transition-all duration-400 hover:scale-[1.02] active:scale-[0.99] select-none"
                      style={{ boxShadow: OUTER_BEZEL_SHADOW }}
                    >
                      <span
                        className="flex min-w-[190px] h-12 justify-center items-center gap-3 rounded-full bg-gradient-to-r from-[#077A65] via-[#098C76] to-[#0A8884] px-5 text-white transition-[filter] duration-200 group-hover:brightness-110"
                        style={{ boxShadow: CYAN_GREEN_PILL_INSET_SHADOW }}
                      >
                        <span className="flex shrink-0 drop-shadow-[0_3px_16px_rgba(0,0,0,0.45)]">
                          <MessageCircle className="w-5 h-5 fill-white text-transparent" />
                        </span>
                        <span className="text-base font-medium leading-none whitespace-nowrap">
                          Contact Us
                        </span>
                      </span>
                    </button>
                  </motion.div>

                  {/* Middle Button: Join Telegram (i=1) */}
                  <motion.div
                    custom={1}
                    variants={menuItemVariants}
                    initial="hidden"
                    animate="visible"
                    exit="hidden"
                  >
                    <button
                      type="button"
                      aria-label="Join Telegram"
                      onClick={openTelegramCommunity}
                      className="group cursor-pointer rounded-full bg-[#0D0D0D] p-[5px] transition-all duration-400 hover:scale-[1.02] active:scale-[0.99] select-none"
                      style={{ boxShadow: OUTER_BEZEL_SHADOW }}
                    >
                      <span
                        className="flex min-w-[190px] h-12 justify-center items-center gap-3 rounded-full bg-gradient-to-r from-[#077A65] via-[#098C76] to-[#0A8884] px-5 text-white transition-[filter] duration-200 group-hover:brightness-110"
                        style={{ boxShadow: CYAN_GREEN_PILL_INSET_SHADOW }}
                      >
                        <span className="flex shrink-0 drop-shadow-[0_3px_16px_rgba(0,0,0,0.45)]">
                          <svg
                            viewBox="0 0 24 24"
                            width="20"
                            height="20"
                            fill="currentColor"
                            className="shrink-0"
                          >
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z" />
                          </svg>
                        </span>
                        <span className="text-base font-medium leading-none whitespace-nowrap">
                          Join Telegram
                        </span>
                      </span>
                    </button>
                  </motion.div>

                  {/* Bottom Button: Close (i=0) */}
                  <motion.div
                    custom={0}
                    variants={menuItemVariants}
                    initial="hidden"
                    animate="visible"
                    exit="hidden"
                  >
                    <button
                      type="button"
                      aria-label="Close Menu"
                      onClick={() => setIsOpenMenu(false)}
                      className="group cursor-pointer rounded-full bg-[#0D0D0D] p-[5px] transition-all duration-400 hover:scale-[1.02] active:scale-[0.99] select-none"
                      style={{ boxShadow: OUTER_BEZEL_SHADOW }}
                    >
                      <span
                        className="flex h-11 justify-center items-center gap-2 rounded-full bg-[#1A1A1A] px-6 text-white transition-[filter] duration-200 group-hover:brightness-110"
                        style={{ boxShadow: DARK_PILL_INSET_SHADOW }}
                      >
                        <X className="w-4 h-4 text-zinc-300" />
                        <span className="text-sm font-medium leading-none whitespace-nowrap">
                          Close
                        </span>
                      </span>
                    </button>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            {/* 3. Base Floating Button (Collapsed State) */}
            {!isOpenMenu && !isOpenChat && (
              <button
                type="button"
                aria-label="Help &amp; Community"
                onClick={() => setIsOpenMenu(true)}
                className="group cursor-pointer rounded-full bg-[#0D0D0D] p-[5px] transition-all duration-400 hover:scale-[1.02] active:scale-[0.99] select-none shadow-2xl"
                style={{
                  boxShadow: OUTER_BEZEL_SHADOW,
                  touchAction: 'none',
                }}
              >
                <span
                  className="flex min-w-50 h-12 justify-center items-center gap-3 rounded-full bg-gradient-to-r from-[#077A65] via-[#098C76] to-[#0A8884] px-5 text-white transition-[filter] duration-200 group-hover:brightness-110"
                  style={{
                    boxShadow: CYAN_GREEN_PILL_INSET_SHADOW,
                  }}
                >
                 
                  <span className="text-base sm:text-lg font-medium leading-none whitespace-nowrap">
                    Help &amp; Community
                  </span>
                </span>
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Telegram Coming Soon Notice Modal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {isTelegramModalOpen && (
              <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => setIsTelegramModalOpen(false)}
                  className="fixed inset-0 bg-black/75 backdrop-blur-sm"
                />
                <motion.div
                  initial={{ opacity: 0, scale: 0.94, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94, y: 12 }}
                  transition={{ duration: 0.2 }}
                  className="relative z-10 w-full max-w-sm rounded-3xl bg-[#0d1017]/95 backdrop-blur-2xl border border-amber-500/30 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.8)] space-y-5 overflow-hidden"
                >
                  <div className="pointer-events-none absolute -right-12 -top-12 w-36 h-36 rounded-full bg-amber-500/15 blur-3xl" />

                  <div className="flex items-center justify-between relative z-10">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-mono uppercase tracking-wider font-semibold">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Notice
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsTelegramModalOpen(false)}
                      aria-label="Close Telegram notice"
                      className="w-8 h-8 rounded-full bg-white/[0.05] hover:bg-white/10 border border-white/10 flex items-center justify-center text-zinc-400 hover:text-white transition cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-2.5 text-center relative z-10">
                    <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300">
                      <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-bold text-white tracking-tight">
                      Telegram Coming Soon
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                      Our official Payseal.Fi Telegram community channel is currently under
                      preparation and is not available yet. Please check back soon or use
                      Contact Us for immediate assistance.
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 pt-1 relative z-10">
                    <button
                      type="button"
                      onClick={() => {
                        setIsTelegramModalOpen(false);
                        setIsOpenChat(true);
                      }}
                      className="flex-1 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-zinc-200 text-xs font-medium transition cursor-pointer"
                    >
                      Contact Us
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsTelegramModalOpen(false)}
                      className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#077A65] via-[#098C76] to-[#0A8884] hover:brightness-110 text-white text-xs font-semibold transition cursor-pointer"
                    >
                      Got it
                    </button>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}
