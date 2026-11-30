import { Link } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { ArrowLeft, LayoutDashboard, ShieldOff } from 'lucide-react';

export function NotFoundPage({ requestedRef }: { requestedRef?: string }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-xl mx-auto py-12"
    >
      <div className="glass-card rounded-2xl p-8 sm:p-10 text-center space-y-5 border border-red-500/20">
        <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 flex items-center justify-center mx-auto">
          <ShieldOff className="w-6 h-6" />
        </div>

        <div className="space-y-2">
          <div className="text-xs font-mono uppercase tracking-widest text-red-400">
            Error 404 • Invalid Route or Hash
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-white">
            Escrow Room Not Found
          </h1>
          <p className="text-sm text-zinc-400 leading-relaxed">
            The requested URL does not match any verified escrow agreement hash.
            Numeric IDs and unknown paths are blocked for security.
          </p>
          {requestedRef && (
            <div className="inline-block mt-2 px-3 py-1 rounded-lg bg-obsidian border border-white/10 font-mono text-xs text-zinc-400 break-all">
              Requested: {requestedRef}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/projects"
            className="btn-primary px-5 py-2.5 rounded-xl text-xs inline-flex items-center gap-2"
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Open Dashboard</span>
          </Link>
          <Link
            to="/"
            className="px-5 py-2.5 rounded-xl text-xs font-medium border border-white/15 bg-white/5 text-white hover:bg-white/10 transition inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Overview</span>
          </Link>
        </div>
      </div>
    </motion.section>
  );
}
