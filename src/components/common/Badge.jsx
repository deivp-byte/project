import React from 'react';
import { cn } from '../../utils/cn';

/**
 * Reusable Badge component with editorial & cinema variants
 */
export function Badge({ children, variant = 'default', size = 'md', className }) {
  const variantStyles = {
    default: 'bg-black/5 dark:bg-white/10 text-paper-text dark:text-slate-300 border-black/10 dark:border-white/10',
    amber: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
    gold: 'bg-amber-400 text-black font-bold border-amber-500/40 shadow-sm',
    crimson: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
    cyan: 'bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border-cyan-500/30',
    emerald: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/30',
    occupied: 'bg-black/10 dark:bg-slate-800/80 text-slate-500 border-black/5 dark:border-slate-700/50',
  };

  const sizeStyles = {
    sm: 'text-[10px] px-2 py-0.5 font-medium',
    md: 'text-xs px-2.5 py-1 font-semibold',
    lg: 'text-sm px-3.5 py-1.5 font-bold',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border backdrop-blur-md transition-colors',
        variantStyles[variant] || variantStyles.default,
        sizeStyles[size] || sizeStyles.md,
        className
      )}
    >
      {children}
    </span>
  );
}
