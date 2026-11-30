import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Download,
  Edit3,
  Link2,
  PenTool,
  Plus,
  RotateCw,
  Trash2,
  Type,
  Wallet,
  X,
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

type InvoiceStep = 1 | 2 | 3 | 4;

interface LineItem {
  description: string;
  qty: string;
  price: string;
}

export function CreateInvoicePage() {
  const navigate = useNavigate();
  const { env, refetchAll } = useEscrowProjects();
  const { openConnectModal } = useConnectModal();
  const { showToast } = useTxToast();

  const [step, setStep] = useState<InvoiceStep>(1);
  const [issuedInvoiceId, setIssuedInvoiceId] = useState<string | null>(null);

  // Step 1: Your Client
  const [clientEmail, setClientEmail] = useState('');
  const [clientName, setClientName] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [region, setRegion] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('');
  const [taxId, setTaxId] = useState('');

  // Step 2: Line Items & Note
  const [items, setItems] = useState<LineItem[]>([
    { description: 'Design services', qty: '1', price: '100.00' },
  ]);
  const [noteToClient, setNoteToClient] = useState('');

  // Step 3: Payment & Signature
  const [currency, setCurrency] = useState<'USDC' | 'USDT'>('USDC');
  const [network, setNetwork] = useState<string>('Base');
  const [dueOption, setDueOption] = useState<'On receipt' | '7 days' | '14 days' | '30 days'>('On receipt');
  const [customDueDate, setCustomDueDate] = useState('');

  // Signature Modal
  const [isSignatureModalOpen, setIsSignatureModalOpen] = useState(false);
  const [signatureTab, setSignatureTab] = useState<'draw' | 'type'>('draw');
  const [typedSignature, setTypedSignature] = useState('');
  const [savedSignature, setSavedSignature] = useState<{
    type: 'draw' | 'type';
    value: string;
  } | null>(null);

  // Canvas Drawing Refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    if (isSignatureModalOpen && signatureTab === 'draw' && canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
      }
    }
  }, [isSignatureModalOpen, signatureTab]);

  const startDraw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
  };

  const endDraw = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const handleSaveSignature = () => {
    if (signatureTab === 'draw') {
      if (canvasRef.current) {
        setSavedSignature({
          type: 'draw',
          value: canvasRef.current.toDataURL('image/png'),
        });
      }
    } else if (typedSignature.trim()) {
      setSavedSignature({
        type: 'type',
        value: typedSignature.trim(),
      });
    }
    setIsSignatureModalOpen(false);
    showToast('Issuer signature saved!');
  };

  const subtotal = items.reduce(
    (sum, item) => sum + (Number(item.qty) || 0) * (Number(item.price) || 0),
    0
  );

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

  const handleIssueInvoice = () => {
    const newId = `INV-${Math.random().toString(16).slice(2, 10).toUpperCase()}`;
    setIssuedInvoiceId(newId);

    const record = {
      id: newId,
      project: items[0]?.description || 'Design Services',
      client: clientName.trim() || clientEmail.trim() || 'Client',
      clientEmail: clientEmail.trim() || 'billing@client.com',
      amount: subtotal,
      dueDate: customDueDate || dueOption,
      issuedDate: 'Nov 30, 2026',
      status: 'Awaiting payment',
      currency,
      network,
      note: noteToClient.trim(),
      items,
      signature: savedSignature,
    };

    try {
      const existingRaw = localStorage.getItem('payseal_custom_invoices');
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      localStorage.setItem(
        'payseal_custom_invoices',
        JSON.stringify([record, ...existing])
      );
    } catch {
      // ignore storage errors
    }

    showToast(`Invoice ${newId} issued!`);
  };

  const renderLiveInvoicePreview = () => (
    <div className={`${card3DClass} p-6 sm:p-7 space-y-6 border-t-cyan-400/40`}>
      {/* Top Header */}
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
              {issuedInvoiceId || 'Draft'}
            </div>
          </div>
          <div>
            <div className="text-zinc-500">Issued</div>
            <div className="font-medium text-zinc-200 mt-0.5">Nov 30, 2026</div>
          </div>
          <div>
            <div className="text-zinc-500">Due</div>
            <div className="font-medium text-zinc-200 mt-0.5">
              {customDueDate || dueOption}
            </div>
          </div>
        </div>
      </div>

      {/* From & Bill To */}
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
              {(clientName || clientEmail || 'C').slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate">
                {clientName || 'Client name'}
              </div>
              <div className="text-[11px] text-zinc-500 truncate">
                {clientEmail || 'billing@acme.com'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Line Items Table */}
      <div className="space-y-2 text-xs">
        <div className="grid grid-cols-12 text-[11px] text-zinc-500 pb-2 border-b border-white/10">
          <span className="col-span-6">Description</span>
          <span className="col-span-2 text-right">Qty</span>
          <span className="col-span-2 text-right">Price</span>
          <span className="col-span-2 text-right">Amount</span>
        </div>

        {items.map((item, idx) => {
          const lineAmt = (Number(item.qty) || 0) * (Number(item.price) || 0);
          return (
            <div
              key={idx}
              className="grid grid-cols-12 py-1.5 text-zinc-200 items-center"
            >
              <span className="col-span-6 truncate pr-2 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />
                <span className="truncate">{item.description || 'Line item'}</span>
              </span>
              <span className="col-span-2 text-right font-mono text-zinc-400">
                {item.qty || '1'}
              </span>
              <span className="col-span-2 text-right font-mono text-zinc-400">
                {(Number(item.price) || 0).toFixed(2)}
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
              {subtotal.toFixed(2)} {currency}
            </span>
          </div>
          <div className="flex justify-between text-sm font-bold text-white">
            <span>Total due</span>
            <span className="font-mono text-cyan-400">
              {subtotal.toFixed(2)} {currency}
            </span>
          </div>
        </div>
      </div>

      {/* Note to client */}
      {noteToClient.trim() && (
        <div className="text-xs space-y-1 pt-2 border-t border-white/10">
          <div className="text-zinc-500 font-semibold">Note</div>
          <p className="text-zinc-300 leading-relaxed">{noteToClient}</p>
        </div>
      )}

      {/* Issuer Signature */}
      {savedSignature && (
        <div className="text-xs space-y-1.5 pt-2 border-t border-white/10">
          <div className="text-zinc-500 font-semibold">Issuer signature</div>
          {savedSignature.type === 'draw' ? (
            <img
              src={savedSignature.value}
              alt="Issuer signature"
              className="h-12 object-contain"
            />
          ) : (
            <div className="text-2xl italic font-serif text-white tracking-wide">
              {savedSignature.value}
            </div>
          )}
        </div>
      )}

      {/* Payable In & Payment Instructions */}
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
          {issuedInvoiceId && (
            <div className="pt-1">
              <div className="text-[10px] text-zinc-500">Receiving wallet</div>
              <div className="text-[10px] font-mono text-zinc-300 truncate bg-white/5 px-2 py-1 rounded mt-0.5">
                {walletAddress}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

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
      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-8 py-6 sm:py-10">
        {issuedInvoiceId ? (
          /* ISSUED INVOICE DETAIL VIEW (Image 8) */
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight font-mono">
                    {issuedInvoiceId}
                  </h1>
                  <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-zinc-200">
                    Awaiting payment
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      window.print();
                    }}
                    className="px-4 py-1.5 rounded-full bg-[#141720] hover:bg-white/10 border border-white/10 text-xs font-semibold text-white inline-flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Save invoice as PDF</span>
                  </button>
                </div>
                <p className="text-xs sm:text-sm text-zinc-400 mt-1.5">
                  For {clientName || clientEmail || 'Client'} · issued Nov 30, 2026
                </p>
              </div>

              <Link
                to="/invoices"
                className="px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white self-start sm:self-auto"
              >
                All invoices
              </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Live Invoice Card */}
              <div className="lg:col-span-7">{renderLiveInvoicePreview()}</div>

              {/* Right: Status, Payment Link & Void */}
              <div className="lg:col-span-5 space-y-5">
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-3 text-xs text-emerald-200">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-emerald-300">Invoice issued</div>
                    <div className="mt-0.5 text-emerald-200/80">
                      Copy the link below and send it to {clientName || 'your client'}.
                    </div>
                  </div>
                </div>

                <div className={`${card3DClass} p-6 space-y-5`}>
                  <div>
                    <div className="text-xs text-zinc-400">Total</div>
                    <div className="text-3xl font-extrabold text-white font-mono mt-1">
                      {subtotal.toFixed(2)}{' '}
                      <span className="text-sm font-normal text-zinc-400">{currency}</span>
                    </div>
                    <div className="text-xs text-zinc-500 mt-1">
                      Due {customDueDate || dueOption}
                    </div>
                  </div>

                  <div className="space-y-4 pt-3 border-t border-white/10 text-xs">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold text-white">Invoice issued</div>
                        <div className="text-zinc-500">Nov 30, 2026</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="w-4 h-4 rounded-full border border-white/20 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-semibold text-zinc-300">Payment submitted</div>
                        <div className="text-zinc-500">Waiting for your client</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="w-4 h-4 rounded-full border border-white/20 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-semibold text-zinc-300">Payment confirmed</div>
                        <div className="text-zinc-500">Funds arrive in your wallet</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className={`${card3DClass} p-5 space-y-3`}>
                  <div className="text-xs font-bold text-white">Payment link</div>
                  <div className="flex items-center gap-2 p-2 rounded-xl bg-[#090b10] border border-white/10">
                    <Link2 className="w-4 h-4 text-zinc-500 ml-1 shrink-0" />
                    <span className="text-xs font-mono text-zinc-300 truncate flex-1">
                      https://payseal.fi/pay/invoices#{issuedInvoiceId.toLowerCase()}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(
                          `https://payseal.fi/pay/invoices#${issuedInvoiceId.toLowerCase()}`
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
                    {clientName || 'Client'} signs in with {clientEmail || 'their wallet'} to pay.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    showToast(`Invoice ${issuedInvoiceId} voided.`);
                    navigate({ to: '/invoices' });
                  }}
                  className="text-xs font-semibold text-rose-400 hover:text-rose-300 transition cursor-pointer"
                >
                  Void invoice
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* 4-STEP INVOICE CREATOR + LIVE PREVIEW (Images 1-7) */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Panel: Multi-step Form */}
            <div className={`lg:col-span-5 ${card3DClass} p-5 sm:p-7 space-y-6`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                    <img
                      src="/payseal-logo.png"
                      alt="Payseal"
                      className="w-4 h-4 rotate-90 object-contain"
                    />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">Invoice creator</div>
                    <div className="text-[11px] text-zinc-500">Payseal.Fi</div>
                  </div>
                </div>

                <Link
                  to="/invoices"
                  className="px-3.5 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white transition"
                >
                  All invoices
                </Link>
              </div>

              {step === 1 ? (
                /* STEP 1: Your Client */
                <div className="space-y-4">
                  <h2 className="text-xl font-bold text-white">Your client</h2>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-300">Client email</label>
                    <input
                      type="email"
                      placeholder="billing@acme.com"
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#090b10] border border-white/10 text-sm text-white focus:outline-none focus:border-cyan-500"
                    />
                    <p className="text-[11px] text-zinc-500">
                      Your client needs a Payseal.Fi account or wallet with this email to pay.
                    </p>
                  </div>

                  <div className="pt-2 space-y-3">
                    <div className="text-xs font-bold text-zinc-300">Billing details</div>

                    <div className="space-y-1">
                      <label className="text-[11px] text-zinc-400">Client or company name</label>
                      <input
                        type="text"
                        placeholder="Acme Inc."
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl bg-[#090b10] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] text-zinc-400">Street address (optional)</label>
                      <input
                        type="text"
                        value={street}
                        onChange={(e) => setStreet(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl bg-[#090b10] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] text-zinc-400">City (optional)</label>
                        <input
                          type="text"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl bg-[#090b10] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] text-zinc-400">State / region (optional)</label>
                        <input
                          type="text"
                          value={region}
                          onChange={(e) => setRegion(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl bg-[#090b10] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] text-zinc-400">Postal code (optional)</label>
                        <input
                          type="text"
                          value={postalCode}
                          onChange={(e) => setPostalCode(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl bg-[#090b10] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] text-zinc-400">Country (optional)</label>
                        <input
                          type="text"
                          value={country}
                          onChange={(e) => setCountry(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl bg-[#090b10] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-500"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] text-zinc-400">Tax ID (optional)</label>
                      <input
                        type="text"
                        value={taxId}
                        onChange={(e) => setTaxId(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl bg-[#090b10] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="w-full py-3 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    <span>Next (1/4)</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : step === 2 ? (
                /* STEP 2: What are you billing for? */
                <div className="space-y-4">
                  <div>
                    <h2 className="text-xl font-bold text-white">What are you billing for?</h2>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      List each product or service and its price.
                    </p>
                  </div>

                  <div className="space-y-3">
                    {items.map((item, idx) => (
                      <div key={idx} className="grid grid-cols-12 gap-2 items-end">
                        <div className="col-span-6 space-y-1">
                          {idx === 0 && (
                            <label className="text-[11px] font-semibold text-zinc-400">
                              Description
                            </label>
                          )}
                          <input
                            type="text"
                            placeholder="Design services"
                            value={item.description}
                            onChange={(e) =>
                              setItems((prev) =>
                                prev.map((it, i) =>
                                  i === idx ? { ...it, description: e.target.value } : it
                                )
                              )
                            }
                            className="w-full px-3 py-2 rounded-xl bg-[#090b10] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-500"
                          />
                        </div>

                        <div className="col-span-2 space-y-1">
                          {idx === 0 && (
                            <label className="text-[11px] font-semibold text-zinc-400">Qty</label>
                          )}
                          <input
                            type="number"
                            min="1"
                            value={item.qty}
                            onChange={(e) =>
                              setItems((prev) =>
                                prev.map((it, i) =>
                                  i === idx ? { ...it, qty: e.target.value } : it
                                )
                              )
                            }
                            className="w-full px-2.5 py-2 rounded-xl bg-[#090b10] border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-cyan-500"
                          />
                        </div>

                        <div className="col-span-3 space-y-1">
                          {idx === 0 && (
                            <label className="text-[11px] font-semibold text-zinc-400">
                              Unit price
                            </label>
                          )}
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="0.00"
                            value={item.price}
                            onChange={(e) =>
                              setItems((prev) =>
                                prev.map((it, i) =>
                                  i === idx ? { ...it, price: e.target.value } : it
                                )
                              )
                            }
                            className="w-full px-2.5 py-2 rounded-xl bg-[#090b10] border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-cyan-500"
                          />
                        </div>

                        <div className="col-span-1 flex justify-end pb-2">
                          {items.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setItems((prev) => prev.filter((_, i) => i !== idx))
                              }
                              className="text-zinc-500 hover:text-rose-400 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() =>
                        setItems((prev) => [...prev, { description: '', qty: '1', price: '0.00' }])
                      }
                      className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add another item</span>
                    </button>
                  </div>

                  <div className="flex justify-between px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs font-mono">
                    <span className="text-zinc-400">Subtotal</span>
                    <span className="text-white font-bold">
                      {subtotal.toFixed(2)} {currency}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-300">
                      Note to client (optional)
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Payment terms, thank-you message..."
                      value={noteToClient}
                      onChange={(e) => setNoteToClient(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#090b10] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-500 resize-none"
                    />
                  </div>

                  <div className="flex justify-between text-xs pt-2 border-t border-white/10">
                    <span className="text-zinc-400">Total</span>
                    <span className="font-mono font-bold text-white">
                      {subtotal.toFixed(2)} {currency}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="px-4 py-2.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Back</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="flex-1 py-2.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      <span>Next (2/4)</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : step === 3 ? (
                /* STEP 3: How should they pay? + Signature */
                <div className="space-y-4">
                  <div>
                    <h2 className="text-xl font-bold text-white">How should they pay?</h2>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Pick the stablecoin, network and due date.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-300">Currency</label>
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value as 'USDC' | 'USDT')}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#090b10] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
                    >
                      <option value="USDC">USDC (USD Coin)</option>
                      <option value="USDT">USDT (Tether USD)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-300">Network</label>
                    <select
                      value={network}
                      onChange={(e) => setNetwork(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#090b10] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
                    >
                      <option value="Base">Base</option>
                      <option value="Polygon">Polygon</option>
                      <option value="Ethereum">Ethereum</option>
                      <option value="Arbitrum">Arbitrum</option>
                      <option value="Optimism">Optimism</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-zinc-300">
                      Due date (optional)
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {(['On receipt', '7 days', '14 days', '30 days'] as const).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setDueOption(opt);
                            setCustomDueDate('');
                          }}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                            dueOption === opt && !customDueDate
                              ? 'bg-blue-600 text-white font-semibold'
                              : 'bg-[#090b10] border border-white/10 text-zinc-400 hover:text-white'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                    <input
                      type="date"
                      value={customDueDate}
                      onChange={(e) => setCustomDueDate(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-[#090b10] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div className="space-y-2 pt-2">
                    <label className="text-xs font-semibold text-zinc-300">
                      Issuer signature (optional)
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setIsSignatureModalOpen(true)}
                        className="px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <PenTool className="w-3.5 h-3.5" />
                        <span>{savedSignature ? 'Edit signature' : 'Add signature'}</span>
                      </button>
                      {savedSignature && (
                        <button
                          type="button"
                          onClick={() => setSavedSignature(null)}
                          className="px-4 py-2 rounded-full bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-xs font-semibold text-rose-300 cursor-pointer"
                        >
                          Remove signature
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] text-zinc-500 flex items-center gap-1.5 pt-1">
                      <Wallet className="w-3.5 h-3.5" />
                      <span>Payment goes directly to your Payseal.Fi wallet.</span>
                    </p>
                  </div>

                  <div className="flex justify-between text-xs pt-2 border-t border-white/10">
                    <span className="text-zinc-400">Total</span>
                    <span className="font-mono font-bold text-white">
                      {subtotal.toFixed(2)} {currency}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="px-4 py-2.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Back</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep(4)}
                      className="flex-1 py-2.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      <span>Next (3/4)</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                /* STEP 4: Review and issue */
                <div className="space-y-4">
                  <div>
                    <h2 className="text-xl font-bold text-white">Review and issue</h2>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Check everything before you create the payment link.
                    </p>
                  </div>

                  <div className="divide-y divide-white/10 rounded-2xl bg-[#090b10] border border-white/10 px-4 text-xs">
                    <div className="py-3 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-zinc-500">Bill to</div>
                        <div className="font-bold text-white mt-0.5">
                          {clientName || 'Client name'}
                        </div>
                        <div className="text-[11px] text-zinc-400">
                          {clientEmail || 'billing@acme.com'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="text-cyan-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Edit</span>
                      </button>
                    </div>

                    <div className="py-3 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-zinc-500">Items</div>
                        <div className="font-bold text-white mt-0.5">
                          {items.length} item{items.length > 1 ? 's' : ''}
                        </div>
                        <div className="text-[11px] text-zinc-400">
                          {items[0]?.description || 'Design services'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="text-cyan-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Edit</span>
                      </button>
                    </div>

                    <div className="py-3 flex items-center justify-between gap-2">
                      <span className="text-zinc-500">Total</span>
                      <span className="text-lg font-extrabold text-white font-mono">
                        {subtotal.toFixed(2)} {currency}
                      </span>
                    </div>

                    <div className="py-3 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-zinc-500">Paid with</div>
                        <div className="font-bold text-white mt-0.5">
                          {currency} on {network}
                        </div>
                        <div className="text-[11px] text-zinc-400">
                          Due {customDueDate || dueOption}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep(3)}
                        className="text-cyan-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Edit</span>
                      </button>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 space-y-2 text-xs">
                    <div className="font-bold text-white">What happens next</div>
                    <div className="space-y-1.5 text-[11px] text-zinc-300">
                      <div>1. You get a payment link to copy and send</div>
                      <div>2. Client signs in with wallet or email and pays</div>
                      <div>3. Funds arrive in your wallet once the network confirms.</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="px-4 py-2.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Back</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleIssueInvoice}
                      className="flex-1 py-2.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      <span>Issue invoice</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Right Panel: Live Invoice Preview */}
            <div className="lg:col-span-7 lg:sticky lg:top-24">
              {renderLiveInvoicePreview()}
            </div>
          </div>
        )}
      </main>

      {/* Modal: Add Your Signature (Draw / Type) */}
      <AnimatePresence>
        {isSignatureModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSignatureModalOpen(false)}
              className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className={`relative w-full max-w-md ${card3DClass} p-6 z-10 space-y-5`}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-white">Add your signature</h3>
                <button
                  type="button"
                  onClick={() => setIsSignatureModalOpen(false)}
                  className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Draw / Type Tabs */}
              <div className="flex items-center gap-4 border-b border-white/10 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setSignatureTab('draw')}
                  className={`pb-2.5 flex items-center gap-1.5 border-b-2 transition cursor-pointer ${
                    signatureTab === 'draw'
                      ? 'border-cyan-400 text-white'
                      : 'border-transparent text-zinc-400 hover:text-white'
                  }`}
                >
                  <PenTool className="w-3.5 h-3.5" />
                  <span>Draw</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSignatureTab('type')}
                  className={`pb-2.5 flex items-center gap-1.5 border-b-2 transition cursor-pointer ${
                    signatureTab === 'type'
                      ? 'border-cyan-400 text-white'
                      : 'border-transparent text-zinc-400 hover:text-white'
                  }`}
                >
                  <Type className="w-3.5 h-3.5" />
                  <span>Type</span>
                </button>
              </div>

              {signatureTab === 'draw' ? (
                <div className="space-y-2">
                  <div className="rounded-2xl bg-[#090b10] border border-white/10 overflow-hidden">
                    <canvas
                      ref={canvasRef}
                      width={380}
                      height={140}
                      onMouseDown={startDraw}
                      onMouseMove={draw}
                      onMouseUp={endDraw}
                      onMouseLeave={endDraw}
                      onTouchStart={startDraw}
                      onTouchMove={draw}
                      onTouchEnd={endDraw}
                      className="w-full h-36 cursor-crosshair touch-none"
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-zinc-500">
                    <span>Draw your signature above</span>
                    <button
                      type="button"
                      onClick={clearCanvas}
                      className="text-zinc-300 hover:text-white cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="p-4 rounded-2xl bg-[#090b10] border border-white/10 space-y-3">
                    <label className="text-[11px] text-zinc-400">Type your name</label>
                    <input
                      type="text"
                      placeholder="e.g. Ikhsan"
                      value={typedSignature}
                      onChange={(e) => setTypedSignature(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#141720] border border-white/10 text-sm text-white focus:outline-none focus:border-cyan-500"
                    />
                    {typedSignature.trim() && (
                      <div className="pt-2 text-center text-3xl italic font-serif text-white">
                        {typedSignature}
                      </div>
                    )}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handleSaveSignature}
                className="w-full py-3 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-sm transition cursor-pointer"
              >
                Save signature
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
