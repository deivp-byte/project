import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Lightbulb, Film, Sparkles } from 'lucide-react';
import { SeatItem } from './SeatItem';
import { CinemaScreen } from './CinemaScreen';
import { SeatLegend } from './SeatLegend';

/**
 * SeatMap Component
 * 
 * STRICT REQUIREMENT:
 * Displays EXACTLY 10 seats for the private cinema suite:
 * - Row A: 5 seats (A1, A2, A3, A4, A5)
 * - Row B: 5 seats (B1, B2, B3, B4, B5)
 * Includes interactive Hall Dimmer (Atenuador de Sala) for maximum immersion.
 */
export function SeatMap({ seatsByRow, isSeatSelected, onToggleSeat }) {
  const { rowA = [], rowB = [] } = seatsByRow;
  const [isDimmed, setIsDimmed] = useState(false);

  return (
    <div className={`relative flex flex-col items-center w-full max-w-2xl mx-auto p-6 sm:p-9 rounded-3xl transition-all duration-500 shadow-editorial dark:shadow-2xl border ${
      isDimmed
        ? 'bg-[#050608] border-amber-500/30'
        : 'bg-white dark:bg-[#0F121A] border-black/10 dark:border-white/10'
    }`}>
      
      {/* Top Controls: Cinema Suite Title & Dimmer Toggle */}
      <div className="w-full flex items-center justify-between border-b border-black/5 dark:border-white/5 pb-4 mb-4">
        <div className="flex items-center gap-2">
          <Film className="w-4 h-4 text-amber-500" />
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-paper-text dark:text-white">
            Sala Privada Nº 01
          </span>
        </div>

        {/* Ambient Room Dimmer Button */}
        <button
          type="button"
          onClick={() => setIsDimmed(!isDimmed)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-mono font-semibold transition-all ${
            isDimmed
              ? 'bg-amber-400 text-black shadow-glow-amber'
              : 'bg-black/5 dark:bg-white/5 text-paper-muted dark:text-cinema-muted hover:text-black dark:hover:text-white'
          }`}
          title="Atenúa las luces de la sala para mayor concentración en la pantalla"
        >
          <Lightbulb className="w-3.5 h-3.5" />
          <span>{isDimmed ? 'Luces Atenuadas (ON)' : 'Atenuar Luces'}</span>
        </button>
      </div>

      {/* 3D Cinema Screen */}
      <CinemaScreen />

      {/* Seating Layout (Strictly 10 Seats) */}
      <div className="w-full flex flex-col items-center gap-7 my-6">
        
        {/* ROW A (5 seats) */}
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-2 sm:gap-4">
            <span className="text-xs font-mono font-bold text-paper-muted dark:text-slate-500 w-6 text-center">
              A
            </span>

            <div className="flex items-center gap-2.5 sm:gap-3.5">
              {rowA.map((seat) => (
                <SeatItem
                  key={seat.id}
                  seat={seat}
                  isSelected={isSeatSelected(seat.id)}
                  onClick={onToggleSeat}
                />
              ))}
            </div>

            <span className="text-xs font-mono font-bold text-paper-muted dark:text-slate-500 w-6 text-center">
              A
            </span>
          </div>
          <span className="text-[10px] font-mono uppercase tracking-wider text-paper-muted dark:text-slate-400 font-semibold">
            Fila A • VIP Club Premiere (5 Butacas)
          </span>
        </div>

        {/* Illuminated Floor Aisle Line */}
        <div className="w-56 h-px bg-gradient-to-r from-transparent via-amber-400/40 to-transparent my-1" />

        {/* ROW B (5 seats) */}
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-2 sm:gap-4">
            <span className="text-xs font-mono font-bold text-paper-muted dark:text-slate-500 w-6 text-center">
              B
            </span>

            <div className="flex items-center gap-2.5 sm:gap-3.5">
              {rowB.map((seat) => (
                <SeatItem
                  key={seat.id}
                  seat={seat}
                  isSelected={isSeatSelected(seat.id)}
                  onClick={onToggleSeat}
                />
              ))}
            </div>

            <span className="text-xs font-mono font-bold text-paper-muted dark:text-slate-500 w-6 text-center">
              B
            </span>
          </div>
          <span className="text-[10px] font-mono uppercase tracking-wider text-paper-muted dark:text-slate-400 font-semibold">
            Fila B • Suite Loungers (5 Butacas)
          </span>
        </div>

      </div>

      {/* Strict 10 Seats Badge */}
      <div className="text-center my-2">
        <span className="text-[11px] font-mono font-bold text-amber-600 dark:text-amber-400 tracking-wide bg-amber-400/10 px-3 py-1 rounded-full border border-amber-400/20">
          • AFORO ESTRICTO: 10 ASIENTOS POR FUNCIÓN •
        </span>
      </div>

      {/* Legend below */}
      <div className="w-full mt-4">
        <SeatLegend />
      </div>

    </div>
  );
}
