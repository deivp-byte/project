import React from 'react';
import { motion } from 'framer-motion';

/**
 * CinemaScreen Component
 * Curved monumental projection screen with projector beam aesthetics.
 */
export function CinemaScreen() {
  return (
    <div className="w-full flex flex-col items-center mb-10 select-none">
      {/* Light Projection Trapezoid */}
      <div className="relative w-full max-w-lg h-16 flex items-center justify-center overflow-hidden">
        {/* Animated Projector Beam */}
        <div className="absolute top-0 inset-x-12 h-full bg-gradient-to-b from-amber-400/25 via-amber-400/5 to-transparent blur-lg pointer-events-none animate-beam" />

        {/* Screen Curved Arc */}
        <div className="w-full h-3 rounded-[100%] bg-gradient-to-r from-amber-500/20 via-amber-400 to-amber-500/20 shadow-[0_0_20px_rgba(245,166,35,0.6)] border-t border-amber-300 dark:border-amber-400" />

        {/* Screen Label */}
        <div className="absolute -bottom-1 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
          <span className="text-[9px] tracking-[0.3em] uppercase font-mono font-bold text-paper-muted dark:text-amber-400/90">
            PANTALLA CURVA • DOLBY PREMIERE 70MM
          </span>
        </div>
      </div>
    </div>
  );
}
