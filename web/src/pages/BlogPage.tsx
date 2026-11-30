import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, BookOpen, Clock, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface BlogArticle {
  slug: string;
  category: 'Protocol Design' | 'Security' | 'Guides';
  title: string;
  excerpt: string;
  readTime: string;
  date: string;
  sections: Array<{ heading: string; body: string }>;
}

const ARTICLES: BlogArticle[] = [
  {
    slug: 'seven-day-safety-hatch',
    category: 'Protocol Design',
    title: 'Inside the 7-Day Safety Hatch: Ending Client Ghosting On-Chain',
    excerpt:
      'How MilestoneEscrow guarantees deterministic payout for Freelancers when a Client becomes unresponsive after deliverable submission.',
    readTime: '4 min read',
    date: 'Nov 2026',
    sections: [
      {
        heading: 'The Freelance Liquidity Problem',
        body: 'In traditional escrow platforms, an unresponsive client leaves funds trapped indefinitely in manual support queues. Payseal.Fi encodes a transparent 7-day timeout window directly in MilestoneEscrow.sol.',
      },
      {
        heading: 'How submitMilestone() Starts the Clock',
        body: 'When a Freelancer submits deliverable evidence via submitMilestone(), the contract stores a keccak256 deliverableHash and records block.timestamp in submittedAt. The Client has 7 full days to review, approve, or raise a dispute.',
      },
      {
        heading: 'Permissionless Timeout Settlement',
        body: 'If 7 days elapse with no approval and no dispute freeze, the Freelancer can invoke claimTimeoutRelease() to transfer the locked mUSDC directly to their wallet, with no admin key required.',
      },
    ],
  },
  {
    slug: 'eip191-hybrid-architecture',
    category: 'Security',
    title: 'Hybrid Web3 + Web2: Anchoring EIP-191 Metadata Without Gas Bloat',
    excerpt:
      'Why Payseal.Fi keeps heavy project scopes, deliverable URLs, and dispute notes in PostgreSQL while verifying every write with Viem EIP-191 signatures.',
    readTime: '5 min read',
    date: 'Nov 2026',
    sections: [
      {
        heading: 'Keeping Contract Storage Lean',
        body: 'Storing long descriptions and URLs directly in EVM storage wastes gas on every transaction. Instead, MilestoneEscrow stores a single 32-byte metadataHash and deliverableHash per project and milestone.',
      },
      {
        heading: 'Cryptographic Party Verification',
        body: 'Before our Hono API persists project metadata, deliverable links, or dispute evidence to PostgreSQL, Viem verifyMessage() checks that the EIP-191 personal_sign payload matches the exact on-chain Client, Freelancer, or Arbiter address.',
      },
    ],
  },
  {
    slug: 'proportional-dispute-arbitration',
    category: 'Protocol Design',
    title: 'Proportional Dispute Resolution & Pay-Only-If-Disputed Arbiter Fees',
    excerpt:
      'A closer look at basis-point fund splitting, CEI reentrancy protection, and why Arbiters earn fees exclusively when mediating frozen milestones.',
    readTime: '3 min read',
    date: 'Nov 2026',
    sections: [
      {
        heading: 'Zero Drag on Happy-Path Milestones',
        body: 'When projects run smoothly, 100% of every milestone payout flows directly to the Freelancer. The pre-agreed Arbiter Fee (0% to 10%) is deducted strictly inside resolveDispute().',
      },
      {
        heading: 'Exact Basis-Point Split',
        body: 'During an active dispute, the designated Arbiter sets clientBps between 0 and 10,000. The contract deducts the arbiter fee first, transfers the Client refund share, and sends the remaining balance to the Freelancer in one atomic ReentrancyGuard-protected transaction.',
      },
    ],
  },
  {
    slug: 'base-sepolia-deployment-guide',
    category: 'Guides',
    title: 'Getting Started on Base Sepolia: Wallets, mUSDC & Two-Step Funding',
    excerpt:
      'A practical walkthrough for Clients and Freelancers covering ERC-20 allowance approval, locking funds, and tracking live BaseScan events.',
    readTime: '4 min read',
    date: 'Nov 2026',
    sections: [
      {
        heading: 'Why Two-Step ERC-20 Funding?',
        body: 'Unlike native ETH transfers, ERC-20 tokens like USDC require explicit spender approval before MilestoneEscrow can pull funds via SafeERC20.safeTransferFrom().',
      },
      {
        heading: 'Approve Once, Lock Deterministically',
        body: 'Step 1 authorizes the exact escrow total via MockUSDC.approve(). Step 2 executes fundProject(), locking the funds inside the contract and transitioning project status from Created to Active.',
      },
    ],
  },
];

type CategoryFilter = 'All' | BlogArticle['category'];

export function BlogPage() {
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [selectedArticle, setSelectedArticle] = useState<BlogArticle | null>(null);

  const filtered =
    category === 'All'
      ? ARTICLES
      : ARTICLES.filter((a) => a.category === category);

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-8"
    >
      <div className="max-w-3xl space-y-3">
        <div className="text-xs font-mono uppercase tracking-wider text-blue-400">
          Payseal.Fi Editorial
        </div>
        <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-white">
          Protocol Blog &amp;{' '}
          <span className="font-serif italic font-normal text-zinc-300">
            Engineering Notes.
          </span>
        </h1>
        <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
          Deep dives into milestone smart contract design, EIP-191 metadata
          security, and borderless USDC workflows on Base.
        </p>
      </div>

      <Tabs
        value={category}
        onValueChange={(v) => setCategory(v as CategoryFilter)}
      >
        <TabsList>
          <TabsTrigger value="All">All Posts</TabsTrigger>
          <TabsTrigger value="Protocol Design">Protocol Design</TabsTrigger>
          <TabsTrigger value="Security">Security</TabsTrigger>
          <TabsTrigger value="Guides">Guides</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((article) => (
          <button
            key={article.slug}
            type="button"
            onClick={() => setSelectedArticle(article)}
            className="text-left glass-card rounded-2xl p-6 hover:border-white/25 transition group flex flex-col justify-between gap-5 cursor-pointer"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                <span className="px-2.5 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/25 text-blue-300">
                  {article.category}
                </span>
                <span className="text-zinc-500 inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {article.readTime}
                </span>
              </div>

              <h2 className="text-lg font-semibold text-white group-hover:text-blue-400 transition">
                {article.title}
              </h2>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                {article.excerpt}
              </p>
            </div>

            <div className="pt-4 border-t border-white/5 flex items-center justify-between text-xs">
              <span className="font-mono text-zinc-500">{article.date}</span>
              <span className="inline-flex items-center gap-1 text-zinc-200 group-hover:text-white font-medium">
                <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
                <span>Read Article</span>
                <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Article Reader Dialog */}
      <Dialog
        open={selectedArticle !== null}
        onOpenChange={(open) => !open && setSelectedArticle(null)}
      >
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          {selectedArticle && (
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-[11px] font-mono">
                    <span className="text-blue-400 uppercase tracking-wider">
                      {selectedArticle.category}
                    </span>
                    <span className="text-zinc-600">•</span>
                    <span className="text-zinc-400">
                      {selectedArticle.readTime}
                    </span>
                  </div>
                  <DialogTitle className="text-xl leading-snug">
                    {selectedArticle.title}
                  </DialogTitle>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedArticle(null)}
                  className="text-zinc-400 hover:text-white shrink-0 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <DialogDescription className="text-sm text-zinc-300 leading-relaxed border-b border-white/10 pb-4">
                {selectedArticle.excerpt}
              </DialogDescription>

              <div className="space-y-5">
                {selectedArticle.sections.map((sec) => (
                  <div key={sec.heading} className="space-y-1.5">
                    <h3 className="text-sm font-semibold text-white">
                      {sec.heading}
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                      {sec.body}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </motion.section>
  );
}
