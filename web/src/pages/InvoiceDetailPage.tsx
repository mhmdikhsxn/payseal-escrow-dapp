import { useMemo } from 'react';
import { Link, useNavigate, useParams } from '@tanstack/react-router';
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  Bell,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Link2,
  RotateCw,
  Wallet,
} from 'lucide-react';
import { useConnectModal } from '@rainbow-me/rainbowkit';
import {
  NetworkArbitrumOne,
  NetworkBase,
  NetworkEthereum,
  NetworkOptimism,
  NetworkPolygon,
  TokenUSDC,
  TokenUSDT,
} from '@web3icons/react';
import { useEscrowProjects } from '@/hooks/useEscrowData';
import { useTxToast } from '@/hooks/useTxToast';
import { shortAddr } from '@/lib/utils';

interface StoredInvoice {
  id: string;
  project: string;
  client: string;
  clientEmail?: string;
  amount: number;
  dueDate: string;
  issuedDate?: string;
  status: string;
  currency?: 'USDC' | 'USDT';
  network?: string;
  note?: string;
  items?: Array<{ description: string; qty: string; price: string }>;
  signature?: { type: 'draw' | 'type'; value: string } | null;
}

const DEFAULT_INVOICES: StoredInvoice[] = [
  {
    id: 'INV-2026-041',
    project: 'Mobile Dev',
    client: 'mhmdikhsn.id',
    clientEmail: 'billing@mhmdikhsn.id',
    amount: 10000,
    dueDate: 'Dec 08, 2026',
    issuedDate: 'Nov 29, 2026',
    status: 'Pending Escrow',
    currency: 'USDC',
    network: 'Base',
    note: 'Milestone #1 UI/UX & React Native Core architecture.',
    items: [
      { description: 'UI/UX & React Native Core', qty: '1', price: '10000.00' },
    ],
  },
  {
    id: 'INV-2026-039',
    project: 'Smart Contract Audit & Escrow QA',
    client: 'guildtreasury.eth',
    clientEmail: 'treasury@guildprotocol.io',
    amount: 3250,
    dueDate: 'Dec 01, 2026',
    issuedDate: 'Nov 24, 2026',
    status: 'Paid',
    currency: 'USDC',
    network: 'Base',
    note: 'Phase 1 ReentrancyGuard & SafeERC20 verification.',
    items: [
      { description: 'Reentrancy & Gas Optimization Audit', qty: '1', price: '3250.00' },
    ],
  },
  {
    id: 'INV-2026-035',
    project: 'Cross-Chain Bridge UI Overhaul',
    client: 'orbitlabs.base',
    clientEmail: 'ops@orbitlabs.xyz',
    amount: 7000,
    dueDate: 'Nov 22, 2026',
    issuedDate: 'Nov 12, 2026',
    status: 'Paid',
    currency: 'USDC',
    network: 'Base',
    note: 'Production React implementation & Web3 wallet connect integration.',
    items: [
      { description: 'Production React Implementation', qty: '1', price: '7000.00' },
    ],
  },
];

export function InvoiceDetailPage() {
  const { id } = useParams({ from: '/invoices/$id' });
  const navigate = useNavigate();
  const { env, refetchAll } = useEscrowProjects();
  const { openConnectModal } = useConnectModal();
  const { showToast } = useTxToast();

  const invoice = useMemo<StoredInvoice>(() => {
    try {
      const savedRaw = localStorage.getItem('payseal_custom_invoices');
      if (savedRaw) {
        const parsed = JSON.parse(savedRaw) as StoredInvoice[];
        const found = parsed.find((inv) => inv.id === id);
        if (found) return found;
      }
    } catch {
      // ignore storage errors
    }
    return (
      DEFAULT_INVOICES.find((inv) => inv.id === id) ?? {
        id,
        project: 'Milestone Escrow Invoice',
        client: 'Client',
        clientEmail: 'billing@client.com',
        amount: 1000,
        dueDate: 'On receipt',
        issuedDate: 'Nov 30, 2026',
        status: 'Awaiting payment',
        currency: 'USDC',
        network: 'Base',
        items: [{ description: 'Milestone Deliverable', qty: '1', price: '1000.00' }],
      }
    );
  }, [id]);

  const currency = invoice.currency || 'USDC';
  const network = invoice.network || 'Base';
  const lineItems = invoice.items?.length
    ? invoice.items
    : [{ description: invoice.project, qty: '1', price: invoice.amount.toFixed(2) }];
  const isPaid = invoice.status === 'Paid';

  const displayUsername = env.activeAddress
    ? `${shortAddr(env.activeAddress)}`
    : 'mhmdikhsn.id';
  const walletAddress =
    env.activeAddress || '0xe501a7b24106d47f45830180a5ed9b071fdcdef8';

  const card3DClass =
    'rounded-3xl bg-gradient-to-b from-[#161923] via-[#11131b] to-[#0b0d13] border border-white/10 border-t-white/20 shadow-[0_18px_36px_-6px_rgba(0,0,0,0.85),inset_0_1px_1px_rgba(255,255,255,0.1)]';

  const getNetworkIcon = (net: string) => {
    switch (net) {
      case 'Polygon':
        return <NetworkPolygon variant="branded" size={16} />;
      case 'Ethereum':
        return <NetworkEthereum variant="branded" size={16} />;
      case 'Arbitrum':
        return <NetworkArbitrumOne variant="branded" size={16} />;
      case 'Optimism':
        return <NetworkOptimism variant="branded" size={16} />;
      default:
        return <NetworkBase variant="branded" size={16} />;
    }
  };

  return (
    <div className="min-h-screen text-white flex flex-col font-sans">
      {/* Header matching Dashboard */}
      <header className="sticky top-0 z-40 bg-[#080a0f]/90 backdrop-blur-xl border-b border-white/10 px-4 sm:px-8 py-3.5 shadow-[0_6px_24px_rgba(0,0,0,0.5)]">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <Link
            to="/"
            className="flex items-center gap-2 text-white hover:opacity-90 transition cursor-pointer"
          >
            <img
              src="/payseal-logo.png"
              alt="Payseal.Fi logo"
              className="w-6 h-6 rotate-90 object-contain shrink-0 drop-shadow-[0_2px_10px_rgba(6,182,212,0.25)]"
            />
            <span className="text-base sm:text-lg font-bold tracking-tight text-white flex items-center gap-1.5">
              Payseal.Fi
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 font-semibold border border-cyan-500/30">
                Base
              </span>
            </span>
          </Link>

          <nav className="hidden md:inline-flex items-center p-1 rounded-full bg-[#12151f] border border-white/10 text-xs font-medium shadow-inner">
            {(
              [
                { label: 'Projects', to: '/projects', active: false },
                { label: 'Invoices', to: '/invoices', active: true },
                { label: 'Wallet', to: '/wallet', active: false },
                { label: 'Transactions', to: '/transactions', active: false },
                { label: 'Disputes', to: '/disputes', active: false },
              ] as const
            ).map((tab) => (
              <Link
                key={tab.label}
                to={tab.to}
                className={`px-4 py-1.5 rounded-full transition-all duration-200 ${
                  tab.active
                    ? 'bg-white text-black font-semibold shadow-sm'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {tab.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/notifications"
              aria-label="Notifications"
              className="p-2 rounded-full bg-[#12151f] hover:bg-white/10 text-zinc-300 border border-white/10 transition"
            >
              <Bell className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={() => {
                refetchAll?.();
                showToast('Synced on-chain state');
              }}
              aria-label="Refresh"
              className="p-2 rounded-full bg-[#12151f] hover:bg-white/10 text-zinc-300 border border-white/10 transition cursor-pointer"
            >
              <RotateCw className="w-4 h-4" />
            </button>
            {env.isConnected ? (
              <Link
                to="/invoices"
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#12151f] hover:bg-white/10 border border-white/10 text-xs font-medium text-white transition"
              >
                <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-cyan-500 to-emerald-400 flex items-center justify-center text-[10px] font-bold text-black shrink-0">
                  P
                </div>
                <span className="font-mono text-zinc-200 hidden sm:inline">
                  {displayUsername}
                </span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={openConnectModal}
                className="px-3.5 py-2 rounded-full bg-gradient-to-r from-[#077A65] via-[#098C76] to-[#0A8884] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Wallet className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Connect Wallet</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-8 py-6 sm:py-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="mb-2">
              <Link
                to="/invoices"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All invoices</span>
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight font-mono">
                {invoice.id}
              </h1>
              <span
                className={`px-3 py-1 rounded-full border text-xs font-semibold ${
                  isPaid
                    ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                    : 'bg-white/10 border-white/15 text-zinc-200'
                }`}
              >
                {invoice.status}
              </span>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-1.5 rounded-full bg-[#141720] hover:bg-white/10 border border-white/10 text-xs font-semibold text-white inline-flex items-center gap-1.5 transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save invoice as PDF</span>
              </button>
            </div>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1.5">
              For {invoice.client} · issued {invoice.issuedDate || 'Nov 30, 2026'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Full Invoice Card */}
          <div className="lg:col-span-7">
            <div className={`${card3DClass} p-6 sm:p-7 space-y-6 border-t-cyan-400/40`}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-2">
                  <img
                    src="/payseal-logo.png"
                    alt="Payseal.Fi"
                    className="w-5 h-5 rotate-90 object-contain"
                  />
                  <span className="text-base font-bold text-white tracking-tight">
                    Payseal.Fi
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-4 text-[11px]">
                  <div>
                    <div className="text-zinc-500">Invoice number</div>
                    <div className="font-mono font-bold text-white mt-0.5">
                      {invoice.id}
                    </div>
                  </div>
                  <div>
                    <div className="text-zinc-500">Issued</div>
                    <div className="font-medium text-zinc-200 mt-0.5">
                      {invoice.issuedDate || 'Nov 30, 2026'}
                    </div>
                  </div>
                  <div>
                    <div className="text-zinc-500">Due</div>
                    <div className="font-medium text-zinc-200 mt-0.5">
                      {invoice.dueDate}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-[#090b10] border border-white/10">
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1 text-[10px] font-mono uppercase text-zinc-400 bg-white/5 px-2 py-0.5 rounded-full">
                    <ArrowUpRight className="w-3 h-3 text-cyan-400" />
                    <span>From</span>
                  </div>
                  <div className="flex items-center gap-2.5 pt-1">
                    <div className="w-7 h-7 rounded-full bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-[10px] font-bold text-cyan-300 shrink-0">
                      PF
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">
                        {displayUsername}
                      </div>
                      <div className="text-[11px] text-zinc-500 truncate">
                        builder@payseal.fi
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 sm:border-l sm:border-white/10 sm:pl-4">
                  <div className="inline-flex items-center gap-1 text-[10px] font-mono uppercase text-zinc-400 bg-white/5 px-2 py-0.5 rounded-full">
                    <ArrowDownLeft className="w-3 h-3 text-emerald-400" />
                    <span>Bill to</span>
                  </div>
                  <div className="flex items-center gap-2.5 pt-1">
                    <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-[10px] font-bold text-zinc-300 shrink-0">
                      {invoice.client.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">
                        {invoice.client}
                      </div>
                      <div className="text-[11px] text-zinc-500 truncate">
                        {invoice.clientEmail || 'billing@client.com'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="grid grid-cols-12 text-[11px] text-zinc-500 pb-2 border-b border-white/10">
                  <span className="col-span-6">Description</span>
                  <span className="col-span-2 text-right">Qty</span>
                  <span className="col-span-2 text-right">Price</span>
                  <span className="col-span-2 text-right">Amount</span>
                </div>

                {lineItems.map((item, idx) => {
                  const lineAmt =
                    (Number(item.qty) || 1) * (Number(item.price) || invoice.amount);
                  return (
                    <div
                      key={idx}
                      className="grid grid-cols-12 py-1.5 text-zinc-200 items-center"
                    >
                      <span className="col-span-6 truncate pr-2 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />
                        <span className="truncate">{item.description}</span>
                      </span>
                      <span className="col-span-2 text-right font-mono text-zinc-400">
                        {item.qty}
                      </span>
                      <span className="col-span-2 text-right font-mono text-zinc-400">
                        {Number(item.price).toFixed(2)}
                      </span>
                      <span className="col-span-2 text-right font-mono font-semibold text-white">
                        {lineAmt.toFixed(2)}
                      </span>
                    </div>
                  );
                })}

                <div className="pt-3 border-t border-white/10 space-y-1.5">
                  <div className="flex justify-between text-zinc-400">
                    <span>Subtotal</span>
                    <span className="font-mono">
                      {invoice.amount.toFixed(2)} {currency}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-white">
                    <span>Total due</span>
                    <span className="font-mono text-cyan-400">
                      {invoice.amount.toFixed(2)} {currency}
                    </span>
                  </div>
                </div>
              </div>

              {invoice.note && (
                <div className="text-xs space-y-1 pt-2 border-t border-white/10">
                  <div className="text-zinc-500 font-semibold">Note</div>
                  <p className="text-zinc-300 leading-relaxed">{invoice.note}</p>
                </div>
              )}

              {invoice.signature && (
                <div className="text-xs space-y-1.5 pt-2 border-t border-white/10">
                  <div className="text-zinc-500 font-semibold">Issuer signature</div>
                  {invoice.signature.type === 'draw' ? (
                    <img
                      src={invoice.signature.value}
                      alt="Issuer signature"
                      className="h-12 object-contain"
                    />
                  ) : (
                    <div className="text-2xl italic font-serif text-white tracking-wide">
                      {invoice.signature.value}
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10 text-xs">
                <div className="space-y-1.5">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-semibold text-zinc-400">
                    Payable in
                  </span>
                  <div className="text-[11px] text-zinc-400">
                    {currency === 'USDC' ? 'USD Coin' : 'Tether USD'}
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-semibold text-white">
                    {currency === 'USDC' ? (
                      <TokenUSDC variant="branded" size={16} />
                    ) : (
                      <TokenUSDT variant="branded" size={16} />
                    )}
                    <span>{currency}</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-semibold text-zinc-400">
                    Payment instructions
                  </span>
                  <div className="text-[11px] text-zinc-500">Network</div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-white">
                    {getNetworkIcon(network)}
                    <span>{network}</span>
                  </div>
                  <div className="pt-1">
                    <div className="text-[10px] text-zinc-500">Receiving wallet</div>
                    <div className="text-[10px] font-mono text-zinc-300 truncate bg-white/5 px-2 py-1 rounded mt-0.5">
                      {walletAddress}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Status, Payment Link & Void */}
          <div className="lg:col-span-5 space-y-5">
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-3 text-xs text-emerald-200">
              <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-emerald-300">
                  {isPaid ? 'Payment settled' : 'Invoice issued'}
                </div>
                <div className="mt-0.5 text-emerald-200/80">
                  {isPaid
                    ? `Funds from ${invoice.client} have settled into your wallet.`
                    : `Copy the link below and send it to ${invoice.client}.`}
                </div>
              </div>
            </div>

            <div className={`${card3DClass} p-6 space-y-5`}>
              <div>
                <div className="text-xs text-zinc-400">Total</div>
                <div className="text-3xl font-extrabold text-white font-mono mt-1">
                  {invoice.amount.toFixed(2)}{' '}
                  <span className="text-sm font-normal text-zinc-400">{currency}</span>
                </div>
                <div className="text-xs text-zinc-500 mt-1">Due {invoice.dueDate}</div>
              </div>

              <div className="space-y-4 pt-3 border-t border-white/10 text-xs">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-white">Invoice issued</div>
                    <div className="text-zinc-500">
                      {invoice.issuedDate || 'Nov 30, 2026'}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  {isPaid ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <span className="w-4 h-4 rounded-full border border-white/20 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="font-semibold text-zinc-300">Payment submitted</div>
                    <div className="text-zinc-500">
                      {isPaid ? 'Confirmed on-chain' : 'Waiting for your client'}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  {isPaid ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <span className="w-4 h-4 rounded-full border border-white/20 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="font-semibold text-zinc-300">Payment confirmed</div>
                    <div className="text-zinc-500">
                      {isPaid ? 'Settled to wallet' : 'Funds arrive in your wallet'}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className={`${card3DClass} p-5 space-y-3`}>
              <div className="text-xs font-bold text-white">Payment link</div>
              <div className="flex items-center gap-2 p-2 rounded-xl bg-[#090b10] border border-white/10">
                <Link2 className="w-4 h-4 text-zinc-500 ml-1 shrink-0" />
                <span className="text-xs font-mono text-zinc-300 truncate flex-1">
                  https://payseal.fi/pay/invoices#{invoice.id.toLowerCase()}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(
                      `https://payseal.fi/pay/invoices#${invoice.id.toLowerCase()}`
                    );
                    showToast('Payment link copied!');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Copy className="w-3 h-3" />
                  <span>Copy</span>
                </button>
              </div>
              <p className="text-[11px] text-zinc-500">
                {invoice.client} signs in with {invoice.clientEmail || 'their wallet'} to pay.
              </p>
            </div>

            {!isPaid && (
              <button
                type="button"
                onClick={() => {
                  showToast(`Invoice ${invoice.id} voided.`);
                  navigate({ to: '/invoices' });
                }}
                className="text-xs font-semibold text-rose-400 hover:text-rose-300 transition cursor-pointer"
              >
                Void invoice
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
