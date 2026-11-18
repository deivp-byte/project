import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FileDown, Clock, CheckCircle2, Lock, Ticket, Calendar, MapPin, User, Trash2, X } from 'lucide-react';
import { TicketStatusTimer } from './TicketStatusTimer';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { Badge } from '../common/Badge';

/**
 * TicketCard Component
 * Boarding-pass collector's cinema stub with perforated notches
 * and simulated async backend state progression.
 */
export function TicketCard({ ticket, onViewPdf, onCancelTicket }) {
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  const isProcessing = ticket.status === 'PROCESSING';
  const isAvailable = ticket.status === 'AVAILABLE';

  const handleConfirmCancel = async () => {
    if (!onCancelTicket || isCancelling) return;
    setIsCancelling(true);
    try {
      await onCancelTicket(ticket);
    } finally {
      setIsCancelling(false);
      setConfirmCancel(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      layout
      transition={{ duration: 0.3 }}
      className="relative rounded-3xl overflow-hidden bg-white dark:bg-[#0F121A] border border-black/10 dark:border-white/10 shadow-editorial dark:shadow-xl transition-all duration-300"
    >
      {/* Visual Perforations (Cinema Stub Cutouts) */}
      <div className="absolute -left-3.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-paper dark:bg-cinema border-r border-black/10 dark:border-white/10 z-10 hidden sm:block" />
      <div className="absolute -right-3.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-paper dark:bg-cinema border-l border-black/10 dark:border-white/10 z-10 hidden sm:block" />

      {/* Grid Content */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 p-6 sm:p-7 items-center">
        
        {/* Poster Column */}
        <div className="md:col-span-3 flex sm:block items-center gap-4">
          <div className="relative aspect-[3/4] w-24 md:w-full rounded-2xl overflow-hidden bg-slate-200 dark:bg-slate-900 border border-black/10 dark:border-white/10 flex-shrink-0 shadow-sm">
            <img
              src={ticket.posterUrl}
              alt={ticket.movieTitle}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-2 left-2">
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-black/80 text-amber-400 border border-white/10">
                {ticket.id}
              </span>
            </div>
          </div>

          <div className="sm:hidden">
            <h3 className="font-display text-base font-bold text-paper-text dark:text-white leading-tight">
              {ticket.movieTitle}
            </h3>
            <span className="text-xs font-mono text-amber-600 dark:text-amber-400 font-bold">
              {formatCurrency(ticket.totalAmount)}
            </span>
          </div>
        </div>

        {/* Center Details */}
        <div className="md:col-span-6 space-y-3">
          <div className="hidden sm:block">
            <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400 uppercase tracking-widest font-bold">
              Pase Oficial de Sala • Aforo 10
            </span>
            <h3 className="font-display text-xl font-extrabold text-paper-text dark:text-white tracking-tight leading-snug">
              {ticket.movieTitle}
            </h3>
          </div>

          {/* Details Row */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs text-paper-muted dark:text-slate-300 font-mono">
            <div className="flex items-start gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-amber-500 mt-0.5 flex-shrink-0" />
              <div>
                <span className="text-[10px] text-paper-muted dark:text-slate-500 block">Fecha y Hora</span>
                <span className="font-bold text-paper-text dark:text-white">{ticket.showDate}</span>
                <span className="text-paper-muted dark:text-slate-400 block">{ticket.showtime}</span>
              </div>
            </div>

            <div className="flex items-start gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-amber-500 mt-0.5 flex-shrink-0" />
              <div>
                <span className="text-[10px] text-paper-muted dark:text-slate-500 block">Ubicación</span>
                <span className="font-bold text-paper-text dark:text-white line-clamp-1">{ticket.hall}</span>
                <span className="text-[10px] text-paper-muted dark:text-slate-400">Dolby Atmos VIP</span>
              </div>
            </div>

            <div className="flex items-start gap-1.5">
              <Ticket className="w-3.5 h-3.5 text-amber-500 mt-0.5 flex-shrink-0" />
              <div>
                <span className="text-[10px] text-paper-muted dark:text-slate-500 block">Butacas ({ticket.seats?.length})</span>
                <div className="flex flex-wrap gap-1 mt-0.5">
                  {ticket.seats?.map((seat) => (
                    <span
                      key={seat}
                      className="px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-800 dark:text-amber-300 font-mono text-[10px] font-bold border border-amber-400/30"
                    >
                      {seat}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Customer & Timestamp */}
          <div className="flex items-center gap-4 text-[11px] font-mono text-paper-muted dark:text-slate-400 pt-2 border-t border-black/5 dark:border-white/5">
            <span className="flex items-center gap-1 font-sans">
              <User className="w-3 h-3 text-slate-400" />
              {ticket.customerName}
            </span>
            <span>•</span>
            <span>Emitido: {formatDateTime(ticket.purchasedAt)}</span>
          </div>

          {/* Asynchronous Processing Progress Timer */}
          {isProcessing && (
            <div className="pt-2">
              <TicketStatusTimer
                secondsRemaining={ticket.processingSecondsRemaining ?? 7}
                totalSeconds={7}
              />
            </div>
          )}
        </div>

        {/* Right Status & PDF Action */}
        <div className="md:col-span-3 flex flex-col items-start md:items-end justify-center gap-3 border-t md:border-t-0 md:border-l border-black/5 dark:border-white/5 pt-4 md:pt-0 md:pl-6">
          
          {/* Status Badge */}
          {isProcessing ? (
            <Badge variant="amber" size="md" className="animate-pulse font-mono">
              <Clock className="w-3.5 h-3.5 animate-spin" />
              <span>Procesando</span>
            </Badge>
          ) : (
            <Badge variant="emerald" size="md" className="font-mono">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Disponible</span>
            </Badge>
          )}

          {/* Total Price */}
          <div className="text-left md:text-right hidden sm:block">
            <span className="text-[10px] uppercase font-mono text-paper-muted dark:text-slate-500 block">Total Pagado</span>
            <span className="text-lg font-black text-paper-text dark:text-white font-mono">
              {formatCurrency(ticket.totalAmount)}
            </span>
          </div>

          {/* Download PDF Button (Strict Async Logic) */}
          <button
            type="button"
            onClick={() => isAvailable && onViewPdf(ticket)}
            disabled={isProcessing}
            title={isProcessing ? 'Entrada en proceso de generación...' : 'Ver y descargar entrada en PDF'}
            className={`w-full md:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all duration-200 ${
              isAvailable
                ? 'bg-amber-400 hover:bg-amber-300 text-black shadow-sm hover:shadow-glow-amber hover:scale-105 active:scale-95 cursor-pointer font-extrabold'
                : 'bg-black/5 dark:bg-white/5 text-slate-400 dark:text-slate-500 border border-black/5 dark:border-white/5 cursor-not-allowed opacity-60'
            }`}
          >
            {isProcessing ? (
              <>
                <Lock className="w-3.5 h-3.5" />
                <span>PDF Bloqueado</span>
              </>
            ) : (
              <>
                <FileDown className="w-4 h-4" />
                <span>Descargar PDF</span>
              </>
            )}
          </button>

          {/* Clarifying hint */}
          {isProcessing ? (
            <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400 text-left md:text-right">
              Confirmando en servidor (~7s)...
            </span>
          ) : (
            <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 text-left md:text-right flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              Entrada oficial autorizada
            </span>
          )}

          {/* Cancel Reservation Action */}
          {onCancelTicket && (
            <div className="w-full md:w-auto pt-1">
              {!confirmCancel ? (
                <button
                  type="button"
                  onClick={() => setConfirmCancel(true)}
                  className="w-full md:w-auto flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-[11px] font-mono font-semibold text-red-600 dark:text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 transition-all cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Cancelar Reserva</span>
                </button>
              ) : (
                <div className="flex items-center gap-1.5 w-full md:w-auto">
                  <button
                    type="button"
                    disabled={isCancelling}
                    onClick={handleConfirmCancel}
                    className="flex-1 md:flex-none flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-[11px] font-mono font-bold bg-red-600 hover:bg-red-500 text-white shadow-sm transition-all cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>{isCancelling ? 'Quitando...' : 'Sí, liberar'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={isCancelling}
                    onClick={() => setConfirmCancel(false)}
                    className="px-2.5 py-2 rounded-xl text-[11px] font-mono bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 text-paper-text dark:text-slate-300 transition-all cursor-pointer"
                    title="Mantener reserva"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}

        </div>

      </div>
    </motion.div>
  );
}
