import React, { createContext, useCallback, useContext, useState } from 'react';
import { Toast, ToastProvider, ToastViewport } from '@/components/ui/toast';
import { APP_CONFIG } from '@/lib/contracts';
import { shortAddr } from '@/lib/utils';

export type ToastItem =
  | {
      id: string;
      kind: 'simple';
      variant: 'info' | 'error';
      message: string;
    }
  | {
      id: string;
      kind: 'tx';
      stage: 1 | 2 | 3 | 'error';
      label: string;
      txHash?: string;
      errorMessage?: string;
    };

interface ToastContextValue {
  showToast: (message: string, variant?: 'info' | 'error') => void;
  startTxToast: (label: string) => {
    setConfirming: (txHash: string) => void;
    setConfirmed: (txHash: string) => void;
    setFailed: (errMsg: string) => void;
  };
}

const TxToastContext = createContext<ToastContextValue | null>(null);

export function TxToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, variant: 'info' | 'error' = 'info') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, kind: 'simple', variant, message }]);
      setTimeout(() => removeToast(id), 3200);
    },
    [removeToast]
  );

  const startTxToast = useCallback(
    (label: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, kind: 'tx', stage: 1, label }]);

      return {
        setConfirming: (txHash: string) => {
          setToasts((prev) =>
            prev.map((t) =>
              t.id === id && t.kind === 'tx'
                ? { ...t, stage: 2, txHash }
                : t
            )
          );
        },
        setConfirmed: (txHash: string) => {
          setToasts((prev) =>
            prev.map((t) =>
              t.id === id && t.kind === 'tx'
                ? { ...t, stage: 3, txHash }
                : t
            )
          );
          setTimeout(() => removeToast(id), 4000);
        },
        setFailed: (errorMessage: string) => {
          setToasts((prev) =>
            prev.map((t) =>
              t.id === id && t.kind === 'tx'
                ? { ...t, stage: 'error', errorMessage }
                : t
            )
          );
          setTimeout(() => removeToast(id), 4500);
        },
      };
    },
    [removeToast]
  );

  return (
    <TxToastContext.Provider value={{ showToast, startTxToast }}>
      <ToastProvider swipeDirection="right">
        {children}
        {toasts.map((item) => {
          if (item.kind === 'simple') {
            return (
              <Toast
                key={item.id}
                open
                onOpenChange={(open) => !open && removeToast(item.id)}
                className={
                  item.variant === 'error'
                    ? 'border-red-500/40 bg-red-950/90 text-red-100'
                    : 'border-white/15 bg-elevated/95 text-zinc-100'
                }
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      item.variant === 'error' ? 'bg-red-400' : 'bg-blue-400'
                    }`}
                  />
                  <span>{item.message}</span>
                </div>
              </Toast>
            );
          }

          if (item.stage === 1) {
            return (
              <Toast
                key={item.id}
                open
                className="border-white/15 bg-elevated/95 p-4 text-zinc-100"
              >
                <div className="flex items-start gap-3">
                  <div className="w-4 h-4 mt-0.5 rounded-full border-2 border-amber-400 border-t-transparent animate-spin shrink-0" />
                  <div>
                    <div className="font-semibold text-white">Waiting for Signature...</div>
                    <div className="text-zinc-400 mt-0.5">{item.label}</div>
                  </div>
                </div>
              </Toast>
            );
          }

          if (item.stage === 2) {
            return (
              <Toast
                key={item.id}
                open
                className="border-white/15 bg-elevated/95 p-4 text-zinc-100"
              >
                <div className="flex items-start gap-3">
                  <div className="w-4 h-4 mt-0.5 rounded-full border-2 border-blue-400 border-t-transparent animate-spin shrink-0" />
                  <div>
                    <div className="font-semibold text-blue-300">Confirming on Base Sepolia...</div>
                    <div className="text-zinc-400 font-mono mt-0.5">{shortAddr(item.txHash)}</div>
                  </div>
                </div>
              </Toast>
            );
          }

          if (item.stage === 'error') {
            return (
              <Toast
                key={item.id}
                open
                onOpenChange={(open) => !open && removeToast(item.id)}
                className="border-red-500/40 bg-red-950/90 p-4 text-red-100"
              >
                <div className="flex items-start gap-3">
                  <div className="w-4 h-4 mt-0.5 rounded-full bg-red-500 text-obsidian flex items-center justify-center font-bold shrink-0">
                    !
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-red-200">Transaction Failed</div>
                    <div className="text-red-100/80 mt-0.5 break-words">
                      {item.errorMessage || item.label}
                    </div>
                  </div>
                </div>
              </Toast>
            );
          }

          return (
            <Toast
              key={item.id}
              open
              onOpenChange={(open) => !open && removeToast(item.id)}
              className="border-emerald-500/40 bg-emerald-950/90 p-4 text-emerald-100"
            >
              <div className="flex items-start gap-3">
                <div className="w-4 h-4 mt-0.5 rounded-full bg-emerald-500 text-obsidian flex items-center justify-center font-bold shrink-0">
                  ✓
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-emerald-200">Transaction Confirmed</div>
                  <div className="text-emerald-100/80 mt-0.5">{item.label}</div>
                  {item.txHash && (
                    <a
                      href={`${APP_CONFIG.explorerBase}/tx/${item.txHash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-emerald-300 underline mt-1 font-mono"
                    >
                      View on Basescan ↗
                    </a>
                  )}
                </div>
              </div>
            </Toast>
          );
        })}
        <ToastViewport />
      </ToastProvider>
    </TxToastContext.Provider>
  );
}

export function useTxToast() {
  const ctx = useContext(TxToastContext);
  if (!ctx) throw new Error('useTxToast must be used within TxToastProvider');
  return ctx;
}
