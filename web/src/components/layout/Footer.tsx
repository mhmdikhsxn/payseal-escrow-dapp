import { Link, useNavigate, useRouterState } from '@tanstack/react-router';
import { ArrowUpRight } from 'lucide-react';
import { useEscrowEnvironment } from '@/hooks/useEscrowData';
import { APP_CONFIG } from '@/lib/contracts';
import { navigateToSectionSmooth, scrollToTopSmooth } from '@/lib/scroll';
import { shortAddr } from '@/lib/utils';
import { NetworkSepolia, TokenUSDC } from '@web3icons/react';

export function Footer() {
  const navigate = useNavigate();
  const { location } = useRouterState();
  const env = useEscrowEnvironment();
  const year = new Date().getFullYear();

  const handleHashClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    navigateToSectionSmooth(href, location.pathname, navigate);
  };

  return (
    <footer className="relative z-30 border-t border-white/10 bg-[#050505] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <Link
              to="/"
              onClick={(e) => {
                e.preventDefault();
                scrollToTopSmooth(location.pathname, navigate);
              }}
              className="inline-flex items-center gap-2.5"
            >
              <img
                src="/payseal-logo.png"
                alt="Payseal.Fi logo"
                className="w-8 h-8 rotate-90 object-contain shrink-0 drop-shadow-[0_2px_10px_rgba(255,255,255,0.12)]"
              />
              <div>
                <div className="font-semibold tracking-tight text-white leading-none text-base">
                  Payseal.Fi
                </div>
                <div className="flex items-center gap-1.5 mt-1 text-[11px] font-mono text-zinc-400">
                  <NetworkSepolia variant="branded" size={12} />
                  <span>Base Sepolia • Non-Custodial</span>
                </div>
              </div>
            </Link>

            <p className="text-xs sm:text-sm text-zinc-400 max-w-sm leading-relaxed">
              Trustless milestone escrow built for freelancers, agencies, and Web3 teams.
              Lock USDC on-chain with ultra-low 1.0% to 1.5% protocol fees, 7-day auto-release
              safety hatch, and EIP-191 verified collaboration rooms.
            </p>
          </div>

          {/* Protocol Links */}
          <div className="md:col-span-2 space-y-3">
            <div className="text-xs font-mono uppercase tracking-wider text-zinc-300">
              Protocol
            </div>
            <ul className="space-y-2.5 text-xs text-zinc-400">
              <li>
                <a
                  href="/#roles"
                  onClick={(e) => handleHashClick(e, '/#roles')}
                  className="hover:text-white transition"
                >
                  Freelancers &amp; Clients
                </a>
              </li>
              <li>
                <a
                  href="/#how-it-works"
                  onClick={(e) => handleHashClick(e, '/#how-it-works')}
                  className="hover:text-white transition"
                >
                  How It Works
                </a>
              </li>
              <li>
                <a
                  href="/#safeguards"
                  onClick={(e) => handleHashClick(e, '/#safeguards')}
                  className="hover:text-white transition"
                >
                  Security Architecture
                </a>
              </li>
              <li>
                <a
                  href="/#contracts"
                  onClick={(e) => handleHashClick(e, '/#contracts')}
                  className="hover:text-white transition"
                >
                  Smart Contracts
                </a>
              </li>
            </ul>
          </div>

          {/* Resources Links */}
          <div className="md:col-span-2 space-y-3">
            <div className="text-xs font-mono uppercase tracking-wider text-zinc-300">
              Resources
            </div>
            <ul className="space-y-2.5 text-xs text-zinc-400">
              {env.isConnected && (
                <li>
                  <Link to="/projects" className="hover:text-white transition">
                    Dashboard
                  </Link>
                </li>
              )}
              <li>
                <Link to="/create" className="hover:text-white transition">
                  Create Escrow
                </Link>
              </li>
              <li>
                <a
                  href="/#testimonials"
                  onClick={(e) => handleHashClick(e, '/#testimonials')}
                  className="hover:text-white transition"
                >
                  Testimonials
                </a>
              </li>
              <li>
                <a
                  href="/#faq"
                  onClick={(e) => handleHashClick(e, '/#faq')}
                  className="hover:text-white transition"
                >
                  FAQ
                </a>
              </li>
              <li>
                <Link to="/blog" className="hover:text-white transition">
                  Blog
                </Link>
              </li>
            </ul>
          </div>

          {/* On-Chain Addresses */}
          <div className="md:col-span-3 space-y-3">
            <div className="text-xs font-mono uppercase tracking-wider text-zinc-300">
              On-Chain Registry
            </div>
            <div className="space-y-2 text-xs font-mono">
              <div className="rounded-xl bg-surface/80 border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-2">
                <div>
                  <div className="text-[10px] text-zinc-500 flex items-center gap-1.5">
                    <TokenUSDC variant="branded" size={13} />
                    <span>MockUSDC (mUSDC)</span>
                  </div>
                  <div className="text-zinc-200 mt-0.5">
                    {APP_CONFIG.mockUsdcAddress
                      ? shortAddr(APP_CONFIG.mockUsdcAddress)
                      : 'Pending Config'}
                  </div>
                </div>
                {APP_CONFIG.mockUsdcAddress && (
                  <a
                    href={`${APP_CONFIG.explorerBase}/address/${APP_CONFIG.mockUsdcAddress}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-zinc-400 hover:text-emerald-400 transition"
                    aria-label="Inspect MockUSDC on BaseScan"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                )}
              </div>

              <div className="rounded-xl bg-surface/80 border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-2">
                <div>
                  <div className="text-[10px] text-zinc-500 flex items-center gap-1.5">
                    <NetworkSepolia variant="branded" size={13} />
                    <span>MilestoneEscrow</span>
                  </div>
                  <div className="text-zinc-200 mt-0.5">
                    {APP_CONFIG.escrowAddress
                      ? shortAddr(APP_CONFIG.escrowAddress)
                      : 'Pending Config'}
                  </div>
                </div>
                {APP_CONFIG.escrowAddress && (
                  <a
                    href={`${APP_CONFIG.explorerBase}/address/${APP_CONFIG.escrowAddress}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-zinc-400 hover:text-emerald-400 transition"
                    aria-label="Inspect MilestoneEscrow on BaseScan"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Network Row */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span className="font-semibold text-zinc-300">Payseal.Fi v1.0</span>
            <span>•</span>
            <span>© {year} Non-Custodial Milestone Escrow Protocol</span>
          </div>
          <div className="font-mono flex items-center gap-3 text-[11px]">
            <span className="inline-flex items-center gap-1.5 text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Chain ID {APP_CONFIG.chainId}
            </span>
            <span className="text-zinc-700">|</span>
            <a
              href={APP_CONFIG.explorerBase}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-zinc-300 transition inline-flex items-center gap-1.5"
            >
              <NetworkSepolia variant="branded" size={13} />
              <span>BaseScan Sepolia</span>
              <ArrowUpRight className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
