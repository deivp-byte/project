import React from 'react';
import { Loader2, Clock } from 'lucide-react';

/**
 * TicketStatusTimer Component
 * Visual countdown and animated progress indicator for tickets in PROCESSING state
 */
export function TicketStatusTimer({ secondsRemaining = 7, totalSeconds = 7 }) {
  const percentage = Math.max(0, Math.min(100, Math.round(((totalSeconds - secondsRemaining) / totalSeconds) * 100)));

  return (
    <div className="space-y-1.5 w-full">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-amber-400 font-semibold flex items-center gap-1">
          <Loader2 className="w-3 h-3 animate-spin" />
          Procesando entrada en backend...
        </span>
        <span className="text-slate-400 font-mono">
          {secondsRemaining > 0 ? `~${secondsRemaining}s` : 'Finalizando...'}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all duration-1000 ease-linear shadow-glow-gold"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
