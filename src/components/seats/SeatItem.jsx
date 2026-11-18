import React from 'react';
import { motion } from 'framer-motion';
import { Check, Lock } from 'lucide-react';
import { cn } from '../../utils/cn';

/**
 * SeatItem Component
 * 
 * STRICT REQUIREMENTS:
 * Exactly 10 VIP Seats in the suite.
 * 3 Clear visual and animated states:
 * 1. Available (Libre) -> Clickable, tactile hover response.
 * 2. Selected (Seleccionado) -> Radiant amber gold, spring bounce.
 * 3. Occupied (Ocupado) -> Muted, lock icon, cursor not-allowed.
 */
export function SeatItem({ seat, isSelected, onClick }) {
  const { id, isOccupied, label, type } = seat;

  const status = isOccupied ? 'occupied' : isSelected ? 'selected' : 'available';

  return (
    <motion.button
      type="button"
      onClick={() => !isOccupied && onClick(id)}
      disabled={isOccupied}
      aria-label={`Butaca ${label}: ${status}`}
      whileHover={!isOccupied ? { scale: 1.1, y: -4 } : {}}
      whileTap={!isOccupied ? { scale: 0.94 } : {}}
      transition={{ type: 'spring', stiffness: 450, damping: 25 }}
      className={cn(
        "relative flex flex-col items-center justify-center w-14 h-16 sm:w-16 sm:h-20 rounded-2xl transition-all duration-300 focus:outline-none group",
        
        // 1. AVAILABLE (Libre)
        status === 'available' && [
          "bg-[#EFECE6] dark:bg-[#141824] border border-black/10 dark:border-white/10 text-paper-text dark:text-slate-200",
          "hover:border-amber-500 hover:text-amber-600 dark:hover:text-amber-400 hover:shadow-glow-amber/40 hover:bg-[#E8E4DA] dark:hover:bg-[#1C2234]",
          "cursor-pointer shadow-sm"
        ],

        // 2. SELECTED (Seleccionado)
        status === 'selected' && [
          "bg-amber-400 text-black font-extrabold",
          "border-2 border-amber-300 shadow-glow-amber scale-105",
          "cursor-pointer ring-4 ring-amber-400/25"
        ],

        // 3. OCCUPIED (Ocupado)
        status === 'occupied' && [
          "bg-black/[0.04] dark:bg-[#0A0C12] border border-black/5 dark:border-white/5 text-slate-400 dark:text-slate-600 opacity-40",
          "cursor-not-allowed select-none"
        ]
      )}
    >
      {/* Leather Cushion Headrest */}
      <div
        className={cn(
          "w-8 sm:w-10 h-2 rounded-t-md mb-1 transition-colors",
          status === 'selected' ? "bg-amber-600/30" : status === 'available' ? "bg-black/10 dark:bg-white/10 group-hover:bg-amber-500/20" : "bg-black/5 dark:bg-white/5"
        )}
      />

      {/* Seat Number & Icon */}
      <div className="flex flex-col items-center justify-center">
        <span className={cn(
          "text-xs sm:text-sm font-mono font-bold tracking-tight",
          status === 'selected' ? "text-black font-black" : status === 'available' ? "text-paper-text dark:text-slate-200 group-hover:text-amber-600 dark:group-hover:text-amber-400" : "text-slate-400 dark:text-slate-600"
        )}>
          {label}
        </span>

        <div className="mt-0.5">
          {status === 'selected' && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 500, damping: 20 }}
            >
              <Check className="w-3.5 h-3.5 text-black stroke-[3.5]" />
            </motion.div>
          )}

          {status === 'occupied' && (
            <Lock className="w-3 h-3 text-slate-400 dark:text-slate-600" />
          )}

          {status === 'available' && (
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500 group-hover:bg-amber-500 transition-colors block" />
          )}
        </div>
      </div>

      {/* Armrests */}
      <div
        className={cn(
          "absolute -left-1 bottom-2 w-1.5 h-7 rounded-full transition-colors",
          status === 'selected' ? "bg-amber-600" : "bg-black/10 dark:bg-white/10"
        )}
      />
      <div
        className={cn(
          "absolute -right-1 bottom-2 w-1.5 h-7 rounded-full transition-colors",
          status === 'selected' ? "bg-amber-600" : "bg-black/10 dark:bg-white/10"
        )}
      />

      {/* Floating Tooltip */}
      <div className="absolute -top-10 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20 whitespace-nowrap bg-black text-white px-2.5 py-1 rounded-lg text-[10px] font-mono shadow-xl border border-white/15">
        {label} • {status === 'available' ? 'Libre' : status === 'selected' ? 'Seleccionado' : 'Ocupado'}
      </div>
    </motion.button>
  );
}
