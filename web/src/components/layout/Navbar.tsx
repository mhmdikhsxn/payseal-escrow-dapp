import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate, useRouterState } from '@tanstack/react-router';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  Clock,
  ExternalLink,
  FileCode2,
  HelpCircle,
  Lock,
  Menu,
  MessageSquareQuote,
  Scale,
  ShieldCheck,
  Sparkles,
  Wallet,
  X,
} from 'lucide-react';
import { useEscrowEnvironment, useEscrowProjects } from '@/hooks/useEscrowData';
import { APP_CONFIG } from '@/lib/contracts';
import { navigateToSectionSmooth, scrollToTopSmooth } from '@/lib/scroll';
import { fmtUSDC } from '@/lib/utils';
import { NetworkSepolia, TokenUSDC } from '@web3icons/react';

type DropdownKey = 'protocol' | 'resources' | null;
type TopNavKey = 'protocol' | 'dashboard' | 'create' | 'room' | 'resources' | 'blog' | 'about' | null;

export function Navbar() {
  const navigate = useNavigate();
  const { location } = useRouterState();
  const { projects } = useEscrowProjects();
  const env = useEscrowEnvironment();
  const [openDropdown, setOpenDropdown] = useState<DropdownKey>(null);
  const [clickedSection, setClickedSection] = useState<'protocol' | 'resources' | null>(
    null
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<'protocol' | 'resources' | null>(null);

  const firstProjectHash = projects[0]?.metadataHash;
  const pathname = location.pathname;

  useEffect(() => {
    setOpenDropdown(null);
    setMobileOpen(false);
    setMobileSection(null);
    if (pathname !== '/') {
      setClickedSection(null);
    }
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  const activeTopKey: TopNavKey = pathname.startsWith('/projects')
    ? 'dashboard'
    : pathname.startsWith('/create')
      ? 'create'
      : pathname.startsWith('/escrow')
        ? 'room'
        : pathname.startsWith('/blog')
          ? 'blog'
          : pathname.startsWith('/about')
            ? 'about'
            : clickedSection;

  const protocolMenu = [
    {
      label: 'How Escrow Works',
      href: '/#how-it-works',
      icon: Lock,
      accent: 'text-blue-400',
    },
    {
      label: 'Freelancers & Clients',
      href: '/#roles',
      icon: Sparkles,
      accent: 'text-emerald-400',
    },
    {
      label: 'Smart Contracts',
      href: '/#contracts',
      icon: FileCode2,
      accent: 'text-zinc-300',
    },
  ];

  const resourcesMenu = [
    {
      label: 'Security & Safeguards',
      href: '/#safeguards',
      icon: ShieldCheck,
      accent: 'text-emerald-400',
    },
    {
      label: '7-Day Safety Hatch',
      href: '/#safeguards',
      icon: Clock,
      accent: 'text-amber-400',
    },
    {
      label: 'Dispute Arbitration',
      href: '/#safeguards',
      icon: Scale,
      accent: 'text-purple-400',
    },
    {
      label: 'Client Testimonials',
      href: '/#testimonials',
      icon: MessageSquareQuote,
      accent: 'text-emerald-400',
    },
    {
      label: 'Frequently Asked Questions',
      href: '/#faq',
      icon: HelpCircle,
      accent: 'text-blue-400',
    },
  ];

  const topItemClass = (isActive: boolean) =>
    `group relative inline-flex items-center gap-1 px-3.5 py-2 transition-colors cursor-pointer ${
      isActive
        ? 'text-white font-semibold'
        : 'text-zinc-300 font-normal hover:text-white'
    }`;

  return (
    <>
      {/* Top Navbar: Midcontract-inspired 3-zone layout in Dark Obsidian */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-obsidian/90 backdrop-blur-xl shadow-[0_6px_24px_rgba(0,0,0,0.4)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Left: Brand Seal + Payseal.Fi */}
          <Link
            to="/"
            onClick={(e) => {
              e.preventDefault();
              setClickedSection(null);
              setOpenDropdown(null);
              setMobileOpen(false);
              scrollToTopSmooth(pathname, navigate);
            }}
            className="flex items-center gap-2.5 group shrink-0"
          >
            <img
              src="/payseal-logo.png"
              alt="Payseal.Fi logo"
              className="w-6 h-6 rotate-90 object-contain shrink-0 drop-shadow-[0_2px_10px_rgba(255,255,255,0.12)]"
            />
            <div className="text-left">
              <div className="font-semibold tracking-tight text-white leading-none text-base">
                Payseal.Fi
              </div>
             
            </div>
          </Link>

          {/* Center: Clean Horizontal Nav Links (Hover lift + Click bold; workspace links hidden until wallet connected) */}
          <nav
            aria-label="Primary Navigation"
            onMouseLeave={() => setOpenDropdown(null)}
            className="hidden lg:flex items-center gap-1 text-sm"
          >
            {/* Protocol Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenDropdown('protocol')}
            >
              <button
                type="button"
                onClick={() => {
                  setClickedSection('protocol');
                  setOpenDropdown((d) => (d === 'protocol' ? null : 'protocol'));
                }}
                className={topItemClass(activeTopKey === 'protocol')}
              >
                <span className="inline-block transition-transform duration-200 group-hover:-translate-y-0.5">
                  Protocol
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-zinc-400 transition-transform duration-200 ${
                    openDropdown === 'protocol' ? 'rotate-180 text-white' : ''
                  }`}
                />
              </button>

              <AnimatePresence>
                {openDropdown === 'protocol' && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.18 }}
                    className="absolute left-0 top-full pt-2 w-60 z-50"
                  >
                    <div className="rounded-2xl bg-surface/95 backdrop-blur-xl border border-white/12 p-1.5 shadow-2xl space-y-0.5">
                      {protocolMenu.map((item) => {
                        const Icon = item.icon;
                        return (
                          <a
                            key={item.label}
                            href={item.href}
                            onClick={(e) => {
                              e.preventDefault();
                              setClickedSection('protocol');
                              setOpenDropdown(null);
                              navigateToSectionSmooth(item.href, pathname, navigate);
                            }}
                            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium text-zinc-200 hover:bg-white/[0.07] hover:text-white transition"
                          >
                            <Icon className={`w-4 h-4 ${item.accent} shrink-0`} />
                            <span>{item.label}</span>
                          </a>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {env.isConnected && (
              <Link
                to="/projects"
                onClick={() => setClickedSection(null)}
                className={topItemClass(activeTopKey === 'dashboard')}
              >
                <span className="inline-block transition-transform duration-200 group-hover:-translate-y-0.5">
                  Dashboard
                </span>
              </Link>
            )}

            <Link
              to="/create"
              onClick={() => setClickedSection(null)}
              className={topItemClass(activeTopKey === 'create')}
            >
              <span className="inline-block transition-transform duration-200 group-hover:-translate-y-0.5">
                Create Escrow
              </span>
            </Link>

            {firstProjectHash && (
              <Link
                to="/escrow/$hash"
                params={{ hash: firstProjectHash }}
                onClick={() => setClickedSection(null)}
                className={topItemClass(activeTopKey === 'room')}
              >
                <span className="inline-block transition-transform duration-200 group-hover:-translate-y-0.5">
                  Project Room
                </span>
              </Link>
            )}

            {/* Resources Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenDropdown('resources')}
            >
              <button
                type="button"
                onClick={() => {
                  setClickedSection('resources');
                  setOpenDropdown((d) =>
                    d === 'resources' ? null : 'resources'
                  );
                }}
                className={topItemClass(activeTopKey === 'resources')}
              >
                <span className="inline-block transition-transform duration-200 group-hover:-translate-y-0.5">
                  Resources
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-zinc-400 transition-transform duration-200 ${
                    openDropdown === 'resources' ? 'rotate-180 text-white' : ''
                  }`}
                />
              </button>

              <AnimatePresence>
                {openDropdown === 'resources' && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.18 }}
                    className="absolute left-0 top-full pt-2 w-60 z-50"
                  >
                    <div className="rounded-2xl bg-surface/95 backdrop-blur-xl border border-white/12 p-1.5 shadow-2xl space-y-0.5">
                      {resourcesMenu.map((item) => {
                        const Icon = item.icon;
                        return (
                          <a
                            key={item.label}
                            href={item.href}
                            onClick={(e) => {
                              e.preventDefault();
                              setClickedSection('resources');
                              setOpenDropdown(null);
                              navigateToSectionSmooth(item.href, pathname, navigate);
                            }}
                            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium text-zinc-200 hover:bg-white/[0.07] hover:text-white transition"
                          >
                            <Icon className={`w-4 h-4 ${item.accent} shrink-0`} />
                            <span>{item.label}</span>
                          </a>
                        );
                      })}
                      <a
                        href={APP_CONFIG.explorerBase}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-xs font-medium text-zinc-200 hover:bg-white/[0.07] hover:text-white transition"
                      >
                        <span className="flex items-center gap-3">
                          <ExternalLink className="w-4 h-4 text-blue-400 shrink-0" />
                          <span>BaseScan Explorer</span>
                        </span>
                        <span className="text-[10px] font-mono text-zinc-500">
                          84532
                        </span>
                      </a>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link
              to="/blog"
              onClick={() => setClickedSection(null)}
              className={topItemClass(activeTopKey === 'blog')}
            >
              <span className="inline-block transition-transform duration-200 group-hover:-translate-y-0.5">
                Blog
              </span>
            </Link>

            <Link
              to="/about"
              onClick={() => setClickedSection(null)}
              className={topItemClass(activeTopKey === 'about')}
            >
              <span className="inline-block transition-transform duration-200 group-hover:-translate-y-0.5">
                About
              </span>
            </Link>
          </nav>

          {/* Right: Connect Wallet (hidden when connected on < lg, moved into mobile drawer footer) */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <ConnectButton.Custom>
              {({
                account,
                chain,
                openAccountModal,
                openChainModal,
                openConnectModal,
                mounted,
              }) => {
                const ready = mounted;
                const connected = ready && account && chain;
                return (
                  <div
                    className={connected ? 'hidden lg:block' : ''}
                    {...(!ready && {
                      'aria-hidden': true,
                      style: { opacity: 0, pointerEvents: 'none' },
                    })}
                  >
                    {!connected ? (
                      <button
                        type="button"
                        onClick={openConnectModal}
                        className="btn-primary px-4 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Wallet className="w-3.5 h-3.5" />
                        <span>Connect Wallet</span>
                      </button>
                    ) : chain.unsupported ? (
                      <button
                        type="button"
                        onClick={openChainModal}
                        className="px-3.5 py-2 rounded-xl bg-amber-500/15 border border-amber-500/40 text-xs font-medium text-amber-300 cursor-pointer"
                      >
                        Wrong Network
                      </button>
                    ) : (
                      <div className="flex items-center gap-2 bg-surface border border-white/12 rounded-xl px-3 py-1.5">
                        <button
                          type="button"
                          onClick={openChainModal}
                          className="text-[11px] font-mono text-emerald-400 hover:text-emerald-300 cursor-pointer inline-flex items-center gap-1.5"
                        >
                          <NetworkSepolia variant="branded" size={14} />
                          <span>{chain.name}</span>
                        </button>
                        <div className="h-4 w-px bg-white/10" />
                        <button
                          type="button"
                          onClick={openAccountModal}
                          className="text-right leading-tight cursor-pointer"
                        >
                          <div className="text-xs font-mono font-semibold text-white inline-flex items-center gap-1 justify-end">
                            <TokenUSDC variant="branded" size={13} />
                            <span>
                              {env.isContractsConfigured
                                ? `${fmtUSDC(env.activeBalance)} mUSDC`
                                : account.displayBalance || 'Base Sepolia'}
                            </span>
                          </div>
                          <div className="text-[10px] font-mono text-zinc-400">
                            {account.displayName}
                          </div>
                        </button>
                      </div>
                    )}
                  </div>
                );
              }}
            </ConnectButton.Custom>

            {/* Mobile Menu Toggle (replaces removed bottom dock on < lg viewports) */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl border border-white/12 text-zinc-300 hover:text-white transition cursor-pointer"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-In Drawer rendered via Portal into document.body so it sits above everything */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {mobileOpen && (
              <div className="fixed inset-0 z-[99999] lg:hidden">
                {/* Backdrop */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22 }}
                  onClick={() => setMobileOpen(false)}
                  className="fixed inset-0 bg-black/75 backdrop-blur-sm"
                />

                {/* Slide-in Panel (Left Side, Full Height, Column, Topmost Layer) */}
                <motion.aside
                  initial={{ x: '-100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '-100%' }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="fixed top-0 left-0 h-[100dvh] w-[82vw] max-w-[320px] bg-[#080a0f] border-r border-white/10 shadow-[20px_0_50px_rgba(0,0,0,0.85)] flex flex-col justify-between p-5 overflow-y-auto z-10"
                >
                  <div className="space-y-6">
                    {/* Drawer Header */}
                    <div className="flex items-center justify-between pb-4 border-b border-white/10">
                      <Link
                        to="/"
                        onClick={(e) => {
                          e.preventDefault();
                          setClickedSection(null);
                          setMobileOpen(false);
                          scrollToTopSmooth(pathname, navigate, { preHoldMs: 280 });
                        }}
                        className="flex items-center gap-2.5"
                      >
                        <img
                          src="/payseal-logo.png"
                          alt="Payseal.Fi logo"
                          className="w-6 h-6 rotate-90 object-contain"
                        />
                        <span className="font-semibold tracking-tight text-white text-base">
                          Payseal.Fi
                        </span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => setMobileOpen(false)}
                        aria-label="Close navigation menu"
                        className="w-8 h-8 rounded-xl bg-white/[0.05] hover:bg-white/10 border border-white/10 flex items-center justify-center text-zinc-400 hover:text-white transition cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Navigation Links */}
                    <nav className="flex flex-col gap-1.5 text-sm">
                      {/* Protocol Accordion Dropdown */}
                      <div>
                        <button
                          type="button"
                          onClick={() =>
                            setMobileSection((prev) => (prev === 'protocol' ? null : 'protocol'))
                          }
                          className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-zinc-300 hover:text-white hover:bg-white/[0.05] transition cursor-pointer"
                        >
                          <span className="flex items-center gap-3">
                            <Lock className="w-4 h-4 text-blue-400 shrink-0" />
                            <span>Protocol</span>
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 text-zinc-400 transition-transform duration-200 ${
                              mobileSection === 'protocol' ? 'rotate-180 text-white' : ''
                            }`}
                          />
                        </button>
                        <AnimatePresence initial={false}>
                          {mobileSection === 'protocol' && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <div className="ml-4 pl-3 border-l border-white/10 mt-1 mb-1.5 flex flex-col gap-1">
                                {protocolMenu.map((item) => {
                                  const Icon = item.icon;
                                  return (
                                    <a
                                      key={item.label}
                                      href={item.href}
                                      onClick={(e) => {
                                        e.preventDefault();
                                        setMobileOpen(false);
                                        setMobileSection(null);
                                        navigateToSectionSmooth(item.href, pathname, navigate, {
                                          preHoldMs: 280,
                                        });
                                      }}
                                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-zinc-300 hover:text-white hover:bg-white/[0.05] transition"
                                    >
                                      <Icon className={`w-3.5 h-3.5 ${item.accent} shrink-0`} />
                                      <span>{item.label}</span>
                                    </a>
                                  );
                                })}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      {env.isConnected && (
                        <Link
                          to="/projects"
                          onClick={() => setMobileOpen(false)}
                          className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition ${
                            pathname.startsWith('/projects')
                              ? 'bg-white/10 text-white font-semibold'
                              : 'text-zinc-300 hover:text-white hover:bg-white/[0.05]'
                          }`}
                        >
                          <Wallet className="w-4 h-4 text-cyan-400 shrink-0" />
                          <span>Dashboard</span>
                        </Link>
                      )}
                      <Link
                        to="/create"
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition ${
                          pathname.startsWith('/create')
                            ? 'bg-white/10 text-white font-semibold'
                            : 'text-zinc-300 hover:text-white hover:bg-white/[0.05]'
                        }`}
                      >
                        <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>Create Escrow</span>
                      </Link>
                      {firstProjectHash && (
                        <Link
                          to="/escrow/$hash"
                          params={{ hash: firstProjectHash }}
                          onClick={() => setMobileOpen(false)}
                          className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition ${
                            pathname.startsWith('/escrow')
                              ? 'bg-white/10 text-white font-semibold'
                              : 'text-zinc-300 hover:text-white hover:bg-white/[0.05]'
                          }`}
                        >
                          <ShieldCheck className="w-4 h-4 text-teal-400 shrink-0" />
                          <span>Project Room</span>
                        </Link>
                      )}

                      {/* Resources Accordion Dropdown */}
                      <div>
                        <button
                          type="button"
                          onClick={() =>
                            setMobileSection((prev) =>
                              prev === 'resources' ? null : 'resources'
                            )
                          }
                          className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-zinc-300 hover:text-white hover:bg-white/[0.05] transition cursor-pointer"
                        >
                          <span className="flex items-center gap-3">
                            <HelpCircle className="w-4 h-4 text-blue-400 shrink-0" />
                            <span>Resources</span>
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 text-zinc-400 transition-transform duration-200 ${
                              mobileSection === 'resources' ? 'rotate-180 text-white' : ''
                            }`}
                          />
                        </button>
                        <AnimatePresence initial={false}>
                          {mobileSection === 'resources' && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <div className="ml-4 pl-3 border-l border-white/10 mt-1 mb-1.5 flex flex-col gap-1">
                                {resourcesMenu.map((item) => {
                                  const Icon = item.icon;
                                  return (
                                    <a
                                      key={item.label}
                                      href={item.href}
                                      onClick={(e) => {
                                        e.preventDefault();
                                        setMobileOpen(false);
                                        setMobileSection(null);
                                        navigateToSectionSmooth(item.href, pathname, navigate, {
                                          preHoldMs: 280,
                                        });
                                      }}
                                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-zinc-300 hover:text-white hover:bg-white/[0.05] transition"
                                    >
                                      <Icon className={`w-3.5 h-3.5 ${item.accent} shrink-0`} />
                                      <span>{item.label}</span>
                                    </a>
                                  );
                                })}
                                <a
                                  href={APP_CONFIG.explorerBase}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={() => setMobileOpen(false)}
                                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs text-zinc-300 hover:text-white hover:bg-white/[0.05] transition"
                                >
                                  <span className="flex items-center gap-2.5">
                                    <ExternalLink className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                                    <span>BaseScan Explorer</span>
                                  </span>
                                  <span className="text-[10px] font-mono text-zinc-500">
                                    84532
                                  </span>
                                </a>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      <Link
                        to="/blog"
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition ${
                          pathname.startsWith('/blog')
                            ? 'bg-white/10 text-white font-semibold'
                            : 'text-zinc-300 hover:text-white hover:bg-white/[0.05]'
                        }`}
                      >
                        <MessageSquareQuote className="w-4 h-4 text-purple-400 shrink-0" />
                        <span>Blog</span>
                      </Link>
                      <Link
                        to="/about"
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition ${
                          pathname.startsWith('/about')
                            ? 'bg-white/10 text-white font-semibold'
                            : 'text-zinc-300 hover:text-white hover:bg-white/[0.05]'
                        }`}
                      >
                        <FileCode2 className="w-4 h-4 text-cyan-400 shrink-0" />
                        <span>About</span>
                      </Link>
                    </nav>
                  </div>

                  {/* Drawer Footer: Wallet Account Info */}
                  <div className="pt-4 border-t border-white/10 space-y-2.5">
                    <ConnectButton.Custom>
                      {({
                        account,
                        chain,
                        openAccountModal,
                        openChainModal,
                        openConnectModal,
                        mounted,
                      }) => {
                        const ready = mounted;
                        const connected = ready && account && chain;
                        if (!ready) return null;

                        if (!connected) {
                          return (
                            <button
                              type="button"
                              onClick={() => {
                                setMobileOpen(false);
                                openConnectModal?.();
                              }}
                              className="w-full btn-primary px-4 py-2.5 rounded-xl text-xs inline-flex items-center justify-center gap-2 cursor-pointer"
                            >
                              <Wallet className="w-3.5 h-3.5" />
                              <span>Connect Wallet</span>
                            </button>
                          );
                        }

                        if (chain.unsupported) {
                          return (
                            <button
                              type="button"
                              onClick={() => {
                                setMobileOpen(false);
                                openChainModal?.();
                              }}
                              className="w-full px-3.5 py-2.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-xs font-medium text-amber-300 cursor-pointer"
                            >
                              Wrong Network (Switch)
                            </button>
                          );
                        }

                        return (
                          <div className="flex items-center justify-between gap-2 bg-surface border border-white/12 rounded-xl px-3 py-2.5">
                            <button
                              type="button"
                              onClick={() => {
                                setMobileOpen(false);
                                openChainModal?.();
                              }}
                              className="text-[11px] font-mono text-emerald-400 hover:text-emerald-300 cursor-pointer inline-flex items-center gap-1.5 shrink-0"
                            >
                              <NetworkSepolia variant="branded" size={14} />
                              <span>{chain.name}</span>
                            </button>
                            <div className="h-5 w-px bg-white/10 shrink-0" />
                            <button
                              type="button"
                              onClick={() => {
                                setMobileOpen(false);
                                openAccountModal?.();
                              }}
                              className="text-right leading-tight cursor-pointer min-w-0"
                            >
                              <div className="text-xs font-mono font-semibold text-white inline-flex items-center gap-1 justify-end">
                                <TokenUSDC variant="branded" size={13} />
                                <span className="truncate">
                                  {env.isContractsConfigured
                                    ? `${fmtUSDC(env.activeBalance)} mUSDC`
                                    : account.displayBalance || 'Base Sepolia'}
                                </span>
                              </div>
                              <div className="text-[10px] font-mono text-zinc-400 truncate">
                                {account.displayName}
                              </div>
                            </button>
                          </div>
                        );
                      }}
                    </ConnectButton.Custom>
                  </div>
                </motion.aside>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
