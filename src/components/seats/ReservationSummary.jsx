import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Ticket, ShieldCheck, Sparkles, X, User, ArrowRight, Loader2 } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';
import { useAuth } from '../../context/AuthContext';

/**
 * ReservationSummary Component
 * Real-time price breakdown and purchase confirmation card with dual theme support.
 */
export function ReservationSummary({
  movie,
  selectedSeatIds,
  pricePerSeat,
  subtotal,
  serviceFee,
  totalPrice,
  canProceed,
  onClearSelection,
  onConfirmPurchase,
  isSubmitting,
}) {
  const { user } = useAuth();
  const [customerName, setCustomerName] = useState(user?.nickname || 'Alex Cinema Lover');

  useEffect(() => {
    if (user?.nickname) {
      setCustomerName(user.nickname);
    }
  }, [user?.nickname]);

  const handlePurchaseClick = () => {
    if (!canProceed || isSubmitting) return;
    onConfirmPurchase({ customerName });
  };

  return (
    <div className="rounded-3xl bg-white dark:bg-[#0F121A] border border-black/10 dark:border-white/10 p-6 sm:p-8 space-y-6 shadow-editorial dark:shadow-2xl flex flex-col justify-between transition-colors duration-300">
      
      {/* Top Header */}
      <div className="space-y-2 border-b border-black/10 dark:border-white/10 pb-4">
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase tracking-wider font-mono font-bold text-amber-600 dark:text-amber-400">
            Resumen de Reserva
          </span>
          <span className="text-xs font-mono text-paper-muted dark:text-cinema-muted">
            {movie?.hall}
          </span>
        </div>
        <h3 className="font-display text-xl font-extrabold tracking-tight text-paper-text dark:text-white">
          {movie?.title}
        </h3>
        <p className="text-xs text-paper-muted dark:text-slate-400">
          Sesión: <strong className="text-paper-text dark:text-white">{movie?.showtimes?.[0] || '20:30'}</strong> • Audio: <span>{movie?.audio?.split('—')[0]}</span>
        </p>
      </div>

      {/* Selected Seats Chips */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-paper-text dark:text-slate-300">
            Butacas Elegidas ({selectedSeatIds.length})
          </label>
          {selectedSeatIds.length > 0 && (
            <button
              onClick={onClearSelection}
              className="text-[11px] font-mono text-paper-muted hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
            >
              Vaciar
            </button>
          )}
        </div>

        {selectedSeatIds.length === 0 ? (
          <div className="p-4 rounded-2xl bg-black/[0.02] dark:bg-white/[0.02] border border-dashed border-black/15 dark:border-white/15 text-center text-xs text-paper-muted dark:text-slate-500 font-mono">
            Selecciona butacas libres en el mapa (A1 - B5).
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            <AnimatePresence>
              {selectedSeatIds.map((seatId) => (
                <motion.span
                  key={seatId}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400/20 text-amber-800 dark:text-amber-300 border border-amber-400/40 text-xs font-mono font-bold"
                >
                  <Ticket className="w-3.5 h-3.5 text-amber-500" />
                  <span>Butaca {seatId}</span>
                </motion.span>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Customer Name Input */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-paper-text dark:text-slate-300">
          Nombre para la Entrada Oficial
        </label>
        <div className="relative">
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Tu nombre completo"
            className="w-full px-4 py-2.5 rounded-xl bg-paper-elevated dark:bg-white/[0.04] border border-black/10 dark:border-white/10 text-paper-text dark:text-white placeholder-slate-400 text-xs focus:outline-none focus:border-amber-500 transition-colors"
          />
          <User className="w-3.5 h-3.5 text-slate-400 absolute right-3.5 top-3" />
        </div>
      </div>

      {/* Price Breakdown */}
      <div className="space-y-2 pt-2 border-t border-black/5 dark:border-white/5 text-xs text-paper-muted dark:text-slate-400 font-mono">
        <div className="flex justify-between">
          <span>{selectedSeatIds.length}x Entradas ({formatCurrency(pricePerSeat)})</span>
          <span className="font-bold text-paper-text dark:text-white">{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span>Servicio Sala Dolby & Concierge</span>
          <span className="font-bold text-paper-text dark:text-white">{formatCurrency(serviceFee)}</span>
        </div>
        <div className="flex justify-between pt-2 border-t border-black/10 dark:border-white/10 text-base font-bold text-paper-text dark:text-white">
          <span>Total</span>
          <span className="text-amber-600 dark:text-amber-400 font-extrabold text-lg">{formatCurrency(totalPrice)}</span>
        </div>
      </div>

      {/* Asynchronous Simulation Notice */}
      <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-800 dark:text-amber-300 flex items-start gap-2">
        <Sparkles className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
        <span>
          Al reservar, la entrada se emitirá en estado <strong>"Procesando"</strong> y se confirmará automáticamente en 7 segundos.
        </span>
      </div>

      {/* CTA Button */}
      <button
        onClick={handlePurchaseClick}
        disabled={!canProceed || isSubmitting}
        className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-sm shadow-sm hover:shadow-glow-amber transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin text-black" />
            <span>Emitiendo Pre-reserva...</span>
          </>
        ) : (
          <>
            <span>Confirmar Selección ({formatCurrency(totalPrice)})</span>
            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
          </>
        )}
      </button>

      {/* Security note */}
      <div className="flex items-center justify-center gap-1.5 text-[11px] font-mono text-paper-muted dark:text-cinema-muted">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
        <span>Garantía de Asiento Exclusivo</span>
      </div>

    </div>
  );
}
