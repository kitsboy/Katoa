import { useCallback, useEffect, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy } from 'lucide-react';
import { copyToClipboard } from '../lib/clipboard';
import { spring, dur } from '../lib/motion';

interface CopyButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** The exact string copied to the clipboard. */
  value: string;
  /** Label shown in the idle (copy) state. */
  idleLabel: string;
  /** Label shown as the visible confirm after a successful copy. */
  copiedLabel: string;
  /** Time the confirm stays visible before reverting (ms). */
  confirmMs?: number;
  /** Icon + label node used while not copied. */
  idleContent?: ReactNode;
  /** Icon + label node used after a successful copy. */
  copiedContent?: ReactNode;
  /** Idle-state visual. Defaults to 'secondary'; 'bitcoin' keeps the CTA. */
  variant?: 'secondary' | 'bitcoin';
}

/**
 * Magic UI copy button — springful icon (clipboard → check) swap that makes a
 * successful self-custody copy unmistakable. Reuses katoa's copyToClipboard.
 */
export function CopyButton({
  value,
  idleLabel,
  copiedLabel,
  confirmMs = 2000,
  idleContent,
  copiedContent,
  className = '',
  variant = 'secondary',
  onClick,
  ...props
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const idleStyles =
    variant === 'bitcoin'
      ? 'bg-gradient-to-r from-bitcoin-orange-400 to-bitcoin-orange-500 text-charcoal-950 hover:from-bitcoin-orange-300 hover:to-bitcoin-orange-400 shadow-[0_0_24px_rgba(247,147,26,0.35)]'
      : 'border border-white/15 text-[#ece5f8] bg-white/[0.06] hover:bg-white/[0.1] hover:border-katoa-violet/45 hover:text-white';

  const handleCopy = useCallback(
    async (e: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(e);
      if (value) {
        const result = await copyToClipboard(value);
        if (result === 'success') setCopied(true);
      }
    },
    [value, onClick]
  );

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), confirmMs);
    return () => clearTimeout(t);
  }, [copied, confirmMs]);

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-live="polite"
      className={[
        'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors touch-manipulation min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-katoa-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0e0a18]',
        copied
          ? 'bg-emerald-500/15 border border-emerald-400/40 text-emerald-300'
          : idleStyles,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {copied ? (
        <>
          <AnimatePresence initial={false} mode="wait">
            <motion.span
              key="copied"
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.6, opacity: 0 }}
              transition={{ ...spring.snappy, duration: dur.base }}
              className="inline-flex items-center gap-2"
            >
              <Check size={18} className="text-emerald-400" aria-hidden />
              {copiedContent ?? copiedLabel}
            </motion.span>
          </AnimatePresence>
        </>
      ) : (
        <span className="inline-flex items-center gap-2">
          <Copy size={18} aria-hidden />
          {idleContent ?? idleLabel}
        </span>
      )}
    </button>
  );
}
