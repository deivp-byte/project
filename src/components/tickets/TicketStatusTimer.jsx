import React from 'react';
import { Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

/**
 * TicketStatusTimer Component
 * Visual animated progress indicator for tickets in PROCESSING state.
 * Displays "Procesando datos..." without hardcoded time limits.
 */
export function TicketStatusTimer() {
  return (
    <div className="space-y-1.5 w-full">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-amber-500 dark:text-amber-400 font-semibold flex items-center gap-1.5 font-mono">
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          Procesando datos...
        </span>
      </div>

      {/* Progress Bar with smooth animation */}
      <div className="w-full h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden relative">
        <motion.div
          className="h-full bg-gradient-to-r from-amber-500 via-amber-300 to-amber-500 rounded-full shadow-glow-gold"
          animate={{
            x: ['-100%', '100%'],
          }}
          transition={{
            repeat: Infinity,
            duration: 2,
            ease: 'easeInOut',
          }}
          style={{ width: '50%' }}
        />
      </div>
    </div>
  );
}
