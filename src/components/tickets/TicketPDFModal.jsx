import React from 'react';
import { motion } from 'framer-motion';
import { Modal } from '../common/Modal';
import { Printer, Download, CheckCircle, Ticket, Sparkles, QrCode } from 'lucide-react';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

/**
 * TicketPDFModal Component
 * Printable Collector's Boarding Pass.
 */
export function TicketPDFModal({ ticket, isOpen, onClose }) {
  if (!ticket) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Entrada Digital Oficial" maxWidth="max-w-2xl">
      <div className="space-y-6">
        
        {/* Printable Pass Container */}
        <div
          id="printable-ticket"
          className="relative rounded-3xl overflow-hidden border border-black/15 dark:border-amber-500/30 bg-[#FAF8F5] dark:bg-[#0A0C12] p-6 sm:p-8 text-[#1A1918] dark:text-white shadow-2xl transition-colors duration-300"
        >
          {/* Subtle glow */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />

          {/* Ticket Header */}
          <div className="flex items-start justify-between border-b border-black/10 dark:border-white/10 pb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-400 text-black flex items-center justify-center font-bold shadow-sm">
                <Ticket className="w-5 h-5 fill-black" />
              </div>
              <div>
                <h4 className="font-display text-xl font-extrabold tracking-tight flex items-center gap-2">
                  <span>YOURTICKET VIP PASS</span>
                  <Sparkles className="w-4 h-4 text-amber-500" />
                </h4>
                <p className="text-xs text-amber-700 dark:text-amber-400 font-mono">
                  REF: {ticket.id} • SALA DOLBY EXCLUSIVE
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs font-mono font-bold">
              <CheckCircle className="w-3.5 h-3.5" />
              <span>CONFIRMADO</span>
            </div>
          </div>

          {/* Ticket Body */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-6 border-b border-black/10 dark:border-white/10">
            {/* Poster */}
            <div className="sm:col-span-1 rounded-2xl overflow-hidden aspect-[3/4] bg-slate-200 dark:bg-black/40 border border-black/10 dark:border-white/10 shadow-sm">
              <img
                src={ticket.posterUrl}
                alt={ticket.movieTitle}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Info */}
            <div className="sm:col-span-2 space-y-4 flex flex-col justify-between">
              <div>
                <h5 className="font-display text-xl font-extrabold leading-snug">
                  {ticket.movieTitle}
                </h5>
                <p className="text-xs font-mono text-paper-muted dark:text-slate-400 mt-1">
                  {ticket.hall} • Proyección 70mm
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                <div>
                  <span className="text-paper-muted dark:text-slate-500 block">Titular</span>
                  <span className="font-bold">{ticket.customerName}</span>
                </div>

                <div>
                  <span className="text-paper-muted dark:text-slate-500 block">Fecha y Hora</span>
                  <span className="font-bold">
                    {ticket.showDate} • {ticket.showtime}
                  </span>
                </div>

                <div>
                  <span className="text-paper-muted dark:text-slate-500 block">Butacas Asignadas</span>
                  <div className="flex flex-wrap gap-1 mt-0.5">
                    {ticket.seats?.map((seat) => (
                      <span
                        key={seat}
                        className="px-2 py-0.5 rounded-md bg-amber-400/20 text-amber-800 dark:text-amber-300 font-bold text-[11px] border border-amber-400/30"
                      >
                        {seat}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-paper-muted dark:text-slate-500 block">Importe Abonado</span>
                  <span className="font-bold text-amber-700 dark:text-amber-400 text-sm">
                    {formatCurrency(ticket.totalAmount)}
                  </span>
                </div>
              </div>

              <div className="text-[11px] font-mono text-paper-muted dark:text-slate-400 bg-black/5 dark:bg-white/5 p-2.5 rounded-xl border border-black/5 dark:border-white/5">
                Válido para acceso directo a sala sin pasar por taquilla.
              </div>
            </div>
          </div>

          {/* QR Code and Barcode simulation */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-5">
            {/* QR Mock */}
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 p-1.5 rounded-xl bg-white border border-black/10 flex items-center justify-center shadow-sm">
                <svg viewBox="0 0 100 100" className="w-full h-full text-black fill-current">
                  <rect x="0" y="0" width="30" height="30" />
                  <rect x="5" y="5" width="20" height="20" fill="white" />
                  <rect x="10" y="10" width="10" height="10" />
                  
                  <rect x="70" y="0" width="30" height="30" />
                  <rect x="75" y="5" width="20" height="20" fill="white" />
                  <rect x="80" y="10" width="10" height="10" />

                  <rect x="0" y="70" width="30" height="30" />
                  <rect x="5" y="75" width="20" height="20" fill="white" />
                  <rect x="10" y="80" width="10" height="10" />

                  <rect x="40" y="10" width="15" height="10" />
                  <rect x="40" y="30" width="20" height="10" />
                  <rect x="10" y="45" width="15" height="10" />
                  <rect x="35" y="50" width="10" height="20" />
                  <rect x="55" y="45" width="20" height="15" />
                  <rect x="80" y="45" width="15" height="15" />
                  <rect x="45" y="80" width="20" height="15" />
                  <rect x="75" y="75" width="15" height="20" />
                </svg>
              </div>
              <div className="text-[11px] font-mono text-paper-muted dark:text-slate-400">
                <p className="font-bold text-paper-text dark:text-white">{ticket.qrCodeSeed}</p>
                <p>Escaneo óptico de butaca verificado</p>
              </div>
            </div>

            {/* Barcode lines */}
            <div className="flex flex-col items-end gap-1">
              <div className="flex items-center gap-[3px] h-8 opacity-80">
                {[3, 1, 4, 2, 5, 1, 2, 4, 3, 2, 1, 4, 2, 3, 5, 1, 4, 2, 1, 3, 4, 2].map((w, i) => (
                  <div
                    key={i}
                    style={{ width: `${w}px` }}
                    className="h-full bg-black dark:bg-slate-300"
                  />
                ))}
              </div>
              <span className="font-mono text-[9px] text-paper-muted dark:text-slate-500">
                AUTH-TOKEN-{ticket.id}-SECURE
              </span>
            </div>
          </div>

        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-2xl bg-black/5 hover:bg-black/10 dark:bg-white/5 dark:hover:bg-white/10 text-paper-text dark:text-slate-300 text-xs font-semibold transition-colors"
          >
            Cerrar
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-xs shadow-sm hover:shadow-glow-amber transition-all duration-200 hover:scale-105 active:scale-95"
          >
            <Printer className="w-4 h-4" />
            <span>Descargar / Imprimir PDF</span>
          </button>
        </div>

      </div>
    </Modal>
  );
}
