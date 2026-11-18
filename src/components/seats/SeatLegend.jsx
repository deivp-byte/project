import React from 'react';
import { Check, Lock } from 'lucide-react';

/**
 * SeatLegend Component
 * Explains the 3 mandatory seat states (Libre, Seleccionado, Ocupado)
 * with dual Light/Dark mode styling.
 */
export function SeatLegend() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6 py-4 px-6 rounded-2xl bg-paper-surface dark:bg-[#0F121A] border border-black/5 dark:border-white/5 backdrop-blur-md shadow-sm">
      {/* 1. Libre (Available) */}
      <div className="flex items-center gap-2.5">
        <div className="w-5 h-6 rounded-lg bg-[#EFECE6] dark:bg-[#141824] border border-black/10 dark:border-white/10 flex items-center justify-center">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-400" />
        </div>
        <span className="text-xs text-paper-text dark:text-slate-300 font-medium">Libre (Clicable)</span>
      </div>

      {/* 2. Seleccionado (Selected) */}
      <div className="flex items-center gap-2.5">
        <div className="w-5 h-6 rounded-lg bg-amber-400 border border-amber-300 flex items-center justify-center shadow-sm">
          <Check className="w-3 h-3 text-black stroke-[3.5]" />
        </div>
        <span className="text-xs text-amber-600 dark:text-amber-400 font-bold">Seleccionado</span>
      </div>

      {/* 3. Ocupado (Occupied) */}
      <div className="flex items-center gap-2.5">
        <div className="w-5 h-6 rounded-lg bg-black/[0.04] dark:bg-[#0A0C12] border border-black/5 dark:border-white/5 opacity-40 flex items-center justify-center">
          <Lock className="w-2.5 h-2.5 text-slate-400 dark:text-slate-600" />
        </div>
        <span className="text-xs text-paper-muted dark:text-slate-500 font-medium">Ocupado (Deshabilitado)</span>
      </div>
    </div>
  );
}
