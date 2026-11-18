import React from 'react';
import { Ticket, ShieldCheck, Sparkles, Film, Sun, Moon } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

export function Footer() {
  return (
    <footer className="mt-28 border-t border-black/5 dark:border-white/5 bg-[#F3EFE9] dark:bg-[#060709] py-14 px-6 transition-colors duration-300">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8 text-sm">
        
        {/* Brand & description */}
        <div className="flex flex-col items-center md:items-start gap-2 text-center md:text-left">
          <div className="flex items-center gap-2.5 font-display font-extrabold text-lg text-paper-text dark:text-white">
            <div className="w-7 h-7 rounded-lg bg-amber-400 text-black flex items-center justify-center font-bold">
              <Ticket className="w-4 h-4 fill-black" />
            </div>
            <span>YOURTICKET CLUB</span>
          </div>
          <p className="text-xs text-paper-muted dark:text-cinema-muted max-w-sm leading-relaxed">
            Salas de proyección privadas para diez personas. Acústica de estudio analógico y curaduría cinematográfica independiente.
          </p>
        </div>

        {/* Feature badges */}
        <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-paper-muted dark:text-cinema-muted font-medium">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Pase Contactless QR</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>Sonido 7.1.4 Espacial</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Film className="w-4 h-4 text-amber-500" />
            <span>10 Butacas de Cuero</span>
          </div>
        </div>

        {/* Theme mode button & credits */}
        <div className="flex flex-col items-center md:items-end gap-3 text-xs text-paper-muted dark:text-cinema-muted">
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-mono">Modo de Interfaz:</span>
            <ThemeToggle showLabel={false} />
          </div>
          <span className="text-[11px] font-mono">
            © 2026 YourTicket — Estética A24 & Apple Design
          </span>
        </div>

      </div>
    </footer>
  );
}
